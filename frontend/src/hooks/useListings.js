import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useStore } from '../store/useStore';
import { generateMockListings } from '../data/mockListings';

const API_BASE = '/api';
let USE_MOCK = false;

async function fetchListings(filters) {
  if (USE_MOCK) return fetchMockListings(filters);

  const params = new URLSearchParams();
  if (filters.minPrice)    params.set('minPrice', filters.minPrice);
  if (filters.maxPrice)    params.set('maxPrice', filters.maxPrice);
  if (filters.minYear)     params.set('minYear', filters.minYear);
  if (filters.maxYear)     params.set('maxYear', filters.maxYear);
  if (filters.maxMileage)  params.set('maxMileage', filters.maxMileage);
  if (filters.radius)      params.set('radius', filters.radius);
  if (filters.vehicleTypes?.length) params.set('vehicleTypes', filters.vehicleTypes.join(','));
  if (filters.fuelTypes?.length)    params.set('fuelTypes', filters.fuelTypes.join(','));
  if (filters.conditions?.length)   params.set('conditions', filters.conditions.join(','));
  if (filters.transmission && filters.transmission !== 'all') params.set('transmission', filters.transmission);
  if (filters.make)  params.set('make', filters.make);
  if (filters.model) params.set('model', filters.model);
  if (filters.sort)  params.set('sort', filters.sort);
  params.set('limit', 100);

  try {
    const res = await fetch(`${API_BASE}/listings?${params}`);
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    return data.listings;
  } catch {
    USE_MOCK = true;
    return fetchMockListings(filters);
  }
}

function fetchMockListings(filters) {
  let listings = generateMockListings(100);

  if (filters.minPrice)   listings = listings.filter((l) => l.price >= filters.minPrice);
  if (filters.maxPrice)   listings = listings.filter((l) => l.price <= filters.maxPrice);
  if (filters.minYear)    listings = listings.filter((l) => l.year >= filters.minYear);
  if (filters.maxYear)    listings = listings.filter((l) => l.year <= filters.maxYear);
  if (filters.maxMileage) listings = listings.filter((l) => l.mileage <= filters.maxMileage);
  if (filters.radius)     listings = listings.filter((l) => l.distance_miles <= filters.radius);
  if (filters.vehicleTypes?.length) listings = listings.filter((l) => filters.vehicleTypes.includes(l.vehicle_type));
  if (filters.fuelTypes?.length)    listings = listings.filter((l) => filters.fuelTypes.includes(l.fuel_type));
  if (filters.conditions?.length)   listings = listings.filter((l) => filters.conditions.includes(l.condition));
  if (filters.transmission && filters.transmission !== 'all') listings = listings.filter((l) => l.transmission === filters.transmission);
  if (filters.make)  listings = listings.filter((l) => l.make.toLowerCase().includes(filters.make.toLowerCase()));
  if (filters.model) listings = listings.filter((l) => l.model.toLowerCase().includes(filters.model.toLowerCase()));

  const sortFns = {
    deal_score: (a, b) => b.deal_score - a.deal_score,
    price_asc:  (a, b) => a.price - b.price,
    price_desc: (a, b) => b.price - a.price,
    mileage:    (a, b) => a.mileage - b.mileage,
    year:       (a, b) => b.year - a.year,
    newest:     (a, b) => new Date(b.added_at) - new Date(a.added_at),
  };
  const sortFn = sortFns[filters.sort] || sortFns.deal_score;
  return [...listings].sort(sortFn);
}

export function useListings() {
  const filters = useStore((s) => s.filters);
  const bookmarkIds = useStore((s) => s.bookmarkIds);
  const setLastRefresh = useStore((s) => s.setLastRefresh);

  const query = useQuery({
    queryKey: ['listings', filters],
    queryFn: async () => {
      const data = await fetchListings(filters);
      setLastRefresh(new Date().toISOString());
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Merge in local bookmark state
  const listings = query.data?.map((l) => ({
    ...l,
    is_bookmarked: bookmarkIds.has(l.id),
  })) ?? [];

  return { ...query, listings };
}

export function useRefreshListings() {
  const qc = useQueryClient();
  const setLastRefresh = useStore((s) => s.setLastRefresh);
  const addNotification = useStore((s) => s.addNotification);

  return async () => {
    // Attempt backend refresh
    try {
      await fetch(`${API_BASE}/refresh`, { method: 'POST' });
    } catch { /* backend not running */ }

    await qc.invalidateQueries({ queryKey: ['listings'] });
    setLastRefresh(new Date().toISOString());
    addNotification({ message: 'Inventory refreshed', type: 'info' });
  };
}
