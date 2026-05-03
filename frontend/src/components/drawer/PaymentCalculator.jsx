import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { fmt } from '../../utils/formatters';

export function PaymentCalculator({ price }) {
  const [down, setDown] = useState(Math.round(price * 0.1 / 500) * 500);
  const [rate, setRate] = useState(6.5);
  const [term, setTerm] = useState(60);

  const principal = Math.max(0, price - down);
  const monthly = fmt.monthlyPayment(price, down, rate, term);
  const totalCost = monthly * term + down;
  const totalInterest = totalCost - price;

  return (
    <div className="space-y-4">
      <h3 className="flex items-center gap-2 font-semibold text-sm">
        <Calculator size={15} className="text-blue-500" /> Payment Calculator
      </h3>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">Down Payment</label>
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
            <input
              type="number" step="500" min={0} max={price}
              value={down}
              onChange={(e) => setDown(Math.max(0, Math.min(price, Number(e.target.value))))}
              className="input-base pl-5"
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">Interest Rate</label>
          <div className="relative">
            <input
              type="number" step="0.1" min={0} max={30}
              value={rate}
              onChange={(e) => setRate(Math.max(0, Number(e.target.value)))}
              className="input-base pr-5"
            />
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">Term</label>
          <select
            value={term}
            onChange={(e) => setTerm(Number(e.target.value))}
            className="input-base"
          >
            {[24, 36, 48, 60, 72, 84].map((t) => (
              <option key={t} value={t}>{t} mo</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-blue-50 dark:bg-blue-950/30 rounded-xl p-4 grid grid-cols-3 gap-4 text-center">
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Monthly</p>
          <p className="text-xl font-bold text-blue-600 dark:text-blue-400">{fmt.price(monthly)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Cost</p>
          <p className="text-lg font-semibold">{fmt.price(totalCost)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Interest</p>
          <p className="text-lg font-semibold text-amber-600 dark:text-amber-400">{fmt.price(totalInterest)}</p>
        </div>
      </div>
    </div>
  );
}
