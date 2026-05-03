/**
 * Audi USA Inventory Scraper — Direct GraphQL API
 * Calls onegraph.audi.com/graphql (the same endpoint audiusa.com uses internally).
 * No Playwright required — works as a plain HTTP request.
 */

const https = require('https');
const { v4: uuidv4 } = require('uuid');
const { inferFuelType } = require('../services/fuelTypeInferrer');

const ZIP    = process.env.DEFAULT_ZIP    || '95112';
const RADIUS = parseInt(process.env.DEFAULT_RADIUS || '50', 10);

// San Jose area coordinates for ZIP 95112
// Could be improved with a geocoding service, but these are good defaults
const DEFAULT_LAT = 37.3382;
const DEFAULT_LNG = -121.8863;

const GQL_ENDPOINT = 'https://onegraph.audi.com/graphql';

const QUERY = `query StockCarSearch($stockIdentifier: StockIdentifierInput!, $searchParameter: StockCarSearchParameterInput) {
  stockCarSearch(stockIdentifier: $stockIdentifier, searchParameter: $searchParameter) {
    resultNumber
    results {
      paging { limit offset }
      cars {
        geoDistance { value { number formatted } unitText }
        stockCar {
          vin
          titleText
          model { name salesModelyear }
          carPrices { type price { value valueAsText formattedValue } }
          dealer { id name region }
          colorInfo {
            exteriorColor { colorInfo { text } baseColorInfo { text } }
          }
          engineInfo { fuel { code text } }
          mileage { value { number } unitText }
          weblink
        }
      }
    }
  }
}`;

