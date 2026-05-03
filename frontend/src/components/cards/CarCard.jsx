import { useState } from 'react';
import { Bookmark, BookmarkCheck, GitCompareArrows, MapPin, Gauge, Calendar, TrendingDown, Sparkles, ExternalLink } from 'lucide-react';
import { DealScoreBadge } from './DealScoreBadge';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { fmt, cn, getScoreTier } from '../../utils/formatters';
import { useStore } from '../../store/useStore';

const CONDITION_BADGE = {
  new:  { label: 'New',  variant: 'blue' },
  cpo:  { label: 'CPO',  variant: 'purple' },
  used: { label: 'Used', variant: 'default' },
};

const FUEL_ICON = {
  electric: '⚡',
  hybrid:   '🔋',
  diesel:   '🛢️',
  gas:      '⛽',
};

export function CarCard({ listing, isNew = false }) {
  const [imgError, setImgError] = useState(false);
  const bookmarkIds = useStore((s) => s.bookmarkIds);
  const toggleBookmark = useStore((s) => s.toggleBookmark);
  const compareList = useStore((s) => s.compareList);
  const addToCompare = useStore((s) => s.addToCompare);
  const removeFromCompare = useStore((s) => s.removeFromCompare);
  const setSelectedListing = useStore((s) => s.setSelectedListing);

  const bookmarked = bookmarkIds.has(listing.id);
  const inCompare = compareList.some((c) => c.id === listing.id);
  const tier = getScoreTier(listing.deal_score);
  const cond = CONDITION_BADGE[listing.condition] || CONDITION_BADGE.used;
  const priceDropped = listing.price_vs_market < -5;
  const priceRise = listing.price_vs_market > 10;

  // Latest price change
  const history = listing.price_history || [];
  const prevPrice = history.length >= 2 ? history[history.length - 2]?.price : null;
  const priceDiff = prevPrice ? listing.price - prevPrice : null;

  return (
    <div
      className={cn(
        'card overflow-hidden group cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-0.5',
        tier === 'great' && 'ring-1 ring-emerald-200 dark:ring-emerald-800'
      )}
      onClick={() => setSelectedListing(listing)}
    >
      {/* Photo */}
      <div className="relative h-44 bg-gray-100 dark:bg-gray-800 overflow-hidden">
        {!imgError ? (
          <img
            src={listing.photos?.[0]}
            alt={`${listing.year} ${listing.make} ${listing.model}`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-4xl">🚗</span>
          </div>
        )}

        {/* Overlay badges */}
        <div className="absolute top-2.5 left-2.5 flex gap-1.5">
          <Badge variant={cond.variant}>{cond.label}</Badge>
          {isNew && (
            <Badge variant="blue" className="animate-pulse-subtle">
              <Sparkles size={10} /> NEW
            </Badge>
          )}
        </div>

        {/* Price drop banner */}
        {priceDiff && priceDiff < -200 && (
          <div className="absolute bottom-0 left-0 right-0 bg-emerald-600/90 text-white text-xs font-medium px-3 py-1 flex items-center gap-1">
            <TrendingDown size={12} />
            Price dropped {fmt.price(Math.abs(priceDiff))}
          </div>
        )}

        {/* Action buttons */}
        <div className="absolute top-2.5 right-2.5 flex gap-1.5">
          <button
            onClick={(e) => { e.stopPropagation(); toggleBookmark(listing.id); }}
            className={cn(
              'w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
              bookmarked
                ? 'bg-blue-600 text-white'
                : 'bg-white/80 dark:bg-gray-900/80 text-gray-600 hover:text-blue-600'
            )}
            title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
          >
            {bookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              inCompare ? removeFromCompare(listing.id) : addToCompare(listing);
            }}
            className={cn(
              'w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
              inCompare
                ? 'bg-purple-600 text-white'
                : 'bg-white/80 dark:bg-gray-900/80 text-gray-600 hover:text-purple-600',
              compareList.length >= 3 && !inCompare && 'opacity-40 cursor-not-allowed'
            )}
            disabled={compareList.length >= 3 && !inCompare}
            title={inCompare ? 'Remove from compare' : 'Add to compare'}
          >
            <GitCompareArrows size={15} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title row */}
        <div className="flex items-start justify-between gap-2 mb-1">
          <div>
            <h3 className="font-semibold text-sm leading-tight">
              {listing.year} {listing.make} {listing.model}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{listing.trim}</p>
          </div>
          <DealScoreBadge score={listing.deal_score} size="sm" />
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-2 mb-3">
          <span className="flex items-center gap-1">
            <Gauge size={12} /> {fmt.miles(listing.mileage)}
          </span>
          <span className="flex items-center gap-1">
            <Calendar size={12} /> {listing.days_on_market}d listed
          </span>
          <span className="flex items-center gap-1">
            <MapPin size={12} /> {fmt.distance(listing.distance_miles)}
          </span>
          <span>{FUEL_ICON[listing.fuel_type]}</span>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 dark:border-gray-800 mb-3" />

        {/* Price row */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-lg font-bold">{fmt.price(listing.price)}</div>
            {listing.price_vs_market != null && (
              <div className={cn('text-xs font-medium', priceDropped ? 'text-emerald-600 dark:text-emerald-400' : priceRise ? 'text-rose-500' : 'text-gray-400')}>
                {listing.price_vs_market > 0 ? '+' : ''}{listing.price_vs_market}% vs market
              </div>
            )}
          </div>

          <Button
            size="sm"
            variant="primary"
            onClick={(e) => { e.stopPropagation(); setSelectedListing(listing); }}
          >
            Details
          </Button>
        </div>

        {/* Dealer */}
        <div className="mt-2 text-xs text-gray-400 dark:text-gray-500 truncate">
          {listing.dealer_name}
          {listing.dealer_type === 'private' && <span className="ml-1 text-blue-500">(Private)</span>}
        </div>
      </div>
    </div>
  );
}
