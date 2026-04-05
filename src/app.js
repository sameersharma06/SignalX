/* ============================================================
   SignalX — App Controller
   Main entry point. Wires all modules together.
   Handles: init, events, state, rendering pipeline.
   ============================================================ */

/* ── App State ───────────────────────────────────────────── */
const AppState = {
    stocks: [],       // All loaded stock objects
    filteredStocks: [],       // After filter/sort applied
    currentSymbol: null,     // Currently viewed symbol
    currentFilter: "all",    // Active decision filter
    currentSort: "default",// Active sort option
    searchQuery: "",       // Current search query
    newsArticles: [],       // All fetched news articles
    newsPage: 1,        // Current news page
    isLoading: false,    // Global loading state
};

/* ── Init ────────────────────────────────────────────────── */

/**
 * Bootstrap the application
 * Runs once on DOMContentLoaded
 */
async function init() {
    applyStoredTheme();
    updateFavBadge();
    registerEventListeners();
    await loadWatchlist();
}

/* ── Theme ───────────────────────────────────────────────── */

/**
 * Apply saved theme from LocalStorage on load
 */
function applyStoredTheme() {
    const theme = getSavedTheme();
    document.documentElement.setAttribute("data-theme", theme);
}

/**
 * Toggle between dark and light theme
 */
function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    saveTheme(next);
    showToast(`Switched to ${next} mode`);
}

/* ── Watchlist ───────────────────────────────────────────── */

/**
 * Load default watchlist symbols on startup
 */
async function loadWatchlist() {
    showStockGridLoader();

    const stocks = await fetchMultipleQuotes(CONFIG.DEFAULT_SYMBOLS);

    AppState.stocks = stocks;
    applyAndRender();

    updateWatchlistCount();
}

/**
 * Update the watchlist count label
 */
function updateWatchlistCount() {
    const el = document.getElementById("watchlistCount");
    if (el) el.textContent = `${AppState.filteredStocks.length} stocks`;
}

/* ── Search ──────────────────────────────────────────────── */

/**
 * Handle a stock search — fetch data + news for symbol
 * @param {string} symbol
 */
async function handleSearch(symbol) {
    if (!symbol || symbol.trim() === "") return;

    const clean = symbol.trim().toUpperCase();

    // Hide suggestions
    hideSuggestions();

    // Show detail section loader
    showDetailLoader();
    showNewsLoader();

    // Scroll to detail
    document.getElementById("detailSection").classList.remove("hidden");
    document.getElementById("detailSection").scrollIntoView({
        behavior: "smooth",
        block: "start",
    });

    // Fetch stock + news in parallel
    const [stock, articles] = await Promise.all([
        fetchStockQuote(clean),
        fetchStockNews(clean, getCompanyName(clean)),
    ]);

    AppState.currentSymbol = clean;
    AppState.newsArticles = articles;
    AppState.newsPage = 1;

    // If stock not in watchlist yet — add it
    const exists = AppState.stocks.find((s) => s.symbol === stock.symbol);
    if (!exists) {
        AppState.stocks = [stock, ...AppState.stocks];
        applyAndRender();
    }

    // Render detail + news
    renderDetailView(stock);
    renderNewsSection();
    updateWatchlistCount();
}

/* ── Filters & Sort ──────────────────────────────────────── */

/**
 * Apply current filters and sort, then re-render grid
 */
function applyAndRender() {
    AppState.filteredStocks = applyFiltersAndSort(AppState.stocks, {
        query: AppState.searchQuery,
        decision: AppState.currentFilter,
        sortBy: AppState.currentSort,
    });

    renderStockGrid();
    updateWatchlistCount();
}

/**
 * Handle filter button click (All / Buy / Hold / Sell)
 * @param {string} filter
 */
function handleFilterChange(filter) {
    AppState.currentFilter = filter;

    // Update active button styling
    document.querySelectorAll("[data-filter]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.filter === filter);
    });

    applyAndRender();
}

/**
 * Handle sort dropdown change
 * @param {string} sortBy
 */
function handleSortChange(sortBy) {
    AppState.currentSort = sortBy;
    applyAndRender();
}

/* ── Render: Stock Grid ──────────────────────────────────── */

/**
 * Render all filtered stocks into the grid
 */
function renderStockGrid() {
    const grid = document.getElementById("stockGrid");
    if (!grid) return;

    if (AppState.filteredStocks.length === 0) {
        grid.innerHTML = renderEmptyState(
            "No stocks found",
            "Try adjusting your filter or search."
        );
        return;
    }

    // Uses Array.map() HOF to build cards
    grid.innerHTML = AppState.filteredStocks
        .map((stock) => renderStockCard(stock))
        .join("");
}

