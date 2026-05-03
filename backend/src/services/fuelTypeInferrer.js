/**
 * Infers the correct fuel type from make/model/trim when the API label is wrong or missing.
 * Both MarketCheck and Auto.dev frequently label hybrids as "Regular Unleaded".
 */

// Model names/trims that indicate PHEV (plug-in hybrid)
const PHEV_PATTERNS = [
  /\bprime\b/i,           // RAV4 Prime, Prius Prime
  /\bphev\b/i,
  /plug.?in/i,
  /\b4xe\b/i,             // Jeep Grand Cherokee 4xe
  /\bTFSIe\b/i,           // Audi
  /\b60e\b|\b55e\b|\b50e\b/i, // BMW PHEVs
  /recharge/i,            // Volvo
  /\bS90T8\b|\bXC60T8\b|\bXC90T8\b/i,
];

// Model names/trims that indicate full hybrid (not PHEV)
const HYBRID_PATTERNS = [
  /\bhybrid\b/i,
  /\bHEV\b/i,
];

// Model names that indicate full electric
const ELECTRIC_PATTERNS = [
  /\bEV\b/i,
  /\be-tron\b/i,          // Audi e-tron
  /\bioniq\s*5\b|\bioniq\s*6\b/i,
  /\blightning\b/i,       // F-150 Lightning
  /\bhummer\s*ev\b/i,
  /\brivian\b/i,
  /\bID\.4\b|\bID4\b/i,   // VW ID.4
  /\bMACH-E\b|\bMustang\s*Mach/i,
  /\bSilverado\s*EV\b/i,
  /\bEQS\b|\bEQE\b|\bEQB\b/i, // Mercedes EQ
];

// Make+model combos that are always hybrid/electric regardless of what the API says
const ALWAYS_ELECTRIC = new Set([
  'tesla model 3', 'tesla model y', 'tesla model s', 'tesla model x',
  'rivian r1t', 'rivian r1s',
]);

const ALWAYS_HYBRID = new Set([
  'toyota prius',        // base Prius is always hybrid
]);

/**
 * Given a listing's make, model, trim, and the API-reported fuel type,
 * return the correct fuel type string.
 */
function inferFuelType(make = '', model = '', trim = '', apiFuel = '') {
  const makeModel = `${make} ${model}`.toLowerCase().trim();
  const searchStr = `${model} ${trim}`.toLowerCase();

  // Check always-electric models first
  if (ALWAYS_ELECTRIC.has(makeModel)) return 'electric';
  if (ALWAYS_HYBRID.has(makeModel)) return 'hybrid';

  // Check patterns against model + trim combined
  for (const pat of ELECTRIC_PATTERNS) if (pat.test(searchStr)) return 'electric';
  for (const pat of PHEV_PATTERNS)    if (pat.test(searchStr)) return 'phev';
  for (const pat of HYBRID_PATTERNS)  if (pat.test(searchStr)) return 'hybrid';

  // Normalize common API-reported fuel strings before falling back
  const apiLower = apiFuel.toLowerCase();
  if (/electric|battery.?electric|bev/.test(apiLower)) return 'electric';
  if (/plug.?in|phev/.test(apiLower)) return 'phev';
  if (/hybrid|hev/.test(apiLower)) return 'hybrid';
  if (/diesel/.test(apiLower)) return 'diesel';

  return 'gas';
}

module.exports = { inferFuelType };
