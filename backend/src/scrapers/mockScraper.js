/**
 * Mock Scraper — returns realistic synthetic listings for San Jose, CA area.
 * Replace or augment with real scrapers by implementing the same interface:
 *
 *   module.exports = { name, fetchListings(params) }
 *   fetchListings returns: Promise<listing[]>
 *   See bottom of file for the listing schema.
 */

const { v4: uuidv4 } = require('uuid');

const MAKES_MODELS = [
  { make: 'Toyota', model: 'Camry', type: 'sedan', avgPrice: { 2018: 18000, 2019: 20000, 2020: 22000, 2021: 24000, 2022: 26000, 2023: 28000, 2024: 30000 } },
  { make: 'Toyota', model: 'RAV4', type: 'suv', avgPrice: { 2018: 22000, 2019: 24000, 2020: 26000, 2021: 28500, 2022: 31000, 2023: 33000, 2024: 35000 } },
  { make: 'Toyota', model: 'Highlander', type: 'suv', avgPrice: { 2019: 32000, 2020: 35000, 2021: 38000, 2022: 40000, 2023: 43000, 2024: 46000 } },
  { make: 'Toyota', model: 'Prius', type: 'sedan', fuelType: 'hybrid', avgPrice: { 2018: 20000, 2019: 21000, 2020: 22000, 2021: 23000, 2022: 25000, 2023: 27000, 2024: 29000 } },
  { make: 'Toyota', model: 'Tacoma', type: 'truck', avgPrice: { 2018: 27000, 2019: 29000, 2020: 31000, 2021: 34000, 2022: 37000, 2023: 39000, 2024: 41000 } },
  { make: 'Honda', model: 'Accord', type: 'sedan', avgPrice: { 2018: 18000, 2019: 20000, 2020: 21000, 2021: 23000, 2022: 25000, 2023: 27000, 2024: 29000 } },
  { make: 'Honda', model: 'CR-V', type: 'suv', avgPrice: { 2018: 21000, 2019: 23000, 2020: 25000, 2021: 27000, 2022: 29000, 2023: 31000, 2024: 33000 } },
  { make: 'Honda', model: 'Civic', type: 'sedan', avgPrice: { 2018: 15000, 2019: 16000, 2020: 17500, 2021: 19000, 2022: 21000, 2023: 23000, 2024: 25000 } },
  { make: 'Honda', model: 'Pilot', type: 'suv', avgPrice: { 2019: 30000, 2020: 33000, 2021: 35000, 2022: 37000, 2023: 39000, 2024: 42000 } },
  { make: 'Ford', model: 'F-150', type: 'truck', avgPrice: { 2018: 32000, 2019: 35000, 2020: 38000, 2021: 42000, 2022: 46000, 2023: 50000, 2024: 53000 } },
  { make: 'Ford', model: 'Mustang', type: 'coupe', avgPrice: { 2018: 25000, 2019: 27000, 2020: 29000, 2021: 31000, 2022: 33000, 2023: 36000, 2024: 39000 } },
  { make: 'Ford', model: 'Explorer', type: 'suv', avgPrice: { 2019: 30000, 2020: 33000, 2021: 36000, 2022: 38000, 2023: 40000, 2024: 43000 } },
  { make: 'Chevrolet', model: 'Silverado 1500', type: 'truck', avgPrice: { 2018: 30000, 2019: 33000, 2020: 36000, 2021: 40000, 2022: 44000, 2023: 48000, 2024: 51000 } },
  { make: 'Chevrolet', model: 'Equinox', type: 'suv', avgPrice: { 2019: 20000, 2020: 22000, 2021: 24000, 2022: 26000, 2023: 28000, 2024: 30000 } },
  { make: 'BMW', model: '3 Series', type: 'sedan', avgPrice: { 2018: 28000, 2019: 31000, 2020: 34000, 2021: 37000, 2022: 40000, 2023: 44000, 2024: 48000 } },
  { make: 'BMW', model: 'X5', type: 'suv', avgPrice: { 2018: 38000, 2019: 42000, 2020: 46000, 2021: 50000, 2022: 55000, 2023: 60000, 2024: 65000 } },
  { make: 'Tesla', model: 'Model 3', type: 'sedan', fuelType: 'electric', avgPrice: { 2019: 35000, 2020: 38000, 2021: 40000, 2022: 42000, 2023: 40000, 2024: 38000 } },
  { make: 'Tesla', model: 'Model Y', type: 'suv', fuelType: 'electric', avgPrice: { 2020: 50000, 2021: 52000, 2022: 54000, 2023: 48000, 2024: 44000 } },
  { make: 'Hyundai', model: 'Sonata', type: 'sedan', avgPrice: { 2018: 17000, 2019: 18000, 2020: 19000, 2021: 21000, 2022: 23000, 2023: 25000, 2024: 27000 } },
  { make: 'Hyundai', model: 'Tucson', type: 'suv', avgPrice: { 2019: 20000, 2020: 22000, 2021: 24000, 2022: 26000, 2023: 28000, 2024: 30000 } },
  { make: 'Hyundai', model: 'Ioniq 5', type: 'suv', fuelType: 'electric', avgPrice: { 2022: 42000, 2023: 44000, 2024: 46000 } },
  { make: 'Mazda', model: 'CX-5', type: 'suv', avgPrice: { 2018: 21000, 2019: 22000, 2020: 23000, 2021: 25000, 2022: 27000, 2023: 29000, 2024: 31000 } },
  { make: 'Mazda', model: 'Mazda3', type: 'hatchback', avgPrice: { 2018: 16000, 2019: 17000, 2020: 18000, 2021: 19000, 2022: 21000, 2023: 23000, 2024: 25000 } },
  { make: 'Nissan', model: 'Altima', type: 'sedan', avgPrice: { 2018: 16000, 2019: 17500, 2020: 19000, 2021: 21000, 2022: 22000, 2023: 24000, 2024: 26000 } },
  { make: 'Nissan', model: 'Rogue', type: 'suv', avgPrice: { 2018: 20000, 2019: 21000, 2020: 22000, 2021: 24000, 2022: 26000, 2023: 28000, 2024: 30000 } },
  { make: 'Kia', model: 'Telluride', type: 'suv', avgPrice: { 2020: 32000, 2021: 36000, 2022: 40000, 2023: 42000, 2024: 44000 } },
  { make: 'Kia', model: 'Sorento', type: 'suv', avgPrice: { 2018: 22000, 2019: 24000, 2020: 26000, 2021: 28000, 2022: 30000, 2023: 32000, 2024: 34000 } },
  { make: 'Subaru', model: 'Outback', type: 'suv', avgPrice: { 2018: 22000, 2019: 23000, 2020: 25000, 2021: 27000, 2022: 29000, 2023: 31000, 2024: 33000 } },
  { make: 'Subaru', model: 'Forester', type: 'suv', avgPrice: { 2018: 21000, 2019: 22000, 2020: 23000, 2021: 25000, 2022: 27000, 2023: 29000, 2024: 31000 } },
  { make: 'Volkswagen', model: 'Jetta', type: 'sedan', avgPrice: { 2018: 15000, 2019: 16000, 2020: 17000, 2021: 18000, 2022: 20000, 2023: 22000, 2024: 24000 } },
];

