import { ContactShadows, OrbitControls } from '@react-three/drei';

export const Environment = () => {
  return (
    <>
      <ambientLight intensity={0.5} />
      <hemisphereLight args={['#d4d4d8', '#000000', 0.35]} />
      <directionalLight
        position={[-6, 12, 8]}
        intensity={1.25}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={40}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <directionalLight position={[6, 6, -4]} intensity={0.28} color="#93c5fd" />
      <pointLight position={[0, 2.5, 3]} intensity={0.55} color="#60a5fa" distance={12} decay={2} />

      <color attach="background" args={['#000000']} />

      {/*
        Polar angle 0 → π = tilt from above to below (rotation about the horizontal X axis through the target).
        Azimuth unlimited = full 360° spin around Y. Standard OrbitControls cannot pass the poles (no φ > π).
      */}
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.06}
        target={[0, 0.15, 0]}
        minPolarAngle={0}
        maxPolarAngle={Math.PI}
        minAzimuthAngle={-Infinity}
        maxAzimuthAngle={Infinity}
        minDistance={4.5}
        maxDistance={18}
        autoRotate={false}
      />

      <ContactShadows position={[0, -1.95, 0]} opacity={0.45} scale={18} blur={2.2} far={5} />
    </>
  );
};