async function gqlRequest(variables) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ operationName: 'StockCarSearch', query: QUERY, variables });

    const req = https.request({
      hostname: 'onegraph.audi.com',
      path: '/graphql',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Origin': 'https://www.audiusa.com',
        'Referer': 'https://www.audiusa.com/',
        'apollographql-client-name': 'fa-vlp-list-page',
        'apollographql-client-version': '5.24.1',
        'Accept': '*/*',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    }, (res) => {
      let data = '';
      res.on('data', (d) => { data += d; });
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(new Error(`JSON parse failed: ${data.slice(0, 100)}`)); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function fetchListings() {
  const allCars = [];

  try {
    // Fetch new vehicles within radius of configured ZIP
    let offset = 0;
    const pageSize = 100;
    let total = Infinity;

    while (offset < total && offset < 600) { // cap at 600 to avoid excessive requests
      const variables = {
        stockIdentifier: {
          marketIdentifier: { brand: 'A', country: 'us', language: 'en' },
          stockCarsType: 'NEW',
        },
        searchParameter: {
          geo: { latitude: DEFAULT_LAT, longitude: DEFAULT_LNG, maxDistance: RADIUS },
          paging: { limit: pageSize, offset },
          sort: { id: 'DATE_PREDATEEND', direction: 'ASC' },
          criteria: [
            { id: 'stat-import', items: ['AGC_USA_JDP'] },
            { id: 'sold-order', items: ['no'] },
          ],
        },
      };

      console.log(`[audi] Fetching offset ${offset}...`);
      const result = await gqlRequest(variables);

      if (result.errors?.length) {
        console.error('[audi] GraphQL errors:', result.errors[0]?.message);
        break;
      }

      const data = result?.data?.stockCarSearch;
      if (!data) { console.warn('[audi] No stockCarSearch in response'); break; }

      total = data.resultNumber || 0;
      const cars = data.results?.cars || [];
      allCars.push(...cars);
      console.log(`[audi] Got ${cars.length} cars (total: ${total}, fetched so far: ${allCars.length})`);

      if (cars.length < pageSize) break; // last page
      offset += pageSize;

      // Brief pause between pages
      if (offset < total) await new Promise((r) => setTimeout(r, 500));
    }
  } catch (err) {
    console.error('[audi] Scraper error:', err.message);
  }

  // Normalize + deduplicate
  const seen = new Set();
  const listings = [];
  for (const car of allCars) {
    const normalized = normalizeAudi(car);
    if (!normalized.make || !normalized.model || normalized.price <= 0) continue;
    const key = normalized.vin || normalized.id;
    if (seen.has(key)) continue;
    seen.add(key);
    listings.push(normalized);
  }

  console.log(`[audi] Total unique: ${listings.length}`);
  return listings;
}

function normalizeAudi(car) {
  const now = new Date().toISOString();
  const sc = car.stockCar || {};

  const year   = sc.model?.salesModelyear || 2025;
  const title  = sc.titleText || '';
  // titleText example: "2025 Audi Q5" — extract model from it
  const modelMatch = title.match(/\d{4}\s+Audi\s+(.+)/);
  const model  = modelMatch ? modelMatch[1] : (sc.model?.name?.replace(/^Audi\s+/, '') || 'Unknown');
  const trim   = sc.model?.name || '';

  // Price: prefer dealerPrice → final → MSRP
  const prices = sc.carPrices || [];
  const priceByType = {};
  for (const p of prices) {
    priceByType[p.type] = p.price?.value || 0;
  }
  const price = priceByType['dealerPrice'] || priceByType['final'] || priceByType['msrp'] || 0;

  const mileage = sc.mileage?.value?.number || 5;
  const vin = sc.vin || '';
  const color = sc.colorInfo?.exteriorColor?.colorInfo?.text || sc.colorInfo?.exteriorColor?.baseColorInfo?.text || '';
  const fuelCode = sc.engineInfo?.fuel?.code || 'gas';
  const distance = car.geoDistance?.value?.number || 0;

  const dealerName = sc.dealer?.name || 'Audi Dealer';
  const listingUrl = sc.weblink || 'https://www.audiusa.com/en/inventory/';

  const photos = (sc.images || []).filter((i) => i.url).map((i) => i.url).slice(0, 3);

  return {
    id: vin || uuidv4(),
    vin,
    year, make: 'Audi', model, trim,
    price,
    mileage,
    condition: mileage < 100 ? 'new' : 'used',
    vehicle_type: inferBodyType(model),
    fuel_type: inferFuelType('Audi', model, trim, mapFuelCode(fuelCode)),
    transmission: 'automatic',
    color,
    dealer_name: dealerName,
    dealer_type: 'dealer',
    dealer_phone: '',
    dealer_address: `Near ZIP ${ZIP}`,
    dealer_lat: DEFAULT_LAT,
    dealer_lng: DEFAULT_LNG,
    distance_miles: Math.round(distance * 10) / 10,
    days_on_market: 1,
    photos: JSON.stringify(photos),
    listing_url: listingUrl,
    market_avg_price: null,
    price_history: JSON.stringify([{ date: now.split('T')[0], price }]),
    has_clean_title: 1, has_accident_history: 0,
    source: 'audi', added_at: now, updated_at: now, is_active: 1,
  };
}

function mapFuelCode(code) {
  const c = (code || '').toLowerCase();
  if (c.includes('electric') || c === 'ev' || c === 'bev') return 'electric';
  if (c.includes('hybrid') || c.includes('phev') || c.includes('plug')) return 'phev';
  if (c.includes('diesel')) return 'diesel';
  return 'gas';
}

function inferBodyType(model = '') {
  const m = model.toLowerCase();
  if (m.startsWith('q') || m.includes('e-tron') || m.includes('etron') || m.includes('q4') || m.includes('q6') || m.includes('q8')) return 'suv';
  if (/^a[1-8]/.test(m) || m.includes('a3') || m.includes('a4') || m.includes('a6') || m.includes('a7') || m.includes('a8')) return 'sedan';
  if (m.includes('tt') || m.includes('r8')) return 'coupe';
  return 'suv';
}

module.exports = { name: 'audi', fetchListings };