const DEALERS = [
  { name: 'Stevens Creek Toyota', type: 'dealer', city: 'San Jose', lat: 37.3230, lng: -121.9508 },
  { name: 'Honda of Stevens Creek', type: 'dealer', city: 'San Jose', lat: 37.3215, lng: -121.9521 },
  { name: 'Capitol Ford', type: 'dealer', city: 'San Jose', lat: 37.3147, lng: -121.8565 },
  { name: 'Fremont Toyota', type: 'dealer', city: 'Fremont', lat: 37.5480, lng: -121.9886 },
  { name: 'Bay Area Honda', type: 'dealer', city: 'Milpitas', lat: 37.4340, lng: -121.8988 },
  { name: 'Pacific BMW', type: 'dealer', city: 'San Jose', lat: 37.3305, lng: -121.9010 },
  { name: 'Tesla San Jose', type: 'dealer', city: 'San Jose', lat: 37.3388, lng: -121.8863 },
  { name: 'Sunnyvale Hyundai', type: 'dealer', city: 'Sunnyvale', lat: 37.3765, lng: -122.0350 },
  { name: 'Gilroy Chevrolet', type: 'dealer', city: 'Gilroy', lat: 37.0058, lng: -121.5683 },
  { name: 'East Bay Mazda', type: 'dealer', city: 'Oakland', lat: 37.8044, lng: -122.2711 },
  { name: 'San Jose Nissan', type: 'dealer', city: 'San Jose', lat: 37.2989, lng: -121.8752 },
  { name: 'South Bay Kia', type: 'dealer', city: 'Santa Clara', lat: 37.3541, lng: -121.9552 },
  { name: 'Private Seller', type: 'private', city: 'San Jose', lat: 37.3382, lng: -121.8863 },
  { name: 'Private Seller', type: 'private', city: 'Mountain View', lat: 37.3861, lng: -122.0839 },
  { name: 'Private Seller', type: 'private', city: 'Fremont', lat: 37.5485, lng: -121.9886 },
];

