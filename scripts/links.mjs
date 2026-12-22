// Pull outbound domains out of listicle pages, to discover more pet sites
const L=process.argv.slice(2);const all={};
await Promise.all(L.map(async u=>{try{const t=await(await fetch(u,{headers:{'user-agent':'Mozilla/5.0 Chrome/131'},signal:AbortSignal.timeout(25000)})).text();const h=new URL(u).host;for(const m of t.matchAll(/href=["'](https?:\/\/[^"'\/?#]+)/g)){const d=new URL(m[1]).host.replace(/^www\./,'');if(!h.includes(d))(all[d]??=new Set).add(h)}}catch(e){console.log('ERR',u,e.name)}}));
console.log(Object.keys(all).join(' '));
