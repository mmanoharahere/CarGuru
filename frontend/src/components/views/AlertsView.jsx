import { useListings } from '../../hooks/useListings';
import { useStore } from '../../store/useStore';
import { CarCard } from '../cards/CarCard';
import { CardSkeleton } from '../ui/Skeleton';
import { TrendingDown, Sparkles, BellOff } from 'lucide-react';
import { fmt } from '../../utils/formatters';

export function AlertsView() {
  const { listings, isLoading } = useListings();
  const seenIds = useStore((s) => s.seenIds);

  // New: not yet seen
  const newListings = listings.filter((l) => !seenIds.has(l.id));

  // Price drops: latest price is lower than second-to-last in history
  const priceDropped = listings.filter((l) => {
    const h = l.price_history || [];
    if (h.length < 2) return false;
    const prev = h[h.length - 2].price;
    const curr = h[h.length - 1].price;
    return curr < prev - 199;
  }).map((l) => {
    const h = l.price_history;
    const prev = h[h.length - 2].price;
    const curr = h[h.length - 1].price;
    return { ...l, _drop: prev - curr, _prevPrice: prev, _dropDate: h[h.length - 1].date };
  }).sort((a, b) => b._drop - a._drop);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (newListings.length === 0 && priceDropped.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <BellOff size={48} className="text-gray-300 dark:text-gray-600 mb-4" />
        <p className="font-semibold text-lg">No new alerts</p>
        <p className="text-sm text-gray-400 mt-2">Check back after the next refresh for new listings and price drops.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Price drops */}
      {priceDropped.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 font-semibold mb-4">
            <TrendingDown size={18} className="text-emerald-500" />
            Price Drops ({priceDropped.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {priceDropped.map((listing) => (
              <div key={listing.id} className="relative">
                <div className="absolute top-0 left-0 right-0 z-10 pointer-events-none">
                  <div className="mx-4 mt-4 bg-emerald-600 text-white text-xs font-semibold rounded-lg px-3 py-1.5 flex items-center gap-1.5">
                    <TrendingDown size={12} />
                    Dropped {fmt.price(listing._drop)} · was {fmt.price(listing._prevPrice)}
                  </div>
                </div>
                <div className="mt-0">
                  <CarCard listing={listing} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* New arrivals */}
      {newListings.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 font-semibold mb-4">
            <Sparkles size={18} className="text-blue-500" />
            New Arrivals ({newListings.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {newListings.map((listing) => (
              <CarCard key={listing.id} listing={listing} isNew />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
