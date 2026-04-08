import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';
import { useStore } from '../../store/useStore';
import { Text } from '@react-three/drei';
import { WasteItemGeometry } from './wasteGeometry';

export const WasteItem = () => {
  const activeItem = useStore((state) => state.activeItem);
  const scanState = useStore((state) => state.scanState);

  const meshRef = useRef();
  const rbRef = useRef();

  const getTargetPos = (category) => {
    switch (category) {
      case 'ORGANIC':
        return [-1, 1];
      case 'GENERAL':
        return [1, 1];
      case 'PLASTIC':
        return [-1, -1];
      case 'METAL':
        return [1, -1];
      default:
        return [0, 0];
    }
  };

  useFrame((state, delta) => {
    if (!activeItem) return;

    if (scanState === 'IDLE' || scanState === 'SCANNING' || scanState === 'CLASSIFIED') {
      if (meshRef.current) {
        const hasCategory = Boolean(activeItem.category);
        const [targetX, targetZ] =
          hasCategory && scanState === 'CLASSIFIED' ? getTargetPos(activeItem.category) : [0, 0];
        const targetY = 3.5;

        meshRef.current.position.x += (targetX - meshRef.current.position.x) * 5 * delta;
        meshRef.current.position.z += (targetZ - meshRef.current.position.z) * 5 * delta;

        meshRef.current.position.y = targetY + Math.sin(state.clock.elapsedTime * 2) * 0.1;

        meshRef.current.rotation.x += delta;
        meshRef.current.rotation.y += delta;
      }
    }
  });

  if (!activeItem) return null;

  const isDropping = scanState === 'DROPPING';
  const dropCategory = activeItem.category || 'GENERAL';
  const pos = getTargetPos(dropCategory);

  return (
    <>
      {!isDropping && (
        <group ref={meshRef} position={[0, 3.5, 0]}>
          <mesh>
            <WasteItemGeometry category={activeItem.category} color={activeItem.color} />
          </mesh>
          {scanState === 'CLASSIFIED' && activeItem.category && (
            <Text
              position={[0, 0.65, 0]}
              fontSize={0.18}
              color={activeItem.color || '#fff'}
              anchorX="center"
              anchorY="bottom"
            >
              {activeItem.category}
            </Text>
          )}
        </group>
      )}

      {isDropping && (
        <RigidBody
          ref={rbRef}
          position={[pos[0], 3.5, pos[1]]}
          colliders="hull"
          restitution={0.25}
          friction={0.65}
        >
          <mesh>
            <WasteItemGeometry category={dropCategory} color={activeItem.color} />
          </mesh>
        </RigidBody>
      )}
    </>
  );
};
