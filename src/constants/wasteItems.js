export const WASTE_CATEGORIES = {
  ORGANIC: { id: 'ORGANIC', label: 'ORGANIC', color: '#10B981' },
  PLASTIC: { id: 'PLASTIC', label: 'PLASTIC', color: '#3B82F6' },
  METAL: { id: 'METAL', label: 'METAL', color: '#FBBF24' },
  GENERAL: { id: 'GENERAL', label: 'GENERAL', color: '#9CA3AF' }
};

export const WASTE_ITEMS = [
  { id: 'plastic-bottle', name: 'Plastic Bottle', category: 'PLASTIC', icon: '🥤' },
  { id: 'apple-core', name: 'Apple Core', category: 'ORGANIC', icon: '🍎' },
  { id: 'aluminium-can', name: 'Aluminium Can', category: 'METAL', icon: '🥫' },
  { id: 'newspaper', name: 'Newspaper', category: 'GENERAL', icon: '🗞️' },
  { id: 'banana-peel', name: 'Banana Peel', category: 'ORGANIC', icon: '🍌' },
  { id: 'glass-bottle', name: 'Glass Bottle', category: 'GENERAL', icon: '🍾' }
];