const COLORS = ['White', 'Black', 'Silver', 'Gray', 'Red', 'Blue', 'Dark Gray', 'Pearl White', 'Midnight Blue', 'Champagne'];
const TRIMS = {
  'Toyota Camry': ['LE', 'SE', 'XSE', 'XLE', 'TRD'],
  'Toyota RAV4': ['LE', 'XLE', 'XLE Premium', 'Adventure', 'TRD Off-Road', 'Limited'],
  'Honda Accord': ['LX', 'Sport', 'EX', 'EX-L', 'Touring'],
  'Honda Civic': ['LX', 'Sport', 'EX', 'Touring'],
  'Ford F-150': ['Regular Cab XL', 'XLT', 'Lariat', 'King Ranch', 'Platinum'],
  'Tesla Model 3': ['Standard Range', 'Long Range', 'Performance'],
  'Tesla Model Y': ['Standard Range', 'Long Range', 'Performance'],
  default: ['Base', 'Sport', 'Premium', 'Limited', 'Elite'],
};

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generatePriceHistory(currentPrice, daysOnMarket) {
  const history = [];
  let price = currentPrice;
  const now = Date.now();
  // Work backwards from today
  for (let i = daysOnMarket; i >= 0; i -= rand(5, 15)) {
    const drop = i > 20 && Math.random() < 0.3 ? rand(200, 2000) : 0;
    history.unshift({
      date: new Date(now - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      price: price + drop,
    });
    if (drop > 0) price += drop; // going back in time, price was higher
  }
  // Ensure current price is last
  history[history.length - 1].price = currentPrice;
  return history;
}

function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 3959; // miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const SAN_JOSE_LAT = 37.3382;
const SAN_JOSE_LNG = -121.8863;

function generateListing(overrides = {}) {
  const vehicle = pick(MAKES_MODELS);
  const year = rand(2018, 2024);
  const marketKey = Object.keys(vehicle.avgPrice).includes(String(year))
    ? year
    : parseInt(Object.keys(vehicle.avgPrice).at(-1));
  const marketAvg = vehicle.avgPrice[marketKey] || 25000;

  // Price deviation: -25% to +20% from market
  const priceFactor = 0.75 + Math.random() * 0.45;
  const price = Math.round((marketAvg * priceFactor) / 100) * 100;

  const vehicleAge = 2026 - year;
  const baseMileage = vehicleAge * 12000;
  const mileage = Math.max(500, Math.round(baseMileage * (0.4 + Math.random() * 1.2) / 1000) * 1000);

  const dealer = pick(DEALERS);
  const distance = Math.round(haversineDistance(SAN_JOSE_LAT, SAN_JOSE_LNG, dealer.lat, dealer.lng) * 10) / 10;

  const daysOnMarket = rand(1, 120);
  const condition = year >= 2023 ? pick(['new', 'cpo', 'used']) : pick(['cpo', 'used', 'used', 'used']);
  const hasAccident = Math.random() < 0.12;
  const cleanTitle = !hasAccident && Math.random() > 0.05;

  const trimKey = `${vehicle.make} ${vehicle.model}`;
  const trimList = TRIMS[trimKey] || TRIMS.default;
  const trim = pick(trimList);

  const priceHistory = generatePriceHistory(price, daysOnMarket);

  const now = new Date();
  const addedDate = new Date(now - daysOnMarket * 24 * 60 * 60 * 1000);

  // Generate placeholder photo URLs (Unsplash car photos by color keyword)
  const colorKeyword = pick(['white-car', 'black-car', 'silver-car', 'red-car', 'blue-car']);
  const photos = [
    `https://source.unsplash.com/400x300/?${vehicle.make.toLowerCase()},${vehicle.model.toLowerCase().replace(' ', '-')}&sig=${rand(1, 9999)}`,
    `https://source.unsplash.com/400x300/?car-interior&sig=${rand(1, 9999)}`,
    `https://source.unsplash.com/400x300/?car-engine&sig=${rand(1, 9999)}`,
  ];

  const id = uuidv4();

  return {
    id,
    vin: `1${['H', 'G', 'F', 'T', 'J', 'K'][rand(0, 5)]}${Math.random().toString(36).slice(2, 8).toUpperCase()}${rand(10000, 99999)}`,
    year,
    make: vehicle.make,
    model: vehicle.model,
    trim,
    price,
    mileage,
    condition,
    vehicle_type: vehicle.type,
    fuel_type: vehicle.fuelType || 'gas',
    transmission: Math.random() > 0.08 ? 'automatic' : 'manual',
    color: pick(COLORS),
    dealer_name: dealer.name,
    dealer_type: dealer.type,
    dealer_phone: dealer.type === 'dealer' ? `(408) ${rand(200, 999)}-${rand(1000, 9999)}` : `(${pick([408, 650, 510, 831])}) ${rand(200, 999)}-${rand(1000, 9999)}`,
    dealer_address: `${rand(100, 9999)} ${pick(['Stevens Creek Blvd', 'El Camino Real', 'Capitol Expressway', 'Blossom Hill Rd', 'Story Rd', 'Bascom Ave', 'Winchester Blvd'])}, ${dealer.city}, CA`,
    dealer_lat: dealer.lat + (Math.random() - 0.5) * 0.01,
    dealer_lng: dealer.lng + (Math.random() - 0.5) * 0.01,
    distance_miles: distance,
    days_on_market: daysOnMarket,
    photos: JSON.stringify(photos),
    listing_url: `https://example.com/listing/${id}`,
    market_avg_price: marketAvg,
    price_history: JSON.stringify(priceHistory),
    has_clean_title: cleanTitle ? 1 : 0,
    has_accident_history: hasAccident ? 1 : 0,
    source: 'mock',
    added_at: addedDate.toISOString(),
    updated_at: now.toISOString(),
    is_active: 1,
    ...overrides,
  };
}

async function fetchListings({ zip = '95112', radius = 50, count = 80 } = {}) {
  // Simulate async fetch delay
  await new Promise((r) => setTimeout(r, 100));
  return Array.from({ length: count }, () => generateListing()).filter(
    (l) => l.distance_miles <= radius
  );
}

module.exports = {
  name: 'mock',
  fetchListings,
  generateListing,
};
