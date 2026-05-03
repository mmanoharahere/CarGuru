/**
 * Frontend mock data — used when the backend is not running.
 * The backend returns the same shape via /api/listings.
 */

const CURRENT_YEAR = new Date().getFullYear();

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function uid() {
  return Math.random().toString(36).slice(2, 10);
}

const VEHICLES = [
  { make: 'Toyota',     model: 'Camry',          vehicle_type: 'sedan',     fuel_type: 'gas',      basePrice: 24000 },
  { make: 'Toyota',     model: 'RAV4',            vehicle_type: 'suv',       fuel_type: 'gas',      basePrice: 29000 },
  { make: 'Toyota',     model: 'Highlander',      vehicle_type: 'suv',       fuel_type: 'gas',      basePrice: 38000 },
  { make: 'Toyota',     model: 'Prius',           vehicle_type: 'sedan',     fuel_type: 'hybrid',   basePrice: 26000 },
  { make: 'Toyota',     model: 'Tacoma',          vehicle_type: 'truck',     fuel_type: 'gas',      basePrice: 36000 },
  { make: 'Honda',      model: 'Accord',          vehicle_type: 'sedan',     fuel_type: 'gas',      basePrice: 25000 },
  { make: 'Honda',      model: 'CR-V',            vehicle_type: 'suv',       fuel_type: 'gas',      basePrice: 29000 },
  { make: 'Honda',      model: 'Civic',           vehicle_type: 'sedan',     fuel_type: 'gas',      basePrice: 21000 },
  { make: 'Honda',      model: 'Pilot',           vehicle_type: 'suv',       fuel_type: 'gas',      basePrice: 38000 },
  { make: 'Ford',       model: 'F-150',           vehicle_type: 'truck',     fuel_type: 'gas',      basePrice: 44000 },
  { make: 'Ford',       model: 'Mustang',         vehicle_type: 'coupe',     fuel_type: 'gas',      basePrice: 31000 },
  { make: 'Ford',       model: 'Explorer',        vehicle_type: 'suv',       fuel_type: 'gas',      basePrice: 37000 },
  { make: 'Chevrolet',  model: 'Silverado 1500',  vehicle_type: 'truck',     fuel_type: 'gas',      basePrice: 41000 },
  { make: 'Chevrolet',  model: 'Equinox',         vehicle_type: 'suv',       fuel_type: 'gas',      basePrice: 26000 },
  { make: 'BMW',        model: '3 Series',        vehicle_type: 'sedan',     fuel_type: 'gas',      basePrice: 40000 },
  { make: 'BMW',        model: 'X5',              vehicle_type: 'suv',       fuel_type: 'gas',      basePrice: 58000 },
  { make: 'Tesla',      model: 'Model 3',         vehicle_type: 'sedan',     fuel_type: 'electric', basePrice: 40000 },
  { make: 'Tesla',      model: 'Model Y',         vehicle_type: 'suv',       fuel_type: 'electric', basePrice: 47000 },
  { make: 'Hyundai',    model: 'Sonata',          vehicle_type: 'sedan',     fuel_type: 'gas',      basePrice: 23000 },
  { make: 'Hyundai',    model: 'Tucson',          vehicle_type: 'suv',       fuel_type: 'gas',      basePrice: 27000 },
  { make: 'Hyundai',    model: 'Ioniq 5',         vehicle_type: 'suv',       fuel_type: 'electric', basePrice: 44000 },
  { make: 'Mazda',      model: 'CX-5',            vehicle_type: 'suv',       fuel_type: 'gas',      basePrice: 28000 },
  { make: 'Mazda',      model: 'Mazda3',          vehicle_type: 'hatchback', fuel_type: 'gas',      basePrice: 22000 },
  { make: 'Nissan',     model: 'Altima',          vehicle_type: 'sedan',     fuel_type: 'gas',      basePrice: 22000 },
  { make: 'Nissan',     model: 'Rogue',           vehicle_type: 'suv',       fuel_type: 'gas',      basePrice: 27000 },
  { make: 'Kia',        model: 'Telluride',       vehicle_type: 'suv',       fuel_type: 'gas',      basePrice: 40000 },
  { make: 'Kia',        model: 'Sorento',         vehicle_type: 'suv',       fuel_type: 'gas',      basePrice: 31000 },
  { make: 'Subaru',     model: 'Outback',         vehicle_type: 'suv',       fuel_type: 'gas',      basePrice: 30000 },
  { make: 'Volkswagen', model: 'Jetta',           vehicle_type: 'sedan',     fuel_type: 'gas',      basePrice: 21000 },
];

