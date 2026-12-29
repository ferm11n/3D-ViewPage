import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  WATER_LEVEL,
  HOTEL_PLAZA,
  PIER_POS,
  LAKE_PIN_POS,
  getTerrainHeight,
  getDistanceToRoad,
  getRoadCenterX,
} from '../../utils/terrainMath';
import { FloatingPin } from './FloatingPin';

interface EnvironmentPropsProps {
  isNight: boolean;
}

// Deterministic pseudo-random helper for consistent foliage placement
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function EnvironmentProps({ isNight }: EnvironmentPropsProps) {
  const boatRef = useRef<THREE.Group>(null);

  // Generate low-poly pine tree transforms across hills and shoreline
  const trees = useMemo(() => {
    const rand = seededRandom(4207);
    const items: { pos: [number, number, number]; scale: number; tint: string }[] = [];
    const palette = ['#2d5a3d', '#3a6b48', '#244b34', '#4a7545'];

    for (let i = 0; i < 420 && items.length < 155; i++) {
      const x = (rand() - 0.5) * 195;
      const z = (rand() - 0.5) * 185;
      const y = getTerrainHeight(x, z);

      // Keep trees above lake, below rocky high cliffs, and clear of road + hotel plaza
      if (y < WATER_LEVEL + 0.7 || y > 13.5) continue;
      if (getDistanceToRoad(x, z) < 6.4) continue;
      if (Math.hypot(x - HOTEL_PLAZA.x, z - HOTEL_PLAZA.z) < 20.5) continue;

      items.push({
        pos: [x, y - 0.15, z],
        scale: 0.75 + rand() * 0.85,
        tint: palette[Math.floor(rand() * palette.length)],
      });
    }
    return items;
  }, []);

  // Generate lakeside & mountain low-poly boulders
  const rocks = useMemo(() => {
    const rand = seededRandom(9911);
    const items: {
      pos: [number, number, number];
      scale: [number, number, number];
      rot: [number, number, number];
    }[] = [];

    for (let i = 0; i < 180 && items.length < 55; i++) {
      const x = (rand() - 0.5) * 175;
      const z = (rand() - 0.5) * 165;
      const y = getTerrainHeight(x, z);

      if (y < WATER_LEVEL - 0.2 || y > 12) continue;
      if (getDistanceToRoad(x, z) < 5.6) continue;
      if (Math.hypot(x - HOTEL_PLAZA.x, z - HOTEL_PLAZA.z) < 18) continue;

      const s = 0.65 + rand() * 1.45;
      items.push({
        pos: [x, y + 0.1, z],
        scale: [s * (0.8 + rand() * 0.5), s * (0.55 + rand() * 0.45), s * (0.8 + rand() * 0.5)],
        rot: [rand() * Math.PI, rand() * Math.PI, rand() * Math.PI],
      });
    }
    return items;
  }, []);

  // Lakeside road guardrail bollards along the west side of the road
  const roadPosts = useMemo(() => {
    const posts: { pos: [number, number, number] }[] = [];
    for (let z = 64; z >= -34; z -= 6.5) {
      const rx = getRoadCenterX(z);
      const px = rx - 4.15;
      const py = getTerrainHeight(px, z);
      if (py > WATER_LEVEL + 0.3) {
        posts.push({ pos: [px, py, z] });
      }
    }
    return posts;
  }, []);

  // Streetlamps around the hotel plaza & lakeside overlook
  const lamps = useMemo(() => {
    const coords: [number, number][] = [
      [-12.5, -42],
      [8.5, -42],
      [-9.5, -32],
      [6.0, -32],
      [getRoadCenterX(8) - 4.8, 8],
    ];
    return coords.map(([x, z]) => ({
      pos: [x, getTerrainHeight(x, z), z] as [number, number, number],
    }));
  }, []);

  // Gentle bobbing animation for the wooden rowboat at the pier
  useFrame(({ clock }) => {
    if (boatRef.current) {
      const t = clock.getElapsedTime();
      boatRef.current.position.y = WATER_LEVEL + 0.18 + Math.sin(t * 1.8) * 0.08;
      boatRef.current.rotation.z = Math.sin(t * 1.3) * 0.05;
      boatRef.current.rotation.x = Math.cos(t * 1.1) * 0.03;
    }
  });

  return (
    <group>
      {/* Low-Poly Pine Trees */}
      {trees.map((tree, idx) => (
        <group key={idx} position={tree.pos} scale={tree.scale}>
          {/* Trunk */}
          <mesh position={[0, 0.8, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.28, 1.6, 6]} />
            <meshStandardMaterial color="#5c3d28" roughness={0.9} />
          </mesh>
          {/* Tiered stylized foliage cones */}
          <mesh position={[0, 2.3, 0]} castShadow receiveShadow>
            <coneGeometry args={[1.55, 2.5, 6]} />
            <meshStandardMaterial color={tree.tint} roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0, 3.65, 0]} castShadow receiveShadow>
            <coneGeometry args={[1.18, 2.1, 6]} />
            <meshStandardMaterial color={tree.tint} roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0, 4.75, 0]} castShadow>
            <coneGeometry args={[0.75, 1.55, 6]} />
            <meshStandardMaterial color={tree.tint} roughness={0.85} flatShading />
          </mesh>
        </group>
      ))}

      {/* Stylized Alpine Rocks */}
      {rocks.map((rock, idx) => (
        <mesh
          key={idx}
          position={rock.pos}
          scale={rock.scale}
          rotation={rock.rot}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#78716c" roughness={0.92} flatShading />
        </mesh>
      ))}

      {/* Lakeside Road Guide Posts */}
      {roadPosts.map((p, idx) => (
        <group key={idx} position={p.pos}>
          <mesh position={[0, 0.52, 0]} castShadow>
            <boxGeometry args={[0.2, 1.05, 0.2]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.85, 0]}>
            <boxGeometry args={[0.22, 0.16, 0.22]} />
            <meshStandardMaterial
              color="#f97316"
              emissive="#f97316"
              emissiveIntensity={isNight ? 1.5 : 0.2}
            />
          </mesh>
        </group>
      ))}

      {/* Warm Streetlamps */}
      {lamps.map((lamp, idx) => (
        <group key={idx} position={lamp.pos}>
          <mesh position={[0, 2.3, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.13, 4.6, 8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.4} />
          </mesh>
          <mesh position={[0, 4.65, 0]}>
            <sphereGeometry args={[0.28, 10, 10]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#fbbf24"
              emissiveIntensity={isNight ? 3.5 : 0.5}
            />
          </mesh>
          {isNight && (
            <pointLight
              position={[0, 4.5, 0]}
              color="#fbbf24"
              intensity={12}
              distance={18}
              decay={2}
            />
          )}
        </group>
      ))}

      {/* Wooden Lakeside Pier ("Muelle") */}
      <group position={[PIER_POS.x, WATER_LEVEL + 0.35, PIER_POS.z]}>
        {/* Main deck planks */}
        <mesh position={[-5.2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[12.5, 0.22, 2.8]} />
          <meshStandardMaterial color="#8c5a38" roughness={0.85} />
        </mesh>
        {/* Wooden pilings into water */}
        {[-10.8, -7.2, -3.6, 0].map((x) =>
          [-1.2, 1.2].map((z) => (
            <mesh key={`${x}-${z}`} position={[x, -1.1, z]} castShadow>
              <cylinderGeometry args={[0.16, 0.18, 2.8, 8]} />
              <meshStandardMaterial color="#5c3a21" roughness={0.9} />
            </mesh>
          ))
        )}
        {/* Pier lantern at tip */}
        <mesh position={[-11.0, 1.15, 1.1]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 2.1, 6]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[-11.0, 2.25, 1.1]}>
          <sphereGeometry args={[0.22, 10, 10]} />
          <meshStandardMaterial
            color="#fde68a"
            emissive="#f59e0b"
            emissiveIntensity={isNight ? 3.5 : 0.6}
          />
        </mesh>
        {isNight && (
          <pointLight
            position={[-11.0, 2.2, 1.1]}
            color="#fbbf24"
            intensity={10}
            distance={15}
          />
        )}
      </group>

      {/* Low-Poly Rowboat bobbing next to the pier */}
      <group
        ref={boatRef}
        position={[PIER_POS.x - 10.5, WATER_LEVEL + 0.18, PIER_POS.z + 3.4]}
        rotation={[0, 0.5, 0]}
      >
        <mesh castShadow>
          <boxGeometry args={[1.6, 0.55, 3.6]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[1.3, 0.3, 3.1]} />
          <meshStandardMaterial color="#9a5c32" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[1.35, 0.08, 0.35]} />
          <meshStandardMaterial color="#f97316" roughness={0.6} />
        </mesh>
      </group>

      {/* Floating Pin over Lago Escondido */}
      <FloatingPin
        position={[LAKE_PIN_POS.x, WATER_LEVEL, LAKE_PIN_POS.z]}
        title="Lago Escondido"
        subtitle="Ruta Panorámica"
        accentColor="#38bdf8"
        poleHeight={8.5}
        distanceFactor={54}
      />
    </group>
  );
}
