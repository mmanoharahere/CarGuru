/**
 * Auto.dev Scraper
 * Free tier: 1,000 calls/month — https://www.auto.dev
 * Set AUTODEV_API_KEY in .env
 */

const { v4: uuidv4 } = require('uuid');
const { inferFuelType } = require('../services/fuelTypeInferrer');

async function fetchListings({ zip = '95112', radius = 50 } = {}) {
  const key = process.env.AUTODEV_API_KEY;
  if (!key) throw new Error('AUTODEV_API_KEY not set in .env');

  let page = 1;
  const perPage = 25;
  const allListings = [];

  while (true) {
    const params = new URLSearchParams({
      zip,
      distance: radius,
      'retailListing.used': 'true',
      limit: perPage,
      page,
    });

    const res = await fetch(`https://api.auto.dev/listings?${params}`, {
      headers: { Authorization: `Bearer ${key}` },
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Auto.dev API error ${res.status}: ${text}`);
    }

    const json = await res.json();
    const items = json.data || [];
    if (items.length === 0) break;

    allListings.push(...items.map(normalize));

    // Stop after 4 pages (100 listings) to stay within free rate limits
    if (items.length < perPage || page >= 4) break;
    page++;
  }

  console.log(`[autodev] Fetched ${allListings.length} listings`);
  return allListings;
}

function normalize(item) {
  const v = item.vehicle || {};
  const r = item.retailListing || {};

  // Distance: auto.dev returns location as [lng, lat]
  let distance = 0;
  if (item.location?.length === 2) {
    distance = haversine(37.3382, -121.8863, item.location[1], item.location[0]);
  }

  const now = new Date().toISOString();
  const addedAt = item.createdAt || now;
  const daysOnMarket = Math.round((Date.now() - new Date(addedAt).getTime()) / 86400000);

  return {
    id: item.id || uuidv4(),
    vin: item.vin || '',
    year: v.year,
    make: v.make,
    model: v.model,
    trim: v.trim || '',
    price: r.price || 0,
    mileage: r.miles || 0,
    condition: r.cpo ? 'cpo' : r.used ? 'used' : 'new',
    vehicle_type: mapBodyType(v.bodyStyle || v.body),
    fuel_type: inferFuelType(v.make, v.model, v.trim, mapFuel(v.fuel)),
    transmission: (v.transmission || '').toLowerCase().includes('manual') ? 'manual' : 'automatic',
    color: v.exteriorColor || '',
    dealer_name: r.dealer || 'Unknown',
    dealer_type: 'dealer',
    dealer_phone: '',
    dealer_address: [r.city, r.state, r.zip].filter(Boolean).join(', '),
    dealer_lat: item.location?.[1] || 37.3382,
    dealer_lng: item.location?.[0] || -121.8863,
    distance_miles: Math.round(distance * 10) / 10,
    days_on_market: daysOnMarket,
    photos: JSON.stringify(r.primaryImage ? [r.primaryImage] : []),
    listing_url: r.vdp || '',
    market_avg_price: null, // enrich with NHTSA/KBB if desired
    price_history: JSON.stringify([{ date: addedAt.split('T')[0], price: r.price || 0 }]),
    has_clean_title: 1,
    has_accident_history: 0,
    source: 'autodev',
    added_at: addedAt,
    updated_at: now,
    is_active: 1,
  };
}

function mapBodyType(body = '') {
  const b = body.toLowerCase();
  if (b.includes('suv') || b.includes('crossover'))  return 'suv';
  if (b.includes('truck') || b.includes('pickup'))   return 'truck';
  if (b.includes('coupe'))                            return 'coupe';
  if (b.includes('hatchback'))                        return 'hatchback';
  if (b.includes('van') || b.includes('minivan'))     return 'van';
  return 'sedan';
}

function mapFuel(fuel = '') {
  const f = fuel.toLowerCase();
  if (f.includes('electric') && !f.includes('hybrid')) return 'electric';
  if (f.includes('plug') || f.includes('phev'))        return 'phev';
  if (f.includes('hybrid'))                            return 'hybrid';
  if (f.includes('diesel'))                            return 'diesel';
  return 'gas';
}

function haversine(lat1, lng1, lat2, lng2) {
  const R = 3959;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

module.exports = { name: 'autodev', fetchListings };
