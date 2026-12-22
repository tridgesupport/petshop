// Domain filter over DNS-over-HTTPS: prints only the domains that have an A record
import fs from 'fs';
const ds=[...new Set(fs.readFileSync(process.argv[2],'utf8').split(/\s+/).filter(Boolean))];const ok=[];let err=0;
const q=async h=>{for(let i=0;i<3;i++){try{const j=await(await fetch('https://cloudflare-dns.com/dns-query?type=A&name='+h,{headers:{accept:'application/dns-json'},signal:AbortSignal.timeout(5000)})).json();return (j.Answer||[]).some(a=>a.type===1)}catch{}}err++;return false};
await Promise.all(Array(20).fill().map(async()=>{while(ds.length){const d=ds.shift();if(await q(d)||await q('www.'+d))ok.push(d)}}));
console.log(ok.sort().join('\n'));console.error('lookup errors',err);process.exit(0)
