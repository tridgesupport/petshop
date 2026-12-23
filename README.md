# Indian pet products and services

Live: https://petshop-6uyq.vercel.app. Vercel serves the `site` folder and the `/api` functions, which read a Neon Postgres database.

## Setup
- `npm install`, then copy `.env.example` to `.env` and set `DATABASE_URL`. `.env` is never committed. Vercel needs the same `DATABASE_URL` under Settings > Environment Variables.
- `npm run dev` runs the site with the database at http://localhost:3000.
- `npm run load-db` replaces the database contents with `site/data`. Run it after every build.
- If the database cannot be reached, or `site/index.html` is opened by double-click, the page uses the copy in `site/data`. `<html data-source>` says which is in use.

## Data
- `data/services.txt`: services per website, one line each. Edit by hand.
- `data/raw/`: full catalogues as read from each store on 22 Dec 2026 (food still included).
- `data/service_links.txt`: the page each service opens. Edit by hand. A service renamed in `services.txt` must be renamed here too.
- `data/cities.txt`: cities for stores that do not publish one in their feed. Edit by hand.
- `data/img/`, `data/pages/`: image links, and prices read from product pages.
- `scripts/build.mjs`: removes food, keeps only genuine services, sorts products into categories, writes `site/data/`. Run `node scripts/build.mjs` after any edit.
- `scripts/summary.mjs`: works out the figures on the Summary tab and writes `site/data/summary.js`. `npm run build-data` runs it after `build.mjs`; if you run `build.mjs` on its own, run `node scripts/summary.mjs` too.
- To refresh products: delete `data/raw/<website>.json`, run `node scripts/extract.mjs shopify 0 1` and/or `node scripts/extract.mjs woo 0 1` (repeat until nothing is left), then build.
- To refresh images: delete `data/img/<website>.json`, run `node scripts/images.mjs` (feed stores) or `node scripts/images_pages.mjs <website>` (stores without a feed; delete its `data/pages` file first), then build. `node scripts/check_images.mjs` tests sample images from every store.

Shopify check: a site counts as Shopify when its page carries Shopify code and Shopify response headers.
