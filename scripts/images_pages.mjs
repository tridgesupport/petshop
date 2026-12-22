// Image and price for stores without a product feed: opens each product page once and saves {path:[image,price]}.
// usage: images_pages.mjs <domain> [minutes]. Resumable. Stops by itself if the store starts refusing requests.
import fs from 'fs';const [,,d,min=9]=process.argv;const END=Date.now()+min*60000;const UA={'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'};
const meta=(t,p)=>t.match(new RegExp(`<meta[^>]*(?:property|name|itemprop)="${p}"[^>]*content="([^"]+)"`,'i'))?.[1]||t.match(new RegExp(`<meta[^>]*content="([^"]+)"[^>]*(?:property|name|itemprop)="${p}"`,'i'))?.[1]||'';
const ldi=t=>t.match(/"@type"\s*:\s*"Product"[\s\S]{0,3000}?"image"\s*:\s*\[?\s*(?:\{[^}]*?"url"\s*:\s*)?"([^"]+)"/)?.[1]?.replace(/\\\//g,'/')||'';
const num=s=>Math.round(parseFloat(String(s||'').replace(/,/g,'')))||0;
fs.mkdirSync('data/pages',{recursive:true});const f=`data/pages/${d}.json`;const m=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):{};
let L;new Function('PET',fs.readFileSync(`site/data/${d}.js`,'utf8'))({load:(x,y)=>L=y.p});const o=new URL(fs.readFileSync(`data/sitemap_${d}.txt`,'utf8').split('\n')[0]).origin;
const fix=u=>d==='furrlovers.com'?u.replace('/product/','/shop-single/'):u;const q=L.map(x=>fix(x[3])).filter(u=>!m[u]);let bad=0,row=0;
const save=()=>fs.writeFileSync(f,JSON.stringify(m));const t0=setInterval(save,15000);
await Promise.all(Array(4).fill().map(async()=>{while(q.length&&Date.now()<END&&row<25){const u=q.shift();try{const r=await fetch(o+u,{headers:UA,signal:AbortSignal.timeout(25000)});if(!r.ok){if(r.status===404)m[u]=['',0];else{bad++;row++;await new Promise(z=>setTimeout(z,3000))}continue}row=0;const t=await r.text();
 let i=ldi(t)||meta(t,'og:image');if(d==='pupkart.com'){const id=u.match(/\/(\d+)\/?$/)?.[1];const x=t.match(new RegExp(`pupProducts/pr${id}_\\d+_(?:small|large)\\.\\w+`))?.[0];i=x?'https://www.pupkart.com/'+x:''}if(d==='furrlovers.com')i=t.match(/https:\/\/www\.furrlovers\.com\/public\/uploads\/products\/[^"' )]+/)?.[0]||'';
 m[u]=[i.replace(/&amp;/g,'&'),num(t.match(/"offers"[\s\S]{0,400}?"(?:low)?price"\s*:\s*"?([\d.,]+)/i)?.[1]||meta(t,'(?:product|og):price:amount')||meta(t,'price'))]}catch{bad++}}}));
clearInterval(t0);save();const v=Object.values(m);console.log(d,'pages',v.length,'/',L.length,'image',v.filter(x=>x[0]).length,'price',v.filter(x=>x[1]).length,'errors',bad,row>=25?'STOPPED: store refuses':'');process.exit(0)
