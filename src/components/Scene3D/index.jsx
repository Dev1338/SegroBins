import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Suspense } from 'react';
import { Bin } from './Bin';
import { Environment } from './Environment';
import { WasteItem } from './WasteItem';
import { SettledItems } from './SettledItems';

export const Scene3D = () => {
  return (
    <div className="fixed inset-0 z-0 h-screen w-screen bg-black">
      <Canvas
        className="h-full w-full block touch-none"
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 3.35, 7.8], fov: 40, near: 0.1, far: 80 }}
      >
        <Suspense fallback={null}>
          <Environment />
          <Physics gravity={[0, -12, 0]} debug={false}>
            <Bin />
            <SettledItems />
            <WasteItem />
          </Physics>
        </Suspense>
      </Canvas>
    </div>
  );
};
