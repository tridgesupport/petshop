// PetIndiaOnline: images for products whose category page did not show one, read from the product page. Resumable; rebuild afterwards.
import fs from 'fs';const END=Date.now()+90000,UA={'user-agent':'Mozilla/5.0 Chrome/131'};let P;new Function('PET',fs.readFileSync('site/data/petindiaonline.com.js','utf8'))({load:(d,x)=>P=x.p});
const f='data/pages/petindiaonline.com.json',m=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):{};const q=P.filter(r=>!r[6]&&!m[r[3]]).map(r=>r[3]);
await Promise.all(Array(6).fill().map(async()=>{while(q.length&&Date.now()<END){const u=q.shift();try{const r=await fetch('https://petindiaonline.com'+u,{headers:UA,signal:AbortSignal.timeout(20000)});if(r.ok)m[u]=[(await r.text()).match(/https:[^"')]+upload_product\/[^"')]+/)?.[0]||'',0]}catch{}}}));
fs.writeFileSync(f,JSON.stringify(m));console.log('pio',Object.values(m).filter(x=>x[0]).length,'left',q.length);process.exit(0)
