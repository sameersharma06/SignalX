/* ============================================================
   SignalX — Debounce Utility
   Delays function execution until user stops typing.
   Used on the search bar to avoid API calls on every keystroke.
   ============================================================ */

/**
 * debounce
 * @param {Function} fn     - Function to debounce
 * @param {number}   delay  - Delay in milliseconds
 * @returns {Function}      - Debounced version of fn
 */
function debounce(fn, delay) {
    let timer = null;

    return function (...args) {
        // Clear previous timer every time user types
        clearTimeout(timer);

        // Set a fresh timer
        timer = setTimeout(() => {
            fn.apply(this, args);
        }, delay);
    };
}
