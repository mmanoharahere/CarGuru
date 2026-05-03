/**
 * Deal Scoring Engine
 * Computes a 1-100 score for each listing based on multiple factors.
 * Higher = better deal.
 */

const CURRENT_YEAR = new Date().getFullYear();
const AVERAGE_ANNUAL_MILES = 12000;

/**
 * Clamp a number between min and max.
 */
function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Price vs market factor (0–40 points).
 * Being 20%+ below market = 40 pts. At market = 20 pts. 20%+ above = 0 pts.
 */
function scorePriceFactor(price, marketAvgPrice) {
  if (!marketAvgPrice || marketAvgPrice <= 0) return 20; // neutral if unknown
  const diff = (marketAvgPrice - price) / marketAvgPrice; // positive = below market
  return clamp(diff * 100 + 20, 0, 40);
}

/**
 * Mileage relative to vehicle age (0–25 points).
 * Under expected mileage = more points.
 */
function scoreMileageFactor(mileage, year) {
  const age = Math.max(1, CURRENT_YEAR - year);
  const expectedMileage = age * AVERAGE_ANNUAL_MILES;
  const ratio = mileage / expectedMileage;
  // 0 miles above expected = 25, 2x expected = 0
  return clamp((1 - (ratio - 1)) * 12.5 + 12.5, 0, 25);
}

/**
 * Days on market leverage (0–15 points).
 * Fresh = 0 pts (seller confident). 60+ days = 15 pts (motivated seller).
 */
function scoreDaysOnMarket(days) {
  return clamp((days / 60) * 15, 0, 15);
}

/**
 * Private party vs dealer (0–10 points).
 * Private party = 10 (no dealer markup). Dealer = 5.
 */
function scoreSourceFactor(dealerType) {
  return dealerType === 'private' ? 10 : 5;
}

/**
 * Vehicle history (0–10 points).
 */
function scoreHistoryFactor(hasCleanTitle, hasAccidentHistory) {
  if (!hasCleanTitle) return 0;
  if (hasAccidentHistory) return 4;
  return 10;
}

/**
 * Main scoring function. Returns { score, breakdown, priceVsMarket }.
 */
function computeDealScore(listing) {
  const {
    price,
    market_avg_price: marketAvgPrice,
    mileage,
    year,
    days_on_market: daysOnMarket,
    dealer_type: dealerType,
    has_clean_title: hasCleanTitle,
    has_accident_history: hasAccidentHistory,
  } = listing;

  const pricePoints = scorePriceFactor(price, marketAvgPrice);
  const mileagePoints = scoreMileageFactor(mileage, year);
  const domPoints = scoreDaysOnMarket(daysOnMarket || 0);
  const sourcePoints = scoreSourceFactor(dealerType || 'dealer');
  const historyPoints = scoreHistoryFactor(hasCleanTitle !== false, hasAccidentHistory === true);

  const rawScore = pricePoints + mileagePoints + domPoints + sourcePoints + historyPoints;
  const score = Math.round(clamp(rawScore, 1, 100));

  const priceVsMarket = marketAvgPrice && marketAvgPrice > 0
    ? Math.round(((price - marketAvgPrice) / marketAvgPrice) * 100)
    : null;

  return {
    score,
    priceVsMarket,
    breakdown: {
      pricePoints: Math.round(pricePoints),
      mileagePoints: Math.round(mileagePoints),
      domPoints: Math.round(domPoints),
      sourcePoints: Math.round(sourcePoints),
      historyPoints: Math.round(historyPoints),
    },
  };
}

/**
 * Score tier label for a given score.
 */
function getScoreTier(score) {
  if (score >= 70) return 'great';
  if (score >= 45) return 'fair';
  return 'overpriced';
}

module.exports = { computeDealScore, getScoreTier };
