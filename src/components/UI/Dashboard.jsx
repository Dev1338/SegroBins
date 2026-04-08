import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Activity, Target } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { WASTE_CATEGORIES } from '../../constants/wasteItems';

const cats = Object.values(WASTE_CATEGORIES);

const FillCell = ({ label, percentage, color }) => (
  <div className="rounded-lg bg-white/[0.03] border border-white/[0.06] px-2.5 py-2">
    <div className="flex items-center justify-between gap-2 mb-1.5">
      <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">{label}</span>
      <span className="text-[11px] font-mono text-slate-200 tabular-nums">{percentage}%</span>
    </div>
    <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={false}
        animate={{ width: `${Math.min(100, percentage)}%` }}
        transition={{ type: 'spring', stiffness: 80, damping: 20 }}
      />
    </div>
  </div>
);

const RecentBlock = ({ data }) => {
  const cat = WASTE_CATEGORIES[data.type] || WASTE_CATEGORIES.GENERAL;
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-lg bg-white/[0.04] border border-white/[0.08] px-3 py-2.5"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-white leading-snug">{data.name}</p>
        <time className="text-[10px] text-slate-500 shrink-0 tabular-nums">
          {new Date(data.timestamp).toLocaleTimeString()}
        </time>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span
          className="text-[10px] px-1.5 py-0.5 rounded font-bold border"
          style={{
            color: cat.color,
            borderColor: `${cat.color}55`,
            backgroundColor: `${cat.color}18`,
          }}
        >
          {data.type}
        </span>
        <span className="text-[10px] font-mono text-slate-400">{data.confidence}% conf</span>
        {data.source && (
          <span className="text-[10px] text-slate-600 uppercase tracking-wide">{data.source}</span>
        )}
      </div>
    </motion.div>
  );
};

export const Dashboard = () => {
  const { fillLevels, totalItemsSorted, lastClassified, scanState } = useStore();
  const hasAlert = Object.values(fillLevels).some((level) => level >= 80);

  return (
    <div className="absolute right-4 top-[4.5rem] bottom-20 w-80 max-w-[calc(100vw-1.5rem)] flex flex-col pointer-events-auto">
      <motion.div
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        className={`glass-panel rounded-2xl border flex flex-col flex-1 min-h-0 overflow-hidden ${
          hasAlert ? 'border-red-500/35 bg-red-950/10' : 'border-white/10'
        }`}
      >
        {/* Title + total */}
        <div className="px-4 pt-4 pb-3 border-b border-white/[0.06]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400/50 animate-ping" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <h2 className="text-sm font-bold tracking-tight text-white truncate">Dashboard</h2>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[10px] uppercase tracking-wider text-slate-500">Sorted</div>
              <div className="text-lg font-bold font-mono text-white leading-none">{totalItemsSorted}</div>
            </div>
          </div>
          {hasAlert && (
            <div className="mt-2 flex items-center gap-1.5 text-red-400 text-[11px] font-semibold">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              Chamber ≥ 80% — empty soon
            </div>
          )}
        </div>

        {/* Chamber fill — compact grid */}
        <div className="px-4 py-3 border-b border-white/[0.06]">
          <p className="text-[10px] uppercase tracking-[0.15em] text-slate-500 font-semibold mb-2">
            Chamber fill
          </p>
          <div className="grid grid-cols-2 gap-2">
            {cats.map((c) => (
              <FillCell key={c.id} label={c.label} percentage={fillLevels[c.id] ?? 0} color={c.color} />
            ))}
          </div>
        </div>

        {/* Recent activity */}
        <div className="px-4 py-3 flex-1 flex flex-col min-h-[7rem]">
          <p className="text-[10px] uppercase tracking-[0.15em] text-slate-500 font-semibold mb-2 flex items-center gap-1.5">
            <Activity className="w-3 h-3 opacity-70" />
            Last sort
          </p>
          {scanState === 'SCANNING' ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 text-blue-400 py-4">
              <Target className="w-5 h-5 animate-spin-slow" />
              <span className="text-[10px] font-bold tracking-widest">Scanning</span>
            </div>
          ) : lastClassified ? (
            <AnimatePresence mode="wait">
              <RecentBlock key={lastClassified.timestamp} data={lastClassified} />
            </AnimatePresence>
          ) : (
            <p className="text-xs text-slate-500 py-6 text-center leading-relaxed">
              Run a classification to see the result here.
            </p>
          )}
        </div>

        {/* Hardware — one quiet row */}
        <div className="px-4 py-2.5 border-t border-white/[0.06] bg-black/20">
          <p className="text-[9px] uppercase tracking-wider text-slate-600 mb-1.5">Hardware (sim)</p>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-emerald-500" /> TCS3200
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-emerald-500" /> HC-SR04
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-emerald-500" /> SG90
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
