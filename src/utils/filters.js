/* ============================================================
   SignalX — Filters Utility
   ALL Array HOFs live here — filter(), sort(), map(), find()
   No for/while loops used anywhere in this file.
   This is the core requirement for Milestone 3.
   ============================================================ */

/**
 * Search stocks by symbol or name
 * Uses: Array.filter() + String methods
 * @param {Array}  stocks  - Array of stock objects
 * @param {string} query   - Search query string
 * @returns {Array}        - Filtered stocks matching query
 */
function searchStocks(stocks, query) {
    if (!query || query.trim() === "") return stocks;

    const q = query.trim().toLowerCase();

    return stocks.filter((stock) => {
        const symbolMatch = stock.symbol.toLowerCase().includes(q);
        const nameMatch = stock.name.toLowerCase().includes(q);
        return symbolMatch || nameMatch;
    });
}

/**
 * Filter stocks by their decision signal
 * Uses: Array.filter()
 * @param {Array}  stocks   - Array of stock objects
 * @param {string} decision - "all" | "buy" | "hold" | "sell"
 * @returns {Array}         - Filtered stocks
 */
function filterByDecision(stocks, decision) {
    if (!decision || decision === "all") return stocks;

    return stocks.filter(
        (stock) => stock.decision.toLowerCase() === decision.toLowerCase()
    );
}

/**
 * Sort stocks by a given criteria
 * Uses: Array.sort()
 * @param {Array}  stocks    - Array of stock objects
 * @param {string} sortBy    - Sort key
 * @returns {Array}          - New sorted array (original untouched)
 */
function sortStocks(stocks, sortBy) {
    // Spread to avoid mutating the original array
    const sorted = [...stocks];

    switch (sortBy) {
        case "price-asc":
            return sorted.sort(
                (a, b) => parseFloat(a.price) - parseFloat(b.price)
            );

        case "price-desc":
            return sorted.sort(
                (a, b) => parseFloat(b.price) - parseFloat(a.price)
            );

        case "change-asc":
            return sorted.sort(
                (a, b) => parseFloat(a.changePercent) - parseFloat(b.changePercent)
            );

        case "change-desc":
            return sorted.sort(
                (a, b) => parseFloat(b.changePercent) - parseFloat(a.changePercent)
            );

        case "symbol-az":
            return sorted.sort((a, b) => a.symbol.localeCompare(b.symbol));

        default:
            return sorted;
    }
}

/**
 * Apply both filter and sort together
 * Uses: searchStocks + filterByDecision + sortStocks
 * @param {Array}  stocks
 * @param {Object} options - { query, decision, sortBy }
 * @returns {Array}        - Final processed array
 */
function applyFiltersAndSort(stocks, { query, decision, sortBy }) {
    return sortStocks(
        filterByDecision(
            searchStocks(stocks, query),
            decision
        ),
        sortBy
    );
}

/**
 * Extract only the symbols from a stock array
 * Uses: Array.map()
 * @param {Array} stocks
 * @returns {Array} - Array of symbol strings
 */
function extractSymbols(stocks) {
    return stocks.map((stock) => stock.symbol);
}

/**
 * Find a single stock by symbol
 * Uses: Array.find()
 * @param {Array}  stocks
 * @param {string} symbol
 * @returns {Object|undefined}
 */
function findStockBySymbol(stocks, symbol) {
    return stocks.find(
        (stock) => stock.symbol.toUpperCase() === symbol.toUpperCase()
    );
}

/**
 * Get summary counts of each decision type
 * Uses: Array.reduce()
 * @param {Array} stocks
 * @returns {Object} - { buy: N, hold: N, sell: N, total: N }
 */
function getDecisionSummary(stocks) {
    const summary = stocks.reduce(
        (acc, stock) => {
            const key = stock.decision.toLowerCase();
            if (key in acc) acc[key]++;
            acc.total++;
            return acc;
        },
        { buy: 0, hold: 0, sell: 0, total: 0 }
    );

    return summary;
}

/**
 * Get only stocks with positive change (gainers)
 * Uses: Array.filter()
 * @param {Array} stocks
 * @returns {Array}
 */
function getGainers(stocks) {
    return stocks.filter((stock) => parseFloat(stock.changePercent) > 0);
}

/**
 * Get only stocks with negative change (losers)
 * Uses: Array.filter()
 * @param {Array} stocks
 * @returns {Array}
 */
function getLosers(stocks) {
    return stocks.filter((stock) => parseFloat(stock.changePercent) < 0);
}

/**
 * Paginate an array into chunks
 * Uses: Array.slice()
 * @param {Array}  items     - Full array
 * @param {number} page      - Current page (1-based)
 * @param {number} pageSize  - Items per page
 * @returns {Array}          - Items for current page
 */
function paginate(items, page, pageSize) {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return items.slice(start, end);
}

/**
 * Get total number of pages
 * @param {number} totalItems
 * @param {number} pageSize
 * @returns {number}
 */
function getTotalPages(totalItems, pageSize) {
    return Math.ceil(totalItems / pageSize);
}
