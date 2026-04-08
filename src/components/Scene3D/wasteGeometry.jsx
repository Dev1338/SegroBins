export function WasteItemGeometry({ category, color }) {
  if (!category) {
    return (
      <>
        <icosahedronGeometry args={[0.32, 1]} />
        <meshStandardMaterial
          color={color || '#64748b'}
          emissive="#1d4ed8"
          emissiveIntensity={0.2}
          metalness={0.2}
          roughness={0.45}
        />
      </>
    );
  }

  if (category === 'PLASTIC') {
    return (
      <>
        <cylinderGeometry args={[0.2, 0.2, 0.6, 16]} />
        <meshStandardMaterial color={color || '#fff'} />
      </>
    );
  }
  if (category === 'ORGANIC') {
    return (
      <>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial color={color || '#fff'} />
      </>
    );
  }
  if (category === 'METAL') {
    return (
      <>
        <cylinderGeometry args={[0.25, 0.25, 0.5, 16]} />
        <meshStandardMaterial color={color || '#fff'} metalness={0.85} roughness={0.25} />
      </>
    );
  }
  return (
    <>
      <boxGeometry args={[0.4, 0.4, 0.4]} />
      <meshStandardMaterial color={color || '#fff'} />
    </>
  );
}
