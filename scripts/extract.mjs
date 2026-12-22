// Resumable catalogue extractor. usage: extract.mjs <shopify|woo> <shard> <shards> [seconds]
import fs from 'fs';
const [,,kind,sh,shs,secs=95]=process.argv;const END=Date.now()+secs*1000;
const P=JSON.parse(fs.readFileSync('data/probe.json'));
const SKIP=new Set('atlanticbooks.com oswaalbooks.com fabcurate.com pureindianfoods.com cabaia.com originalduckhead.com tinyminymo.com fishyhub.com petskart.com barkbutler.com macwala.com nikshanonline.com 83oranges.com petsy.online wagr.ai dogsee.in petnest.in natation.in shop.scrunchbox.in'.split(' '));
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36';
const J=async u=>{for(let i=0;i<3;i++){const r=await fetch(u,{headers:{'user-agent':UA,accept:'application/json'},signal:AbortSignal.timeout(25000)});if(r.status===429||r.status===430){await new Promise(z=>setTimeout(z,3000*(i+1)));continue}if(!r.ok)throw Error('HTTP '+r.status);return{h:r.headers,j:JSON.parse(await r.text())}}throw Error('rate-limited')};
const sites=Object.entries(P).filter(([d,o])=>!o.err&&o.status<400&&o.pet>3&&!SKIP.has(d)&&(kind==='shopify'?o.shopSig.length:!o.shopSig.length&&/Woo|WordPress/.test(o.plat))).map(([d,o])=>[d,new URL(o.url).origin]).filter((_,i)=>i%shs==sh);
const strip=s=>(s||'').replace(/<[^>]+>/g,'').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(n)).replace(/&amp;/g,'&').replace(/&quot;/g,'"').trim();
async function run([d,o]){
  const f=`data/raw/${d}.json`;const s=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):{d,origin:o,kind,page:0,items:[]};if(s.done)return;delete s.error;
  try{
    if(kind==='shopify'&&!s.meta){try{const{j}=await J(o+'/meta.json');s.meta={name:j.name,city:j.city,province:j.province,country:j.country,currency:j.currency,desc:j.description,count:j.published_products_count,myshopify:j.myshopify_domain}}catch(e){s.meta={err:e.message}}}
    if(kind==='shopify'&&s.meta.country&&s.meta.country!=='IN'){s.done=true;s.foreign=true}
    while(!s.done&&Date.now()<END-6000){const p=s.page+1;
      if(kind==='shopify'){const{j}=await J(`${o}/products.json?limit=250&page=${p}`);const a=j.products;
        for(const x of a){const v=x.variants||[];const pr=v.map(y=>+y.price).filter(y=>y>0);s.items.push({n:x.title,t:x.product_type,g:(Array.isArray(x.tags)?x.tags.join(','):x.tags||'').slice(0,160),v:x.vendor,u:'/products/'+x.handle,p:pr.length?Math.min(...pr):0,a:v.some(y=>y.available)?1:0})}
        s.page=p;if(!a.length||p>=100)s.done=true
      }else{const{h,j}=await J(`${o}/wp-json/wc/store/v1/products?per_page=100&page=${p}`);
        for(const x of j)s.items.push({n:strip(x.name),t:(x.categories||[]).map(c=>strip(c.name)).join(' > '),g:(x.tags||[]).map(c=>c.name).join(',').slice(0,160),v:'',u:x.permalink.replace(o,''),p:x.prices?+x.prices.price/10**x.prices.currency_minor_unit:0,c:x.prices?.currency_code,a:x.is_in_stock?1:0});
        s.total=+h.get('x-wp-total');s.page=p;if(j.length<100)s.done=true}
    }}catch(e){s.error=e.message}
  fs.writeFileSync(f,JSON.stringify(s))}
await Promise.all(Array(5).fill().map(async()=>{while(sites.length&&Date.now()<END-6000)await run(sites.shift())}));process.exit(0)
