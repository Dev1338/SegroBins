import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';
import { useStore } from '../../store/useStore';
import { WASTE_CATEGORIES } from '../../constants/wasteItems';
import { DoubleSide } from 'three';
import { Edges, Text } from '@react-three/drei';

const FLOOR_TOP_LOCAL = -1.4 + 0.06;

/** Outer shell half-extent (box 4.08 × 3.08 × 4.08). */
const HALF = 4.08 / 2;
/** Nudge labels outside the glass so they aren’t depth-sorted away or z-fighting with interior fills. */
const OUT = 0.09;

/**
 * Troika text on the bin exterior — renderOrder helps it draw after transparent shell.
 * Slightly outside shell along local +Z (front), −Z (back), or rotated for ±X walls.
 */
function ShellLabel({ position, rotation = [0, 0, 0], label, color, fontSize = 0.14 }) {
  return (
    <Text
      position={position}
      rotation={rotation}
      fontSize={fontSize}
      fontWeight="800"
      color={color}
      anchorX="center"
      anchorY="middle"
      outlineWidth={0.04}
      outlineColor="#000000"
      fillOpacity={1}
      depthOffset={-2}
      renderOrder={100}
    >
      {label}
    </Text>
  );
}

function ChamberFillVolume({ cx, cz, color, percentage }) {
  const pct = Math.min(100, Math.max(0, percentage ?? 0));
  const h = Math.max(0.03, (pct / 100) * 1.2);
  const y = FLOOR_TOP_LOCAL + h / 2;
  return (
    <mesh position={[cx, y, cz]} receiveShadow renderOrder={0}>
      <boxGeometry args={[1.62, h, 1.62]} />
      <meshStandardMaterial
        color={color}
        transparent
        opacity={0.62}
        roughness={0.85}
        metalness={0}
        emissive={color}
        emissiveIntensity={0.2}
        depthWrite={true}
      />
    </mesh>
  );
}

function InteriorPartitions() {
  const h = 2.82;
  const y = -0.08;
  const wallProps = {
    roughness: 0.72,
    metalness: 0.12,
    transparent: true,
    opacity: 0.98,
    color: '#12161f',
  };
  return (
    <group>
      <RigidBody type="fixed" colliders="cuboid" position={[0, y, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.15, h, 3.88]} />
          <meshStandardMaterial {...wallProps} />
          <Edges color="#94a3b8" threshold={12} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid" position={[0, y, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.88, h, 0.15]} />
          <meshStandardMaterial {...wallProps} />
          <Edges color="#94a3b8" threshold={12} />
        </mesh>
      </RigidBody>
    </group>
  );
}

const Compartment = ({
  position,
  category,
  color,
  flapHingeX,
  flapHingeZ,
  flapRotationAxis,
}) => {
  const activeFlap = useStore((state) => state.activeFlap);
  const isOpen = activeFlap === category;
  const flapGroup = useRef();

  useFrame((_, delta) => {
    if (!flapGroup.current) return;
    const targetAngle = isOpen ? -Math.PI / 2 : 0;
    const axis = flapRotationAxis;
    flapGroup.current.rotation[axis] +=
      (targetAngle - flapGroup.current.rotation[axis]) * 8 * delta;
  });

  return (
    <group position={position}>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, -1.4, 0]} receiveShadow>
          <boxGeometry args={[1.9, 0.12, 1.9]} />
          <meshStandardMaterial
            color={color}
            transparent
            opacity={0.88}
            roughness={0.75}
            metalness={0.1}
            emissive={color}
            emissiveIntensity={0.35}
          />
        </mesh>
      </RigidBody>

      <group position={[flapHingeX, 1.5, flapHingeZ]} ref={flapGroup}>
        <mesh position={[-flapHingeX, 0, -flapHingeZ]} castShadow>
          <boxGeometry args={[1.8, 0.06, 1.8]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.55} metalness={0.25} />
          <Edges color={color} scale={1.01} threshold={15} />
        </mesh>
      </group>

      <mesh position={[0, -0.2, 0]}>
        <boxGeometry args={[1.78, 2.65, 1.78]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.48}
          depthWrite={true}
          roughness={0.95}
          metalness={0}
          emissive={color}
          emissiveIntensity={0.32}
          side={DoubleSide}
        />
      </mesh>
    </group>
  );
};

