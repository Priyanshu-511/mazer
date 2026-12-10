# ShopPulse Sales Dashboard (Customized Mazer Admin)

A customized, data-driven version of the open-source **Mazer** Bootstrap 5 admin dashboard template. Static demo widgets on the main dashboard have been replaced with a dynamic **Sales Overview** interface powered by an external JSON data source (`data.json`) and ES6 JavaScript.

---

## What Was Changed

| File | Purpose |
| --- | --- |
| `src/index.html` | Replaced hardcoded profile statistics, charts, and tables with data-bound mount containers (`#kpi-row`, `#chart-revenue`, `#region-list`, `#orders-body`, `#store-user`, `#store-name`, `#store-avatar`, `#top-customers`), added customer search (`#order-search`) and status filter (`#order-status`) controls, and wired local ApexCharts (`assets/extensions/apexcharts/apexcharts.min.js`) + `dashboard-data.js`. |
| `src/assets/static/data/data.json` | Structured JSON dataset containing store profile info, KPI cards, monthly revenue series, regional sales + sparkline trends, category breakdown, top customers, and recent orders. |
| `src/assets/static/js/pages/dashboard-data.js` | ES6 dashboard controller that fetches `data.json`, renders all cards/tables/charts via safe DOM APIs, and handles live filtering and error states. |

---

## Data Schema & Application Logic
---

## Customizations (ShopPulse Sales Dashboard)

This fork extends the Mazer dashboard into a **data-driven Sales Overview** powered by an external JSON file (`data.json`) and ES6 JavaScript.

### What Was Changed

| File | Purpose |
| --- | --- |
| `src/index.html` | Replaced static profile statistics, charts, and tables with dynamic mount containers (`#kpi-row`, `#chart-revenue`, `#region-list`, `#orders-body`, `#store-user`, `#store-name`, `#store-avatar`, `#top-customers`), added customer search (`#order-search`) and status filter (`#order-status`) controls, and wired local ApexCharts (`assets/extensions/apexcharts/apexcharts.min.js`) + `dashboard-data.js`. |
| `src/assets/static/data/data.json` | JSON dataset storing store profile metadata, KPI cards, monthly revenue series, regional sales + sparkline trends, category breakdown, top customers, and recent orders. |
| `src/assets/static/js/pages/dashboard-data.js` | ES6 controller that fetches `data.json`, builds DOM nodes safely, renders ApexCharts visualizations, and handles live order filtering and error states. |

### Data & Rendering Logic

- **Async Data Loading:** On `DOMContentLoaded`, `loadData()` fetches `assets/static/data/data.json` (served by Vite from `src/assets/static/data/data.json`) and shows an inline Bootstrap alert in `#kpi-row` if loading fails.
- **Safe DOM Updates:** Helper functions `el()` and `img()` create elements using `document.createElement` and `textContent` rather than raw `innerHTML` interpolation.
- **Component Hydration:**
  - `renderStore()` & `renderTopCustomers()` populate the store profile card and top customers list.
  - `renderKpis()` renders responsive KPI cards with `en-IN` number formatting and trend indicators (`▲` / `▼`).
  - `renderCharts()` & `renderRegions()` render the revenue area chart (`#chart-revenue`), category donut chart (`#chart-category`), and regional sparklines via `ApexCharts` (with a fallback warning if `ApexCharts` is missing).
- **Live Filtering:** `setupFilters()` listens to `input` on `#order-search` and `change` on `#order-status` to filter orders by customer name and status (`Paid`, `Pending`, `Failed`), showing an empty-state row when no records match.

### Production Build & Preview

```sh
npm run build
npm run preview
```

---

### 1. Data Source (`src/assets/static/data/data.json`)
`viteStaticCopy` in `vite.config.js` copies `src/assets/static/` to `assets/static/`, making the JSON available at `assets/static/data/data.json` in both dev and production builds.

Top-level keys:
- `store` — `{ name, user, avatar }` for the store/user summary card.
- `kpis` — Array of `{ title, value, prefix?, trend, icon, color }` for the 4 KPI cards.
- `revenueChart` — `{ labels, series }` for the main area chart.
- `regions` — Array of `{ name, total, color, trend }` for regional sales totals and sparkline charts.
- `categoryChart` — `{ labels, series }` for the category donut chart.
- `topCustomers` — Array of `{ name, handle, avatar }` for the top customers widget.
- `orders` — Array of `{ customer, category, amount, status, avatar }` for the filterable orders table.

### 2. Rendering & Filtering Logic (`src/assets/static/js/pages/dashboard-data.js`)
- **Async Fetching:** On `DOMContentLoaded`, `loadData()` fetches `assets/static/data/data.json` with `fetch()` and validates `res.ok`. On failure, an inline Bootstrap alert is rendered inside `#kpi-row`.
- **Safe DOM Construction:** Elements are built with `document.createElement` and `textContent` (`el()` and `img()` helpers) rather than string-interpolated `innerHTML`, avoiding XSS issues with external data.
- **KPI & Card Hydration:**
  - `renderStore(d.store)` populates the user/store card.
  - `renderKpis(d.kpis)` builds responsive Bootstrap grid cards with formatted `en-IN` numbers and directional trend indicators (`▲` / `▼`).
  - `renderTopCustomers(d.topCustomers)` populates the customer list.
- **Charts (`ApexCharts`):**
  - `renderCharts(d)` initializes the `#chart-revenue` area chart and `#chart-category` donut chart.
  - `renderRegions(d.regions)` creates each regional header and renders an inline sparkline area chart.
  - If `ApexCharts` is unavailable, a warning alert is shown in `#chart-revenue`.
- **Live Order Search & Status Filter:**
  - `setupFilters(d.orders)` listens to `input` on `#order-search` and `change` on `#order-status`, filtering orders by customer name and status (`Paid`, `Pending`, `Failed`) and re-rendering `#orders-body` (with an empty-state row when no orders match).

---

## Setup & Running Locally

### Prerequisites
- Node.js (v18+ recommended) and `npm`

### Commands

1. **Install dependencies**
   ```sh
   npm install
   ```

2. **Start the development server**
   ```sh
   npm run dev
   ```
   Open the local URL printed by Vite (typically `http://localhost:5173`).

3. **Build for production**
   ```sh
   npm run build
   ```
   Outputs the compiled static site into `dist/`.

4. **Preview the production build**
   ```sh
   npm run preview
   ```

---

## Credits & License

- Built on top of **Mazer** by [Saugi](https://saugi.me) (`https://github.com/zuramai/mazer`).
- Licensed under the [MIT License](./LICENSE).
