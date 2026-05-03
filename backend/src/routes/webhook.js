const express = require('express');
const router = express.Router();
const db = require('../db');
const { v4: uuidv4 } = require('uuid');

/**
 * Webhook stubs — subscribe to events and receive POST callbacks.
 * Events: new_listing | price_drop | sold
 *
 * To connect to email/SMS:
 *  1. POST /api/webhooks with { url, events, secret }
 *  2. Your endpoint will receive POST requests with event payloads
 *  3. Verify with X-Webhook-Secret header
 */

const VALID_EVENTS = ['new_listing', 'price_drop', 'sold'];

// GET /api/webhooks
router.get('/', (req, res) => {
  const subs = db.prepare('SELECT * FROM webhook_subscriptions WHERE is_active = 1').all();
  res.json(subs.map((s) => ({ ...s, events: JSON.parse(s.events) })));
});

// POST /api/webhooks
router.post('/', (req, res) => {
  const { url, events = ['new_listing', 'price_drop'], secret } = req.body;
  if (!url) return res.status(400).json({ error: 'url required' });

  const invalidEvents = events.filter((e) => !VALID_EVENTS.includes(e));
  if (invalidEvents.length) {
    return res.status(400).json({ error: `Invalid events: ${invalidEvents.join(', ')}. Valid: ${VALID_EVENTS.join(', ')}` });
  }

  const id = uuidv4();
  db.prepare('INSERT INTO webhook_subscriptions (id, url, events, secret, created_at, is_active) VALUES (?, ?, ?, ?, ?, 1)')
    .run(id, url, JSON.stringify(events), secret || null, new Date().toISOString());

  res.status(201).json({ id, url, events });
});

// DELETE /api/webhooks/:id
router.delete('/:id', (req, res) => {
  const result = db.prepare('UPDATE webhook_subscriptions SET is_active = 0 WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Subscription not found' });
  res.status(204).end();
});

// Internal: fire webhooks (called by cron/refresh service)
async function fireWebhook(event, payload) {
  const subs = db.prepare('SELECT * FROM webhook_subscriptions WHERE is_active = 1').all();
  for (const sub of subs) {
    const events = JSON.parse(sub.events || '[]');
    if (!events.includes(event)) continue;
    try {
      const body = JSON.stringify({ event, payload, timestamp: new Date().toISOString() });
      const headers = { 'Content-Type': 'application/json' };
      if (sub.secret) headers['X-Webhook-Secret'] = sub.secret;
      // Node 18+ has native fetch
      await fetch(sub.url, { method: 'POST', headers, body });
    } catch (err) {
      console.error(`[webhook] Failed to fire to ${sub.url}:`, err.message);
    }
  }
}

module.exports = router;
module.exports.fireWebhook = fireWebhook;
