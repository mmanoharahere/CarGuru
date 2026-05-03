const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../data/cars.db');

// Ensure data directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS listings (
    id TEXT PRIMARY KEY,
    vin TEXT,
    year INTEGER NOT NULL,
    make TEXT NOT NULL,
    model TEXT NOT NULL,
    trim TEXT,
    price INTEGER NOT NULL,
    mileage INTEGER NOT NULL,
    condition TEXT NOT NULL,
    vehicle_type TEXT NOT NULL,
    fuel_type TEXT NOT NULL,
    transmission TEXT NOT NULL,
    color TEXT,
    dealer_name TEXT,
    dealer_type TEXT NOT NULL DEFAULT 'dealer',
    dealer_phone TEXT,
    dealer_address TEXT,
    dealer_lat REAL,
    dealer_lng REAL,
    distance_miles REAL NOT NULL,
    days_on_market INTEGER NOT NULL DEFAULT 0,
    photos TEXT NOT NULL DEFAULT '[]',
    listing_url TEXT,
    market_avg_price INTEGER,
    price_history TEXT NOT NULL DEFAULT '[]',
    has_clean_title INTEGER NOT NULL DEFAULT 1,
    has_accident_history INTEGER NOT NULL DEFAULT 0,
    deal_score INTEGER,
    price_vs_market REAL,
    source TEXT NOT NULL DEFAULT 'mock',
    added_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS bookmarks (
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    notes TEXT,
    FOREIGN KEY (listing_id) REFERENCES listings(id)
  );

  CREATE TABLE IF NOT EXISTS price_alerts (
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL,
    old_price INTEGER NOT NULL,
    new_price INTEGER NOT NULL,
    change_amount INTEGER NOT NULL,
    detected_at TEXT NOT NULL,
    FOREIGN KEY (listing_id) REFERENCES listings(id)
  );

  CREATE TABLE IF NOT EXISTS refresh_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at TEXT NOT NULL,
    completed_at TEXT,
    listings_added INTEGER DEFAULT 0,
    listings_removed INTEGER DEFAULT 0,
    listings_price_changed INTEGER DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'running',
    error TEXT
  );

  CREATE TABLE IF NOT EXISTS webhook_subscriptions (
    id TEXT PRIMARY KEY,
    url TEXT NOT NULL,
    events TEXT NOT NULL DEFAULT '["new_listing","price_drop","sold"]',
    secret TEXT,
    created_at TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
  );

  CREATE INDEX IF NOT EXISTS idx_listings_active ON listings(is_active);
  CREATE INDEX IF NOT EXISTS idx_listings_make_model ON listings(make, model);
  CREATE INDEX IF NOT EXISTS idx_listings_price ON listings(price);
  CREATE INDEX IF NOT EXISTS idx_listings_deal_score ON listings(deal_score DESC);
`);

module.exports = db;
