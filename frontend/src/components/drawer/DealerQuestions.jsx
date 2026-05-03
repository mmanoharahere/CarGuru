import { useState } from 'react';
import { CheckSquare, Square, MessageSquare } from 'lucide-react';

const ALL_QUESTIONS = [
  { id: 1, category: 'History', text: 'Can I see the full vehicle history report (Carfax/AutoCheck)?' },
  { id: 2, category: 'History', text: 'Has this vehicle been in any accidents or had major repairs?' },
  { id: 3, category: 'History', text: 'How many previous owners has this vehicle had?' },
  { id: 4, category: 'Inspection', text: 'Can I take the car to an independent mechanic for a pre-purchase inspection?' },
  { id: 5, category: 'Inspection', text: 'Are there any known mechanical issues or pending recalls?' },
  { id: 6, category: 'Inspection', text: 'When were the tires last replaced and what is the tread depth?' },
  { id: 7, category: 'Price', text: 'Is the listed price negotiable? What is the out-the-door price?' },
  { id: 8, category: 'Price', text: 'What fees are included beyond the sticker price?' },
  { id: 9, category: 'Price', text: 'What financing options do you offer and what is the APR?' },
  { id: 10, category: 'Warranty', text: 'Does this vehicle come with any remaining factory warranty?' },
  { id: 11, category: 'Warranty', text: 'What extended warranty options are available?' },
  { id: 12, category: 'Title', text: 'Does it have a clean title? Is it branded (salvage, flood, lemon)?' },
  { id: 13, category: 'Test Drive', text: 'Can I take it for an extended test drive (30+ min, highway)?' },
  { id: 14, category: 'Features', text: 'Are all features, tech, and accessories in working order?' },
];

const categories = [...new Set(ALL_QUESTIONS.map((q) => q.category))];

export function DealerQuestions() {
  const [checked, setChecked] = useState(new Set());

  const toggle = (id) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold text-sm">
          <MessageSquare size={15} className="text-blue-500" />
          Questions to Ask the Dealer
        </h3>
        <span className="text-xs text-gray-400">{checked.size}/{ALL_QUESTIONS.length} asked</span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all"
          style={{ width: `${(checked.size / ALL_QUESTIONS.length) * 100}%` }}
        />
      </div>

      <div className="space-y-3">
        {categories.map((cat) => (
          <div key={cat}>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-1.5">{cat}</p>
            <div className="space-y-1">
              {ALL_QUESTIONS.filter((q) => q.category === cat).map((q) => (
                <button
                  key={q.id}
                  onClick={() => toggle(q.id)}
                  className="w-full flex items-start gap-2.5 text-left p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  {checked.has(q.id)
                    ? <CheckSquare size={15} className="text-blue-500 mt-0.5 shrink-0" />
                    : <Square size={15} className="text-gray-300 dark:text-gray-600 mt-0.5 shrink-0" />
                  }
                  <span className={`text-xs leading-relaxed ${checked.has(q.id) ? 'line-through text-gray-400' : 'text-gray-700 dark:text-gray-300'}`}>
                    {q.text}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
