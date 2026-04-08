import { useMemo } from 'react';
import { useStore } from '../../store/useStore';
import { WasteItemGeometry } from './wasteGeometry';

const BIN_ORIGIN = [0, -0.45, 0];
const FLOOR_TOP_REL = -1.4 + 0.06;

const COMPARTMENT = {
  ORGANIC: [-1, 0, 1],
  GENERAL: [1, 0, 1],
  PLASTIC: [-1, 0, -1],
  METAL: [1, 0, -1],
};

function hashOffset(id, axis) {
  let h = 0;
  const s = String(id) + axis;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  const u = (h % 1000) / 1000;
  return (u - 0.5) * 0.5;
}

export const SettledItems = () => {
  const settledItems = useStore((s) => s.settledItems);

  const byCategory = useMemo(() => {
    const m = { ORGANIC: [], GENERAL: [], PLASTIC: [], METAL: [] };
    for (const it of settledItems) {
      if (m[it.category]) m[it.category].push(it);
    }
    return m;
  }, [settledItems]);

  const nodes = [];
  for (const cat of ['ORGANIC', 'GENERAL', 'PLASTIC', 'METAL']) {
    const list = byCategory[cat];
    const [cx, , cz] = COMPARTMENT[cat];
    list.forEach((it, idx) => {
      const jx = hashOffset(it.id, 'x');
      const jz = hashOffset(it.id, 'z');
      const x = BIN_ORIGIN[0] + cx + jx;
      const z = BIN_ORIGIN[2] + cz + jz;
      const y = BIN_ORIGIN[1] + FLOOR_TOP_REL + 0.15 + idx * 0.27;
      nodes.push(
        <group key={it.id} position={[x, y, z]} rotation={[idx * 0.35, idx * 0.62, idx * 0.12]}>
          <mesh castShadow receiveShadow>
            <WasteItemGeometry category={it.category} color={it.color} />
          </mesh>
        </group>
      );
    });
  }

  return <group>{nodes}</group>;
};
