import { useStore } from '../../store/useStore';
import { DualSlider, SingleSlider } from '../ui/RangeSlider';
import { MultiSelect, ToggleGroup } from '../ui/MultiSelect';
import { Button } from '../ui/Button';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { fmt } from '../../utils/formatters';
import { useState } from 'react';

const VEHICLE_TYPES = ['sedan', 'suv', 'truck', 'coupe', 'hatchback', 'van'];
const FUEL_TYPES    = ['gas', 'hybrid', 'phev', 'electric', 'diesel'];
const CONDITIONS    = ['new', 'cpo', 'used'];
const TRANSMISSIONS = [
  { value: 'all', label: 'Any' },
  { value: 'automatic', label: 'Auto' },
  { value: 'manual', label: 'Manual' },
];
const SORT_OPTIONS = [
  { value: 'deal_score', label: 'Best Deal' },
  { value: 'price_asc',  label: 'Lowest Price' },
  { value: 'price_desc', label: 'Highest Price' },
  { value: 'mileage',    label: 'Low Mileage' },
  { value: 'year',       label: 'Newest Year' },
  { value: 'newest',     label: 'Recently Listed' },
];
const RADII = [
  { value: 25, label: '25 mi' },
  { value: 50, label: '50 mi' },
  { value: 75, label: '75 mi' },
  { value: 100, label: '100 mi' },
];

export function FilterPanel() {
  const filters = useStore((s) => s.filters);
  const setFilter = useStore((s) => s.setFilter);
  const resetFilters = useStore((s) => s.resetFilters);
  const sidebarOpen = useStore((s) => s.sidebarOpen);

  if (!sidebarOpen) return null;

  return (
    <aside className="w-64 shrink-0 flex flex-col gap-1 overflow-y-auto pr-1">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 font-semibold text-sm">
          <SlidersHorizontal size={15} className="text-blue-500" />
          Filters
        </div>
        <button
          onClick={resetFilters}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
        >
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      <FilterSection title="Sort By">
        <ToggleGroup
          options={SORT_OPTIONS}
          value={filters.sort}
          onChange={(v) => setFilter('sort', v)}
        />
      </FilterSection>

      <FilterSection title="Distance">
        <ToggleGroup
          options={RADII.map((r) => ({ value: r.value, label: r.label }))}
          value={filters.radius}
          onChange={(v) => setFilter('radius', v)}
        />
      </FilterSection>

      <FilterSection title="Price Range">
        <DualSlider
          min={0} max={100000} step={1000}
          minValue={filters.minPrice} maxValue={filters.maxPrice}
          onMinChange={(v) => setFilter('minPrice', v)}
          onMaxChange={(v) => setFilter('maxPrice', v)}
          formatValue={(v) => v === 0 ? '$0' : `$${(v / 1000).toFixed(0)}k`}
        />
      </FilterSection>

      <FilterSection title="Year Range">
        <DualSlider
          min={2000} max={2026} step={1}
          minValue={filters.minYear} maxValue={filters.maxYear}
          onMinChange={(v) => setFilter('minYear', v)}
          onMaxChange={(v) => setFilter('maxYear', v)}
          formatValue={(v) => String(v)}
        />
      </FilterSection>

      <FilterSection title="Max Mileage">
        <SingleSlider
          min={0} max={250000} step={5000}
          value={filters.maxMileage}
          onChange={(v) => setFilter('maxMileage', v)}
          formatValue={(v) => v === 0 ? 'Any' : `${(v / 1000).toFixed(0)}k mi`}
        />
      </FilterSection>

      <FilterSection title="Vehicle Type">
        <MultiSelect
          options={VEHICLE_TYPES}
          value={filters.vehicleTypes}
          onChange={(v) => setFilter('vehicleTypes', v)}
        />
      </FilterSection>

      <FilterSection title="Fuel Type">
        <MultiSelect
          options={FUEL_TYPES}
          value={filters.fuelTypes}
          onChange={(v) => setFilter('fuelTypes', v)}
        />
      </FilterSection>

      <FilterSection title="Condition">
        <MultiSelect
          options={CONDITIONS}
          value={filters.conditions}
          onChange={(v) => setFilter('conditions', v)}
        />
      </FilterSection>

      <FilterSection title="Transmission">
        <ToggleGroup
          options={TRANSMISSIONS}
          value={filters.transmission}
          onChange={(v) => setFilter('transmission', v)}
        />
      </FilterSection>

      <FilterSection title="Make & Model">
        <input
          className="input-base mb-2"
          placeholder="Make (e.g. Toyota)"
          value={filters.make}
          onChange={(e) => setFilter('make', e.target.value)}
        />
        <input
          className="input-base"
          placeholder="Model (e.g. Camry)"
          value={filters.model}
          onChange={(e) => setFilter('model', e.target.value)}
        />
      </FilterSection>
    </aside>
  );
}

function FilterSection({ title, children }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
      >
        {title}
        <span className={`transition-transform ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>
      {open && <div className="px-3 pb-3 pt-1">{children}</div>}
    </div>
  );
}
