// Collect service evidence: links + headings that mention a pet service, for every live site
import fs from 'fs';
const P=JSON.parse(fs.readFileSync('data/probe.json'));const UA={'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'};
const K=/groom|\bspa\b|boarding|day ?care|hostel|train(ing|er)|walk(ing|er)|sitting|sitter|consult|clinic|hospital|vaccin|surger|diagnos|lab test|relocat|transport|taxi|crematio|funeral|burial|adopt|insur|photo|swimm|physio|dental|mating|breeding|passport|microchip|dna test|home visit|vet at|maintenance|aquascap.*service|installation|birthday|party|cafe|academy|ambulance|x-?ray|ultrasound|service/i;
const clean=s=>s.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&[#\w]+;/g,' ').replace(/\s+/g,' ').trim();
const ds=Object.entries(P).filter(([d,o])=>!o.err&&o.status<400&&o.pet>3);const out={};
await Promise.all(Array(24).fill().map(async()=>{while(ds.length){const[d,o]=ds.shift();try{const t=(await(await fetch(o.url,{headers:UA,signal:AbortSignal.timeout(20000)})).text()).replace(/<(script|style)[\s\S]*?<\/\1>/gi,'');const L={};
 for(const m of t.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){const x=clean(m[2]).slice(0,60);if(/\/(products?|collections|product-category|blogs?|shop|item)\//i.test(m[1]))continue;if(K.test(x+' '+m[1]))L[m[1]]=x}
 const H=[...new Set([...t.matchAll(/<h[1-5][^>]*>([\s\S]*?)<\/h[1-5]>/gi)].map(m=>clean(m[1])).filter(x=>x.length<80&&K.test(x)))];
 const desc=t.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)/i)?.[1]||'';
 out[d]={L,H,desc:clean(desc).slice(0,260)}}catch(e){out[d]={err:e.name}}}}));
fs.writeFileSync('data/services_raw.json',JSON.stringify(out,null,1));console.log('services scanned',Object.keys(out).length,'err',Object.entries(out).filter(([,o])=>o.err).map(e=>e[0]).join(' '));process.exit(0)