export const Bin = () => {
  const scanState = useStore((state) => state.scanState);
  const lastClassified = useStore((state) => state.lastClassified);
  const fillLevels = useStore((state) => state.fillLevels);

  const yLbl = 0.32;
  const zFront = HALF + OUT;
  const zBack = -(HALF + OUT);
  const xLeft = -(HALF + OUT);
  const xRight = HALF + OUT;

  return (
    <group position={[0, -0.45, 0]}>
      <mesh position={[0, 0, 0]} castShadow renderOrder={0}>
        <boxGeometry args={[4.08, 3.08, 4.08]} />
        <meshPhysicalMaterial
          transparent
          opacity={0.52}
          metalness={0.08}
          roughness={0.32}
          color="#8899b0"
          transmission={0.18}
          thickness={0.25}
          clearcoat={0.25}
          clearcoatRoughness={0.25}
          depthWrite={true}
        />
        <Edges color="#e2e8f0" opacity={0.9} threshold={20} />
      </mesh>

      <mesh position={[0, 1.56, 0]}>
        <boxGeometry args={[4.15, 0.12, 4.15]} />
        <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.4} />
      </mesh>

      <InteriorPartitions />

      <ChamberFillVolume
        cx={-1}
        cz={1}
        color={WASTE_CATEGORIES.ORGANIC.color}
        percentage={fillLevels.ORGANIC}
      />
      <ChamberFillVolume
        cx={1}
        cz={1}
        color={WASTE_CATEGORIES.GENERAL.color}
        percentage={fillLevels.GENERAL}
      />
      <ChamberFillVolume
        cx={-1}
        cz={-1}
        color={WASTE_CATEGORIES.PLASTIC.color}
        percentage={fillLevels.PLASTIC}
      />
      <ChamberFillVolume
        cx={1}
        cz={-1}
        color={WASTE_CATEGORIES.METAL.color}
        percentage={fillLevels.METAL}
      />

      <group position={[0, 0.25, 2.06]}>
        <mesh castShadow>
          <boxGeometry args={[1.25, 0.72, 0.1]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.6} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[1.05, 0.52]} />
          <meshBasicMaterial
            color={scanState === 'SCANNING' ? '#2563eb' : '#e0f2fe'}
            toneMapped={false}
          />
        </mesh>
        <Text
          position={[0, 0, 0.07]}
          fontSize={0.11}
          color="#e2e8f0"
          anchorX="center"
          anchorY="middle"
          maxWidth={0.95}
          textAlign="center"
        >
          {scanState === 'SCANNING'
            ? 'SCANNING…'
            : lastClassified
              ? lastClassified.type
              : 'READY'}
        </Text>
      </group>

      <Compartment
        position={[-1, 0, 1]}
        category="ORGANIC"
        color={WASTE_CATEGORIES.ORGANIC.color}
        flapHingeX={-0.95}
        flapHingeZ={0}
        flapRotationAxis="z"
      />
      <Compartment
        position={[1, 0, 1]}
        category="GENERAL"
        color={WASTE_CATEGORIES.GENERAL.color}
        flapHingeX={0.95}
        flapHingeZ={0}
        flapRotationAxis="z"
      />
      <Compartment
        position={[-1, 0, -1]}
        category="PLASTIC"
        color={WASTE_CATEGORIES.PLASTIC.color}
        flapHingeX={-0.95}
        flapHingeZ={0}
        flapRotationAxis="z"
      />
      <Compartment
        position={[1, 0, -1]}
        category="METAL"
        color={WASTE_CATEGORIES.METAL.color}
        flapHingeX={0.95}
        flapHingeZ={0}
        flapRotationAxis="z"
      />

      {/* Same ShellLabel style on all four vertical faces (each corner chamber touches two faces) */}
      {/* Front +Z */}
      <ShellLabel
        position={[-1, yLbl, zFront]}
        rotation={[0, 0, 0]}
        label="ORGANIC"
        color={WASTE_CATEGORIES.ORGANIC.color}
      />
      <ShellLabel
        position={[1, yLbl, zFront]}
        rotation={[0, 0, 0]}
        label="GENERAL"
        color={WASTE_CATEGORIES.GENERAL.color}
      />
      {/* Back −Z */}
      <ShellLabel
        position={[-1, yLbl, zBack]}
        rotation={[0, Math.PI, 0]}
        label="PLASTIC"
        color={WASTE_CATEGORIES.PLASTIC.color}
      />
      <ShellLabel
        position={[1, yLbl, zBack]}
        rotation={[0, Math.PI, 0]}
        label="METAL"
        color={WASTE_CATEGORIES.METAL.color}
      />
      {/* Left −X */}
      <ShellLabel
        position={[xLeft, yLbl, 1]}
        rotation={[0, -Math.PI / 2, 0]}
        label="ORGANIC"
        color={WASTE_CATEGORIES.ORGANIC.color}
      />
      <ShellLabel
        position={[xLeft, yLbl, -1]}
        rotation={[0, -Math.PI / 2, 0]}
        label="PLASTIC"
        color={WASTE_CATEGORIES.PLASTIC.color}
      />
      {/* Right +X */}
      <ShellLabel
        position={[xRight, yLbl, 1]}
        rotation={[0, Math.PI / 2, 0]}
        label="GENERAL"
        color={WASTE_CATEGORIES.GENERAL.color}
      />
      <ShellLabel
        position={[xRight, yLbl, -1]}
        rotation={[0, Math.PI / 2, 0]}
        label="METAL"
        color={WASTE_CATEGORIES.METAL.color}
      />

      <group position={[0, 2.28, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.45, 0.38, 0.22]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.12]}>
          <cylinderGeometry args={[0.09, 0.09, 0.08, 24]} />
          <meshStandardMaterial color="#000000" roughness={0.2} metalness={0.6} />
        </mesh>
      </group>

      <group position={[0, 1.52, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.58, 0.76, 40]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={scanState === 'SCANNING' ? 0.95 : 0.1}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
};
