const cron = require('node-cron');
const db = require('../db');
const { fetchAllListings } = require('../scrapers');
const { computeDealScore } = require('../services/dealScorer');
const { v4: uuidv4 } = require('uuid');

let lastRefreshTime = null;
let isRefreshing = false;

async function runRefresh() {
  if (isRefreshing) {
    console.log('[cron] Refresh already in progress, skipping');
    return;
  }
  isRefreshing = true;

  const logId = db
    .prepare('INSERT INTO refresh_log (started_at, status) VALUES (?, ?) RETURNING id')
    .get(new Date().toISOString(), 'running').id;

  let added = 0;
  let priceChanged = 0;
  let removed = 0;

  try {
    console.log('[cron] Starting inventory refresh...');
    const fresh = await fetchAllListings({ count: 100 });

    const existingIds = new Set(
      db.prepare('SELECT id FROM listings WHERE is_active = 1').all().map((r) => r.id)
    );
    const freshIds = new Set(fresh.map((l) => l.id));

    // Mark removed
    for (const id of existingIds) {
      if (!freshIds.has(id)) {
        db.prepare('UPDATE listings SET is_active = 0, updated_at = ? WHERE id = ?').run(
          new Date().toISOString(),
          id
        );
        removed++;
      }
    }

    const insert = db.prepare(`
      INSERT OR REPLACE INTO listings (
        id, vin, year, make, model, trim, price, mileage, condition,
        vehicle_type, fuel_type, transmission, color,
        dealer_name, dealer_type, dealer_phone, dealer_address, dealer_lat, dealer_lng,
        distance_miles, days_on_market, photos, listing_url,
        market_avg_price, price_history, has_clean_title, has_accident_history,
        deal_score, price_vs_market, source, added_at, updated_at, is_active
      ) VALUES (
        @id, @vin, @year, @make, @model, @trim, @price, @mileage, @condition,
        @vehicle_type, @fuel_type, @transmission, @color,
        @dealer_name, @dealer_type, @dealer_phone, @dealer_address, @dealer_lat, @dealer_lng,
        @distance_miles, @days_on_market, @photos, @listing_url,
        @market_avg_price, @price_history, @has_clean_title, @has_accident_history,
        @deal_score, @price_vs_market, @source, @added_at, @updated_at, @is_active
      )
    `);

    const upsertAll = db.transaction((rows) => {
      for (const row of rows) {
        const existing = db.prepare('SELECT price, price_history FROM listings WHERE id = ?').get(row.id);

        if (existing && existing.price !== row.price) {
          // Price changed — log it
          db.prepare(`
            INSERT INTO price_alerts (id, listing_id, old_price, new_price, change_amount, detected_at)
            VALUES (?, ?, ?, ?, ?, ?)
          `).run(uuidv4(), row.id, existing.price, row.price, row.price - existing.price, new Date().toISOString());
          priceChanged++;

          // Merge price history
          const oldHistory = JSON.parse(existing.price_history || '[]');
          const newHistory = JSON.parse(row.price_history || '[]');
          const merged = [...oldHistory, ...newHistory.slice(-3)];
          row.price_history = JSON.stringify(merged.slice(-30));
        }

        // Guard against missing required fields
        if (!row.id)    row.id    = uuidv4();
        if (!row.make)  return;
        if (!row.model) return;
        if (!row.year)  return;

        const { score, priceVsMarket } = computeDealScore(row);
        insert.run({ ...row, deal_score: score, price_vs_market: priceVsMarket });

        if (!existingIds.has(row.id)) added++;
      }
    });

    upsertAll(fresh);

    lastRefreshTime = new Date().toISOString();
    db.prepare('UPDATE refresh_log SET completed_at=?, listings_added=?, listings_removed=?, listings_price_changed=?, status=? WHERE id=?')
      .run(lastRefreshTime, added, removed, priceChanged, 'success', logId);

    console.log(`[cron] Refresh complete: +${added} new, ${removed} removed, ${priceChanged} price changes`);
  } catch (err) {
    console.error('[cron] Refresh failed:', err);
    db.prepare('UPDATE refresh_log SET completed_at=?, status=?, error=? WHERE id=?')
      .run(new Date().toISOString(), 'error', err.message, logId);
  } finally {
    isRefreshing = false;
  }
}

function startCron() {
  const schedule = process.env.REFRESH_CRON || '0 */4 * * *';
  console.log(`[cron] Scheduled refresh: "${schedule}"`);
  cron.schedule(schedule, runRefresh);
}

function getLastRefreshTime() {
  return lastRefreshTime;
}

module.exports = { startCron, runRefresh, getLastRefreshTime };
