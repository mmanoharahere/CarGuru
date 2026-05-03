import { useListings } from '../../hooks/useListings';
import { useStore } from '../../store/useStore';
import { CarCard } from '../cards/CarCard';
import { CardSkeleton } from '../ui/Skeleton';
import { AlertCircle, SearchX } from 'lucide-react';
import { Button } from '../ui/Button';
import { useEffect } from 'react';

export function OverviewView() {
  const { listings, isLoading, isError, error } = useListings();
  const seenIds = useStore((s) => s.seenIds);
  const markSeen = useStore((s) => s.markSeen);

  // Track new listings (those not in seenIds)
  const newIds = new Set(listings.filter((l) => !seenIds.has(l.id)).map((l) => l.id));

  // Mark all current listings as seen after mount
  useEffect(() => {
    if (listings.length > 0) {
      const timer = setTimeout(() => markSeen(listings.map((l) => l.id)), 3000);
      return () => clearTimeout(timer);
    }
  }, [listings.length]);

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertCircle size={40} className="text-rose-400 mb-3" />
        <p className="font-medium">Failed to load listings</p>
        <p className="text-sm text-gray-400 mt-1">{error?.message}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <SearchX size={40} className="text-gray-300 dark:text-gray-600 mb-3" />
        <p className="font-medium">No listings match your filters</p>
        <p className="text-sm text-gray-400 mt-1">Try widening your search criteria</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* New arrivals banner */}
      {newIds.size > 0 && (
        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl px-4 py-2.5 text-sm text-blue-700 dark:text-blue-300 flex items-center gap-2">
          <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
          <strong>{newIds.size} new listing{newIds.size > 1 ? 's' : ''}</strong> since your last visit
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {listings.map((listing) => (
          <CarCard
            key={listing.id}
            listing={listing}
            isNew={newIds.has(listing.id)}
          />
        ))}
      </div>
    </div>
  );
}