/**
 * Show loader inside stock grid
 */
function showStockGridLoader() {
    const grid = document.getElementById("stockGrid");
    if (grid) grid.innerHTML = renderLoader("Fetching market data...");
}

/* ── Render: Detail View ─────────────────────────────────── */

/**
 * Render the full detail panel for a stock
 * @param {Object} stock
 */
function renderDetailView(stock) {
    if (!stock) return;

    // Symbol & name
    setText("detailSymbol", stock.symbol);
    setText("detailName", stock.name);

    // Price
    setText("detailPrice", formatPrice(stock.price));

    // Change pill
    const changeEl = document.getElementById("detailChange");
    if (changeEl) {
        changeEl.textContent = `${getTrendArrow(stock.changePercent)} ${formatPercent(stock.changePercent)}`;
        changeEl.className = `meta-pill ${getChangeClass(stock.changePercent)}`;
    }

    // Volume
    setText("detailVolume", `Vol: ${formatVolume(stock.volume)}`);

    // Stats
    setText("detailOpen", formatPrice(stock.open));
    setText("detailPrevClose", formatPrice(stock.prevClose));
    setText("detailHigh", formatPrice(stock.high));
    setText("detailLow", formatPrice(stock.low));

    // Decision panel
    renderDecisionPanel(stock);

    // Fav button
    updateDetailFavBtn(stock);
}

/**
 * Show loader inside detail section
 */
function showDetailLoader() {
    setText("detailSymbol", "Loading...");
    setText("detailName", "");
    setText("detailPrice", "$--");
    setText("detailOpen", "--");
    setText("detailPrevClose", "--");
    setText("detailHigh", "--");
    setText("detailLow", "--");

    const decisionBig = document.getElementById("decisionBig");
    if (decisionBig) {
        decisionBig.textContent = "...";
        decisionBig.className = "decision-big";
    }
}

/* ── Render: Decision Panel ──────────────────────────────── */

/**
 * Render decision badge and reasons into detail panel
 * @param {Object} stock
 */
function renderDecisionPanel(stock) {
    // Big decision label
    const decisionBig = document.getElementById("decisionBig");
    if (decisionBig) {
        decisionBig.textContent = stock.decision;
        decisionBig.className = `decision-big ${stock.decisionColor}`;
    }

    // Reason rows — uses Array.map() HOF
    const reasonsEl = document.getElementById("decisionReasons");
    if (reasonsEl && stock.reasons) {
        reasonsEl.innerHTML = stock.reasons
            .map(
                (r) => `
        <div class="reason-row">
          <span class="reason-label">${r.label}</span>
          <span class="reason-value ${r.sentiment}">${r.value}</span>
        </div>
      `
            )
            .join("");
    }
}

/* ── Render: News Section ────────────────────────────────── */

/**
 * Render paginated news articles
 */
function renderNewsSection() {
    const section = document.getElementById("newsSection");
    if (section) section.classList.remove("hidden");

    const pageSize = CONFIG.APP.NEWS_PAGE_SIZE;
    const totalPages = getTotalPages(AppState.newsArticles.length, pageSize);
    const pageArticles = paginate(AppState.newsArticles, AppState.newsPage, pageSize);

    // Count
    const countEl = document.getElementById("newsCount");
    if (countEl) countEl.textContent = `${AppState.newsArticles.length} articles`;

    // Grid — uses Array.map() HOF
    const grid = document.getElementById("newsGrid");
    if (grid) {
        if (pageArticles.length === 0) {
            grid.innerHTML = renderEmptyState("No news found", "Try searching a different stock.");
            return;
        }
        grid.innerHTML = pageArticles.map((a) => renderNewsCard(a)).join("");
    }

    // Pagination
    renderNewsPagination(totalPages);
}

/**
 * Show loader inside news section
 */
function showNewsLoader() {
    const section = document.getElementById("newsSection");
    if (section) section.classList.remove("hidden");

    const grid = document.getElementById("newsGrid");
    if (grid) grid.innerHTML = renderLoader("Fetching latest news...");
}

/**
 * Render pagination buttons for news
 * @param {number} totalPages
 */
function renderNewsPagination(totalPages) {
    const container = document.getElementById("newsPagination");
    if (!container) return;

    if (totalPages <= 1) {
        container.innerHTML = "";
        return;
    }

    // Build page buttons — uses Array.from + Array.map() HOFs
    const buttons = Array.from({ length: totalPages }, (_, i) => i + 1)
        .map(
            (page) => `
      <button
        class="page-btn ${page === AppState.newsPage ? "active" : ""}"
        onclick="handleNewsPageChange(${page})"
      >${page}</button>
    `
        )
        .join("");

    container.innerHTML = buttons;
}

