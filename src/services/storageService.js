/* ============================================================
   SignalX — Storage Service
   All LocalStorage operations live here.
   Handles: favourites, theme preference.
   ============================================================ */

const STORAGE_KEYS = {
    FAVOURITES: "signalx_favourites",
    THEME: "signalx_theme",
};

/* ── Favourites ─────────────────────────────────────────────

/* ─────────────────────────────────────────────────────────── */

/**
 * Get all saved favourites
 * @returns {Array} - Array of stock objects
 */
function getFavourites() {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.FAVOURITES);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
}

/**
 * Save a stock to favourites
 * @param {Object} stock - Stock object to save
 * @returns {boolean}    - true if added, false if already exists
 */
function addFavourite(stock) {
    try {
        const favs = getFavourites();

        // Check if already saved — uses Array.find() HOF
        const exists = favs.find(
            (f) => f.symbol.toUpperCase() === stock.symbol.toUpperCase()
        );
        if (exists) return false;

        // Add new favourite and save
        const updated = [...favs, stock];
        localStorage.setItem(STORAGE_KEYS.FAVOURITES, JSON.stringify(updated));
        return true;
    } catch {
        return false;
    }
}

/**
 * Remove a stock from favourites by symbol
 * @param {string} symbol
 * @returns {boolean} - true if removed
 */
function removeFavourite(symbol) {
    try {
        const favs = getFavourites();

        // Filter out the removed stock — uses Array.filter() HOF
        const updated = favs.filter(
            (f) => f.symbol.toUpperCase() !== symbol.toUpperCase()
        );
        localStorage.setItem(STORAGE_KEYS.FAVOURITES, JSON.stringify(updated));
        return true;
    } catch {
        return false;
    }
}

/**
 * Check if a stock is already in favourites
 * @param {string} symbol
 * @returns {boolean}
 */
function isFavourite(symbol) {
    const favs = getFavourites();

    // Uses Array.some() HOF
    return favs.some(
        (f) => f.symbol.toUpperCase() === symbol.toUpperCase()
    );
}

/**
 * Toggle favourite — add if not saved, remove if saved
 * @param {Object} stock
 * @returns {boolean} - true if now a favourite, false if removed
 */
function toggleFavourite(stock) {
    if (isFavourite(stock.symbol)) {
        removeFavourite(stock.symbol);
        return false;
    } else {
        addFavourite(stock);
        return true;
    }
}

/**
 * Get total count of favourites
 * @returns {number}
 */
function getFavouritesCount() {
    return getFavourites().length;
}

/**
 * Clear all favourites
 */
function clearFavourites() {
    localStorage.removeItem(STORAGE_KEYS.FAVOURITES);
}

/* ── Theme ──────────────────────────────────────────────────  */

/**
 * Save theme preference to LocalStorage
 * @param {string} theme - "dark" | "light"
 */
function saveTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

/**
 * Get saved theme preference
 * @returns {string} - "dark" | "light"
 */
function getSavedTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || CONFIG.APP.DEFAULT_THEME;
}

/* ── Favourites Panel UI ─────────────────────────────────── */

/**
 * Render all favourites into the panel
 * Uses Array.map() HOF to build HTML
 */
function renderFavouritesPanel() {
    const panel = document.getElementById("favPanelBody");
    const favs = getFavourites();

    // Update badge count
    updateFavBadge();

    if (favs.length === 0) {
        panel.innerHTML = `
      <div class="state-box">
        <div class="state-icon">☆</div>
        <div class="state-title">No favourites yet</div>
        <div class="state-sub">
          Search a stock and click "Add to Favourites"
        </div>
      </div>
    `;
        return;
    }

    // Uses Array.map() to build each fav item HTML
    const itemsHTML = favs
        .map(
            (stock) => `
      <div class="fav-item">
        <div>
          <div class="fav-symbol">${stock.symbol}</div>
          <div class="fav-price">${formatPrice(stock.price)}</div>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <span class="meta-pill ${getChangeClass(stock.changePercent)}">
            ${getTrendArrow(stock.changePercent)}
            ${formatPercent(stock.changePercent)}
          </span>
          <button
            class="btn-icon"
            onclick="handleRemoveFavourite('${stock.symbol}')"
            title="Remove"
          >✕</button>
        </div>
      </div>
    `
        )
        .join("");

    panel.innerHTML = itemsHTML;
}

/**
 * Handle removing a favourite from panel button click
 * @param {string} symbol
 */
function handleRemoveFavourite(symbol) {
    removeFavourite(symbol);
    renderFavouritesPanel();
    showToast(`${symbol} removed from favourites`);

    // Update the detail fav button if visible
    const detailFavBtn = document.getElementById("detailFavBtn");
    if (detailFavBtn && detailFavBtn.dataset.symbol === symbol) {
        detailFavBtn.textContent = "☆ Add to Favourites";
    }
}

/**
 * Update the favourites count badge in navbar
 */
function updateFavBadge() {
    const badge = document.getElementById("favCount");
    if (!badge) return;

    const count = getFavouritesCount();
    badge.textContent = count;

    if (count === 0) {
        badge.classList.add("zero");
    } else {
        badge.classList.remove("zero");
    }
}

/* ── Toast Notification ─────────────────────────────────── */

/**
 * Show a temporary toast message
 * @param {string} message
 * @param {number} duration - ms to show (default 2500)
 */
function showToast(message, duration = 2500) {
    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, duration);
}
