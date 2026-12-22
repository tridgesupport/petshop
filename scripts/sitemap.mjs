// For stores without a product feed: list product URLs from the sitemap
import fs from 'fs';
const P=JSON.parse(fs.readFileSync('data/probe.json'));const UA={'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'};
const T=async(u,ms=20000)=>{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error(r.status);return r.text()};
const S='aquaclubonline.com aquariumsindia.com backwateraquatics.com cathouse.in anandapets.com cessnalifeline.com dogexpress.in karmakarkennel.in nappets.com plushpuppyindia.in cuddle-paws.in furrytailjoy.com beenaaquarium.com petshopindia.com pupkart.com furrlovers.com indiapetshop.com jawsnpaws.in furryfriends.in thepetstore.in kittyandthewoofgang.in petindiaonline.com petsemporium.in aquatikangels.com pawfectfoods.in tamedpets.com mylopaws.com store.sploot.space pawsitivepetcare.in talesoftails.in pawpetisserie.com woofyums.com tailsncoffee.com vosd.in jollypet.in pawrulz.com scoopyscrub.com monkoodog.com hempstrol.com bunnycart.com sagaraquarium.com barkbutler.in'.split(' ');
await Promise.all(S.map(async d=>{const o=P[d]?.url?new URL(P[d].url).origin:'https://'+d;const urls=new Set(),seen=new Set();const log=[];
  let q=[];try{q=[...(await T(o+'/robots.txt')).matchAll(/^sitemap:\s*(\S+)/gim)].map(m=>m[1])}catch(e){log.push('robots '+e.message)}
  q.push(o+'/sitemap.xml',o+'/product-sitemap.xml',o+'/wp-sitemap.xml',o+'/index.php?route=extension/feed/google_sitemap');
  while(q.length&&seen.size<40){const u=q.shift();if(seen.has(u))continue;seen.add(u);try{const t=await T(u);for(const m of t.matchAll(/<loc>\s*(?:<!\[CDATA\[)?([^<\]]+)/g)){const l=m[1].trim().replace(/&amp;/g,'&');/\.xml|sitemap/i.test(l)?q.push(l):urls.add(l)}}catch(e){log.push(e.message.slice(0,12))}}
  fs.writeFileSync('data/sitemap_'+d+'.txt',[...urls].join('\n'));
  const seg={};for(const u of urls){const p=u.replace(/^https?:\/\/[^/]+/,'').split('/')[1]||'';seg[p]=(seg[p]||0)+1}
  console.log(d,urls.size,Object.entries(seg).sort((a,b)=>b[1]-a[1]).slice(0,4).map(e=>e.join(':')).join(' '),urls.size?'':log.slice(0,3).join(','))}));process.exit(0)
