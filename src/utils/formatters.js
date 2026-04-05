/* ============================================================
   SignalX — Formatters Utility
   Pure functions for formatting price, volume, date, percent.
   No side effects — reusable anywhere in the app.
   ============================================================ */

/**
 * Format a number as a USD price string
 * @param {number|string} price
 * @returns {string} e.g. "$142.56"
 */
function formatPrice(price) {
    const num = parseFloat(price);
    if (isNaN(num)) return "$--";
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(num);
}

/**
 * Format a percent change with sign and % symbol
 * @param {number|string} change
 * @returns {string} e.g. "+2.34%" or "-1.20%"
 */
function formatPercent(change) {
    const num = parseFloat(change);
    if (isNaN(num)) return "--";
    const sign = num >= 0 ? "+" : "";
    return `${sign}${num.toFixed(2)}%`;
}

/**
 * Format large volume numbers into readable short form
 * @param {number|string} volume
 * @returns {string} e.g. "12.4M" or "890K"
 */
function formatVolume(volume) {
    const num = parseInt(volume, 10);
    if (isNaN(num)) return "--";

    if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + "B";
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
    if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
    return num.toString();
}

/**
 * Format an ISO date string into a readable date
 * @param {string} dateStr
 * @returns {string} e.g. "Apr 3, 2025"
 */
function formatDate(dateStr) {
    if (!dateStr) return "--";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "--";
    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(date);
}

/**
 * Format date as relative time
 * @param {string} dateStr
 * @returns {string} e.g. "2 hours ago" or "3 days ago"
 */
function formatRelativeTime(dateStr) {
    if (!dateStr) return "--";
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;

    const mins = Math.floor(diffMs / 60_000);
    const hours = Math.floor(diffMs / 3_600_000);
    const days = Math.floor(diffMs / 86_400_000);

    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return formatDate(dateStr);
}

/**
 * Determine if a percent change is positive, negative, or neutral
 * @param {number|string} change
 * @returns {"positive"|"negative"|"neutral"}
 */
function getChangeClass(change) {
    const num = parseFloat(change);
    if (isNaN(num) || num === 0) return "neutral";
    return num > 0 ? "positive" : "negative";
}

/**
 * Get a trend arrow symbol based on change direction
 * @param {number|string} change
 * @returns {string} "↑" | "↓" | "→"
 */
function getTrendArrow(change) {
    const num = parseFloat(change);
    if (isNaN(num) || num === 0) return "→";
    return num > 0 ? "↑" : "↓";
}
