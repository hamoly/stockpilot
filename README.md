# StockPilot

A Vue 3 website for an inventory tool for small online stores. It shows what to stock, when to reorder and where money is stuck.

**See it live:** [hamoly-stockpilot.netlify.app](https://hamoly-stockpilot.netlify.app)

![The StockPilot home page on a computer and on a phone](docs/stockpilot.png)

The store is a sample, the prices and contact details are examples, and checkout isn't connected.

## What's in it

- **Home:** a shelf of boxes shows which stock sells and which is stuck.
- **Inventory:** a canvas chart of stock on hand, units sold, stock value and turnover, with the reorder point and a forecast.
- **Suppliers:** product search on a public API, with loading, empty and error states.
- **Plans:** a cart that stays saved in the browser.

Built with Vue 3 (Composition API), Vue Router, Vite, Sass and Vitest.

## How it was made

The idea and direction are Muhammad Muhammad's. The code was written with Claude, an AI coding agent, which is why the first commits carry its name.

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
| Catalogue and example prices | `src/data/offers.js` |
| Cart totals and quantities | `src/composables/useCart.js` |
| Cart in `localStorage` | `src/services/cartStorage.js` |
| Contact details (placeholders) | `src/data/company.js` |

The Inventory page uses a made-up store. The Suppliers page uses practice data from [DummyJSON](https://dummyjson.com/), a free API that needs no key.

## Deploy it

Import the repository in Netlify. The settings are in `netlify.toml`, including the rule that lets every page reload without a 404.
