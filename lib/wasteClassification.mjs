/** @typedef {'ORGANIC'|'PLASTIC'|'METAL'|'GENERAL'} WasteCategory */

export const HF_CANDIDATES = [
  {
    label: 'food waste vegetable fruit peel organic kitchen scraps compostable',
    category: 'ORGANIC',
  },
  {
    label: 'plastic bottle bag wrapper synthetic packaging polystyrene pet',
    category: 'PLASTIC',
  },
  {
    label: 'metal aluminum steel iron can foil copper wire battery',
    category: 'METAL',
  },
  {
    label: 'paper cardboard glass ceramic mixed trash non recyclable general waste',
    category: 'GENERAL',
  },
];

const KEYWORDS = {
  ORGANIC: [
    'apple',
    'banana',
    'peel',
    'core',
    'food',
    'fruit',
    'vegetable',
    'veg',
    'leaf',
    'leaves',
    'coffee',
    'tea',
    'egg',
    'bread',
    'rice',
    'pasta',
    'meat',
    'fish',
    'bone',
    'compost',
    'organic',
    'leftover',
    'scrap',
    'onion',
    'potato',
    'carrot',
    'salad',
    'pizza',
    'sandwich',
    'nut',
    'seed',
    'melon',
    'orange',
    'grape',
    'strawberry',
    'mango',
    'avocado',
    'lettuce',
    'cucumber',
    'tomato',
    'peelings',
    'yard',
    'grass',
    'flower',
  ],
  PLASTIC: [
    'plastic',
    'bottle',
    'straw',
    'bag',
    'wrapper',
    'packaging',
    'container',
    'tupperware',
    'pvc',
    'pet',
    'poly',
    'styrofoam',
    'polystyrene',
    'cling',
    'film',
    'six-pack',
    'yogurt',
    'tub',
    'lid',
    'cap',
    'toothbrush',
    'toy',
    'lego',
    'pen',
    'marker',
    'cd',
    'dvd',
    'blister',
    'bubble wrap',
    'bubblewrap',
    'nylon',
    'polyethylene',
  ],
  METAL: [
    'metal',
    'aluminum',
    'aluminium',
    'can',
    'tin',
    'steel',
    'iron',
    'foil',
    'wire',
    'nail',
    'screw',
    'bolt',
    'key',
    'coin',
    'utensil',
    'fork',
    'spoon',
    'knife',
    'pan',
    'pot',
    'lid',
    'spring',
    'clip',
    'brass',
    'copper',
    'zinc',
    'battery',
    'aa',
    'aaa',
    'lithium',
  ],
  GENERAL: [
    'paper',
    'newspaper',
    'magazine',
    'cardboard',
    'box',
    'tissue',
    'napkin',
    'towel',
    'diaper',
    'glass',
    'mirror',
    'window',
    'ceramic',
    'plate',
    'mug',
    'porcelain',
    'ash',
    'dust',
    'dirt',
    'fabric',
    'cloth',
    'cotton',
    'wool',
    'shoe',
    'rubber',
    'eraser',
    'crayon',
    'chalk',
    'paint',
    'brush',
    'stick',
    'cigarette',
    'gum',
    'chewing gum',
    'styrofoam cup',
    'broken',
    'mixed',
    'trash',
    'garbage',
    'waste',
    'styrofoam',
  ],
};

/**
 * Map Hugging Face zero-shot top label string to our category.
 * @param {string} label
 * @returns {WasteCategory}
 */
export function categoryFromHfLabel(label) {
  const normalized = String(label || '').trim().toLowerCase();
  const hit = HF_CANDIDATES.find((c) => c.label.toLowerCase() === normalized);
  if (hit) return /** @type {WasteCategory} */ (hit.category);
  const partial = HF_CANDIDATES.find((c) => normalized.includes(c.label.slice(0, 12).toLowerCase()));
  if (partial) return /** @type {WasteCategory} */ (partial.category);
  return 'GENERAL';
}

/**
 * Rule-based classifier (offline, deterministic).
 * @param {string} raw
 * @returns {{ category: WasteCategory, confidence: number, source: 'rules' | 'default' }}
 */
export function classifyWithRules(raw) {
  const text = String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) {
    return { category: 'GENERAL', confidence: 50, source: 'default' };
  }

  /** @type {Record<WasteCategory, number>} */
  const scores = { ORGANIC: 0, PLASTIC: 0, METAL: 0, GENERAL: 0 };

  for (const [cat, words] of Object.entries(KEYWORDS)) {
    for (const w of words) {
      if (text.includes(w)) {
        scores[/** @type {WasteCategory} */ (cat)] += w.includes(' ') ? 2 : 1;
      }
    }
  }

  let best = /** @type {WasteCategory} */ ('GENERAL');
  let bestScore = 0;
  for (const cat of /** @type {WasteCategory[]} */ (['ORGANIC', 'PLASTIC', 'METAL', 'GENERAL'])) {
    if (scores[cat] > bestScore) {
      bestScore = scores[cat];
      best = cat;
    }
  }

  if (bestScore === 0) {
    return { category: 'GENERAL', confidence: 68, source: 'default' };
  }

  const confidence = Math.min(97, 72 + bestScore * 4);
  return { category: best, confidence, source: 'rules' };
}
