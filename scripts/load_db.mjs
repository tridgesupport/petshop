// Loads site/data (made by build.mjs) into Neon. Builds new tables first and swaps them in one step, so the live site never sees half a load.
// Run: npm run load-db   (needs DATABASE_URL in .env)
import fs from 'fs';import{neon}from'@neondatabase/serverless';
if(!process.env.DATABASE_URL)throw Error('DATABASE_URL is missing. Add it to .env');
const sql=neon(process.env.DATABASE_URL);
globalThis.window={};(0,eval)(fs.readFileSync('site/data/index.js','utf8'));const D=window.PET_DATA;const o={};globalThis.PET={load:(d,x)=>o[d]=x};
for(const s of D.sites)if(s.n)(0,eval)(fs.readFileSync(`site/data/${s.d}.js`,'utf8'));
await sql.transaction([
  sql`create extension if not exists pg_trgm`,
  sql`drop table if exists products_new, services_new, sites_new, meta_new`,
  sql`create table meta_new(key text primary key, value jsonb not null)`,
  sql`create table sites_new(domain text primary key, ord int not null, name text not null, url text not null, shopify boolean not null, platform text not null, city text not null, product_count int not null, category_counts jsonb not null, food_removed int not null, partial boolean not null, no_prices boolean not null)`,
  sql`create table services_new(id int primary key, domain text not null references sites_new, name text not null, price int, url text not null, listed_price boolean not null)`,
  sql`create table products_new(id int primary key, domain text not null references sites_new, name text not null, category text not null, price int, path text not null, pets text not null, in_stock boolean not null, image text not null, maker text not null, search text not null)`]);
await sql.query(`insert into meta_new select key,value from jsonb_each($1::jsonb)`,[JSON.stringify({date:D.date,cats:D.cats,foodOnly:D.foodOnly,blocked:D.blocked})]);
await sql.query(`insert into sites_new select * from jsonb_to_recordset($1::jsonb) as x(domain text,ord int,name text,url text,shopify boolean,platform text,city text,product_count int,category_counts jsonb,food_removed int,partial boolean,no_prices boolean)`,
  [JSON.stringify(D.sites.map((s,i)=>({domain:s.d,ord:i,name:s.name,url:s.url,shopify:s.shop,platform:s.plat,city:s.city,product_count:s.n,category_counts:s.c,food_removed:s.food,partial:!!s.pt,no_prices:!!s.np})))]);
const sv=D.sites.flatMap(s=>[...s.s.map(x=>({domain:s.d,name:x[0],price:null,url:x[1],listed_price:false})),...s.sp.map(x=>({domain:s.d,name:x[0],price:x[1]||null,url:x[2],listed_price:true}))]).map((x,id)=>({id,...x}));
await sql.query(`insert into services_new select * from jsonb_to_recordset($1::jsonb) as x(id int,domain text,name text,price int,url text,listed_price boolean)`,[JSON.stringify(sv)]);
// products numbered store by store in turn, so the default order mixes the stores
const P=[],A=D.sites.filter(s=>s.n).map(s=>[s,o[s.d]]);for(let i=0,go=1;go;i++){go=0;for(const[s,x]of A){const r=x.p[i];if(!r)continue;go=1;const k=r[6].indexOf('/'),maker=r[7]<0?'':x.m[r[7]];
  P.push({id:P.length,domain:s.d,name:r[0],category:D.cats[r[1]],price:r[2]||null,path:r[3],pets:r[4],in_stock:!!r[5],image:r[6]?x.i[r[6].slice(0,k)]+r[6].slice(k+1):'',maker,search:(r[0]+' '+maker+' '+s.name).toLowerCase()})}}
const q=[];for(let i=0;i<P.length;i+=2500)q.push(P.slice(i,i+2500));let n=0;
await Promise.all(Array(5).fill().map(async()=>{while(q.length){const b=q.shift();await sql.query(`insert into products_new select * from jsonb_to_recordset($1::jsonb) as x(id int,domain text,name text,category text,price int,path text,pets text,in_stock boolean,image text,maker text,search text)`,[JSON.stringify(b)]);n+=b.length}}));
await sql`create index on products_new using gin(search gin_trgm_ops)`;
await sql.transaction([sql`create index on products_new(domain,id)`,sql`create index on products_new(category,id)`,sql`create index on products_new(price)`,
  sql`drop table if exists products, services, sites, meta`,sql`alter table meta_new rename to meta`,sql`alter table sites_new rename to sites`,sql`alter table services_new rename to services`,sql`alter table products_new rename to products`]);
await sql`analyze products`;
const [c]=await sql`select (select count(*)::int from products) products,(select count(*)::int from services) services,(select count(*)::int from sites) sites,pg_size_pretty(pg_database_size(current_database())) size`;
console.log('expected',P.length,sv.length,D.sites.length,'| in database',c);
