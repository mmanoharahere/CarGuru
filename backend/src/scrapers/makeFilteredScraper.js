/**
 * Factory: creates a MarketCheck-backed scraper filtered by a specific make.
 * Used for BMW, Volvo, Mazda, and any future brand additions.
 */

const { v4: uuidv4 } = require('uuid');
const { inferFuelType } = require('../services/fuelTypeInferrer');

const ZIP    = process.env.DEFAULT_ZIP    || '95112';
const RADIUS = process.env.DEFAULT_RADIUS || '50';

function createMakeScraper(make, sourceName) {
  async function fetchListings() {
    const key = process.env.MARKETCHECK_API_KEY;
    if (!key) throw new Error('MARKETCHECK_API_KEY not set in .env');

    const allListings = [];
    const label = `[${sourceName}]`;

    for (const car_type of ['new', 'used']) {
      let start = 0;
      const rows = 50;
      await new Promise((r) => setTimeout(r, 600));

      while (start < 150) {
        const params = new URLSearchParams({
          api_key: key,
          car_type,
          make,
          latitude: '37.3382',
          longitude: '-121.8863',
          radius: RADIUS,
          rows,
          start,
          include_market_value: 'true',
        });

        const res = await fetch(`https://api.marketcheck.com/v2/search/car/active?${params}`);
        if (!res.ok) {
          const text = await res.text();
          console.warn(`${label} ${car_type} fetch failed: ${res.status} ${text}`);
          break;
        }

        const json = await res.json();
        const items = json.listings || [];
        if (items.length === 0) break;

        const normalized = items
          .map((item) => normalize(item, sourceName))
          .filter((l) => l.make && l.model && l.year && l.price > 0);
        allListings.push(...normalized);
        console.log(`${label} ${car_type} offset ${start}: ${items.length} listings`);
        if (items.length < rows) break;
        start += rows;
      }
    }

    console.log(`${label} Total: ${allListings.length} listings`);
    return allListings;
  }

  return { name: sourceName, fetchListings };
}

function normalize(item, sourceName) {
  const build  = item.build  || {};
  const dealer = item.dealer || {};
  const media  = item.media  || {};

  const now        = new Date().toISOString();
  const listedDate = item.first_seen_at_date || item.scraped_at || now;
  const dom        = item.dom || Math.round((Date.now() - new Date(listedDate).getTime()) / 86400000);
  const marketValue = item.market_value?.market_value || null;

  return {
    id:    item.id   || uuidv4(),
    vin:   item.vin  || '',
    year:  build.year,
    make:  build.make,
    model: build.model,
    trim:  build.trim || '',
    price: item.price || 0,
    mileage: item.miles || 0,
    condition: item.inventory_type === 'new' ? 'new' : item.inventory_type === 'certified' ? 'cpo' : 'used',
    vehicle_type:  mapBodyType(build.body_type),
    fuel_type:     inferFuelType(build.make, build.model, build.trim, mapFuel(build.fuel_type)),
    transmission:  (build.transmission || '').toLowerCase().includes('manual') ? 'manual' : 'automatic',
    color:         build.ext_color || '',
    dealer_name:   dealer.name || 'Unknown',
    dealer_type:   item.seller_type === 'private' ? 'private' : 'dealer',
    dealer_phone:  dealer.phone || '',
    dealer_address: [dealer.street, dealer.city, dealer.state, dealer.zip].filter(Boolean).join(', '),
    dealer_lat: dealer.latitude  || 37.3382,
    dealer_lng: dealer.longitude || -121.8863,
    distance_miles: item.dist ? Math.round(item.dist * 10) / 10 : 0,
    days_on_market: dom,
    photos:       JSON.stringify(media.photo_links || []),
    listing_url:  item.vdp_url || '',
    market_avg_price: marketValue,
    price_history: JSON.stringify([{ date: listedDate.split('T')[0], price: item.price || 0 }]),
    has_clean_title:      (item.title_status || 'clean') === 'clean' ? 1 : 0,
    has_accident_history: 0,
    source:     sourceName,
    added_at:   listedDate,
    updated_at: now,
    is_active:  1,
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

module.exports = { createMakeScraper };
