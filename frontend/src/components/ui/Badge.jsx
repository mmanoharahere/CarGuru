import { cn } from '../../utils/formatters';

const VARIANTS = {
  default: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  blue:    'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  green:   'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  yellow:  'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  red:     'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  purple:  'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
};

export function Badge({ children, variant = 'default', className, ...props }) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium', VARIANTS[variant] || VARIANTS.default, className)}
      {...props}
    >
      {children}
    </span>
  );
}
