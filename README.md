# ⬡ SignalX — Smart Stock Decision Helper

> Read the Signal. Not the noise.

## 🚀 Live Demo
👉 [View SignalX Live](https://signal-x-taupe.vercel.app/)


SignalX is a real-time stock market web application that helps users
analyse stocks and get simple **Buy / Hold / Sell** signals based on
live market data and key indicators.

---

## 🎯 Purpose

Beginners in the stock market often struggle to decide whether to
invest in a stock or not. SignalX solves this by presenting:

- 📈 Real-time stock price data
- 📰 Latest news related to the searched stock
- 🧠 A simple decision signal — **Buy / Hold / Sell**
- ⭐ A personal favourites list saved in the browser

---

## 🌐 APIs Used

### 1. Alpha Vantage API
- 🔗 https://www.alphavantage.co/
- Used to fetch real-time stock quotes
- Provides: price, volume, % change, open, high, low, previous close

### 2. NewsAPI
- 🔗 https://newsapi.org/
- Used to fetch latest news articles related to a stock symbol
- Helps users understand market sentiment around a stock

---

## ⚙️ Features Implemented

### 🔍 Search
- Search any stock by symbol or company name (e.g. `AAPL`, `Tesla`)
- Debounced input — API is not called on every keystroke
- Live suggestions dropdown as you type

### 🎯 Filter
- Filter watchlist by decision signal: **All / Buy / Hold / Sell**
- Implemented using `Array.filter()` HOF

### 📊 Sort
- Sort stocks by: Price ↑, Price ↓, Change ↑, Change ↓, Symbol A–Z
- Implemented using `Array.sort()` HOF

### 🧠 Decision Engine
- Analyses 5 market indicators per stock:
  - Price vs Previous Close
  - % Change Today
  - Position in Day Range
  - Volume Signal
  - Intraday Momentum
- Outputs: 🟢 BUY / 🟡 HOLD / 🔴 SELL with reasons shown

### 🌙 Dark / Light Mode
- Theme toggle in navbar
- Preference saved in LocalStorage

### ⭐ Favourites
- Save any stock to favourites with one click
- Favourites panel slides in from the right
- Persisted in LocalStorage across sessions

### 📄 Pagination
- News articles paginated — 6 articles per page

### ⏱️ Debouncing
- Applied to search bar input
- Prevents excessive API calls on every keystroke

### 🔄 Loading Indicators
- Spinner shown during every API fetch

---

## 🛠️ Technologies Used

| Layer        | Technology                          |
|--------------|-------------------------------------|
| Frontend     | HTML5, CSS3, Vanilla JavaScript     |
| API Calls    | `fetch()` with async/await          |
| Data Logic   | Array HOFs — `map`, `filter`, `sort`, `find`, `reduce`, `some` |
| Storage      | LocalStorage API                    |
| Fonts        | Google Fonts — Syne + Space Mono    |

---

## 📁 Folder Structure

SignalX/
├── index.html              ← Entry point
├── config.js               ← API keys and constants
├── README.md               ← Project documentation
│
├── assets/
│   ├── fonts/
│   └── icons/
│
├── styles/
│   ├── main.css            ← Imports all CSS
│   ├── base.css            ← Variables, reset, typography
│   ├── components.css      ← Cards, buttons, badges
│   └── layout.css          ← Navbar, hero, grid, responsive
│
└── src/
├── app.js              ← Main controller
│
├── api/
│   ├── stockApi.js     ← Alpha Vantage fetch calls
│   └── newsApi.js      ← NewsAPI fetch calls
│
├── components/         ← UI component modules
│
├── services/
│   ├── decisionEngine.js   ← Buy/Hold/Sell logic
│   └── storageService.js   ← LocalStorage operations
│
└── utils/
├── filters.js      ← All Array HOFs
├── debounce.js     ← Debounce utility
└── formatters.js   ← Price, date, volume formatters

---

## 🚀 How to Run

### Step 1 — Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/SignalX.git
cd SignalX
```

### Step 2 — Add your API keys
Open `config.js` and replace:
```javascript
ALPHA_VANTAGE: { KEY: "your_key_here" }
NEWS:          { KEY: "your_key_here" }
```

Get free keys here:
- Alpha Vantage → https://www.alphavantage.co/support/#api-key
- NewsAPI → https://newsapi.org/register

### Step 3 — Run the project
Open `index.html` with **Live Server** in VS Code.
No build tools or npm required. ✅

> ⚠️ The app works on demo data even without API keys —
> all features are fully functional for evaluation.

---

## 📅 Milestones

| Milestone | Task                              | Status |
|-----------|-----------------------------------|--------|
| 🏁 M1     | Project setup + README            | ✅ Done |
| 🌐 M2     | API Integration + Responsive UI   | ✅ Done |
| ⚙️ M3     | Search, Filter, Sort, Dark Mode   | ✅ Done |
| 🚀 M4     | Deployment + Final cleanup        | ✅ Done |

---

## ✅ HOFs Used (Milestone 3 Requirement)

| Function              | HOF Used            | Location              |
|-----------------------|---------------------|-----------------------|
| Search stocks         | `Array.filter()`    | `utils/filters.js`    |
| Filter by decision    | `Array.filter()`    | `utils/filters.js`    |
| Sort stocks           | `Array.sort()`      | `utils/filters.js`    |
| Render cards          | `Array.map()`       | `src/app.js`          |
| Find stock by symbol  | `Array.find()`      | `utils/filters.js`    |
| Check favourites      | `Array.some()`      | `services/storageService.js` |
| Decision summary      | `Array.reduce()`    | `utils/filters.js`    |
| Fetch multiple stocks | `Array.map()`       | `api/stockApi.js`     |

> ⚠️ No `for` or `while` loops are used for data operations.

---

## 👨‍💻 Author

Made with ♥ by **Sameer**

---

## ⚠️ Disclaimer

SignalX is built for **educational purposes only**.
The Buy / Hold / Sell signals are not financial advice.
Always do your own research before making investment decisions.
