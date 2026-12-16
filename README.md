# Ethereal Sofas

A furniture storefront built for **Caltech CS 132, Web Development (Spring 2022)**. Browse 15 products, filter by color, open product details, edit a cart, read the FAQ, and try the feedback and loyalty forms.

**[Try the live storefront](https://ndalia.github.io/ethereal-sofas/)**

The live demo keeps its cart in your browser. Feedback and loyalty forms confirm the demo interaction without saving or sending your information.

![Ethereal Sofas catalog](docs/storefront.png)

## Run locally

With Node.js 20 or newer:

```sh
npm ci
npm start
```

Open <http://127.0.0.1:8000>. The server binds to localhost. Forms and the shared demo cart write to `.data/`, which starts from blank fixtures. Use sample values when trying the forms. Set `PORT` to change the local port.

Run `npm test` for catalog, cart, and input regression checks. See [API documentation](APIDOC.md) for the original endpoints.

The UI uses HTML, CSS, and browser JavaScript. Express serves product data and stores demo state in JSON files. The project demonstrates the shopping flow through cart management.

## Build the browser edition

Run `node scripts/build-web.js` to assemble the static site in `build-web/`. GitHub Pages serves those files from the `gh-pages` branch.

## Credits

Original CS 132 project by Neha Dalia. The restored copy uses new illustrative sofa images in place of the original retailer photographs.