const DEALERS = [
  { dealer_name: 'Stevens Creek Toyota',  dealer_type: 'dealer',  dealer_phone: '(408) 244-5300', dealer_address: '4630 Stevens Creek Blvd, San Jose, CA', distance_miles: 3.2,  dealer_lat: 37.3230, dealer_lng: -121.9508 },
  { dealer_name: 'Honda of Stevens Creek',dealer_type: 'dealer',  dealer_phone: '(408) 246-1234', dealer_address: '4590 Stevens Creek Blvd, San Jose, CA', distance_miles: 3.4,  dealer_lat: 37.3215, dealer_lng: -121.9521 },
  { dealer_name: 'Capitol Ford',          dealer_type: 'dealer',  dealer_phone: '(408) 729-5100', dealer_address: '777 Capitol Expressway, San Jose, CA',  distance_miles: 5.8,  dealer_lat: 37.3147, dealer_lng: -121.8565 },
  { dealer_name: 'Fremont Toyota',        dealer_type: 'dealer',  dealer_phone: '(510) 793-1234', dealer_address: '5860 Cushing Pkwy, Fremont, CA',         distance_miles: 21.1, dealer_lat: 37.5480, dealer_lng: -121.9886 },
  { dealer_name: 'Bay Area Honda',        dealer_type: 'dealer',  dealer_phone: '(408) 263-4567', dealer_address: '990 W. Calaveras Blvd, Milpitas, CA',    distance_miles: 9.7,  dealer_lat: 37.4340, dealer_lng: -121.8988 },
  { dealer_name: 'Pacific BMW',           dealer_type: 'dealer',  dealer_phone: '(408) 296-7000', dealer_address: '1965 W San Carlos St, San Jose, CA',     distance_miles: 2.1,  dealer_lat: 37.3305, dealer_lng: -121.9010 },
  { dealer_name: 'Tesla San Jose',        dealer_type: 'dealer',  dealer_phone: '(408) 899-6420', dealer_address: '375 S Winchester Blvd, San Jose, CA',    distance_miles: 4.5,  dealer_lat: 37.3388, dealer_lng: -121.8863 },
  { dealer_name: 'Sunnyvale Hyundai',     dealer_type: 'dealer',  dealer_phone: '(408) 737-0808', dealer_address: '802 W El Camino Real, Sunnyvale, CA',    distance_miles: 13.2, dealer_lat: 37.3765, dealer_lng: -122.0350 },
  { dealer_name: 'South Bay Kia',         dealer_type: 'dealer',  dealer_phone: '(408) 567-4321', dealer_address: '3300 Stevens Creek Blvd, San Jose, CA', distance_miles: 4.8,  dealer_lat: 37.3541, dealer_lng: -121.9552 },
  { dealer_name: 'Private Seller',        dealer_type: 'private', dealer_phone: '(408) 555-0100', dealer_address: 'San Jose, CA 95112',                     distance_miles: 1.4,  dealer_lat: 37.3382, dealer_lng: -121.8863 },
  { dealer_name: 'Private Seller',        dealer_type: 'private', dealer_phone: '(650) 555-0199', dealer_address: 'Mountain View, CA 94043',                distance_miles: 14.8, dealer_lat: 37.3861, dealer_lng: -122.0839 },
  { dealer_name: 'East Bay Mazda',        dealer_type: 'dealer',  dealer_phone: '(510) 444-1234', dealer_address: '4499 Coliseum Way, Oakland, CA',         distance_miles: 38.5, dealer_lat: 37.8044, dealer_lng: -122.2711 },
];

const TRIMS = ['Base', 'Sport', 'EX', 'SE', 'LT', 'Limited', 'Premium', 'Touring', 'XLE', 'Lariat'];
const COLORS = ['Pearl White', 'Midnight Black', 'Silver', 'Ceramic Gray', 'Supersonic Red', 'Deep Blue', 'Champagne', 'Dark Olive'];

