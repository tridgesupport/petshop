// Probe candidate domains: alive? pet-related? India? which platform?
import fs from 'fs';
const F=process.argv[2]||'scripts/candidates.txt';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36';
const ds=[...new Set(fs.readFileSync(F,'utf8').split(/\s+/).filter(Boolean))];
const out={};
const get=async(u,ms=15000)=>{const r=await fetch(u,{headers:{'user-agent':UA,'accept':'text/html,application/json;q=0.9,*/*;q=0.8','accept-language':'en-IN'},signal:AbortSignal.timeout(ms)});return{status:r.status,url:r.url,h:Object.fromEntries(r.headers),t:await r.text()}};
async function one(d){
  let r,err; for(const u of [`https://${d}/`,`https://www.${d}/`]){try{r=await get(u);if(r.status<400)break}catch(e){err=e.cause?.code||e.name}}
  if(!r)return{err};
  const t=r.t,o={status:r.status,url:r.url};
  o.title=(t.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'').trim().slice(0,110);
  o.pet=(t.match(/\b(pets?|dogs?|cats?|aquarium|birds?|puppy|kitten)\b/gi)||[]).length;
  o.india=(t.match(/₹|\bINR\b|Rs\.|\+91|\bIndia\b|\.in\b/g)||[]).length;
  o.shopSig=[/cdn\.shopify\.com|\/cdn\/shop\//.test(t)&&'cdn',/Shopify\.(shop|theme)/.test(t)&&'js',(r.h['x-shopid']||r.h['x-shopify-stage']||/shopify/i.test(r.h['powered-by']||''))&&'header'].filter(Boolean);
  o.plat=/woocommerce/i.test(t)?'WooCommerce':/wp-content/.test(t)?'WordPress':/Magento_|\/static\/version|Mage\.Cookies/.test(t)?'Magento':/wixstatic/.test(t)?'Wix':/_next\//.test(t)?'Next.js (custom)':/dukaan/i.test(t)?'Dukaan':/squarespace/i.test(t)?'Squarespace':/opencart|route=product/i.test(t)?'OpenCart':/zohocommerce|zohostatic/i.test(t)?'Zoho':'';
  o.len=t.length;
  try{const p=await get(new URL('/products.json?limit=1',r.url).href);const j=JSON.parse(p.t);o.pjson=Array.isArray(j.products)?j.products.length:null}catch{}
  return o}
const q=ds.filter(d=>!out[d]);
await Promise.all(Array(8).fill().map(async()=>{while(q.length){const d=q.shift();out[d]=await one(d).catch(e=>({err:String(e)}))}}));
fs.writeFileSync((process.argv[3]||'data/probe.json'),JSON.stringify(out,null,1));
for(const d of ds){const o=out[d];if(!o.err&&o.status)console.log([d,o.status,o.url.replace(/^https?:\/\/(www\.)?/,'').slice(0,40),'p'+o.pet,'i'+o.india,o.shopSig.join('+')||'-',o.pjson??'-',o.plat,o.len,o.title.slice(0,70).replace(/\s+/g,' ')].join('|'))}
process.exit(0)
