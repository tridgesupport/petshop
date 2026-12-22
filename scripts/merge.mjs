import fs from 'fs';const m={};for(const f of fs.readdirSync('data/keep').sort()){const j=JSON.parse(fs.readFileSync('data/keep/'+f));for(const d in j)if(!m[d]||m[d].err||m[d].status>=400||(!j[d].err&&j[d].status<400))m[d]=j[d]}
fs.writeFileSync('data/probe.json',JSON.stringify(m,null,1));
const e=Object.entries(m);const ok=e.filter(([d,o])=>!o.err&&o.status<400&&o.pet>3);
console.log('SHOPIFY',ok.filter(([,o])=>o.shopSig.length).map(([d,o])=>`${d}(p${o.pet} i${o.india}${o.pjson==null?' NOJSON':''})`).join(' '));
console.log('\nOTHER');for(const[d,o]of ok.filter(([,o])=>!o.shopSig.length))console.log(d,'p'+o.pet,'i'+o.india,o.plat,o.title.slice(0,50));
console.log('\nFAIL',e.filter(([d,o])=>o.err).map(([d,o])=>d+':'+o.err.slice(0,9)).join(' '));
console.log('\n4xx',e.filter(([d,o])=>o.status>=400).map(([d,o])=>d+':'+o.status).join(' '));
