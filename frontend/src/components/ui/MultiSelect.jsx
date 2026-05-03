import { cn } from '../../utils/formatters';

export function MultiSelect({ options, value = [], onChange, label }) {
  const toggle = (opt) => {
    if (value.includes(opt)) onChange(value.filter((v) => v !== opt));
    else onChange([...value, opt]);
  };

  const allSelected = value.length === 0;

  return (
    <div className="space-y-1.5">
      {label && <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>}
      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => onChange([])}
          className={cn(
            'px-2.5 py-1 rounded-lg text-xs font-medium transition-colors',
            allSelected
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
          )}
        >
          All
        </button>
        {options.map((opt) => {
          const selected = value.includes(opt.value ?? opt);
          const label = opt.label ?? opt;
          return (
            <button
              key={opt.value ?? opt}
              onClick={() => toggle(opt.value ?? opt)}
              className={cn(
                'px-2.5 py-1 rounded-lg text-xs font-medium transition-colors capitalize',
                selected
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ToggleGroup({ options, value, onChange, label }) {
  return (
    <div className="space-y-1.5">
      {label && <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>}
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <button
            key={opt.value ?? opt}
            onClick={() => onChange(opt.value ?? opt)}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-medium transition-colors capitalize',
              value === (opt.value ?? opt)
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            )}
          >
            {opt.label ?? opt}
          </button>
        ))}
      </div>
    </div>
  );
}
