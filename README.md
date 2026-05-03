# CarGuru — Bay Area Inventory Tracker

A full-stack dashboard for finding the best car deals within 50 miles of San Jose, CA. Tracks listings, scores deals, and alerts you to price drops.

## Stack

| Layer     | Tech                                                              |
|-----------|-------------------------------------------------------------------|
| Frontend  | React 18 + Vite + Tailwind CSS                                    |
| State     | Zustand + TanStack React Query                                    |
| Routing   | React Router v6                                                   |
| Charts    | Recharts                                                          |
| Icons     | Lucide React                                                      |
| Backend   | Node.js + Express                                                 |
| Database  | SQLite via better-sqlite3                                         |
| Scheduler | node-cron (configurable refresh schedule)                         |
| Scrapers  | Playwright (browser-based), MarketCheck API, Auto.dev API, Craigslist RSS |
| Data      | Mock data by default; plug in a real API or brand-specific scraper |

---

## Quick Start

### Prerequisites

- Node.js 18+
- npm 9+

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd CarGuru
```

### 2. Install dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 3. Configure environment

```bash
cd backend
cp .env.example .env
# Edit .env as needed — defaults work out of the box with mock data
```

### 4. Run

**Option A — Frontend only (mock data, no backend required)**

```bash
cd frontend && npm run dev
# Open http://localhost:5173
```

**Option B — Full stack**

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

The backend auto-seeds the database on first launch. Open http://localhost:5173.

---

## Environment Variables (`backend/.env`)

| Variable               | Default           | Description                                                              |
|------------------------|-------------------|--------------------------------------------------------------------------|
| `PORT`                 | `3001`            | Backend server port                                                      |
| `DB_PATH`              | `./data/cars.db`  | SQLite database file path                                                |
| `DATA_SOURCE`          | `mock`            | `mock`, `marketcheck`, `autodev`, `craigslist`, `toyota`, `audi`, `bmw`, `volvo`, `mazda`, or comma-separated |
| `MARKETCHECK_API_KEY`  | —                 | [MarketCheck API](https://www.marketcheck.com/api) key                   |
| `AUTODEV_API_KEY`      | —                 | [Auto.dev API](https://www.auto.dev) key                                 |
| `NHTSA_ENRICH`         | `true`            | Enrich listings with free NHTSA VIN data (skipped for mock source)       |
| `REFRESH_CRON`         | `0 */4 * * *`     | Cron schedule for inventory refresh                                      |
| `WEBHOOK_SECRET`       | `changeme`        | Secret header sent with webhook callbacks                                |
| `DEFAULT_ZIP`          | `95112`           | Default ZIP code for searches                                            |
| `DEFAULT_RADIUS`       | `50`              | Default search radius in miles                                           |

---

## Real Data Sources

The app ships with mock data. To use a real source, set `DATA_SOURCE` in `.env` and provide the corresponding API key.

| Source          | `DATA_SOURCE` value | Cost             | Notes                                         |
|-----------------|---------------------|------------------|-----------------------------------------------|
| **MarketCheck** | `marketcheck`       | 500 free/month   | All makes/models via MarketCheck API          |
| **Auto.dev**    | `autodev`           | 1,000 free/month | All makes/models via Auto.dev API             |
| **Craigslist**  | `craigslist`        | Free, no key     | Private listings via public RSS feeds         |
| **Toyota**      | `toyota`            | Requires MC key  | MarketCheck filtered to Toyota only           |
| **Audi**        | `audi`              | Requires MC key  | MarketCheck filtered to Audi only             |
| **BMW**         | `bmw`               | Requires MC key  | MarketCheck filtered to BMW only              |
| **Volvo**       | `volvo`             | Requires MC key  | MarketCheck filtered to Volvo only            |
| **Mazda**       | `mazda`             | Requires MC key  | MarketCheck filtered to Mazda only            |

You can combine sources: `DATA_SOURCE=marketcheck,autodev,craigslist`

MarketCheck-based sources (marketcheck, bmw, volvo, mazda) are run sequentially to avoid rate limiting; other sources run in parallel. Duplicate listings (by VIN) are automatically deduplicated.

### Adding a custom scraper

1. Create `backend/src/scrapers/mySourceScraper.js`:

```js
module.exports = {
  name: 'mysource',
  async fetchListings({ zip, radius }) {
    // Call your API here, return array of listing objects
    // See mockScraper.js for the full listing schema
    return [];
  },
};
```

2. Register it in `backend/src/scrapers/index.js`:

```js
const SCRAPERS = {
  mock: mockScraper,
  mysource: require('./mySourceScraper'),
};
```

3. Set in `.env`:

```
DATA_SOURCE=mysource
```

For a make-filtered MarketCheck scraper, use the `createMakeScraper` factory in `makeFilteredScraper.js` instead of writing the fetch logic from scratch.

---

## API Reference

All endpoints return JSON.

### Listings

```
GET  /api/listings                — list with optional filters
GET  /api/listings/:id            — single listing
GET  /api/listings/meta/makes     — unique makes
GET  /api/listings/meta/models    — unique models
GET  /api/listings/meta/stats     — aggregate stats
```

**Filter query params:**
`minPrice`, `maxPrice`, `minYear`, `maxYear`, `maxMileage`, `radius`,
`vehicleTypes` (comma-separated), `fuelTypes`, `conditions`, `transmission`,
`make`, `model`, `sort` (`deal_score` | `price_asc` | `price_desc` | `mileage` | `year` | `newest`)

### Bookmarks

```
GET    /api/bookmarks               — saved cars
POST   /api/bookmarks               — { listingId, notes? }
DELETE /api/bookmarks/:listingId    — remove
PATCH  /api/bookmarks/:listingId    — { notes }
```

### Refresh

```
GET  /api/refresh/status   — last refresh info
POST /api/refresh          — trigger manual refresh
GET  /api/refresh/alerts   — price drops & new listings since ?since=ISO_DATE
```

### Webhooks

```
GET    /api/webhooks       — list subscriptions
POST   /api/webhooks       — { url, events: ["new_listing","price_drop","sold"], secret? }
DELETE /api/webhooks/:id   — unsubscribe
```

### Other

```
GET  /api/health   — server status + active listing count
GET  /api/trends   — 30-day simulated market trend data (avgPrice, count per day)
```

---

## Deal Score Algorithm

Scores each listing 1–100. Higher = better deal.

| Factor             | Weight | Logic                                         |
|--------------------|--------|-----------------------------------------------|
| Price vs market    | 0–40   | 20% below market = 40pts; at market = 20pts   |
| Mileage vs age     | 0–25   | Under expected miles = more points            |
| Days on market     | 0–15   | 60+ days = max leverage                       |
| Seller type        | 0–10   | Private = 10, Dealer = 5                      |
| Vehicle history    | 0–10   | Clean title + no accidents = 10               |

**Tiers:** >=70 = Great Deal (green) · 45–69 = Fair (yellow) · <45 = Overpriced (red)

---

## Project Structure

```
CarGuru/
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── cards/        CarCard, DealScoreBadge
│       │   ├── charts/       MarketTrendsPanel
│       │   ├── drawer/       DetailDrawer, PaymentCalculator, DealerQuestions
│       │   ├── layout/       Header, FilterPanel
│       │   ├── ui/           Badge, Button, Skeleton, RangeSlider, MultiSelect, NotificationBell
│       │   └── views/        OverviewView, ComparisonView, ShortlistView, AlertsView
│       ├── data/             mockListings.js
│       ├── hooks/            useListings.js
│       ├── store/            useStore.js (Zustand)
│       └── utils/            formatters.js
└── backend/
    └── src/
        ├── db/               SQLite schema + seed
        ├── routes/           listings, bookmarks, refresh, webhook
        ├── scrapers/         mockScraper, craigslistScraper, autoDevScraper,
        │                     marketcheckScraper, makeFilteredScraper (factory),
        │                     toyotaScraper, audiScraper, bmwScraper, volvoScraper, mazdaScraper
        ├── services/         dealScorer, nhtsaEnricher, fuelTypeInferrer
        └── cron/             refreshJob (node-cron)
```

---

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "add my feature"`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a pull request

---

## License

MIT
