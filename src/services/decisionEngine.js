/* ============================================================
   SignalX — Decision Engine
   Calculates Buy / Hold / Sell signal based on market data.
   Pure logic — no DOM, no API calls, fully testable.
   ============================================================ */

/**
 * Main decision function
 * Takes raw stock data and returns a decision with reasons.
 *
 * Scoring System:
 *   Each indicator adds or subtracts points.
 *   Final score determines the signal:
 *     score >= 2   → BUY
 *     score <= -2  → SELL
 *     in between   → HOLD
 *
 * @param {Object} stockData - Raw stock data from Alpha Vantage
 * @returns {Object} - { decision, score, reasons, color }
 */
function analyseStock(stockData) {
    let score = 0;
    const reasons = [];

    // ── Extract values ───────────────────────────────────────
    const price = parseFloat(stockData.price) || 0;
    const open = parseFloat(stockData.open) || 0;
    const high = parseFloat(stockData.high) || 0;
    const low = parseFloat(stockData.low) || 0;
    const prevClose = parseFloat(stockData.prevClose) || 0;
    const change = parseFloat(stockData.change) || 0;
    const changePct = parseFloat(stockData.changePercent) || 0;
    const volume = parseInt(stockData.volume, 10) || 0;
    const avgVolume = parseInt(stockData.avgVolume, 10) || volume;

    // ── Indicator 1: Price vs Previous Close ─────────────────
    // If price is above previous close — bullish signal
    if (price > prevClose) {
        score += 1;
        reasons.push({
            label: "Price vs Prev Close",
            value: `Above (${formatPrice(prevClose)})`,
            sentiment: "positive",
        });
    } else if (price < prevClose) {
        score -= 1;
        reasons.push({
            label: "Price vs Prev Close",
            value: `Below (${formatPrice(prevClose)})`,
            sentiment: "negative",
        });
    } else {
        reasons.push({
            label: "Price vs Prev Close",
            value: "Equal",
            sentiment: "neutral",
        });
    }

    // ── Indicator 2: Percent Change ───────────────────────────
    // Strong move up → buy signal, strong move down → sell
    if (changePct >= 2) {
        score += 2;
        reasons.push({
            label: "% Change Today",
            value: formatPercent(changePct),
            sentiment: "positive",
        });
    } else if (changePct >= 0.5) {
        score += 1;
        reasons.push({
            label: "% Change Today",
            value: formatPercent(changePct),
            sentiment: "positive",
        });
    } else if (changePct <= -2) {
        score -= 2;
        reasons.push({
            label: "% Change Today",
            value: formatPercent(changePct),
            sentiment: "negative",
        });
    } else if (changePct <= -0.5) {
        score -= 1;
        reasons.push({
            label: "% Change Today",
            value: formatPercent(changePct),
            sentiment: "negative",
        });
    } else {
        reasons.push({
            label: "% Change Today",
            value: formatPercent(changePct),
            sentiment: "neutral",
        });
    }

    // ── Indicator 3: Price Position in Day Range ──────────────
    // Where is current price within today's high-low range?
    // Close to high → bullish, close to low → bearish
    const dayRange = high - low;
    if (dayRange > 0) {
        const positionInRange = (price - low) / dayRange;

        if (positionInRange >= 0.7) {
            score += 1;
            reasons.push({
                label: "Position in Day Range",
                value: `Upper ${Math.round(positionInRange * 100)}%`,
                sentiment: "positive",
            });
        } else if (positionInRange <= 0.3) {
            score -= 1;
            reasons.push({
                label: "Position in Day Range",
                value: `Lower ${Math.round((1 - positionInRange) * 100)}%`,
                sentiment: "negative",
            });
        } else {
            reasons.push({
                label: "Position in Day Range",
                value: `Mid Range`,
                sentiment: "neutral",
            });
        }
    }

    // ── Indicator 4: Volume vs Average Volume ─────────────────
    // High volume on an up day = strong buy signal
    // High volume on a down day = strong sell signal
    if (avgVolume > 0) {
        const volumeRatio = volume / avgVolume;

        if (volumeRatio >= 1.5 && changePct > 0) {
            score += 1;
            reasons.push({
                label: "Volume Signal",
                value: `${volumeRatio.toFixed(1)}x Avg (High + Up)`,
                sentiment: "positive",
            });
        } else if (volumeRatio >= 1.5 && changePct < 0) {
            score -= 1;
            reasons.push({
                label: "Volume Signal",
                value: `${volumeRatio.toFixed(1)}x Avg (High + Down)`,
                sentiment: "negative",
            });
        } else {
            reasons.push({
                label: "Volume Signal",
                value: `${volumeRatio.toFixed(1)}x Avg (Normal)`,
                sentiment: "neutral",
            });
        }
    }

    // ── Indicator 5: Price vs Open ────────────────────────────
    // If price is holding above open → intraday momentum is positive
    if (open > 0) {
        if (price > open) {
            score += 1;
            reasons.push({
                label: "Intraday Momentum",
                value: `Above Open (${formatPrice(open)})`,
                sentiment: "positive",
            });
        } else if (price < open) {
            score -= 1;
            reasons.push({
                label: "Intraday Momentum",
                value: `Below Open (${formatPrice(open)})`,
                sentiment: "negative",
            });
        } else {
            reasons.push({
                label: "Intraday Momentum",
                value: `At Open`,
                sentiment: "neutral",
            });
        }
    }

    // ── Final Decision ────────────────────────────────────────
    let decision;
    let color;

    if (score >= 2) {
        decision = "BUY";
        color = "buy";
    } else if (score <= -2) {
        decision = "SELL";
        color = "sell";
    } else {
        decision = "HOLD";
        color = "hold";
    }

    return {
        decision,
        color,
        score,
        reasons,
    };
}

/**
 * Get a short one-line summary of the decision
 * @param {string} decision - "BUY" | "HOLD" | "SELL"
 * @param {string} symbol
 * @returns {string}
 */
function getDecisionSummaryText(decision, symbol) {
    const summaries = {
        BUY: `${symbol} shows bullish signals — consider buying.`,
        HOLD: `${symbol} signals are mixed — hold your position.`,
        SELL: `${symbol} shows bearish signals — consider selling.`,
    };
    return summaries[decision] || "Insufficient data to analyse.";
}
