import { useState } from 'react';
import { X, ExternalLink, MapPin, Phone, Bookmark, BookmarkCheck, GitCompareArrows, CheckCircle, AlertTriangle, TrendingDown } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { DealScoreBadge, ScorePill } from '../cards/DealScoreBadge';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { PaymentCalculator } from './PaymentCalculator';
import { DealerQuestions } from './DealerQuestions';
import { fmt, cn, getScoreTier, getScoreLabel } from '../../utils/formatters';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const TABS = ['Overview', 'Score Breakdown', 'Price History', 'Calculator', 'Questions'];

export function DetailDrawer() {
  const listing = useStore((s) => s.selectedListing);
  const setSelectedListing = useStore((s) => s.setSelectedListing);
  const bookmarkIds = useStore((s) => s.bookmarkIds);
  const toggleBookmark = useStore((s) => s.toggleBookmark);
  const addToCompare = useStore((s) => s.addToCompare);
  const darkMode = useStore((s) => s.darkMode);

  const [tab, setTab] = useState('Overview');
  const [photoIdx, setPhotoIdx] = useState(0);

  if (!listing) return null;

  const bookmarked = bookmarkIds.has(listing.id);
  const tier = getScoreTier(listing.deal_score);
  const photos = listing.photos || [];
  const priceHistory = listing.price_history || [];

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(listing.dealer_address || listing.dealer_name)}`;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 dark:bg-black/60 z-40 animate-fade-in"
        onClick={() => setSelectedListing(null)}
      />

      {/* Drawer */}
      <div className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-lg bg-white dark:bg-gray-950 shadow-2xl flex flex-col animate-slide-in-right overflow-hidden">
        {/* Header */}
        <div className="flex items-start gap-3 p-5 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-lg leading-tight">
              {listing.year} {listing.make} {listing.model}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">{listing.trim} · {listing.color}</p>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <ScorePill score={listing.deal_score} />
              <Badge variant={listing.condition === 'new' ? 'blue' : listing.condition === 'cpo' ? 'purple' : 'default'}>
                {listing.condition === 'cpo' ? 'Certified Pre-Owned' : listing.condition}
              </Badge>
              {listing.has_clean_title && <Badge variant="green"><CheckCircle size={10} /> Clean Title</Badge>}
              {listing.has_accident_history && <Badge variant="yellow"><AlertTriangle size={10} /> Accident History</Badge>}
            </div>
          </div>
          <button
            onClick={() => setSelectedListing(null)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          {/* Photo gallery */}
          {photos.length > 0 && (
            <div className="relative h-52 bg-gray-100 dark:bg-gray-900 shrink-0">
              <img
                src={photos[photoIdx]}
                alt={`${listing.year} ${listing.make} ${listing.model}`}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              {photos.length > 1 && (
                <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
                  {photos.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPhotoIdx(i)}
                      className={cn(
                        'w-1.5 h-1.5 rounded-full transition-all',
                        i === photoIdx ? 'bg-white w-4' : 'bg-white/50'
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Price + actions */}
          <div className="px-5 py-4 flex items-center justify-between border-b border-gray-100 dark:border-gray-800">
            <div>
              <div className="text-2xl font-bold">{fmt.price(listing.price)}</div>
              {listing.price_vs_market != null && (
                <div className={cn('text-sm font-medium', listing.price_vs_market < -5 ? 'text-emerald-600' : listing.price_vs_market > 10 ? 'text-rose-500' : 'text-gray-400')}>
                  {listing.price_vs_market > 0 ? '+' : ''}{listing.price_vs_market}% vs market avg {fmt.price(listing.market_avg_price)}
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={bookmarked ? 'primary' : 'outline'}
                onClick={() => toggleBookmark(listing.id)}
              >
                {bookmarked ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                {bookmarked ? 'Saved' : 'Save'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => addToCompare(listing)}
              >
                <GitCompareArrows size={14} /> Compare
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-0 border-b border-gray-100 dark:border-gray-800 px-5 overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  'px-3 py-3 text-xs font-medium whitespace-nowrap transition-colors border-b-2 -mb-px',
                  tab === t
                    ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400'
                    : 'text-gray-500 border-transparent hover:text-gray-700 dark:hover:text-gray-300'
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="p-5 space-y-5">
            {tab === 'Overview' && <OverviewTab listing={listing} mapsUrl={mapsUrl} />}
            {tab === 'Score Breakdown' && <ScoreTab listing={listing} />}
            {tab === 'Price History' && <PriceHistoryTab history={priceHistory} darkMode={darkMode} />}
            {tab === 'Calculator' && <PaymentCalculator price={listing.price} />}
            {tab === 'Questions' && <DealerQuestions />}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex gap-3 shrink-0">
          <a
            href={listing.listing_url || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1"
          >
            <Button className="w-full">
              <ExternalLink size={15} /> View Full Listing
            </Button>
          </a>
          <a
            href={`tel:${listing.dealer_phone}`}
            className="flex-1"
          >
            <Button variant="outline" className="w-full">
              <Phone size={15} /> Call Dealer
            </Button>
          </a>
        </div>
      </div>
    </>
  );
}

function OverviewTab({ listing, mapsUrl }) {
  const specs = [
    ['Year',         listing.year],
    ['Make',         listing.make],
    ['Model',        listing.model],
    ['Trim',         listing.trim],
    ['Mileage',      fmt.miles(listing.mileage)],
    ['Fuel Type',    listing.fuel_type],
    ['Transmission', listing.transmission],
    ['Color',        listing.color],
    ['Condition',    listing.condition],
    ['VIN',          listing.vin],
  ];

  return (
    <div className="space-y-5">
      {/* Specs */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Specifications</h3>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          {specs.map(([label, val]) => (
            <div key={label} className="flex justify-between text-sm">
              <span className="text-gray-500">{label}</span>
              <span className="font-medium capitalize">{val ?? '—'}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Dealer */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Seller</h3>
        <div className="card p-3 space-y-2">
          <p className="font-semibold text-sm">{listing.dealer_name}</p>
          {listing.dealer_type === 'private' && (
            <Badge variant="blue">Private Seller</Badge>
          )}
          {listing.dealer_address && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline"
            >
              <MapPin size={12} /> {listing.dealer_address}
            </a>
          )}
          {listing.dealer_phone && (
            <a href={`tel:${listing.dealer_phone}`} className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline">
              <Phone size={12} /> {listing.dealer_phone}
            </a>
          )}
          <p className="text-xs text-gray-400">{fmt.distance(listing.distance_miles)} from San Jose</p>
        </div>
      </div>
    </div>
  );
}

function ScoreTab({ listing }) {
  const tier = getScoreTier(listing.deal_score);
  const CURRENT_YEAR = new Date().getFullYear();
  const age = Math.max(1, CURRENT_YEAR - listing.year);
  const expectedMiles = age * 12000;
  const mileageRatio = listing.mileage / expectedMiles;

  const breakdown = [
    {
      label: 'Price vs Market',
      desc: listing.price_vs_market != null
        ? `${Math.abs(listing.price_vs_market)}% ${listing.price_vs_market < 0 ? 'below' : 'above'} market average`
        : 'No market data',
      max: 40,
      value: Math.max(0, Math.min(40, ((listing.market_avg_price - listing.price) / (listing.market_avg_price || listing.price)) * 100 + 20)),
      color: 'bg-blue-500',
    },
    {
      label: 'Mileage',
      desc: `${mileageRatio > 1 ? 'Above' : 'Below'} expected (${fmt.miles(expectedMiles)} for ${age}yr old)`,
      max: 25,
      value: Math.max(0, Math.min(25, (1 - (mileageRatio - 1)) * 12.5 + 12.5)),
      color: 'bg-purple-500',
    },
    {
      label: 'Days on Market',
      desc: `${listing.days_on_market} days listed — ${listing.days_on_market > 30 ? 'more negotiation leverage' : 'recently listed'}`,
      max: 15,
      value: Math.min(15, (listing.days_on_market / 60) * 15),
      color: 'bg-amber-500',
    },
    {
      label: 'Seller Type',
      desc: listing.dealer_type === 'private' ? 'Private party (no dealer markup)' : 'Dealership',
      max: 10,
      value: listing.dealer_type === 'private' ? 10 : 5,
      color: 'bg-teal-500',
    },
    {
      label: 'Vehicle History',
      desc: listing.has_accident_history ? 'Accident history reported' : listing.has_clean_title ? 'Clean title, no accidents' : 'Title issues',
      max: 10,
      value: !listing.has_clean_title ? 0 : listing.has_accident_history ? 4 : 10,
      color: 'bg-emerald-500',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <DealScoreBadge score={listing.deal_score} size="lg" showLabel />
        <div>
          <p className="font-semibold">{getScoreLabel(listing.deal_score)}</p>
          <p className="text-sm text-gray-400">Total score: {listing.deal_score} / 100</p>
        </div>
      </div>

      <div className="space-y-3">
        {breakdown.map((row) => (
          <div key={row.label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium">{row.label}</span>
              <span className="text-gray-400">{Math.round(row.value)} / {row.max} pts</span>
            </div>
            <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div
                className={cn('h-full rounded-full transition-all', row.color)}
                style={{ width: `${(row.value / row.max) * 100}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-0.5">{row.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PriceHistoryTab({ history, darkMode }) {
  if (!history || history.length < 2) {
    return <p className="text-sm text-gray-400 text-center py-8">Not enough price history data.</p>;
  }

  const changes = history.filter((_, i) => i > 0 && history[i].price !== history[i - 1].price);

  return (
    <div className="space-y-4">
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={history}>
          <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#1f2937' : '#f3f4f6'} />
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: darkMode ? '#6b7280' : '#9ca3af' }} />
          <YAxis
            tick={{ fontSize: 10, fill: darkMode ? '#6b7280' : '#9ca3af' }}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            width={45}
            domain={['auto', 'auto']}
          />
          <Tooltip
            formatter={(v) => [fmt.price(v), 'Price']}
            contentStyle={{ fontSize: 12, background: darkMode ? '#111827' : '#fff', border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`, borderRadius: 8 }}
          />
          <Line type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>

      {changes.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Price Changes</h4>
          <div className="space-y-1.5">
            {changes.map((entry, i) => {
              const prevPrice = history[history.indexOf(entry) - 1]?.price;
              const diff = entry.price - prevPrice;
              return (
                <div key={i} className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">{entry.date}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">{fmt.price(prevPrice)} →</span>
                    <span className="font-medium">{fmt.price(entry.price)}</span>
                    <span className={diff < 0 ? 'text-emerald-500 font-semibold' : 'text-rose-500 font-semibold'}>
                      {diff < 0 ? '↓' : '↑'} {fmt.price(Math.abs(diff))}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
