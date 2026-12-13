# Group 1 — TikTok Commuter Advisory Dashboard

Interactive React + Vite analytics dashboard for **Long Test 4 — The Commuter Advisory Case** (**Group 1 | TikTok**), analyzing public commuter conversations around the **EDSA Carousel**.

## Features

- **Key Advisory Banner:** Evidence-led 3-sentence commuter advisory pinned at the top of the dashboard, linking directly to supporting message IDs (`M001–M012`, `M017`, `M019`, `M023`, `M033`) and the full advisory section.
- **Overview Board:** Live KPI cluster (`Total coded messages`, `Source threads`, `Contributors`, `Route info share`, `Active themes`), SVG progress ring gauges, smooth cubic-Bézier **Thread activity insights** chart (`T01–T07`), and clickable **Your most active themes** column chart.
- **Message Entries Explorer:** Searchable, sortable table with filters for **Thread**, **Theme**, **Sentiment**, and **Observation window (≤ 30 days)** (presets + custom date range validator), plus responsive mobile cards.
- **Source Threads:** Direct links to the 7 public TikTok seed videos (`T01–T07`) with capture metadata.
- **Interaction Network:** Directed, weighted sender → recipient graph arranged in per-thread clusters, with thread-cluster filtering, click-to-highlight connections, traceable edge `Message IDs`, sortable `In-degree` / `Weighted` ranking table, and live **WCC Connector Test**.
- **Text Analysis & Blind Validation:** Volume vs. distinct-author breadth and sentiment breakdown for the 5 themes (`Route / Schedule Information`, `Service Quality & Queuing`, `Campaigns / Public Advocacy`, `Fare / Payment`, `Other`), codebook rules, context-dependent citations, and an interactive **10-message blind validation** workbench (persisted to `localStorage`) that computes the **2×2 confusion matrix, Precision, Recall, and F1-Score**.
- **Advisory, Partner Accounts & KPI:** Thread-level issue comparison, partner account roles (`A01`, `A03`), pre-publication verification steps, limitations, and follow-up KPI progress bar (`24.0%` baseline → `≥ 34.0%` target).

## Dataset Summary

- **Usable messages:** 50 (`M001–M052`, excluding `M015` and `M026` as emoji-only)
- **Excluded messages:** 6 emoji-only comments (`M015`, `M026`, `M053–M056`)
- **Source threads:** 7 (`T01–T07`)
- **Companion workbook:** `Group3_TikTok_Commuter_Advisory_FigmaMake_Package/data/Group3_TikTok_Commuter_Advisory_Data.xlsx`

## Getting Started

### Prerequisites
- Node.js 18+ (tested with Node v22.15.0)
- npm

### Run Locally

```bash
npm install
npm run dev
```

On Windows PowerShell (if script execution policy blocks `npm.ps1`), use `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

### Build for Production

```bash
npm run build
```

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── data/
│   │   └── commuterData.js
│   ├── styles/
│   │   └── dashboard.css
│   └── components/
│       ├── Topbar.jsx
│       ├── OverviewSection.jsx
│       ├── EntriesSection.jsx
│       ├── SourcesSection.jsx
│       ├── NetworkSection.jsx
│       ├── ValidationAdvisorySection.jsx
│       └── ProjectDialog.jsx
└── Group3_TikTok_Commuter_Advisory_FigmaMake_Package/
    ├── data/Group3_TikTok_Commuter_Advisory_Data.xlsx
    ├── dashboard/Group3_TikTok_Commuter_Advisory_Dashboard.html
    └── source_materials/
```
