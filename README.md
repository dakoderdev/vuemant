# Vuement

Storefront for a fictional luxury lighting brand, built with Next.js, React, Tailwind CSS and hand-written WebGL2 scenes.

The homepage, collections, product pages, search and cart are in place. Products and carts live in Shopify, which also hosts the checkout. See [PRODUCT.md](PRODUCT.md) for the product brief, architecture and phases.

## Development

```sh
npm install
npm run dev
```

First create `.env.local` with the details from Shopify's Headless channel:

```sh
SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_STOREFRONT_PRIVATE_TOKEN=your-private-access-token
```

Then open http://localhost:3000.

`npm run build` makes a production build, and `npm start` serves it.

## Structure

- `app/`: routes, metadata and global styles
- `components/`: page sections and shared interface
- `components/fluted-glass/`: the hero's WebGL scene
- `components/light-relief/`: the About section's WebGL scene
- `lib/shopify/`: Storefront API queries and cart changes, returning the site's own types
- `public/`: images