function generatePriceHistory(currentPrice, daysOnMarket) {
  const history = [];
  const now = Date.now();
  let price = currentPrice;
  // Walk backward
  for (let d = daysOnMarket; d >= 0; d -= rand(7, 18)) {
    const drop = d > 14 && Math.random() < 0.25 ? rand(300, 1800) : 0;
    history.unshift({
      date: new Date(now - d * 86400000).toISOString().split('T')[0],
      price: price + drop,
    });
  }
  if (history.length === 0 || history[history.length - 1].price !== currentPrice) {
    history.push({ date: new Date(now).toISOString().split('T')[0], price: currentPrice });
  }
  return history;
}

function computeDealScore(listing) {
  const { price, market_avg_price, mileage, year, days_on_market, dealer_type, has_clean_title, has_accident_history } = listing;

  // Price factor (0-40)
  const mktAvg = market_avg_price || price;
  const priceDiff = (mktAvg - price) / mktAvg;
  const pricePoints = Math.max(0, Math.min(40, priceDiff * 100 + 20));

  // Mileage factor (0-25)
  const age = Math.max(1, CURRENT_YEAR - year);
  const expectedMiles = age * 12000;
  const ratio = mileage / expectedMiles;
  const mileagePoints = Math.max(0, Math.min(25, (1 - (ratio - 1)) * 12.5 + 12.5));

  // Days on market (0-15)
  const domPoints = Math.min(15, (days_on_market / 60) * 15);

  // Source (0-10)
  const sourcePoints = dealer_type === 'private' ? 10 : 5;

  // History (0-10)
  const historyPoints = !has_clean_title ? 0 : has_accident_history ? 4 : 10;

  const score = Math.round(Math.max(1, Math.min(100, pricePoints + mileagePoints + domPoints + sourcePoints + historyPoints)));
  const price_vs_market = market_avg_price ? Math.round(((price - market_avg_price) / market_avg_price) * 100) : null;

  return { deal_score: score, price_vs_market };
}

let _cache = null;

export function generateMockListings(count = 80) {
  if (_cache) return _cache;

  const now = Date.now();
  const listings = Array.from({ length: count }, (_, idx) => {
    const v = pick(VEHICLES);
    const d = pick(DEALERS);
    const year = rand(2018, 2024);
    const age = CURRENT_YEAR - year;

    // Market avg with year-based adjustment
    const yearFactor = 1 - (age * 0.07);
    const market_avg_price = Math.round(v.basePrice * yearFactor / 500) * 500;

    // Price: -25% to +15% of market
    const priceFactor = 0.75 + Math.random() * 0.40;
    const price = Math.round((market_avg_price * priceFactor) / 100) * 100;

    const mileage = Math.round(Math.max(500, age * 12000 * (0.4 + Math.random() * 1.2)) / 1000) * 1000;
    const days_on_market = rand(1, 110);
    const condition = year >= 2023 ? pick(['new', 'cpo', 'used']) : pick(['cpo', 'used', 'used']);
    const has_accident_history = Math.random() < 0.12;
    const has_clean_title = !has_accident_history && Math.random() > 0.05;

    const id = `mock-${uid()}-${idx}`;
    const addedAt = new Date(now - days_on_market * 86400000).toISOString();
    const priceHistory = generatePriceHistory(price, days_on_market);

    const base = {
      id,
      vin: `1HG${Math.random().toString(36).slice(2, 8).toUpperCase()}${rand(10000, 99999)}`,
      year, make: v.make, model: v.model,
      trim: pick(TRIMS),
      price, mileage, condition,
      vehicle_type: v.vehicle_type,
      fuel_type: v.fuel_type,
      transmission: Math.random() > 0.08 ? 'automatic' : 'manual',
      color: pick(COLORS),
      market_avg_price,
      price_history: priceHistory,
      days_on_market,
      has_clean_title, has_accident_history,
      photos: [
        `https://picsum.photos/seed/${id}-1/400/280`,
        `https://picsum.photos/seed/${id}-2/400/280`,
        `https://picsum.photos/seed/${id}-3/400/280`,
      ],
      listing_url: `#listing-${id}`,
      source: 'mock',
      added_at: addedAt,
      updated_at: new Date().toISOString(),
      is_active: true,
      is_bookmarked: false,
      ...d,
    };

    const { deal_score, price_vs_market } = computeDealScore(base);
    return { ...base, deal_score, price_vs_market };
  });

  _cache = listings;
  return listings;
}

export function clearMockCache() {
  _cache = null;
}
