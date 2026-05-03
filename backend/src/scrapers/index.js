/**
 * Scraper Aggregator
 *
 * To add a real data source:
 * 1. Create a new file in this directory, e.g. `marketcheckScraper.js`
 * 2. Export: { name: string, fetchListings(params): Promise<listing[]> }
 * 3. Register it below in the SCRAPERS map
 * 4. Set DATA_SOURCE=marketcheck in .env
 *
 * The listing schema is documented in mockScraper.js.
 */

const mockScraper = require('./mockScraper');

const SCRAPERS = {
  mock:        mockScraper,
  autodev:     require('./autoDevScraper'),
  marketcheck: require('./marketcheckScraper'),
  craigslist:  require('./craigslistScraper'),
  toyota:      require('./toyotaScraper'),
  audi:        require('./audiScraper'),
  bmw:         require('./bmwScraper'),
  volvo:       require('./volvoScraper'),
  mazda:       require('./mazdaScraper'),
};

function getActiveScraper() {
  const source = process.env.DATA_SOURCE || 'mock';
  const scraper = SCRAPERS[source];
  if (!scraper) {
    console.warn(`Unknown DATA_SOURCE="${source}", falling back to mock`);
    return SCRAPERS.mock;
  }
  return scraper;
}

// Sources that all share the MarketCheck API key — must run sequentially to avoid 429s
const MARKETCHECK_SOURCES = new Set(['marketcheck', 'bmw', 'volvo', 'mazda']);

async function fetchAllListings(params = {}) {
  // Support comma-separated sources e.g. DATA_SOURCE=marketcheck,autodev
  const sourceNames = (process.env.DATA_SOURCE || 'mock').split(',').map((s) => s.trim());

  let listings = [];

  if (sourceNames.length === 1) {
    const scraper = SCRAPERS[sourceNames[0]] || SCRAPERS.mock;
    console.log(`[scrapers] Fetching via "${scraper.name}"`);
    listings = await scraper.fetchListings(params);
  } else {
    // Split into MarketCheck-based (sequential) and independent (parallel) sources
    const mcNames    = sourceNames.filter((n) => MARKETCHECK_SOURCES.has(n));
    const otherNames = sourceNames.filter((n) => !MARKETCHECK_SOURCES.has(n) && SCRAPERS[n]);

    // Run non-MarketCheck scrapers in parallel
    const parallelPromises = otherNames.map((name) => {
      const scraper = SCRAPERS[name];
      console.log(`[scrapers] Fetching via "${scraper.name}" (parallel)`);
      return scraper.fetchListings(params);
    });

    // Run MarketCheck-based scrapers sequentially to avoid 429
    async function runMCSequential() {
      const out = [];
      for (const name of mcNames) {
        const scraper = SCRAPERS[name];
        if (!scraper) { console.warn(`[scrapers] Unknown source "${name}", skipping`); continue; }
        console.log(`[scrapers] Fetching via "${scraper.name}" (sequential/mc)`);
        try {
          const result = await scraper.fetchListings(params);
          out.push(...result);
        } catch (err) {
          console.warn(`[scrapers] ${name} failed: ${err.message}`);
        }
        if (mcNames.indexOf(name) < mcNames.length - 1) {
          await new Promise((r) => setTimeout(r, 1500)); // pause between MC sources
        }
      }
      return out;
    }

    // Warn about unknown sources
    sourceNames.forEach((name) => {
      if (!SCRAPERS[name]) console.warn(`[scrapers] Unknown source "${name}", skipping`);
    });

    const [parallelResults, mcListings] = await Promise.all([
      Promise.allSettled(parallelPromises),
      runMCSequential(),
    ]);

    const seen = new Set();

    // Merge parallel (non-MC) results
    for (const result of parallelResults) {
      if (result.status === 'rejected') { console.warn('[scrapers] Source failed:', result.reason?.message); continue; }
      for (const listing of result.value) {
        const key = listing.vin || listing.id;
        if (!seen.has(key)) { seen.add(key); listings.push(listing); }
      }
    }

    // Merge sequential MarketCheck results
    for (const listing of mcListings) {
      const key = listing.vin || listing.id;
      if (!seen.has(key)) { seen.add(key); listings.push(listing); }
    }

    console.log(`[scrapers] Combined total: ${listings.length} listings from ${sourceNames.join(', ')}`);
  }

  // Optionally enrich with NHTSA VIN decode (free, no key)
  if (process.env.NHTSA_ENRICH !== 'false' && !sourceNames.includes('mock')) {
    try {
      const { enrichListings } = require('../services/nhtsaEnricher');
      listings = await enrichListings(listings);
      console.log(`[scrapers] NHTSA enrichment complete`);
    } catch (err) {
      console.warn(`[scrapers] NHTSA enrichment failed (non-fatal): ${err.message}`);
    }
  }

  return listings;
}

module.exports = { fetchAllListings };
