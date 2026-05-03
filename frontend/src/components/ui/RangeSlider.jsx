import { useState, useCallback } from 'react';
import { cn } from '../../utils/formatters';

export function SingleSlider({ value, min, max, step = 1, onChange, formatValue, label }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>{label}</span>
          <span className="font-medium text-gray-700 dark:text-gray-300">
            {formatValue ? formatValue(value) : value}
          </span>
        </div>
      )}
      <input
        type="range"
        min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer
                   bg-gray-200 dark:bg-gray-700
                   [&::-webkit-slider-thumb]:appearance-none
                   [&::-webkit-slider-thumb]:w-4
                   [&::-webkit-slider-thumb]:h-4
                   [&::-webkit-slider-thumb]:rounded-full
                   [&::-webkit-slider-thumb]:bg-blue-600
                   [&::-webkit-slider-thumb]:cursor-pointer
                   [&::-webkit-slider-thumb]:shadow-sm
                   accent-blue-600"
      />
      <div className="flex justify-between text-[10px] text-gray-400">
        <span>{formatValue ? formatValue(min) : min}</span>
        <span>{formatValue ? formatValue(max) : max}</span>
      </div>
    </div>
  );
}

export function DualSlider({ minValue, maxValue, min, max, step = 1, onMinChange, onMaxChange, formatValue, label }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>{label}</span>
          <span className="font-medium text-gray-700 dark:text-gray-300">
            {formatValue ? `${formatValue(minValue)} – ${formatValue(maxValue)}` : `${minValue} – ${maxValue}`}
          </span>
        </div>
      )}
      <div className="relative pt-1">
        {/* Two overlapping range inputs */}
        <input
          type="range" min={min} max={max} step={step} value={minValue}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (v <= maxValue) onMinChange(v);
          }}
          className="absolute w-full h-1.5 rounded-full appearance-none cursor-pointer bg-transparent
                     [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                     [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600
                     [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:relative [&::-webkit-slider-thumb]:z-10"
          style={{ zIndex: minValue > max - step ? 5 : 3 }}
        />
        <input
          type="range" min={min} max={max} step={step} value={maxValue}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (v >= minValue) onMaxChange(v);
          }}
          className="relative w-full h-1.5 rounded-full appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                     [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600
                     [&::-webkit-slider-thumb]:cursor-pointer"
          style={{ zIndex: 4 }}
        />
        {/* Track */}
        <div className="absolute top-1/2 left-0 right-0 h-1.5 -translate-y-1/2 bg-gray-200 dark:bg-gray-700 rounded-full -z-0">
          <div
            className="absolute h-full bg-blue-500 rounded-full"
            style={{
              left: `${((minValue - min) / (max - min)) * 100}%`,
              right: `${100 - ((maxValue - min) / (max - min)) * 100}%`,
            }}
          />
        </div>
      </div>
      <div className="flex justify-between text-[10px] text-gray-400 pt-2">
        <span>{formatValue ? formatValue(min) : min}</span>
        <span>{formatValue ? formatValue(max) : max}</span>
      </div>
    </div>
  );
}