/**
 * Handle news page change
 * @param {number} page
 */
function handleNewsPageChange(page) {
    AppState.newsPage = page;
    renderNewsSection();

    document.getElementById("newsSection").scrollIntoView({
        behavior: "smooth",
        block: "start",
    });
}

/* ── Render: Suggestions Dropdown ───────────────────────── */

/**
 * Render symbol search suggestions
 * @param {Array} results
 */
function renderSuggestions(results) {
    const box = document.getElementById("suggestions");
    if (!box) return;

    if (!results || results.length === 0) {
        box.classList.add("hidden");
        return;
    }

    // Uses Array.map() HOF
    box.innerHTML = results
        .map(
            (r) => `
      <div class="suggestion-item" onclick="handleSearch('${r.symbol}')">
        <span class="suggestion-symbol">${r.symbol}</span>
        <span class="suggestion-name">${r.name}</span>
      </div>
    `
        )
        .join("");

    box.classList.remove("hidden");
}

/**
 * Hide suggestions dropdown
 */
function hideSuggestions() {
    const box = document.getElementById("suggestions");
    if (box) box.classList.add("hidden");
}

/* ── Render: Favourites ──────────────────────────────────── */

/**
 * Update detail panel favourite button state
 * @param {Object} stock
 */
function updateDetailFavBtn(stock) {
    const btn = document.getElementById("detailFavBtn");
    if (!btn) return;

    btn.dataset.symbol = stock.symbol;
    const saved = isFavourite(stock.symbol);
    btn.textContent = saved ? "★ Saved to Favourites" : "☆ Add to Favourites";
    btn.className = saved ? "btn btn-ghost active" : "btn btn-ghost";
}

/**
 * Handle favourite toggle from detail panel
 */
function handleDetailFavToggle() {
    const btn = document.getElementById("detailFavBtn");
    const symbol = btn?.dataset.symbol;
    if (!symbol) return;

    const stock = AppState.stocks.find((s) => s.symbol === symbol);
    if (!stock) return;

    const added = toggleFavourite(stock);

    showToast(added ? `★ ${symbol} added to favourites` : `${symbol} removed from favourites`);
    updateDetailFavBtn(stock);
    renderFavouritesPanel();
}

/* ── Favourites Panel ────────────────────────────────────── */

/**
 * Open the favourites side panel
 */
function openFavPanel() {
    renderFavouritesPanel();
    document.getElementById("favPanel").classList.add("open");
    document.getElementById("overlay").classList.add("visible");
}

/**
 * Close the favourites side panel
 */
function closeFavPanel() {
    document.getElementById("favPanel").classList.remove("open");
    document.getElementById("overlay").classList.remove("visible");
}

/* ── Shared Render Helpers ───────────────────────────────── */

/**
 * Render a stock card HTML string
 * @param {Object} stock
 * @returns {string}
 */
function renderStockCard(stock) {
    const changeClass = getChangeClass(stock.changePercent);
    const arrow = getTrendArrow(stock.changePercent);
    const saved = isFavourite(stock.symbol);

    return `
    <div class="stock-card" onclick="handleSearch('${stock.symbol}')">
      <div class="stock-card-header">
        <div>
          <div class="stock-symbol">${stock.symbol}</div>
          <div class="stock-name">${stock.name}</div>
        </div>
        <button
          class="btn-icon ${saved ? "active" : ""}"
          title="${saved ? "Remove from favourites" : "Add to favourites"}"
          onclick="handleCardFavToggle(event, '${stock.symbol}')"
        >${saved ? "★" : "☆"}</button>
      </div>

      <div class="stock-card-price">${formatPrice(stock.price)}</div>

      <div class="stock-card-meta">
        <span class="meta-pill ${changeClass}">
          ${arrow} ${formatPercent(stock.changePercent)}
        </span>
        <span class="meta-pill neutral">
          Vol ${formatVolume(stock.volume)}
        </span>
        ${stock.isDemo ? '<span class="meta-pill neutral">Demo</span>' : ""}
      </div>

      <div class="stock-card-stats">
        <div class="stat-item">
          <div class="stat-label">Open</div>
          <div class="stat-value">${formatPrice(stock.open)}</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Prev Close</div>
          <div class="stat-value">${formatPrice(stock.prevClose)}</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">High</div>
          <div class="stat-value text-green">${formatPrice(stock.high)}</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Low</div>
          <div class="stat-value text-red">${formatPrice(stock.low)}</div>
        </div>
      </div>

      <div class="stock-card-footer">
        <span class="decision-badge ${stock.decisionColor}">
          <span class="decision-dot"></span>
          ${stock.decision}
        </span>
        <span class="text-muted" style="font-size:11px; font-family:var(--font-mono);">
          ${stock.latestDay || "--"}
        </span>
      </div>
    </div>
  `;
}

