// Everything except products: websites, their services, categories, and the lists shown on the Websites tab.
import { db, guard, json } from './_db.js';

export const GET = guard(async () => {
  const sql = db();
  const [meta, sites, services] = await Promise.all([
    sql`select key, value from meta`,
    sql`select * from sites order by ord`,
    sql`select domain, name, price, url, listed_price from services order by id`,
  ]);
  const m = Object.fromEntries(meta.map(r => [r.key, r.value]));
  const by = {};
  for (const s of sites)
    by[s.domain] = {
      d: s.domain, name: s.name, url: s.url, shop: s.shopify, plat: s.platform, city: s.city, n: s.product_count,
      c: s.category_counts, food: s.food_removed, pt: s.partial, np: s.no_prices, s: [], sp: [],
    };
  for (const v of services)
    v.listed_price ? by[v.domain].sp.push([v.name, v.price || 0, v.url]) : by[v.domain].s.push([v.name, v.url]);
  return json({ ...m, sites: Object.values(by) });
});
