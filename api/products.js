// Search and filter products. q=words b=website c=city k=category p=pet letter o=lo|hi|az offset limit
import { db, guard, json } from './_db.js';

const ORDER = { lo: 'p.price asc nulls last, p.id', hi: 'p.price desc nulls last, p.id', az: 'lower(p.name), p.id' };
const int = (v, min, max, fallback) => {
  const n = Number.parseInt(v, 10);
  return Number.isNaN(n) ? fallback : Math.min(max, Math.max(min, n));
};

export const GET = guard(async request => {
  const g = new URL(request.url).searchParams;
  const where = [], args = [];
  const add = (text, value) => { args.push(value); where.push(text.replace('?', '$' + args.length)); };
  for (const w of (g.get('q') || '').slice(0, 200).toLowerCase().split(/\s+/).filter(Boolean).slice(0, 10))
    add('p.search like ?', '%' + w.replace(/[\\%_]/g, '\\$&') + '%');
  if (g.get('b')) add('p.domain = ?', g.get('b'));
  if (g.get('c')) add('p.domain in (select domain from sites where city = ?)', g.get('c'));
  if (g.get('k')) add('p.category = ?', g.get('k'));
  if (/^[DCFBS]$/.test(g.get('p') || '')) add('strpos(p.pets, ?) > 0', g.get('p'));
  const cond = where.length ? 'where ' + where.join(' and ') : '';
  const limit = int(g.get('limit'), 1, 5000, 60), offset = int(g.get('offset'), 0, 1e6, 0);
  const sql = db();
  const [rows, [{ total }]] = await Promise.all([
    sql.query(
      `select p.name, p.category, p.price, p.path, p.in_stock, p.image, p.maker, p.domain
       from products p ${cond} order by ${ORDER[g.get('o')] || 'p.id'} limit ${limit} offset ${offset}`, args),
    sql.query(`select count(*)::int total from products p ${cond}`, args),
  ]);
  return json({ total, rows: rows.map(r => [r.name, r.category, r.price || 0, r.path, r.in_stock, r.image, r.maker, r.domain]) });
});
