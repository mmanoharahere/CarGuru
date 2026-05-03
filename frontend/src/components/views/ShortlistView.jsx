import { useStore } from '../../store/useStore';
import { useListings } from '../../hooks/useListings';
import { CarCard } from '../cards/CarCard';
import { Button } from '../ui/Button';
import { Bookmark, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';
import { fmt, cn } from '../../utils/formatters';

export function ShortlistView() {
  const bookmarkIds = useStore((s) => s.bookmarkIds);
  const setActiveView = useStore((s) => s.setActiveView);
  const { listings } = useListings();

  const bookmarked = listings.filter((l) => bookmarkIds.has(l.id));

  if (bookmarkIds.size === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Bookmark size={48} className="text-gray-300 dark:text-gray-600 mb-4" />
        <p className="font-semibold text-lg">Your shortlist is empty</p>
        <p className="text-sm text-gray-400 mt-2 mb-6">Bookmark cars from the Overview to track them here.</p>
        <Button variant="secondary" onClick={() => setActiveView('overview')}>
          Browse Listings
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">My Shortlist ({bookmarked.length})</h2>
      </div>

      {bookmarked.length === 0 && bookmarkIds.size > 0 && (
        <div className="card p-6 text-center text-sm text-gray-400">
          Your bookmarked listings may have expired. Try refreshing.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {bookmarked.map((listing) => (
          <div key={listing.id} className="relative">
            {/* Status overlay */}
            {!listing.is_active && (
              <div className="absolute inset-0 z-10 bg-black/50 rounded-2xl flex items-center justify-center">
                <div className="bg-white dark:bg-gray-900 rounded-xl px-4 py-3 text-center">
                  <XCircle size={24} className="text-rose-500 mx-auto mb-1" />
                  <p className="font-semibold text-sm">Listing Sold / Removed</p>
                </div>
              </div>
            )}
            <CarCard listing={listing} />
          </div>
        ))}
      </div>
    </div>
  );
}
