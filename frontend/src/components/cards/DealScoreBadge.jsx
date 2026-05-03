import { cn, getScoreTier, getScoreLabel } from '../../utils/formatters';

const RING_COLORS = {
  great:     'text-emerald-500',
  fair:      'text-amber-500',
  overpriced:'text-rose-500',
};

const BG_COLORS = {
  great:     'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800',
  fair:      'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800',
  overpriced:'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800',
};

const LABEL_COLORS = {
  great:     'text-emerald-700 dark:text-emerald-300',
  fair:      'text-amber-700 dark:text-amber-300',
  overpriced:'text-rose-700 dark:text-rose-300',
};

// Circular arc SVG badge
export function DealScoreBadge({ score, size = 'md', showLabel = false }) {
  const tier = getScoreTier(score);
  const label = getScoreLabel(score);

  const dims = { sm: 40, md: 52, lg: 64 }[size] ?? 52;
  const fontSize = { sm: 11, md: 14, lg: 18 }[size] ?? 14;
  const stroke = { sm: 3, md: 4, lg: 5 }[size] ?? 4;

  const r = (dims - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  const offset = circ * (1 - pct);

  const color = RING_COLORS[tier];

  return (
    <div className="flex flex-col items-center gap-0.5">
      <div className="relative" style={{ width: dims, height: dims }}>
        <svg width={dims} height={dims} className="rotate-[-90deg]">
          <circle cx={dims / 2} cy={dims / 2} r={r} fill="none"
            stroke="currentColor" strokeWidth={stroke} className="text-gray-200 dark:text-gray-700" />
          <circle cx={dims / 2} cy={dims / 2} r={r} fill="none"
            stroke="currentColor" strokeWidth={stroke}
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round"
            className={cn('transition-all duration-500', color)} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn('font-bold tabular-nums', color)} style={{ fontSize }}>
            {score}
          </span>
        </div>
      </div>
      {showLabel && (
        <span className={cn('text-[10px] font-semibold uppercase tracking-wide', LABEL_COLORS[tier])}>
          {label}
        </span>
      )}
    </div>
  );
}

// Compact pill badge
export function ScorePill({ score }) {
  const tier = getScoreTier(score);
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border', BG_COLORS[tier], LABEL_COLORS[tier])}>
      <span>{score}</span>
      <span className="opacity-70">/ 100</span>
    </span>
  );
}
