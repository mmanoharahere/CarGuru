export const fmt = {
  price: (n) =>
    n == null ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n),

  miles: (n) =>
    n == null ? '—' : `${new Intl.NumberFormat('en-US').format(n)} mi`,

  pct: (n, { sign = true } = {}) => {
    if (n == null) return '—';
    const s = sign && n > 0 ? '+' : '';
    return `${s}${n}%`;
  },

  distance: (n) => (n == null ? '—' : `${n.toFixed(1)} mi`),

  date: (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  },

  relativeDate: (iso) => {
    if (!iso) return '—';
    const diff = Date.now() - new Date(iso).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    if (days < 30) return `${Math.floor(days / 7)}w ago`;
    return `${Math.floor(days / 30)}mo ago`;
  },

  monthlyPayment: (principal, downPayment, annualRate, termMonths) => {
    const p = principal - downPayment;
    if (p <= 0) return 0;
    if (annualRate === 0) return p / termMonths;
    const r = annualRate / 100 / 12;
    return (p * r * Math.pow(1 + r, termMonths)) / (Math.pow(1 + r, termMonths) - 1);
  },
};

export function getScoreTier(score) {
  if (score >= 70) return 'great';
  if (score >= 45) return 'fair';
  return 'overpriced';
}

export function getScoreLabel(score) {
  if (score >= 70) return 'Great Deal';
  if (score >= 45) return 'Fair';
  return 'Overpriced';
}

export function getScoreColor(score) {
  if (score >= 70) return 'text-emerald-600 dark:text-emerald-400';
  if (score >= 45) return 'text-amber-600 dark:text-amber-400';
  return 'text-rose-600 dark:text-rose-400';
}

export function getPriceChangeLabel(amount) {
  if (!amount) return null;
  const abs = Math.abs(amount);
  if (amount < 0) return `Price dropped ${fmt.price(abs)}`;
  return `Price increased ${fmt.price(abs)}`;
}

export function cn(...inputs) {
  // Minimal clsx/twMerge inline
  return inputs
    .flatMap((i) => (typeof i === 'string' ? i : typeof i === 'object' && i !== null ? Object.entries(i).filter(([, v]) => v).map(([k]) => k) : []))
    .join(' ')
    .trim();
}
