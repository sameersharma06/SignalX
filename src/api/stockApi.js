/* ============================================================
   SignalX — Stock API
   All Alpha Vantage fetch calls live here.
   Returns clean, normalised stock objects.
   ============================================================ */

/**
 * Fetch real-time quote for a single symbol
 * @param {string} symbol - e.g. "AAPL"
 * @returns {Object|null} - Normalised stock object
 */
async function fetchStockQuote(symbol) {
    try {
        const url = `${CONFIG.ALPHA_VANTAGE.BASE_URL}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${CONFIG.ALPHA_VANTAGE.KEY}`;
        const res = await fetch(url);

        if (!res.ok) throw new Error(`HTTP error: ${res.status}`);

        const data = await res.json();
        const quote = data["Global Quote"];

        // API returned empty — symbol not found or limit hit
        if (!quote || Object.keys(quote).length === 0) {
            return getDemoStock(symbol);
        }

        // Normalise into clean object
        return normaliseQuote(quote);

    } catch (err) {
        console.warn(`[StockAPI] Failed to fetch ${symbol}:`, err.message);
        // Fall back to demo data so UI always renders
        return getDemoStock(symbol);
    }
}

/**
 * Fetch quotes for multiple symbols in parallel
 * Uses Promise.all for concurrent requests
 * @param {Array<string>} symbols
 * @returns {Array<Object>} - Array of normalised stock objects
 */
async function fetchMultipleQuotes(symbols) {
    // Map each symbol to a fetch promise — uses Array.map() HOF
    const promises = symbols.map((symbol) => fetchStockQuote(symbol));

    // Wait for all fetches to complete in parallel
    const results = await Promise.all(promises);

    // Filter out any null results — uses Array.filter() HOF
    return results.filter((stock) => stock !== null);
}

/**
 * Search for stock symbols by keyword
 * @param {string} query - e.g. "Tesla" or "TSLA"
 * @returns {Array} - Array of { symbol, name } matches
 */
async function searchSymbols(query) {
    try {
        const url = `${CONFIG.ALPHA_VANTAGE.BASE_URL}?function=SYMBOL_SEARCH&keywords=${encodeURIComponent(query)}&apikey=${CONFIG.ALPHA_VANTAGE.KEY}`;
        const res = await fetch(url);

        if (!res.ok) throw new Error(`HTTP error: ${res.status}`);

        const data = await res.json();
        const matches = data["bestMatches"] || [];

        // Normalise and return top 5 — uses Array.map() + Array.slice() HOFs
        return matches
            .slice(0, 5)
            .map((match) => ({
                symbol: match["1. symbol"],
                name: match["2. name"],
                type: match["3. type"],
                region: match["4. region"],
            }));

    } catch (err) {
        console.warn("[StockAPI] Symbol search failed:", err.message);
        return [];
    }
}

/* ── Helpers ─────────────────────────────────────────────── */

/**
 * Normalise raw Alpha Vantage quote into clean object
 * @param {Object} quote - Raw "Global Quote" object
 * @returns {Object}     - Clean stock object
 */
function normaliseQuote(quote) {
    const changePercent = quote["10. change percent"]
        ? parseFloat(quote["10. change percent"].replace("%", ""))
        : 0;

    const result = analyseStock({
        price: quote["05. price"],
        open: quote["02. open"],
        high: quote["03. high"],
        low: quote["04. low"],
        prevClose: quote["08. previous close"],
        change: quote["09. change"],
        changePercent: changePercent,
        volume: quote["06. volume"],
        avgVolume: quote["06. volume"],
    });

    return {
        symbol: quote["01. symbol"],
        name: quote["01. symbol"],
        price: quote["05. price"],
        open: quote["02. open"],
        high: quote["03. high"],
        low: quote["04. low"],
        prevClose: quote["08. previous close"],
        change: quote["09. change"],
        changePercent: changePercent,
        volume: quote["06. volume"],
        latestDay: quote["07. latest trading day"],
        decision: result.decision,
        decisionColor: result.color,
        decisionScore: result.score,
        reasons: result.reasons,
    };
}

/**
 * Demo/fallback stock data when API limit is hit
 * Alpha Vantage free tier = 25 requests/day
 * @param {string} symbol
 * @returns {Object}
 */
function getDemoStock(symbol) {
    // Seeded random so same symbol always gets same demo price
    const seed = symbol.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    const price = (100 + (seed % 400) + Math.random() * 10).toFixed(2);
    const changePct = (((seed % 10) - 5) + Math.random()).toFixed(2);
    const change = ((price * changePct) / 100).toFixed(2);
    const open = (parseFloat(price) - parseFloat(change) * 0.5).toFixed(2);
    const high = (parseFloat(price) * 1.01).toFixed(2);
    const low = (parseFloat(price) * 0.99).toFixed(2);
    const prevClose = (parseFloat(price) - parseFloat(change)).toFixed(2);
    const volume = String(Math.floor(seed * 10000 + Math.random() * 5000000));

    const result = analyseStock({
        price, open, high, low, prevClose,
        change, changePercent: changePct, volume, avgVolume: volume,
    });

    return {
        symbol,
        name: getCompanyName(symbol),
        price,
        open,
        high,
        low,
        prevClose,
        change,
        changePercent: parseFloat(changePct),
        volume,
        latestDay: new Date().toISOString().split("T")[0],
        decision: result.decision,
        decisionColor: result.color,
        decisionScore: result.score,
        reasons: result.reasons,
        isDemo: true,
    };
}

/**
 * Map common symbols to company names
 * @param {string} symbol
 * @returns {string}
 */
function getCompanyName(symbol) {
    const names = {
        AAPL: "Apple Inc.",
        TSLA: "Tesla Inc.",
        GOOGL: "Alphabet Inc.",
        MSFT: "Microsoft Corp.",
        AMZN: "Amazon.com Inc.",
        NVDA: "NVIDIA Corp.",
        META: "Meta Platforms",
        NFLX: "Netflix Inc.",
        AMD: "Advanced Micro Devices",
        INTC: "Intel Corp.",
    };
    return names[symbol.toUpperCase()] || symbol;
}
