import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { HOTEL_PLAZA } from '../../utils/terrainMath';
import { FloatingPin } from './FloatingPin';

interface HotelExteriorProps {
  isNight: boolean;
}

export function HotelExterior({ isNight }: HotelExteriorProps) {
  const entranceRingRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (entranceRingRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 3.2) * 0.08;
      entranceRingRef.current.scale.set(s, s, 1);
    }
  });

  const windowEmissiveIntensity = isNight ? 1.85 : 0.25;
  const windowColor = isNight ? '#fde68a' : '#7dd3fc';
  const windowEmissive = isNight ? '#f59e0b' : '#38bdf8';

  return (
    <group position={[HOTEL_PLAZA.x, HOTEL_PLAZA.elevation, -55.5]}>
      {/* Stone architectural plinth / terrace base */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[26, 0.9, 14.5]} />
        <meshStandardMaterial color="#64748b" roughness={0.88} />
      </mesh>

      {/* Main central 2-story boutique timber lodge */}
      <mesh position={[0, 4.1, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[12.5, 6.6, 10.5]} />
        <meshStandardMaterial color="#e7dccb" roughness={0.78} />
      </mesh>
      {/* Timber vertical cladding bands */}
      {[-4.5, -1.8, 1.8, 4.5].map((x) => (
        <mesh key={x} position={[x, 4.1, 4.82]} castShadow>
          <boxGeometry args={[0.38, 6.6, 0.24]} />
          <meshStandardMaterial color="#7c4a28" roughness={0.75} />
        </mesh>
      ))}

      {/* Main sloped alpine roof */}
      <mesh position={[0, 8.85, -0.5]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[10.5, 3.3, 4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.72} />
      </mesh>

      {/* Left Wing (West - overlooking the lake) */}
      <group position={[-8.8, 0, 0.6]}>
        <mesh position={[0, 3.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.2, 4.8, 8.4]} />
          <meshStandardMaterial color="#9c6644" roughness={0.76} />
        </mesh>
        <mesh position={[0, 6.3, 0]} castShadow>
          <boxGeometry args={[7.8, 0.55, 9.0]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        {/* Panoramic windows facing South & Lake */}
        {[-1.7, 1.7].map((x) => (
          <mesh key={x} position={[x, 3.6, 4.24]}>
            <boxGeometry args={[2.1, 2.2, 0.1]} />
            <meshStandardMaterial
              color={windowColor}
              emissive={windowEmissive}
              emissiveIntensity={windowEmissiveIntensity}
              roughness={0.2}
            />
          </mesh>
        ))}
        {/* West lakeview window */}
        <mesh position={[-3.64, 3.6, 0]}>
          <boxGeometry args={[0.1, 2.4, 4.8]} />
          <meshStandardMaterial
            color={windowColor}
            emissive={windowEmissive}
            emissiveIntensity={windowEmissiveIntensity}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Right Wing (East) */}
      <group position={[8.8, 0, 0.6]}>
        <mesh position={[0, 3.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.2, 4.8, 8.4]} />
          <meshStandardMaterial color="#9c6644" roughness={0.76} />
        </mesh>
        <mesh position={[0, 6.3, 0]} castShadow>
          <boxGeometry args={[7.8, 0.55, 9.0]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        {[-1.7, 1.7].map((x) => (
          <mesh key={x} position={[x, 3.6, 4.24]}>
            <boxGeometry args={[2.1, 2.2, 0.1]} />
            <meshStandardMaterial
              color={windowColor}
              emissive={windowEmissive}
              emissiveIntensity={windowEmissiveIntensity}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* Second-floor central panoramic windows */}
      {[-3.2, 0, 3.2].map((x) => (
        <mesh key={x} position={[x, 5.4, 4.8]}>
          <boxGeometry args={[2.2, 1.9, 0.12]} />
          <meshStandardMaterial
            color={windowColor}
            emissive={windowEmissive}
            emissiveIntensity={windowEmissiveIntensity}
            roughness={0.2}
          />
        </mesh>
      ))}

      {/* Covered Entrance Portico & Reception Glass Doors */}
      <group position={[0, 0, 6.4]}>
        {/* Portico roof canopy */}
        <mesh position={[0, 3.6, 0.8]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 0.45, 4.6]} />
          <meshStandardMaterial color="#1e293b" roughness={0.65} />
        </mesh>
        {/* Warm wooden soffit under canopy */}
        <mesh position={[0, 3.36, 0.8]}>
          <boxGeometry args={[6.2, 0.08, 4.2]} />
          <meshStandardMaterial color="#9a5c32" roughness={0.7} />
        </mesh>
        {/* Four timber pillars */}
        {[
          [-2.8, 2.6],
          [2.8, 2.6],
          [-2.8, -0.8],
          [2.8, -0.8],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 1.8, z]} castShadow>
            <boxGeometry args={[0.36, 3.4, 0.36]} />
            <meshStandardMaterial color="#6b3e26" roughness={0.75} />
          </mesh>
        ))}

        {/* Illuminated Hotel Entrance Glass Doors */}
        <mesh position={[0, 1.85, -1.55]}>
          <boxGeometry args={[3.4, 2.9, 0.18]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#f59e0b"
            emissiveIntensity={isNight ? 2.2 : 0.75}
            roughness={0.15}
          />
        </mesh>
        {/* Door frame mullions */}
        <mesh position={[0, 1.85, -1.44]}>
          <boxGeometry args={[0.14, 2.9, 0.08]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>

        {/* Terracotta welcome runner carpet leading into the hotel */}
        <mesh position={[0, 0.12, 1.0]} receiveShadow>
          <boxGeometry args={[2.5, 0.08, 5.2]} />
          <meshStandardMaterial color="#ea580c" roughness={0.9} />
        </mesh>

        {/* Entrance warm lanterns */}
        {[-2.8, 2.8].map((x) => (
          <group key={x} position={[x, 2.65, 2.82]}>
            <mesh>
              <boxGeometry args={[0.26, 0.36, 0.26]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#fbbf24"
                emissiveIntensity={isNight ? 3.5 : 0.8}
              />
            </mesh>
          </group>
        ))}

        {/* Warm entryway glow light */}
        <pointLight
          position={[0, 3.1, 1.5]}
          color="#fbbf24"
          intensity={isNight ? 18 : 4}
          distance={16}
          decay={2}
        />

        {/* Pulsing interactive target ring right outside the entrance door */}
        <mesh
          ref={entranceRingRef}
          position={[0, 0.17, 1.9]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[1.15, 1.45, 28]} />
          <meshBasicMaterial
            color="#f97316"
            transparent
            opacity={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Stone chimney */}
      <mesh position={[4.2, 8.2, -2.5]} castShadow>
        <boxGeometry args={[1.5, 4.4, 1.5]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>

      {/* Iconic 3D Floating Sign Pole matching "Veladero / Producción" */}
      <FloatingPin
        position={[0, 9.5, 0.5]}
        title="Hotel Lago Mirador"
        subtitle="Recepción · Abierto"
        accentColor="#22c55e"
        poleHeight={8.5}
        distanceFactor={48}
      />
    </group>
  );
}
