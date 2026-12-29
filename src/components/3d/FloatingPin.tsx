import { Html } from '@react-three/drei';

interface FloatingPinProps {
  position: [number, number, number];
  title: string;
  subtitle: string;
  accentColor?: string;
  poleHeight?: number;
  distanceFactor?: number;
}

export function FloatingPin({
  position,
  title,
  subtitle,
  accentColor = '#22c55e',
  poleHeight = 9,
  distanceFactor = 42,
}: FloatingPinProps) {
  return (
    <group position={position}>
      {/* Base plate on ground */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[0.45, 0.55, 0.16, 12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.3} />
      </mesh>

      {/* Vertical pole like the reference diorama marker */}
      <mesh position={[0, poleHeight / 2, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.12, poleHeight, 8]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.5} />
      </mesh>

      {/* Subtle accent beacon ring at top of pole */}
      <mesh position={[0, poleHeight, 0]}>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.8}
        />
      </mesh>

      {/* World-space UI Card matching the "Veladero / Producción" style */}
      <Html
        position={[0, poleHeight + 1.8, 0]}
        center
        distanceFactor={distanceFactor}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div
          className="flex items-stretch overflow-hidden rounded-xl border border-white/15 bg-[#121a33]/92 shadow-[0_12px_32px_rgba(0,0,0,0.48)] backdrop-blur-md"
          style={{ minWidth: '175px' }}
        >
          <div
            className="w-2 shrink-0"
            style={{ backgroundColor: accentColor }}
          />
          <div className="px-3.5 py-2.5 text-left">
            <div className="whitespace-nowrap text-[17px] font-extrabold leading-tight tracking-tight text-white">
              {title}
            </div>
            <div
              className="mt-0.5 whitespace-nowrap text-[12px] font-bold tracking-wide"
              style={{ color: accentColor }}
            >
              {subtitle}
            </div>
          </div>
        </div>
      </Html>
    </group>
  );
}
