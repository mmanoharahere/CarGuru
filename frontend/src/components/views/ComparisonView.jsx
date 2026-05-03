import { useStore } from '../../store/useStore';
import { Button } from '../ui/Button';
import { DealScoreBadge } from '../cards/DealScoreBadge';
import { Badge } from '../ui/Badge';
import { fmt, cn, getScoreTier } from '../../utils/formatters';
import { X, GitCompareArrows, Plus } from 'lucide-react';
import { useListings } from '../../hooks/useListings';

const SPEC_ROWS = [
  { label: 'Price',            key: 'price',          format: (v) => fmt.price(v) },
  { label: 'Market Avg',       key: 'market_avg_price', format: (v) => fmt.price(v) },
  { label: 'vs Market',        key: 'price_vs_market', format: (v) => v == null ? '—' : `${v > 0 ? '+' : ''}${v}%` },
  { label: 'Year',             key: 'year',            format: (v) => v },
  { label: 'Mileage',          key: 'mileage',         format: (v) => fmt.miles(v) },
  { label: 'Fuel Type',        key: 'fuel_type',       format: (v) => v },
  { label: 'Transmission',     key: 'transmission',    format: (v) => v },
  { label: 'Condition',        key: 'condition',       format: (v) => v },
  { label: 'Color',            key: 'color',           format: (v) => v },
  { label: 'Days Listed',      key: 'days_on_market',  format: (v) => `${v}d` },
  { label: 'Distance',         key: 'distance_miles',  format: (v) => fmt.distance(v) },
  { label: 'Dealer',           key: 'dealer_name',     format: (v) => v },
  { label: 'Clean Title',      key: 'has_clean_title', format: (v) => v ? '✅ Yes' : '❌ No' },
  { label: 'Accident History', key: 'has_accident_history', format: (v) => v ? '⚠️ Yes' : '✅ No' },
  { label: 'Deal Score',       key: 'deal_score',      format: (v) => `${v} / 100` },
];

function bestValue(rows, key, cars) {
  const vals = cars.map((c) => c[key]);
  if (key === 'price') return Math.min(...vals.filter(Number.isFinite));
  if (key === 'deal_score') return Math.max(...vals.filter(Number.isFinite));
  if (key === 'mileage') return Math.min(...vals.filter(Number.isFinite));
  if (key === 'price_vs_market') return Math.min(...vals.filter(Number.isFinite));
  return null;
}

export function ComparisonView() {
  const compareList = useStore((s) => s.compareList);
  const removeFromCompare = useStore((s) => s.removeFromCompare);
  const clearCompare = useStore((s) => s.clearCompare);
  const setSelectedListing = useStore((s) => s.setSelectedListing);
  const setActiveView = useStore((s) => s.setActiveView);

  if (compareList.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <GitCompareArrows size={48} className="text-gray-300 dark:text-gray-600 mb-4" />
        <p className="font-semibold text-lg">No cars selected for comparison</p>
        <p className="text-sm text-gray-400 mt-2 mb-6">Add up to 3 cars from the Overview using the compare button on each card.</p>
        <Button variant="secondary" onClick={() => setActiveView('overview')}>
          Browse Listings
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-base">
          Comparing {compareList.length} vehicle{compareList.length > 1 ? 's' : ''}
        </h2>
        <Button variant="ghost" size="sm" onClick={clearCompare}>
          <X size={14} /> Clear all
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px]">
          {/* Car headers */}
          <thead>
            <tr>
              <th className="text-left text-xs text-gray-400 font-medium py-2 pr-4 w-36">Spec</th>
              {compareList.map((car) => (
                <th key={car.id} className="pb-2 px-3">
                  <div className="card p-3 text-left relative">
                    <button
                      onClick={() => removeFromCompare(car.id)}
                      className="absolute top-2 right-2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <X size={12} />
                    </button>
                    <div className="h-28 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden mb-2">
                      <img
                        src={car.photos?.[0]}
                        alt={`${car.year} ${car.make} ${car.model}`}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    </div>
                    <p className="font-semibold text-sm">{car.year} {car.make} {car.model}</p>
                    <p className="text-xs text-gray-500">{car.trim}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <DealScoreBadge score={car.deal_score} size="sm" showLabel />
                    </div>
                    <Button size="xs" variant="ghost" className="mt-2 w-full" onClick={() => setSelectedListing(car)}>
                      View Details
                    </Button>
                  </div>
                </th>
              ))}
              {compareList.length < 3 && (
                <th className="px-3 pb-2">
                  <div
                    className="card p-3 h-full flex flex-col items-center justify-center gap-2 text-gray-400 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors min-h-[200px]"
                    onClick={() => setActiveView('overview')}
                  >
                    <Plus size={24} />
                    <p className="text-xs text-center">Add car from Overview</p>
                  </div>
                </th>
              )}
            </tr>
          </thead>

          {/* Spec rows */}
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {SPEC_ROWS.map((row) => {
              const best = bestValue(row, row.key, compareList);
              return (
                <tr key={row.key} className="hover:bg-gray-50 dark:hover:bg-gray-900/50">
                  <td className="py-2.5 pr-4 text-xs text-gray-500 font-medium">{row.label}</td>
                  {compareList.map((car) => {
                    const val = car[row.key];
                    const isBest = best !== null && val === best && compareList.length > 1;
                    return (
                      <td key={car.id} className="py-2.5 px-3 text-sm text-center">
                        <span className={cn(isBest && 'text-emerald-600 dark:text-emerald-400 font-semibold')}>
                          {row.format(val)}
                        </span>
                      </td>
                    );
                  })}
                  {compareList.length < 3 && <td />}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Price history charts placeholder */}
      <div className="card p-4">
        <h3 className="font-medium text-sm mb-3">Price History</h3>
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${compareList.length}, 1fr)` }}>
          {compareList.map((car) => (
            <MiniPriceChart key={car.id} car={car} />
          ))}
        </div>
      </div>
    </div>
  );
}

function MiniPriceChart({ car }) {
  const history = car.price_history || [];
  if (history.length < 2) {
    return (
      <div className="text-center text-xs text-gray-400 py-4">
        <p className="font-medium text-gray-600 dark:text-gray-300 mb-1">{car.year} {car.make} {car.model}</p>
        No price history
      </div>
    );
  }

  const prices = history.map((h) => h.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const w = 200, h = 60;

  const points = history.map((entry, i) => {
    const x = (i / (history.length - 1)) * w;
    const y = h - ((entry.price - min) / range) * (h - 10) - 5;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div>
      <p className="font-medium text-xs text-gray-600 dark:text-gray-300 mb-2 text-center">{car.year} {car.make} {car.model}</p>
      <svg width="100%" viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
        <polyline points={points} fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {history.map((entry, i) => {
          const x = (i / (history.length - 1)) * w;
          const y = h - ((entry.price - min) / range) * (h - 10) - 5;
          return <circle key={i} cx={x} cy={y} r="3" fill="#3b82f6" />;
        })}
      </svg>
      <div className="flex justify-between text-[10px] text-gray-400 mt-1">
        <span>{history[0]?.date}</span>
        <span>{fmt.price(history[history.length - 1]?.price)}</span>
      </div>
    </div>
  );
}
