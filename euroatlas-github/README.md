# EuroAtlas — Interactive European Economy, Tax & Wealth Map

An interactive data-visualization web app exploring **salaries, labor taxes, social benefits, GDP (PIB) per capita, and household net worth by age** across **31 European countries** (EU-27, United Kingdom, Switzerland, Norway, and Iceland).

> **Live Demo:** `https://<your-github-username>.github.io/euroatlas/` *(update after enabling GitHub Pages)*

---

## Key Features

- **Interactive Choropleth Map (`d3-geo` + `topojson-client`)**
  - Azimuthal equal-area projection centered on Europe with pan/zoom controls, hover tooltips, and clickable markers for smaller territories (`LUX`, `MLT`, `CYP`).
  - Switch between **5 map layers**:
    1. **Median Salary** (Gross / Net Take-Home, Annual / Monthly)
    2. **Average Salary** (Gross / Net Take-Home, Annual / Monthly)
    3. **OECD Tax Wedge** (% of total labor cost)
    4. **GDP (PIB) per Capita** (Nominal EUR vs. Purchasing Power Standards — PPS)
    5. **Household Net Worth by Age** (`<35`, `35–44`, `45–54`, `55–64`, `65–74`, `75+` in Median or Mean)
- **Interactive Gross-to-Net Salary & Tax Simulator**
  - Adjust any gross annual salary (`€10k–€200k+`) and toggle between **Single (no children)** and **Couple + 2 Children** to inspect employer social security, income tax, employee social security, child cash benefits, and net take-home pay.
- **Social Benefits & Welfare Profile**
  - Paid vacation + public holidays, statutory minimum wage, healthcare model, parental leave, and unemployment/pension replacement rates.
- **Sortable 31-Country Comparison Table**
  - Filter by region (`Western`, `Northern`, `Southern`, `Central & Eastern`), toggle `EU-27 Only`, search by country, and sort across any metric.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6
- **Styling:** Tailwind CSS v4
- **Cartography & Scales:** `d3-geo`, `d3-scale`, `topojson-client`, `world-atlas`
- **Icons:** `lucide-react`

---

## Data Sources & Methodology

All figures are curated into a typed static dataset (`src/data/europeData.ts`) for fast, zero-latency client-side exploration:

- **Salaries & GDP (PIB) per Capita:** Eurostat (`nama_10_fte` full-time adjusted average salaries, nominal & PPS GDP per capita).
- **Labor Taxes & Tax Wedge:** OECD *Taxing Wages 2025* (income tax, employee SSC, employer SSC, and family cash benefits).
- **Household Net Worth by Age:** European Central Bank Household Finance and Consumption Survey (ECB HFCS) and national central bank / OECD wealth surveys.

---

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

---

## Deploying to GitHub Pages

1. Push this repository to GitHub on the `main` branch.
2. Go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The included workflow (`.github/workflows/deploy.yml`) will automatically build and publish `dist/` on every push to `main`.
