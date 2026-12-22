# Indian pet products and services

Open `site/index.html` (double-click). No server needed. To put it online, upload the whole `site` folder.

- `data/services.txt`: services per website, one line each. Edit by hand.
- `data/raw/`: full catalogues as read from each store on 22 Dec 2026 (food still included).
- `data/service_links.txt`: the page each service opens. Edit by hand. A service renamed in `services.txt` must be renamed here too.
- `data/cities.txt`: cities for stores that do not publish one in their feed. Edit by hand.
- `data/img/`, `data/pages/`: image links, and prices read from product pages.
- `scripts/build.mjs`: removes food, keeps only genuine services, sorts products into categories, writes `site/data/`. Run `node scripts/build.mjs` after any edit.
- To refresh products: delete `data/raw/<website>.json`, run `node scripts/extract.mjs shopify 0 1` and/or `node scripts/extract.mjs woo 0 1` (repeat until nothing is left), then build.
- To refresh images: delete `data/img/<website>.json`, run `node scripts/images.mjs` (feed stores) or `node scripts/images_pages.mjs <website>` (stores without a feed; delete its `data/pages` file first), then build. `node scripts/check_images.mjs` tests sample images from every store.

Shopify check: a site counts as Shopify when its page carries Shopify code and Shopify response headers.
