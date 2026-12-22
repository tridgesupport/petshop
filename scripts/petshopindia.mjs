// PetShopIndia: walk every category page (32 products a page), resumable
import fs from 'fs';const UA={'user-agent':'Mozilla/5.0 Chrome/131'};const END=Date.now()+60000;const B='https://petshopindia.com/index.php?route=product/category&language=en-gb&path=';
const T=async u=>{for(let i=0;i<2;i++)try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(20000)});if(r.ok)return await r.text()}catch{}return''};
const cl=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#0?39;/g,"'").replace(/&[#\w]+;/g,' ').replace(/\s+/g,' ').trim();
const pf='data/psi_state.json';const st=fs.existsSync(pf)?JSON.parse(fs.readFileSync(pf)):{items:{},q:null,seen:[]};
if(!st.q){const h=await T('https://petshopindia.com/');const m={};for(const x of h.matchAll(/route=product\/category&amp;language=en-gb&amp;path=([\d_]+)"[^>]*>([\s\S]*?)<\/a>/g))m[x[1].split('_').pop()]=cl(x[2].replace(/<[^>]+>/g,' ')).slice(0,50);st.q=Object.entries(m).map(([k,c])=>[k,c,1])}
await Promise.all(Array(8).fill().map(async()=>{while(st.q.length&&Date.now()<END){const[k,c,p]=st.q.shift();const t=await T(B+k+'&page='+p);if(!t){st.q.push([k,c,p]);await new Promise(r=>setTimeout(r,1000));continue}
 for(const b of t.split(/class="[^"]*product-layout/).slice(1)){const m=b.match(/<a[^>]*product_id=(\d+)[^>]*title="([^"]+)"/);const pr=b.match(/₹\s*([\d,]+(?:\.\d+)?)/);if(m&&(!st.items[m[1]]||st.items[m[1]].n.endsWith('..')))st.items[m[1]]={n:cl(m[2]),u:'/index.php?route=product/product&product_id='+m[1],p:pr?+pr[1].replace(/,/g,''):0,t:c,g:'',v:'',a:1}}
 if(p===1){const n=+(t.match(/\((\d+) Pages?\)/)?.[1]||1);for(let i=2;i<=n;i++)st.q.push([k,c,i])}}}));
fs.writeFileSync(pf,JSON.stringify(st));fs.writeFileSync('data/raw/petshopindia.com.json',JSON.stringify({d:'petshopindia.com',origin:'https://petshopindia.com',kind:'crawl',done:!st.q.length,items:Object.values(st.items)}));
console.log('items',Object.keys(st.items).length,'pages left',st.q.length);process.exit(0)
