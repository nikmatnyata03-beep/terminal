# NeuralTerm — Financial Terminal

Real-time financial terminal built by merging **Bloomberg Terminal Clone** + **OpenTerminalUI** into a pure-frontend React/Vite app — deployable to Vercel with zero backend.

## Features

- 📊 **15 US stocks** — real-time quotes via Finnhub API
- 📈 **Market indices** — S&P 500, NASDAQ, Dow Jones
- 💱 **7 Forex pairs** — USD/EUR, GBP, JPY, AUD, CAD, CHF, CNY via Alpha Vantage
- 📰 **Live news** — market headlines via Finnhub
- ⚡ **Live ticker tape** — scrolling prices
- 🔍 **Stock search** — filter by symbol or name
- 🖥️ **Bloomberg dark theme** — with OpenTerminalUI design system
- 🔄 **Auto-refresh** — stocks every 30s, indices every 60s, news every 2min

## APIs Used

| API | Key | Usage |
|-----|-----|-------|
| Finnhub | hardcoded | Stocks, indices, news |
| Alpha Vantage | hardcoded | Forex rates |

## Deploy to Vercel

### Option A — Drag & Drop
1. Run `npm run build`
2. Drag the `dist/` folder to [vercel.com/new](https://vercel.com/new)

### Option B — GitHub
1. Push this repo to GitHub
2. Import on Vercel → Framework: **Vite** → Deploy

### Option C — CLI
```bash
npm i -g vercel
vercel --prod
```

## Local Development

```bash
npm install
npm run dev
# Open http://localhost:5173
```

## Build

```bash
npm run build
npm run preview
```
