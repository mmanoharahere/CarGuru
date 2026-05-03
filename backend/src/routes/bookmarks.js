const express = require('express');
const router = express.Router();
const db = require('../db');
const { v4: uuidv4 } = require('uuid');

// GET /api/bookmarks
router.get('/', (req, res) => {
  const rows = db.prepare(`
    SELECT b.*, l.*,
      b.id as bookmark_id, b.notes, b.created_at as bookmarked_at
    FROM bookmarks b
    JOIN listings l ON l.id = b.listing_id
    ORDER BY b.created_at DESC
  `).all();

  res.json(rows.map((r) => ({
    bookmarkId: r.bookmark_id,
    notes: r.notes,
    bookmarkedAt: r.bookmarked_at,
    listing: {
      ...r,
      id: r.listing_id,
      photos: tryParse(r.photos, []),
      price_history: tryParse(r.price_history, []),
      is_bookmarked: true,
      has_clean_title: r.has_clean_title === 1,
      has_accident_history: r.has_accident_history === 1,
      is_active: r.is_active === 1,
    },
  })));
});

// POST /api/bookmarks
router.post('/', (req, res) => {
  const { listingId, notes } = req.body;
  if (!listingId) return res.status(400).json({ error: 'listingId required' });

  const existing = db.prepare('SELECT id FROM bookmarks WHERE listing_id = ?').get(listingId);
  if (existing) return res.status(409).json({ error: 'Already bookmarked' });

  const listing = db.prepare('SELECT id FROM listings WHERE id = ?').get(listingId);
  if (!listing) return res.status(404).json({ error: 'Listing not found' });

  const id = uuidv4();
  db.prepare('INSERT INTO bookmarks (id, listing_id, created_at, notes) VALUES (?, ?, ?, ?)').run(
    id, listingId, new Date().toISOString(), notes || null
  );

  res.status(201).json({ id, listingId });
});

// DELETE /api/bookmarks/:listingId
router.delete('/:listingId', (req, res) => {
  const result = db.prepare('DELETE FROM bookmarks WHERE listing_id = ?').run(req.params.listingId);
  if (result.changes === 0) return res.status(404).json({ error: 'Bookmark not found' });
  res.status(204).end();
});

// PATCH /api/bookmarks/:listingId — update notes
router.patch('/:listingId', (req, res) => {
  const { notes } = req.body;
  const result = db.prepare('UPDATE bookmarks SET notes = ? WHERE listing_id = ?').run(notes, req.params.listingId);
  if (result.changes === 0) return res.status(404).json({ error: 'Bookmark not found' });
  res.json({ success: true });
});

function tryParse(val, fallback) {
  try { return JSON.parse(val); } catch { return fallback; }
}

module.exports = router;
