import { create } from 'zustand';

const initialFillLevels = { ORGANIC: 0, PLASTIC: 0, METAL: 0, GENERAL: 0 };

export const useStore = create((set) => ({
  fillLevels: { ...initialFillLevels },
  totalItemsSorted: 0,
  lastClassified: null,
  scanState: 'IDLE', // 'IDLE' | 'SCANNING' | 'CLASSIFIED' | 'DROPPING'
  activeFlap: null,
  activeItem: null,
  /** Persisted 3D debris per sort; cleared on reset */
  settledItems: [],

  /** Full-chamber UX: blocked sort or just hit 100% */
  binNotice: null,

  showBinNotice: (category, reason) => set({ binNotice: { category, reason } }),

  clearBinNotice: () => set({ binNotice: null }),

  incrementFillLevel: (category, amount) =>
    set((state) => ({
      fillLevels: {
        ...state.fillLevels,
        [category]: Math.min(100, state.fillLevels[category] + amount),
      },
    })),

  incrementTotalItems: () =>
    set((state) => ({
      totalItemsSorted: state.totalItemsSorted + 1,
    })),

  addSettledItem: (item) =>
    set((state) => ({
      settledItems: [
        ...state.settledItems,
        {
          id: item.id,
          category: item.category,
          color: item.color,
          name: item.name,
          settledAt: Date.now(),
        },
      ],
    })),

  setLastClassified: (data) => set({ lastClassified: data }),

  setScanState: (stateStr) => set({ scanState: stateStr }),

  setActiveFlap: (flap) => set({ activeFlap: flap }),

  setActiveItem: (itemOrUpdater) =>
    set((state) => ({
      activeItem:
        typeof itemOrUpdater === 'function'
          ? itemOrUpdater(state.activeItem)
          : itemOrUpdater,
    })),

  resetBin: () =>
    set({
      fillLevels: { ...initialFillLevels },
      totalItemsSorted: 0,
      lastClassified: null,
      scanState: 'IDLE',
      activeFlap: null,
      activeItem: null,
      settledItems: [],
      binNotice: null,
    }),
}));
