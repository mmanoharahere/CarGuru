const express = require('express');
const router = express.Router();
const db = require('../db');

// Build WHERE clause from query params
function buildFilters(query) {
  const conditions = ['l.is_active = 1'];
  const params = {};

  if (query.minPrice) { conditions.push('l.price >= @minPrice'); params.minPrice = Number(query.minPrice); }
  if (query.maxPrice) { conditions.push('l.price <= @maxPrice'); params.maxPrice = Number(query.maxPrice); }
  if (query.minYear)  { conditions.push('l.year >= @minYear');  params.minYear  = Number(query.minYear);  }
  if (query.maxYear)  { conditions.push('l.year <= @maxYear');  params.maxYear  = Number(query.maxYear);  }
  if (query.maxMileage) { conditions.push('l.mileage <= @maxMileage'); params.maxMileage = Number(query.maxMileage); }
  if (query.radius)   { conditions.push('l.distance_miles <= @radius'); params.radius = Number(query.radius); }

  if (query.vehicleTypes) {
    const types = query.vehicleTypes.split(',').map((t) => t.trim()).filter(Boolean);
    if (types.length) {
      conditions.push(`l.vehicle_type IN (${types.map((_, i) => `@vt${i}`).join(',')})`);
      types.forEach((t, i) => { params[`vt${i}`] = t; });
    }
  }

  if (query.fuelTypes) {
    const types = query.fuelTypes.split(',').map((t) => t.trim()).filter(Boolean);
    if (types.length) {
      conditions.push(`l.fuel_type IN (${types.map((_, i) => `@ft${i}`).join(',')})`);
      types.forEach((t, i) => { params[`ft${i}`] = t; });
    }
  }

  if (query.conditions) {
    const conds = query.conditions.split(',').map((c) => c.trim()).filter(Boolean);
    if (conds.length) {
      conditions.push(`l.condition IN (${conds.map((_, i) => `@cond${i}`).join(',')})`);
      conds.forEach((c, i) => { params[`cond${i}`] = c; });
    }
  }

  if (query.transmission && query.transmission !== 'all') {
    conditions.push('l.transmission = @transmission');
    params.transmission = query.transmission;
  }

  if (query.make) {
    conditions.push('LOWER(l.make) LIKE @make');
    params.make = `%${query.make.toLowerCase()}%`;
  }

  if (query.model) {
    conditions.push('LOWER(l.model) LIKE @model');
    params.model = `%${query.model.toLowerCase()}%`;
  }

  return { conditions, params };
}

const SORT_MAP = {
  deal_score: 'l.deal_score DESC',
  price_asc: 'l.price ASC',
  price_desc: 'l.price DESC',
  mileage: 'l.mileage ASC',
  year: 'l.year DESC',
  newest: 'l.added_at DESC',
};

// GET /api/listings
router.get('/', (req, res) => {
  try {
    const { conditions, params } = buildFilters(req.query);
    const sortKey = req.query.sort || 'deal_score';
    const orderBy = SORT_MAP[sortKey] || SORT_MAP.deal_score;
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const offset = Number(req.query.offset) || 0;

    const where = conditions.join(' AND ');
    const rows = db.prepare(`
      SELECT l.*,
        CASE WHEN b.id IS NOT NULL THEN 1 ELSE 0 END as is_bookmarked,
        pa.old_price, pa.new_price, pa.change_amount, pa.detected_at as price_changed_at
      FROM listings l
      LEFT JOIN bookmarks b ON b.listing_id = l.id
      LEFT JOIN (
        SELECT listing_id, old_price, new_price, change_amount, detected_at,
               ROW_NUMBER() OVER (PARTITION BY listing_id ORDER BY detected_at DESC) as rn
        FROM price_alerts
      ) pa ON pa.listing_id = l.id AND pa.rn = 1
      WHERE ${where}
      ORDER BY ${orderBy}
      LIMIT @limit OFFSET @offset
    `).all({ ...params, limit, offset });

    const total = db.prepare(`SELECT COUNT(*) as n FROM listings l WHERE ${where}`).get(params).n;

    res.json({
      listings: rows.map(parseListingRow),
      total,
      limit,
      offset,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/listings/:id
router.get('/:id', (req, res) => {
  const row = db.prepare(`
    SELECT l.*,
      CASE WHEN b.id IS NOT NULL THEN 1 ELSE 0 END as is_bookmarked
    FROM listings l
    LEFT JOIN bookmarks b ON b.listing_id = l.id
    WHERE l.id = ?
  `).get(req.params.id);

  if (!row) return res.status(404).json({ error: 'Listing not found' });
  res.json(parseListingRow(row));
});

// GET /api/listings/meta/makes
router.get('/meta/makes', (req, res) => {
  const makes = db.prepare('SELECT DISTINCT make FROM listings WHERE is_active=1 ORDER BY make').all().map((r) => r.make);
  res.json(makes);
});

// GET /api/listings/meta/models?make=Toyota
router.get('/meta/models', (req, res) => {
  const { make } = req.query;
  let rows;
  if (make) {
    rows = db.prepare('SELECT DISTINCT model FROM listings WHERE is_active=1 AND make=? ORDER BY model').all(make);
  } else {
    rows = db.prepare('SELECT DISTINCT make, model FROM listings WHERE is_active=1 ORDER BY make, model').all();
  }
  res.json(rows.map((r) => r.model || r));
});

// GET /api/listings/meta/stats — for market trends panel
router.get('/meta/stats', (req, res) => {
  const stats = db.prepare(`
    SELECT
      COUNT(*) as total_active,
      AVG(price) as avg_price,
      MIN(price) as min_price,
      MAX(price) as max_price,
      AVG(mileage) as avg_mileage,
      AVG(deal_score) as avg_score
    FROM listings WHERE is_active = 1
  `).get();

  const byType = db.prepare(`
    SELECT vehicle_type, COUNT(*) as count, AVG(price) as avg_price
    FROM listings WHERE is_active = 1
    GROUP BY vehicle_type
  `).all();

  const priceDistribution = db.prepare(`
    SELECT
      CASE
        WHEN price < 10000 THEN '<$10k'
        WHEN price < 20000 THEN '$10-20k'
        WHEN price < 30000 THEN '$20-30k'
        WHEN price < 40000 THEN '$30-40k'
        WHEN price < 50000 THEN '$40-50k'
        ELSE '$50k+'
      END as range,
      COUNT(*) as count
    FROM listings WHERE is_active = 1
    GROUP BY range
    ORDER BY MIN(price)
  `).all();

  res.json({ ...stats, byType, priceDistribution });
});

function parseListingRow(row) {
  return {
    ...row,
    photos: tryParse(row.photos, []),
    price_history: tryParse(row.price_history, []),
    is_bookmarked: row.is_bookmarked === 1,
    has_clean_title: row.has_clean_title === 1,
    has_accident_history: row.has_accident_history === 1,
    is_active: row.is_active === 1,
  };
}

function tryParse(val, fallback) {
  try { return JSON.parse(val); } catch { return fallback; }
}

module.exports = router;
