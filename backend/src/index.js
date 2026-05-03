require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { startCron, runRefresh } = require('./cron/refreshJob');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'] }));
app.use(express.json());

// Routes
app.use('/api/listings', require('./routes/listings'));
app.use('/api/bookmarks', require('./routes/bookmarks'));
app.use('/api/refresh', require('./routes/refresh'));
app.use('/api/webhooks', require('./routes/webhook'));

// Health check
app.get('/api/health', (req, res) => {
  const listingCount = db.prepare('SELECT COUNT(*) as n FROM listings WHERE is_active=1').get().n;
  res.json({ status: 'ok', listings: listingCount, time: new Date().toISOString() });
});

// Market trends (30-day simulated data)
app.get('/api/trends', (req, res) => {
  // Generate 30 days of simulated trend data from DB stats
  const now = Date.now();
  const days = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(now - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    // Add slight variance each day
    const baseStats = db.prepare('SELECT AVG(price) as avg, COUNT(*) as count FROM listings WHERE is_active=1').get();
    const variance = (Math.random() - 0.5) * 0.06;
    return {
      date,
      avgPrice: Math.round(baseStats.avg * (1 + variance)),
      count: Math.max(10, Math.round(baseStats.count * (0.85 + Math.random() * 0.3))),
    };
  });
  res.json(days);
});

async function start() {
  // Seed DB if empty
  const count = db.prepare('SELECT COUNT(*) as n FROM listings').get().n;
  if (count === 0) {
    console.log('[startup] Database empty, running initial seed...');
    await runRefresh();
  }

  // Start background cron
  startCron();

  app.listen(PORT, () => {
    console.log(`\nCar Deal Dashboard API running on http://localhost:${PORT}`);
    console.log(`  GET /api/listings       — browse listings`);
    console.log(`  GET /api/listings/:id   — single listing`);
    console.log(`  GET /api/bookmarks      — saved cars`);
    console.log(`  POST /api/refresh       — trigger manual refresh`);
    console.log(`  GET /api/health         — health check\n`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
