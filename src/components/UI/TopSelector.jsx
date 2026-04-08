import { useState } from 'react';
import { WASTE_ITEMS } from '../../constants/wasteItems';
import { useStore } from '../../store/useStore';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export const TopSelector = ({ onSelect }) => {
  const scanState = useStore((state) => state.scanState);
  const fillLevels = useStore((state) => state.fillLevels);
  const [query, setQuery] = useState('');
  const disabled = scanState !== 'IDLE';

  const chamberFull = (category) => (fillLevels[category] ?? 0) >= 100;

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = query.trim();
    if (!name || disabled) return;
    onSelect({ id: `typed-${Date.now()}`, name, icon: '🔍' });
    setQuery('');
  };

  return (
    <div className="absolute top-[4.5rem] left-1/2 -translate-x-1/2 z-20 pointer-events-auto w-[min(100%-2rem,42rem)] px-4">
      <div className="glass-panel rounded-2xl border border-white/10 p-3 sm:p-4 shadow-lg shadow-black/20">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Describe any item…"
            disabled={disabled}
            className="flex-1 min-w-0 rounded-xl bg-black/25 border border-white/10 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500/40 focus:outline-none focus:ring-1 focus:ring-blue-500/25 disabled:opacity-50"
            autoComplete="off"
            spellCheck="false"
          />
          <motion.button
            type="submit"
            disabled={disabled || !query.trim()}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white border border-blue-400/25 shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            Classify
          </motion.button>
        </form>

        <div className="mt-3 pt-3 border-t border-white/[0.06]">
          <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-2">
            Quick pick
          </p>
          <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
            {WASTE_ITEMS.map((item, i) => {
              const full = chamberFull(item.category);
              const chipDisabled = disabled || full;
              return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.25 }}
                title={full ? `${item.category} chamber is full — reset bin to continue` : undefined}
                onClick={() => !chipDisabled && onSelect(item)}
                disabled={chipDisabled}
                className={`rounded-xl border px-3 py-2 flex flex-col items-center gap-0.5 min-w-[4.5rem] transition-colors ${
                  chipDisabled
                    ? 'opacity-45 cursor-not-allowed border-white/5 bg-white/[0.02]'
                    : 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08] hover:border-blue-500/30 cursor-pointer'
                }`}
              >
                <span className="text-2xl leading-none">{item.icon}</span>
                <span className="text-[10px] font-medium text-slate-400 text-center leading-tight">
                  {item.name}
                </span>
                {full && (
                  <span className="text-[8px] font-bold uppercase tracking-wide text-amber-500/90">
                    Full
                  </span>
                )}
              </motion.button>
            );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
