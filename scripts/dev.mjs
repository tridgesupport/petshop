// Runs the site and its /api the way Vercel does. Start with: npm run dev
import http from 'http';import fs from 'fs';import path from 'path';
const root=path.resolve('site'),T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8'},port=process.env.PORT||3000;
http.createServer(async(q,s)=>{const u=new URL(q.url,'http://localhost:'+port);const m=u.pathname.match(/^\/api\/(meta|products)$/);
  if(m){const r=await(await import('../api/'+m[1]+'.js')).GET(new Request(u));s.writeHead(r.status,{'content-type':r.headers.get('content-type')});return s.end(await r.text())}
  const f=path.join(root,u.pathname==='/'?'index.html':decodeURIComponent(u.pathname));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end('Not found')}
  s.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)}).listen(port,()=>console.log('http://localhost:'+port));
