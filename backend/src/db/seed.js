/**
 * Database seeder — populates the DB with mock listings.
 * Run: node src/db/seed.js
 */
require('dotenv').config();
const db = require('./index');
const { fetchAllListings } = require('../scrapers');
const { computeDealScore } = require('../services/dealScorer');

async function seed() {
  console.log('Seeding database...');

  // Clear existing listings
  db.prepare('DELETE FROM listings').run();
  db.prepare('DELETE FROM refresh_log').run();

  const listings = await fetchAllListings({ count: 100 });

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

  const insertMany = db.transaction((rows) => {
    for (const row of rows) {
      const { score, priceVsMarket } = computeDealScore(row);
      insert.run({ ...row, deal_score: score, price_vs_market: priceVsMarket });
    }
  });

  insertMany(listings);
  console.log(`Seeded ${listings.length} listings`);
}

seed().catch(console.error);
