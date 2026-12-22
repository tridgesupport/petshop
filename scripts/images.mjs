// Product image links for feed stores, saved as {path: image}. Resumable: run again until "left 0".
import fs from 'fs';const END=Date.now()+70000;const UA={'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',accept:'application/json'};
fs.mkdirSync('data/img',{recursive:true});
const J=async u=>{for(let i=0;i<4;i++){const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(30000)});if(r.status===429||r.status===430){await new Promise(z=>setTimeout(z,3000*(i+1)));continue}if(!r.ok)throw Error('HTTP '+r.status);return JSON.parse(await r.text())}throw Error('rate-limited')};
const q=fs.readdirSync('data/raw').map(f=>JSON.parse(fs.readFileSync('data/raw/'+f))).filter(s=>!s.foreign&&/shopify|woo/.test(s.kind)&&s.items.length).sort((a,b)=>b.items.length-a.items.length).map(s=>({d:s.d,o:s.origin,k:s.kind,n:s.items.length}));let left=0;
await Promise.all(Array(6).fill().map(async()=>{while(q.length){const s=q.shift(),f=`data/img/${s.d}.json`;const st=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):{page:0,m:{}};if(st.done)continue;
 try{while(!st.done&&Date.now()<END){const p=st.page+1;
  if(s.k==='shopify'){const a=(await J(`${s.o}/products.json?limit=250&page=${p}`)).products;for(const x of a)st.m['/products/'+x.handle]=x.images?.[0]?.src||'';if(!a.length||p>=100)st.done=1}
  else{const a=await J(`${s.o}/wp-json/wc/store/v1/products?per_page=100&page=${p}`);for(const x of a)st.m[x.permalink.replace(s.o,'')]=x.images?.[0]?.thumbnail||x.images?.[0]?.src||'';if(a.length<100)st.done=1}st.page=p}}catch(e){console.log(s.d,e.message)}
 fs.writeFileSync(f,JSON.stringify(st));if(!st.done){left++;console.log('unfinished',s.d,Object.keys(st.m).length+'/'+s.n)}}}));console.log('left',left);process.exit(0)
