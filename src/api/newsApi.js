/* ============================================================
   SignalX — News API
   Fetches latest news articles for a given stock symbol.
   Uses CORS proxy for browser compatibility on free tier.
   ============================================================ */

/**
 * Fetch latest news for a stock symbol
 * @param {string} symbol  - e.g. "AAPL"
 * @param {string} name    - Company name for better search
 * @returns {Array}        - Array of normalised article objects
 */
async function fetchStockNews(symbol, name = "") {
    try {
        const query = encodeURIComponent(`${symbol} ${name} stock`);
        const fromDate = getDateDaysAgo(7);
        const apiUrl = `${CONFIG.NEWS.BASE_URL}?q=${query}&from=${fromDate}&sortBy=publishedAt&pageSize=12&apiKey=${CONFIG.NEWS.KEY}`;

        // Wrap with CORS proxy for browser requests
        const proxyUrl = `${CONFIG.NEWS.CORS_PROXY}${encodeURIComponent(apiUrl)}`;
        const res = await fetch(proxyUrl);

        if (!res.ok) throw new Error(`HTTP error: ${res.status}`);

        const raw = await res.json();
        const data = JSON.parse(raw.contents);

        if (!data.articles || data.articles.length === 0) {
            return getDemoNews(symbol);
        }

        // Normalise articles — uses Array.map() + Array.filter() HOFs
        return data.articles
            .filter((a) => a.title && a.url && a.title !== "[Removed]")
            .map((article) => normaliseArticle(article));

    } catch (err) {
        console.warn("[NewsAPI] Failed to fetch news:", err.message);
        return getDemoNews(symbol);
    }
}

/* ── Helpers ─────────────────────────────────────────────── */

/**
 * Normalise raw article into clean object
 * @param {Object} article - Raw NewsAPI article
 * @returns {Object}       - Clean article object
 */
function normaliseArticle(article) {
    return {
        title: article.title || "No title",
        description: article.description || "",
        url: article.url || "#",
        image: article.urlToImage || null,
        source: article.source?.name || "Unknown",
        publishedAt: article.publishedAt || new Date().toISOString(),
    };
}

/**
 * Get ISO date string for N days ago
 * @param {number} days
 * @returns {string} - e.g. "2025-03-29"
 */
function getDateDaysAgo(days) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString().split("T")[0];
}

/**
 * Demo news articles when API is unavailable
 * @param {string} symbol
 * @returns {Array}
 */
function getDemoNews(symbol) {
    return [
        {
            title: `${symbol} Reports Strong Quarterly Earnings Beat`,
            description: `${symbol} exceeded analyst expectations with robust revenue growth and improved margins this quarter.`,
            url: "#",
            image: null,
            source: "Market Watch",
            publishedAt: new Date().toISOString(),
        },
        {
            title: `Analysts Raise Price Target for ${symbol}`,
            description: `Several major brokerages have upgraded their outlook on ${symbol} following recent product announcements.`,
            url: "#",
            image: null,
            source: "Reuters",
            publishedAt: new Date(Date.now() - 3600000).toISOString(),
        },
        {
            title: `${symbol} Expands Into New Markets`,
            description: `The company announced strategic expansion plans that could significantly boost long-term revenue streams.`,
            url: "#",
            image: null,
            source: "Bloomberg",
            publishedAt: new Date(Date.now() - 7200000).toISOString(),
        },
        {
            title: `Institutional Investors Increase ${symbol} Holdings`,
            description: `Major institutional funds have been accumulating shares of ${symbol} over the past few weeks.`,
            url: "#",
            image: null,
            source: "CNBC",
            publishedAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
            title: `${symbol} Announces New Partnership Deal`,
            description: `A major partnership agreement is expected to open new revenue opportunities for the company.`,
            url: "#",
            image: null,
            source: "Financial Times",
            publishedAt: new Date(Date.now() - 172800000).toISOString(),
        },
        {
            title: `Market Volatility Impacts ${symbol} Trading Volume`,
            description: `Broader market uncertainty has led to increased trading activity in ${symbol} shares this week.`,
            url: "#",
            image: null,
            source: "WSJ",
            publishedAt: new Date(Date.now() - 259200000).toISOString(),
        },
    ];
}
