// ============================================================
//  SignalX — Configuration
//  All API keys and global constants live here.
//  Never commit real keys to GitHub — use .env in production.
// ============================================================

const CONFIG = {

    // ── Alpha Vantage ─────────────────────────────────────────
    // Free key: https://www.alphavantage.co/support/#api-key
    ALPHA_VANTAGE: {
        KEY: "demo",                          // Replace with your key
        BASE_URL: "https://www.alphavantage.co/query",
    },

    // ── News API ──────────────────────────────────────────────
    // Free key: https://newsapi.org/register
    // ⚠️  NewsAPI free tier blocks browser requests (CORS).
    //     We use a CORS proxy for college demo purposes.
    NEWS: {
        KEY: "demo",                          // Replace with your key
        BASE_URL: "https://newsapi.org/v2/everything",
        CORS_PROXY: "https://api.allorigins.win/get?url=",
    },

    // ── App Settings ──────────────────────────────────────────
    APP: {
        NAME: "SignalX",
        VERSION: "1.0.0",
        DEBOUNCE_DELAY: 400,                  // ms — search debounce
        NEWS_PAGE_SIZE: 6,                    // articles per page
        DEFAULT_THEME: "dark",
    },

    // ── Stock Watchlist (shown on load) ───────────────────────
    DEFAULT_SYMBOLS: ["AAPL", "TSLA", "GOOGL", "MSFT", "AMZN"],

};

