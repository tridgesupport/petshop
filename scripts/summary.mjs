// Builds site/data/summary.js, the figures behind the Summary tab, from site/data (made by build.mjs).
// Run: node scripts/summary.mjs   (npm run build-data runs it after build.mjs)
import fs from 'fs';
globalThis.window = {};
(0, eval)(fs.readFileSync('site/data/index.js', 'utf8'));
const D = window.PET_DATA, o = {};
globalThis.PET = { load: (d, x) => (o[d] = x) };
for (const s of D.sites) if (s.n) (0, eval)(fs.readFileSync(`site/data/${s.d}.js`, 'utf8'));

// price stats over prices above 0; median of an even count is the mean of the middle two
const stats = list => {
  const p = list.filter(x => x > 0).sort((a, b) => a - b), k = p.length;
  if (!k) return { priced: 0 };
  const q = f => { const i = (k - 1) * f, lo = Math.floor(i); return Math.round(p[lo] + (p[Math.ceil(i)] - p[lo]) * (i - lo)) };
  return { priced: k, min: p[0], p25: q(0.25), med: q(0.5), mean: Math.round(p.reduce((a, b) => a + b, 0) / k), p75: q(0.75), max: p[k - 1] };
};
const PETNAME = { D: 'Dog', C: 'Cat', F: 'Fish', B: 'Bird', S: 'Small pets' };
const group = p => !p ? 'Pet not stated' : p.length === 1 ? PETNAME[p] : p === 'DC' ? 'Dog & cat' : 'Several pets';
const BANDS = [[0, 250, 'Under ₹250'], [250, 500, '₹250 to ₹499'], [500, 1000, '₹500 to ₹999'], [1000, 2500, '₹1,000 to ₹2,499'], [2500, 5000, '₹2,500 to ₹4,999'], [5000, 10000, '₹5,000 to ₹9,999'], [10000, Infinity, '₹10,000 and over']];

// one row per product: [domain, category, price, pets, in stock, maker]
const P = [];
for (const s of D.sites) if (s.n) for (const r of o[s.d].p) P.push([s.d, D.cats[r[1]], r[2] || 0, r[4], !!r[5], r[7] < 0 ? '' : o[s.d].m[r[7]].replace(/\s+/g, ' ').trim()]);

const groupBy = (rows, key) => { const m = new Map(); for (const r of rows) { const k = key(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r) } return m };
const base = rows => ({ n: rows.length, sites: new Set(rows.map(r => r[0])).size, inStock: rows.filter(r => r[4]).length, ...stats(rows.map(r => r[2])) });
const desc = (a, b) => b.n - a.n;

const cats = [...groupBy(P, r => r[1])].map(([k, rows]) => ({ k, ...base(rows),
  sub: [...groupBy(rows, r => group(r[3]))].map(([g, x]) => ({ k: g, ...base(x) })).sort(desc) }))
  .sort((a, b) => (a.k === 'Other') - (b.k === 'Other') || desc(a, b));

// a product for dogs and cats counts once under each
const pets = Object.entries(PETNAME).map(([l, k]) => ({ k, ...base(P.filter(r => r[3].includes(l))) }));
pets.push({ k: 'Pet not stated', ...base(P.filter(r => !r[3])) });

const sites = [...groupBy(P, r => r[0])].map(([d, rows]) => {
  const c = groupBy(rows, r => r[1]), top = [...c].filter(x => x[0] !== 'Other').sort((a, b) => b[1].length - a[1].length)[0];
  return { d, ...base(rows), cats: c.size, top: top ? top[0] : 'Other', makers: new Set(rows.map(r => r[5].toLowerCase()).filter(Boolean)).size };
}).sort(desc);

// makers grouped without regard to case; the most used spelling is shown
const mk = groupBy(P.filter(r => r[5]), r => r[5].toLowerCase());
const makers = [...mk].map(([, rows]) => {
  const names = groupBy(rows, r => r[5]);
  return { k: [...names].sort((a, b) => b[1].length - a[1].length)[0][0], ...base(rows) };
}).sort(desc);

const byDomain = Object.fromEntries(D.sites.map(s => [s.d, s]));
const cities = [...groupBy(P, r => byDomain[r[0]].city || 'Not listed')].map(([k, rows]) => ({ k, ...base(rows) })).sort(desc);
const platforms = [...groupBy(P, r => byDomain[r[0]].shop ? 'Shopify' : 'Not Shopify')].map(([k, rows]) => ({ k, ...base(rows) })).sort(desc);
const prices = P.map(r => r[2]).filter(x => x > 0);
const bands = BANDS.map(([lo, hi, k]) => [k, prices.filter(x => x >= lo && x < hi).length]);

const S = { date: D.date, total: P.length, inStock: P.filter(r => r[4]).length, withMaker: P.filter(r => r[5]).length,
  price: stats(prices), bands, cats, pets, sites, makers, cities, platforms };
fs.writeFileSync('site/data/summary.js', 'window.PET_SUMMARY=' + JSON.stringify(S) + ';\n');
console.log(`summary.js: ${S.total} products, ${sites.length} websites, ${makers.length} makers, ${cats.length} categories, median price ₹${S.price.med}`);
