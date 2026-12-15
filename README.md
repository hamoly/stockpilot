# StockPilot website

The public website for StockPilot, an inventory intelligence product for small online stores. Built with Vite, Vue 3 and Sass.

## Run it

You need Node 22.12 or later.

```bash
npm install
npm run dev
```

`npm run lint` checks the code, `npm test` runs the tests and `npm run build` makes the production version in `dist/`.

## Where things are

| Part | Files |
| --- | --- |
| Page routes | `src/router/index.js` |
| Colours, spacing, breakpoints and the 12-column grid (Sass) | `src/styles/` |
| Canvas drawing | `src/utils/drawStockChart.js`, used by `src/components/StockChart.vue` |
| Stock calculations | `src/utils/inventory.js`, `src/utils/chartSeries.js` |
| Public API request, checks and errors | `src/services/supplierCatalogue.js`, `src/composables/useSupplierSearch.js` |
| Catalogue and prices | `src/data/offers.js` |
| Cart totals and quantities | `src/composables/useCart.js` |
| Cart in `localStorage` | `src/services/cartStorage.js` |
| Contact details (placeholders) | `src/data/company.js` |

The Inventory page uses a made-up store. The Suppliers page uses practice data from [DummyJSON](https://dummyjson.com/), a free API that needs no key.

## Deploy it

Import the repository in Netlify. The settings are in `netlify.toml`, including the rule that lets every page reload without a 404.
