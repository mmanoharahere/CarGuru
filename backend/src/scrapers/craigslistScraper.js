/**
 * Craigslist RSS Scraper — no API key, no account needed.
 * Uses the official Craigslist Atom/RSS feed (format=rss).
 * Returns ~25 most recent listings per query. No pagination available.
 *
 * NOTE: Craigslist has bot detection. If you see 403/empty results,
 * add a User-Agent header or run behind a browser (Puppeteer). The RSS
 * feed endpoint is generally more permissive than the HTML search page.
 */

const { v4: uuidv4 } = require('uuid');

// Multiple queries to capture different vehicle types
const QUERIES = [
  // All cars/trucks by owner
  { url: 'https://sfbay.craigslist.org/search/sby/cto', params: {} },
  // All cars/trucks by dealer
  { url: 'https://sfbay.craigslist.org/search/sby/ctd', params: {} },
];

async function fetchListings({ zip = '95112', radius = 50 } = {}) {
  const allListings = [];

  for (const query of QUERIES) {
    try {
      const listings = await fetchQuery(query.url, {
        postal: zip,
        search_distance: radius,
        hasPic: 1,
        format: 'rss',
        ...query.params,
      });
      allListings.push(...listings);
    } catch (err) {
      console.warn(`[craigslist] Query failed: ${err.message}`);
    }
  }

  // Deduplicate by listing URL
  const seen = new Set();
  const deduped = allListings.filter((l) => {
    if (seen.has(l.listing_url)) return false;
    seen.add(l.listing_url);
    return true;
  });

  console.log(`[craigslist] Fetched ${deduped.length} listings`);
  return deduped;
}

async function fetchQuery(baseUrl, params) {
  const url = `${baseUrl}?${new URLSearchParams(params)}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; RSS reader)',
      Accept: 'application/rss+xml, application/xml, text/xml',
    },
  });

  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  const xml = await res.text();
  return parseRSS(xml, params.postal);
}

function parseRSS(xml, zip) {
  const items = [];
  const now = new Date().toISOString();

  // Simple regex-based XML parse (avoids adding an XML parser dependency)
  const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);

  for (const match of itemMatches) {
    const item = match[1];

    const title = extractTag(item, 'title') || '';
    const link  = extractTag(item, 'link')  || extractTag(item, 'guid') || '';
    const desc  = extractTag(item, 'description') || '';
    const date  = extractTag(item, 'dc:date') || extractTag(item, 'pubDate') || now;
    const lat   = extractTag(item, 'geo:lat');
    const lng   = extractTag(item, 'geo:long');

    // Extract photo URL from enclosure or description img tag
    const photoMatch = item.match(/enc:enclosure.*?url="([^"]+)"/s) || desc.match(/<img[^>]+src="([^"]+)"/);
    const photo = photoMatch?.[1] || '';

    // Parse "YEAR MAKE MODEL - $PRICE" from title
    const titleMatch = title.match(/^(\d{4})\s+(.+?)\s*[-–]\s*\$?([\d,]+)/);
    const year  = titleMatch ? parseInt(titleMatch[1]) : null;
    const makeModel = titleMatch ? titleMatch[2].trim() : title;
    const price = titleMatch ? parseInt(titleMatch[3].replace(/,/g, '')) : 0;
    const make  = makeModel.split(' ')[0] || '';
    const model = makeModel.split(' ').slice(1).join(' ') || '';

    // Days on market
    const listedDate = new Date(date);
    const daysOnMarket = Math.max(0, Math.round((Date.now() - listedDate.getTime()) / 86400000));

    // Distance from San Jose (if lat/lon available)
    let distance = 30; // default
    if (lat && lng) {
      distance = haversine(37.3382, -121.8863, parseFloat(lat), parseFloat(lng));
    }

    // Detect private vs dealer from URL path (cto = by owner, ctd = by dealer)
    const isOwner = link.includes('/cto/') || link.includes('/d/');
    const dealerType = isOwner ? 'private' : 'dealer';

    if (!year || !price) continue; // skip unstructured listings

    items.push({
      id: uuidv4(),
      vin: '',
      year,
      make,
      model,
      trim: '',
      price,
      mileage: extractMileage(desc),
      condition: 'used',
      vehicle_type: 'sedan', // can't reliably determine from title
      fuel_type: 'gas',
      transmission: desc.toLowerCase().includes('manual') || desc.toLowerCase().includes('5-speed') || desc.toLowerCase().includes('6-speed') ? 'manual' : 'automatic',
      color: '',
      dealer_name: dealerType === 'private' ? 'Private Seller' : 'Dealer',
      dealer_type: dealerType,
      dealer_phone: '',
      dealer_address: `Near ZIP ${zip}`,
      dealer_lat: lat ? parseFloat(lat) : 37.3382,
      dealer_lng: lng ? parseFloat(lng) : -121.8863,
      distance_miles: Math.round(distance * 10) / 10,
      days_on_market: daysOnMarket,
      photos: JSON.stringify(photo ? [photo] : []),
      listing_url: link,
      market_avg_price: null,
      price_history: JSON.stringify([{ date: listedDate.toISOString().split('T')[0], price }]),
      has_clean_title: desc.toLowerCase().includes('clean title') ? 1 : 1, // assume clean unless stated
      has_accident_history: (desc.toLowerCase().includes('accident') || desc.toLowerCase().includes('rebuilt')) ? 1 : 0,
      source: 'craigslist',
      added_at: listedDate.toISOString(),
      updated_at: now,
      is_active: 1,
    });
  }

  return items;
}

function extractTag(xml, tag) {
  const m = xml.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`, 'i'))
    || xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? m[1].trim() : null;
}

function extractMileage(text) {
  const m = text.match(/(\d[\d,]+)\s*(miles?|mi\b|k\s*miles?)/i);
  if (!m) return 0;
  const raw = parseInt(m[1].replace(/,/g, ''));
  return m[2].toLowerCase().startsWith('k') ? raw * 1000 : raw;
}

function haversine(lat1, lng1, lat2, lng2) {
  const R = 3959;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

module.exports = { name: 'craigslist', fetchListings };
