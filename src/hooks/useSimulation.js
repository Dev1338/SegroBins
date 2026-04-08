import { useStore } from '../store/useStore';
import { initAudio, playChime, playBeep, playServo } from '../utils/audio';
import { classifyWaste } from '../utils/classifyWaste';
import { WASTE_CATEGORIES } from '../constants/wasteItems';

const isChamberFull = (category) => useStore.getState().fillLevels[category] >= 100;

export const useSimulation = () => {
  const {
    setActiveItem,
    setScanState,
    setLastClassified,
    setActiveFlap,
    incrementFillLevel,
    incrementTotalItems,
    addSettledItem,
    showBinNotice,
  } = useStore();

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const abortToIdle = () => {
    setActiveItem(null);
    setScanState('IDLE');
    setActiveFlap(null);
  };

  const runSimulation = async (item) => {
    const displayName = (item.name || '').trim() || 'Unknown item';
    const presetCategory = item.category;
    const itemId = item.id ?? `item-${Date.now()}`;

    if (presetCategory && isChamberFull(presetCategory)) {
      showBinNotice(presetCategory, 'chamber_full_blocked');
      return;
    }

    await initAudio();

    setActiveItem({
      id: itemId,
      name: displayName,
      icon: item.icon ?? '♻️',
      category: presetCategory ?? null,
      color: presetCategory ? WASTE_CATEGORIES[presetCategory]?.color : undefined,
    });
    playChime();

    await delay(450);
    setScanState('SCANNING');

    let category = presetCategory;
    let confidence = 93;
    let source = 'preset';

    if (!category) {
      const result = await classifyWaste(displayName);
      category = result.category;
      confidence = result.confidence;
      source = result.source;
    }

    if (isChamberFull(category)) {
      abortToIdle();
      showBinNotice(category, 'chamber_full_blocked');
      return;
    }

    const resolvedColor = WASTE_CATEGORIES[category]?.color ?? '#e2e8f0';

    setActiveItem((prev) =>
      prev
        ? {
            ...prev,
            category,
            color: resolvedColor,
          }
        : prev
    );

    await delay(700);

    setLastClassified({
      name: displayName,
      type: category,
      confidence,
      timestamp: Date.now(),
      source,
    });
    setScanState('CLASSIFIED');
    playBeep();

    await delay(500);

    setActiveFlap(category);
    playServo();

    await delay(500);

    setScanState('DROPPING');

    await delay(1000);

    setActiveFlap(null);
    const fillAmt = Math.floor(Math.random() * (15 - 8 + 1)) + 8;
    const prevLevel = useStore.getState().fillLevels[category];
    const nextLevel = Math.min(100, prevLevel + fillAmt);

    incrementFillLevel(category, fillAmt);
    incrementTotalItems();

    addSettledItem({
      id: itemId,
      category,
      color: resolvedColor,
      name: displayName,
    });

    if (nextLevel >= 100) {
      showBinNotice(category, 'chamber_now_full');
    }

    setActiveItem(null);
    setScanState('IDLE');
  };

  return { runSimulation };
};
