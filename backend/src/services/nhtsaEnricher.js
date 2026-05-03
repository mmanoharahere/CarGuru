/**
 * NHTSA Enricher — free, no API key.
 * - VIN decode: fills in missing specs
 * - Recall lookup: flags vehicles with open recalls
 */

const VPIC_BASE = 'https://vpic.nhtsa.dot.gov/api/vehicles';
const RECALL_BASE = 'https://api.nhtsa.gov/recalls/recallsByVehicle';

/**
 * Decode a VIN. Returns partial listing fields to merge in.
 * Uses batch endpoint for efficiency (up to 50 VINs per call).
 */
async function decodeVINBatch(vins) {
  if (!vins.length) return {};

  try {
    const body = vins.map((v) => `${v};`).join('\n');
    const res = await fetch(`${VPIC_BASE}/DecodeVINValuesBatch/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ format: 'json', data: body }),
    });

    if (!res.ok) return {};
    const json = await res.json();
    const map = {};

    for (const item of json.Results || []) {
      const vin = item.VIN;
      if (!vin) continue;
      map[vin] = {
        year: parseInt(item.ModelYear) || undefined,
        make: item.Make || undefined,
        model: item.Model || undefined,
        trim: item.Trim || undefined,
        vehicle_type: mapBodyClass(item.BodyClass),
        fuel_type: mapFuelType(item.FuelTypePrimary),
        transmission: item.TransmissionStyle?.toLowerCase().includes('manual') ? 'manual' : 'automatic',
      };
    }

    return map;
  } catch {
    return {};
  }
}

/**
 * Check for open recalls for a make/model/year.
 * Returns true if open recalls exist.
 */
async function hasOpenRecalls(make, model, year) {
  try {
    const params = new URLSearchParams({ make, model, modelYear: year });
    const res = await fetch(`${RECALL_BASE}?${params}`);
    if (!res.ok) return false;
    const json = await res.json();
    return (json.Count || 0) > 0;
  } catch {
    return false;
  }
}

/**
 * Enrich an array of listings with NHTSA data.
 * Batches VIN decodes, then does individual recall checks (throttled).
 */
async function enrichListings(listings) {
  // 1. Batch VIN decode (only for listings with a VIN that have missing data)
  const toDecodeVins = listings.filter((l) => l.vin && (!l.trim || !l.vehicle_type)).map((l) => l.vin);

  let vinMap = {};
  if (toDecodeVins.length > 0) {
    // Process in chunks of 50
    for (let i = 0; i < toDecodeVins.length; i += 50) {
      const chunk = toDecodeVins.slice(i, i + 50);
      const chunkMap = await decodeVINBatch(chunk);
      Object.assign(vinMap, chunkMap);
    }
  }

  // 2. Enrich each listing (no recall check to avoid rate limiting — call explicitly if needed)
  return listings.map((listing) => {
    const vinData = (listing.vin && vinMap[listing.vin]) || {};
    // Only merge fields that are actually defined — never overwrite with undefined
    const defined = Object.fromEntries(Object.entries(vinData).filter(([, v]) => v != null));
    return { ...listing, ...defined };
  });
}

function mapBodyClass(bodyClass = '') {
  const b = bodyClass.toLowerCase();
  if (b.includes('sport utility') || b.includes('suv')) return 'suv';
  if (b.includes('pickup'))                              return 'truck';
  if (b.includes('coupe'))                               return 'coupe';
  if (b.includes('hatchback'))                           return 'hatchback';
  if (b.includes('van') || b.includes('minivan'))        return 'van';
  return undefined; // don't override if unknown
}

function mapFuelType(fuel = '') {
  const f = fuel.toLowerCase();
  if (f.includes('electric'))  return 'electric';
  if (f.includes('hybrid'))    return 'hybrid';
  if (f.includes('diesel'))    return 'diesel';
  return undefined;
}

module.exports = { enrichListings, decodeVINBatch, hasOpenRecalls };
