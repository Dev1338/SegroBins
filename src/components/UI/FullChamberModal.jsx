import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { WASTE_CATEGORIES } from '../../constants/wasteItems';

export const FullChamberModal = () => {
  const binNotice = useStore((s) => s.binNotice);
  const clearBinNotice = useStore((s) => s.clearBinNotice);
  const resetBin = useStore((s) => s.resetBin);

  const cat = binNotice ? WASTE_CATEGORIES[binNotice.category] || WASTE_CATEGORIES.GENERAL : null;
  const blocked = binNotice?.reason === 'chamber_full_blocked';

  return (
    <AnimatePresence>
      {binNotice && cat && (
        <motion.div
          key={`${binNotice.category}-${binNotice.reason}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm pointer-events-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="full-chamber-title"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-zinc-950/95 shadow-2xl shadow-black/50 p-6"
          >
            <div className="flex items-start gap-3 mb-4">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                style={{
                  borderColor: `${cat.color}55`,
                  backgroundColor: `${cat.color}18`,
                }}
              >
                <AlertTriangle className="h-5 w-5" style={{ color: cat.color }} />
              </div>
              <div>
                <h2 id="full-chamber-title" className="text-lg font-bold text-white">
                  {blocked ? 'Chamber is full' : 'Chamber reached 100%'}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">
                  {blocked
                    ? `The ${cat.label} compartment is already full. You cannot add more waste there until the bin is emptied.`
                    : `The ${cat.label} compartment is now full. Empty the bin to keep sorting into this chamber.`}
                </p>
                <p className="mt-3 text-xs text-slate-500">
                  Use <span className="font-semibold text-slate-400">Reset bin</span> in the header to
                  clear all chambers and continue your demo.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 justify-end pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={clearBinNotice}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-white/15 text-slate-300 hover:bg-white/5"
              >
                OK
              </button>
              <button
                type="button"
                onClick={() => {
                  resetBin();
                  clearBinNotice();
                }}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white border border-blue-400/30"
              >
                Reset bin
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
