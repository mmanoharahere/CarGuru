/**
 * Toyota Inventory Scraper — Playwright-based
 * Uses model-specific URLs: toyota.com/search-inventory/model/{slug}/?zipCode=XXXXX
 * Intercepts `locateVehiclesByZip` GraphQL response which returns real inventory.
 *
 * Setup (one-time): npx playwright install chromium
 */

const { chromium } = require('playwright');
const { v4: uuidv4 } = require('uuid');
const { inferFuelType } = require('../services/fuelTypeInferrer');

// Model name → URL slug mapping
const DEFAULT_MODELS = [
  { name: 'RAV4 Plug-in Hybrid',  slug: 'rav4pluginhybrid' },
  { name: 'Highlander Hybrid',    slug: 'highlanderhybrid' },
  { name: 'Sienna',               slug: 'sienna' },
  { name: 'Prius Plug-in Hybrid', slug: 'priuspluginhybrid' },
  { name: 'bZ4X',                 slug: 'bz' },
];

const ZIP    = process.env.DEFAULT_ZIP    || '95112';
const RADIUS = process.env.DEFAULT_RADIUS || '50';

async function fetchListings() {
  let models = DEFAULT_MODELS;
  if (process.env.TOYOTA_MODELS) {
    // Allow comma-separated list of slugs or "Name:slug" pairs
    models = process.env.TOYOTA_MODELS.split(',').map((m) => {
      const parts = m.trim().split(':');
      return parts.length === 2
        ? { name: parts[0].trim(), slug: parts[1].trim() }
        : { name: parts[0].trim(), slug: parts[0].trim().toLowerCase().replace(/\s+/g, '') };
    });
  }

  let browser;
  const allListings = [];

  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      viewport: { width: 1440, height: 900 },
      extraHTTPHeaders: { 'Accept-Language': 'en-US,en;q=0.9' },
    });

    for (const { name, slug } of models) {
      console.log(`[toyota] Fetching: ${name} (${slug})`);

      const url = `https://www.toyota.com/search-inventory/model/${slug}/?zipCode=${ZIP}`;
      const page = await context.newPage();

      let inventory = [];

      // Intercept locateVehiclesByZip GraphQL response
      page.on('response', async (r) => {
        if (!r.url().includes('search-inventory.toyota.com/graphql')) return;
        try {
          const body = await r.body();
          const j = JSON.parse(body.toString());
          const vehicles = j?.data?.locateVehiclesByZip?.vehicleSummary;
          if (Array.isArray(vehicles) && vehicles.length > 0) {
            inventory.push(...vehicles);
            console.log(`[toyota] ${name}: intercepted ${vehicles.length} vehicles`);
          }
        } catch { /* ignore */ }
      });

      try {
        await page.goto(url, { waitUntil: 'networkidle', timeout: 50000 });
        await page.waitForTimeout(2000);
      } catch (err) {
        console.warn(`[toyota] ${name} load timeout, trying with domcontentloaded`);
        try {
          await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
          await page.waitForTimeout(5000);
        } catch (err2) {
          console.error(`[toyota] ${name} failed:`, err2.message);
        }
      }

      await page.close();

      const normalized = inventory.map((v) => normalizeToyota(v, name));
      allListings.push(...normalized);
      console.log(`[toyota] ${name}: ${normalized.length} listings`);
    }

    await context.close();
  } catch (err) {
    console.error('[toyota] Scraper error:', err.message);
  } finally {
    if (browser) await browser.close().catch(() => null);
  }

  // Deduplicate by VIN
  const seen = new Set();
  const deduped = allListings.filter((l) => {
    const key = l.vin || l.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  console.log(`[toyota] Total unique: ${deduped.length}`);
  return deduped;
}

function normalizeToyota(v, modelHint) {
  const now = new Date().toISOString();
  const model = v.marketingSeries || modelHint;
  const year  = v.year || 2025;
  const price = v.price?.advertizedPrice || v.price?.totalMsrp || v.price?.baseMsrp || 0;
  const mileage = v.inventoryMileage || 5;
  const vin = v.vin || '';

  const photos = [];
  if (v.media?.photos?.length) {
    for (const p of v.media.photos.slice(0, 3)) {
      if (p.url) photos.push(p.url);
    }
  }
  if (!photos.length && v.jelly?.url) photos.push(v.jelly.url);

  const extColor = v.extColor?.marketingName || v.extColor?.colorCd || '';
  const trim = v.model?.marketingName || '';

  const dealerAddress = [v.dealerCity, v.dealerState].filter(Boolean).join(', ') || `Near ZIP ${ZIP}`;

  return {
    id: vin || uuidv4(),
    vin,
    year, make: 'Toyota', model, trim,
    price,
    mileage,
    condition: mileage < 100 ? 'new' : 'used',
    vehicle_type: 'suv',
    fuel_type: inferFuelType('Toyota', model, trim, v.fuelType?.name || v.fuelType || 'gas'),
    transmission: (v.transmission?.transmissionType || '').toLowerCase().includes('manual') ? 'manual' : 'automatic',
    color: extColor,
    dealer_name: v.dealerMarketingName || 'Toyota Dealer',
    dealer_type: 'dealer',
    dealer_phone: '',
    dealer_address: dealerAddress,
    dealer_lat: v.dealerLat || 37.3382,
    dealer_lng: v.dealerLng || -121.8863,
    distance_miles: v.distance || 0,
    days_on_market: 1,
    photos: JSON.stringify(photos),
    listing_url: v.vdpUrl || v.dealerWebsite || `https://www.toyota.com/search-inventory/model/${(model || '').toLowerCase().replace(/\s+/g, '')}/`,
    market_avg_price: null,
    price_history: JSON.stringify([{ date: now.split('T')[0], price }]),
    has_clean_title: 1, has_accident_history: 0,
    source: 'toyota', added_at: now, updated_at: now, is_active: 1,
  };
}

module.exports = { name: 'toyota', fetchListings };
