const express = require('express');
const router = express.Router();
const db = require('../db');
const { runRefresh, getLastRefreshTime } = require('../cron/refreshJob');

// GET /api/refresh/status
router.get('/status', (req, res) => {
  const lastLog = db.prepare('SELECT * FROM refresh_log ORDER BY id DESC LIMIT 1').get();
  res.json({
    lastRefreshTime: getLastRefreshTime(),
    lastLog: lastLog || null,
  });
});

// POST /api/refresh — manual trigger
router.post('/', async (req, res) => {
  try {
    // Don't await — let it run in background
    runRefresh();
    res.json({ message: 'Refresh started' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/refresh/alerts — price drops & new listings
router.get('/alerts', (req, res) => {
  const since = req.query.since; // ISO string
  let priceAlerts;

  if (since) {
    priceAlerts = db.prepare(`
      SELECT pa.*, l.make, l.model, l.year, l.price as current_price
      FROM price_alerts pa
      JOIN listings l ON l.id = pa.listing_id
      WHERE pa.detected_at > ? AND pa.change_amount < 0
      ORDER BY pa.detected_at DESC
      LIMIT 50
    `).all(since);
  } else {
    priceAlerts = db.prepare(`
      SELECT pa.*, l.make, l.model, l.year, l.price as current_price
      FROM price_alerts pa
      JOIN listings l ON l.id = pa.listing_id
      WHERE pa.change_amount < 0
      ORDER BY pa.detected_at DESC
      LIMIT 50
    `).all();
  }

  const newListings = since
    ? db.prepare(`
        SELECT id, year, make, model, price, deal_score, added_at
        FROM listings
        WHERE added_at > ? AND is_active = 1
        ORDER BY added_at DESC LIMIT 20
      `).all(since)
    : [];

  res.json({ priceAlerts, newListings });
});

module.exports = router;