/**
 * Render a news card HTML string
 * @param {Object} article
 * @returns {string}
 */
function renderNewsCard(article) {
    const thumb = article.image
        ? `<img class="news-thumb" src="${article.image}" alt="" onerror="this.style.display='none'" />`
        : `<div class="news-thumb-placeholder">📰</div>`;

    return `
    <a class="news-card" href="${article.url}" target="_blank" rel="noopener noreferrer">
      ${thumb}
      <div class="news-content">
        <div class="news-source">${article.source}</div>
        <div class="news-title">${article.title}</div>
        <div class="news-date">${formatRelativeTime(article.publishedAt)}</div>
      </div>
    </a>
  `;
}

/**
 * Render a loading spinner HTML string
 * @param {string} message
 * @returns {string}
 */
function renderLoader(message = "Loading...") {
    return `
    <div class="loader-wrap" style="grid-column: 1 / -1;">
      <div class="loader"></div>
      <div class="loader-text">${message}</div>
    </div>
  `;
}

/**
 * Render an empty state HTML string
 * @param {string} title
 * @param {string} sub
 * @returns {string}
 */
function renderEmptyState(title, sub) {
    return `
    <div class="state-box" style="grid-column: 1 / -1;">
      <div class="state-icon">📭</div>
      <div class="state-title">${title}</div>
      <div class="state-sub">${sub}</div>
    </div>
  `;
}

/* ── DOM Utility ─────────────────────────────────────────── */

/**
 * Set text content of an element by ID
 * @param {string} id
 * @param {string} text
 */
function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

/* ── Card Favourite Toggle ───────────────────────────────── */

/**
 * Handle fav toggle from within a stock card
 * Stops event bubbling so card click doesn't fire
 * @param {Event}  e
 * @param {string} symbol
 */
function handleCardFavToggle(e, symbol) {
    e.stopPropagation();

    const stock = AppState.stocks.find((s) => s.symbol === symbol);
    if (!stock) return;

    const added = toggleFavourite(stock);
    showToast(added ? `★ ${symbol} added to favourites` : `${symbol} removed from favourites`);

    // Re-render grid to update star state
    renderStockGrid();
    renderFavouritesPanel();
}

/* ── Event Listeners ─────────────────────────────────────── */

/**
 * Register all event listeners
 */
function registerEventListeners() {

    // ── Theme toggle ────────────────────────────────────────
    document.getElementById("themeToggle")
        ?.addEventListener("click", toggleTheme);

    // ── Favourites panel ────────────────────────────────────
    document.getElementById("favBtn")
        ?.addEventListener("click", openFavPanel);

    document.getElementById("closeFavPanel")
        ?.addEventListener("click", closeFavPanel);

    document.getElementById("overlay")
        ?.addEventListener("click", closeFavPanel);

    // ── Detail fav button ────────────────────────────────────
    document.getElementById("detailFavBtn")
        ?.addEventListener("click", handleDetailFavToggle);

    // ── Search button ────────────────────────────────────────
    document.getElementById("searchBtn")
        ?.addEventListener("click", () => {
            const val = document.getElementById("searchInput")?.value;
            if (val) handleSearch(val);
        });

    // ── Search input — Enter key ──────────────────────────────
    document.getElementById("searchInput")
        ?.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                const val = e.target.value;
                if (val) handleSearch(val);
            }
        });

    // ── Search input — Debounced suggestions ─────────────────
    const debouncedSuggest = debounce(async (query) => {
        if (query.length < 2) {
            hideSuggestions();
            return;
        }
        const results = await searchSymbols(query);
        renderSuggestions(results);
    }, CONFIG.APP.DEBOUNCE_DELAY);

    document.getElementById("searchInput")
        ?.addEventListener("input", (e) => {
            debouncedSuggest(e.target.value);
        });

    // ── Hide suggestions on outside click ────────────────────
    document.addEventListener("click", (e) => {
        if (!e.target.closest(".search-wrap")) {
            hideSuggestions();
        }
    });

    // ── Quick pick buttons ────────────────────────────────────
    document.querySelectorAll(".qp-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            handleSearch(btn.dataset.symbol);
        });
    });

    // ── Filter buttons ────────────────────────────────────────
    document.querySelectorAll("[data-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
            handleFilterChange(btn.dataset.filter);
        });
    });

    // ── Sort dropdown ─────────────────────────────────────────
    document.getElementById("sortSelect")
        ?.addEventListener("change", (e) => {
            handleSortChange(e.target.value);
        });

    // ── Nav brand click — scroll to top ──────────────────────
    document.getElementById("navBrand")
        ?.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
}

/* ── Start App ───────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", init);

