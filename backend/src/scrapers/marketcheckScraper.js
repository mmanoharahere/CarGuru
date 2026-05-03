/**
 * MarketCheck Scraper
 * Free tier: 500 calls/month — https://www.marketcheck.com/api
 * Set MARKETCHECK_API_KEY in .env
 *
 * MarketCheck is ideal because it returns `market_avg_price` which
 * directly feeds the deal score's price-vs-market factor.
 */

const { v4: uuidv4 } = require('uuid');
const { inferFuelType } = require('../services/fuelTypeInferrer');

async function fetchListings({ zip = '95112', radius = 50 } = {}) {
  const key = process.env.MARKETCHECK_API_KEY;
  if (!key) throw new Error('MARKETCHECK_API_KEY not set in .env');

  const allListings = [];

  // Fetch new, used, and certified separately to get full inventory
  // Budget: 2 calls per type × 3 types = 6 calls per refresh
  for (const car_type of ['new', 'used', 'certified']) {
    let start = 0;
    const rows = 50;
    await new Promise((r) => setTimeout(r, 800)); // avoid 429 between car_type batches

    while (start < 100) {
      const params = new URLSearchParams({
        api_key: key,
        car_type,
        latitude: '37.3382',
        longitude: '-121.8863',
        radius,
        rows,
        start,
        include_market_value: 'true',
      });

      const res = await fetch(`https://api.marketcheck.com/v2/search/car/active?${params}`);
      if (!res.ok) {
        const text = await res.text();
        console.warn(`[marketcheck] ${car_type} fetch failed: ${res.status} ${text}`);
        break;
      }

      const json = await res.json();
      const items = json.listings || [];
      if (items.length === 0) break;

      const normalized = items.map(normalize).filter((l) => l.make && l.model && l.year && l.price > 0);
      allListings.push(...normalized);
      if (items.length < rows) break;
      start += rows;
    }
  }

  console.log(`[marketcheck] Fetched ${allListings.length} listings (new + used + certified)`);
  return allListings;
}

function normalize(item) {
  const build = item.build || {};
  const dealer = item.dealer || {};
  const media = item.media || {};

  const now = new Date().toISOString();
  const listedDate = item.first_seen_at_date || item.scraped_at || now;
  const daysOnMarket = item.dom || Math.round((Date.now() - new Date(listedDate).getTime()) / 86400000);

  const marketValue = item.market_value?.market_value || null;

  return {
    id: item.id || uuidv4(),
    vin: item.vin || '',
    year: build.year,
    make: build.make,
    model: build.model,
    trim: build.trim || '',
    price: item.price || 0,
    mileage: item.miles || 0,
    condition: item.inventory_type === 'certified' ? 'cpo' : item.inventory_type === 'new' ? 'new' : 'used',
    vehicle_type: mapBodyType(build.body_type),
    fuel_type: inferFuelType(build.make, build.model, build.trim, mapFuel(build.fuel_type)),
    transmission: (build.transmission || '').toLowerCase().includes('manual') ? 'manual' : 'automatic',
    color: build.ext_color || '',
    dealer_name: dealer.name || 'Unknown',
    dealer_type: item.seller_type === 'private' ? 'private' : 'dealer',
    dealer_phone: dealer.phone || '',
    dealer_address: [dealer.street, dealer.city, dealer.state, dealer.zip].filter(Boolean).join(', '),
    dealer_lat: dealer.latitude || 37.3382,
    dealer_lng: dealer.longitude || -121.8863,
    distance_miles: item.dist ? Math.round(item.dist * 10) / 10 : 0,
    days_on_market: daysOnMarket,
    photos: JSON.stringify(media.photo_links || []),
    listing_url: item.vdp_url || '',
    market_avg_price: marketValue,
    price_history: JSON.stringify([{ date: listedDate.split('T')[0], price: item.price || 0 }]),
    has_clean_title: (item.title_status || 'clean') === 'clean' ? 1 : 0,
    has_accident_history: 0, // MarketCheck doesn't provide this on free tier
    source: 'marketcheck',
    added_at: listedDate,
    updated_at: now,
    is_active: 1,
  };
}

function mapBodyType(body = '') {
  const b = body.toLowerCase();
  if (b.includes('suv') || b.includes('crossover') || b.includes('sport utility')) return 'suv';
  if (b.includes('truck') || b.includes('pickup'))  return 'truck';
  if (b.includes('coupe'))                           return 'coupe';
  if (b.includes('hatchback'))                       return 'hatchback';
  if (b.includes('van') || b.includes('minivan'))    return 'van';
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

module.exports = { name: 'marketcheck', fetchListings };
