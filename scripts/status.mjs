import fs from 'fs';let n=0;const L=[];for(const f of fs.readdirSync('data/raw')){const s=JSON.parse(fs.readFileSync('data/raw/'+f));n+=s.items.length;L.push(s)}
console.log('sites',L.length,'items',n,'done',L.filter(s=>s.done).length);
console.log('FOREIGN',L.filter(s=>s.foreign).map(s=>s.d+':'+s.meta.country).join(' '));
console.log('NOMETA',L.filter(s=>s.kind=='shopify'&&!s.meta?.country).map(s=>s.d+':'+s.meta?.err).join(' '));
console.log('ERR',L.filter(s=>s.error).map(s=>s.d+':'+s.error+':'+s.items.length).join(' '));
console.log('PARTIAL',L.filter(s=>!s.done&&!s.error).map(s=>s.d+':'+s.items.length).join(' '));
console.log('COUNTS',L.filter(s=>s.done&&!s.foreign).sort((a,b)=>b.items.length-a.items.length).map(s=>s.d+':'+s.items.length+(s.meta?.count?'/'+s.meta.count:s.total?'/'+s.total:'')).join(' '));
