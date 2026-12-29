import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  WORLD_SIZE,
  WATER_LEVEL,
  HOTEL_PLAZA,
  PARKING_ZONE,
  getTerrainHeight,
  getTerrainNormal,
  getRoadCenterX,
  getDistanceToRoad,
  fbm,
  smoothstep,
} from '../../utils/terrainMath';
import { useGameStore } from '../../store/useGameStore';

/**
 * Generates a high-contrast organic striated rock/steppe detail texture
 * to replicate the sculpted topographic relief look from the reference screenshot.
 */
function createTerrainDetailTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#dcdcdc';
  ctx.fillRect(0, 0, size, size);

  // Organic layered striations & mineral grain
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 6 + Math.random() * 28;
    const h = 1.5 + Math.random() * 4.5;
    const shade = Math.floor(175 + Math.random() * 75);
    ctx.fillStyle = `rgba(${shade}, ${shade - 4}, ${shade - 10}, 0.22)`;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((Math.random() - 0.5) * 0.35);
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }

  // Fine pebble noise speckles
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.6 + Math.random() * 1.4;
    const v = Math.random() > 0.5 ? 250 : 145;
    ctx.fillStyle = `rgba(${v},${v},${v},0.16)`;
    ctx.fillRect(x, y, r, r);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an asphalt road texture with crisp center dashed line and road shoulders.
 */
function createRoadTexture(): THREE.CanvasTexture {
  const width = 256;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Asphalt base
  ctx.fillStyle = '#2d3340';
  ctx.fillRect(0, 0, width, height);

  // Subtle asphalt grain
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const c = Math.random() > 0.5 ? 65 : 34;
    ctx.fillStyle = `rgba(${c},${c + 2},${c + 8},0.32)`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Soft shoulder strips
  ctx.fillStyle = '#3f4756';
  ctx.fillRect(0, 0, 14, height);
  ctx.fillRect(width - 14, 0, 14, height);

  // Side white edge lines
  ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
  ctx.fillRect(18, 0, 5, height);
  ctx.fillRect(width - 23, 0, 5, height);

  // Dashed warm amber center line
  ctx.fillStyle = '#f59e0b';
  for (let y = 20; y < height; y += 96) {
    ctx.fillRect(width / 2 - 4, y, 8, 52);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 18);
  tex.anisotropy = 8;
  return tex;
}

export function TerrainAndLake() {
  const isNight = useGameStore((s) => s.isNight);
  const waterRef = useRef<THREE.Mesh>(null);
  const parkingRingRef = useRef<THREE.Mesh>(null);

  const detailTexture = useMemo(() => createTerrainDetailTexture(), []);
  const roadTexture = useMemo(() => createRoadTexture(), []);

  // Build sculpted terrain geometry with topographic vertex coloring
  const terrainGeometry = useMemo(() => {
    const segments = 176;
    const geo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const color = new THREE.Color();

    // Palette inspired by the warm ochre/alpine reference image + Patagonian lakeside greens
    const cLakeDeep = new THREE.Color('#19465b');
    const cShoreSand = new THREE.Color('#b89f74');
    const cMeadow = new THREE.Color('#6a8250');
    const cSteppeOchre = new THREE.Color('#c9a468');
    const cRockWarm = new THREE.Color('#9c744c');
    const cRockDark = new THREE.Color('#4f433c');
    const cSnow = new THREE.Color('#e6edf5');
    const cPlaza = new THREE.Color('#8f8474');

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeight(x, z);
      pos.setY(i, y);

      const [, ny] = getTerrainNormal(x, z);
      const slope = 1 - ny; // 0 = flat, >0.25 = steep
      const patch = fbm(x * 0.055 + 1.3, z * 0.055 - 2.1, 3);
      const dPlaza = Math.hypot(x - HOTEL_PLAZA.x, z - HOTEL_PLAZA.z);
      const dRoad = getDistanceToRoad(x, z);

      if (y < WATER_LEVEL - 0.35) {
        const t = smoothstep(-4.2, -0.35, y);
        color.lerpColors(cLakeDeep, cShoreSand, t * 0.55);
      } else if (y < 1.1) {
        const t = smoothstep(-0.35, 1.1, y);
        color.lerpColors(cShoreSand, cMeadow, t);
      } else {
        // Blend warm steppe ochre and Patagonian pine-valley greens
        color.lerpColors(cMeadow, cSteppeOchre, smoothstep(0.28, 0.72, patch + y * 0.025));

        // Exposed rocky mountain ridges on steeper slopes & higher altitude
        const rockFactor = smoothstep(0.11, 0.36, slope + smoothstep(6, 20, y) * 0.25);
        const rockTint = cRockWarm.clone().lerp(cRockDark, smoothstep(0.25, 0.75, patch));
        color.lerp(rockTint, rockFactor);

        // Subtle sunlit snow dusting on highest peaks
        const snowFactor = smoothstep(20.5, 28, y) * (1 - smoothstep(0.28, 0.55, slope));
        if (snowFactor > 0.01) {
          color.lerp(cSnow, snowFactor * 0.85);
        }
      }

      // Warm gravel shoulder next to road & hotel plaza
      const shoulderFactor = 1 - smoothstep(3.8, 7.2, dRoad);
      if (shoulderFactor > 0.01 && y > 0.5) {
        color.lerp(cShoreSand, shoulderFactor * 0.45);
      }
      const plazaFactor = 1 - smoothstep(HOTEL_PLAZA.radius - 3, HOTEL_PLAZA.radius + 3, dPlaza);
      if (plazaFactor > 0.01) {
        color.lerp(cPlaza, plazaFactor * 0.75);
      }

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Build smooth paved road ribbon that hugs the terrain height
  const roadGeometry = useMemo(() => {
    const zStart = 72;
    const zEnd = -42;
    const steps = 140;
    const halfWidth = 3.55;

    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const z = zStart + (zEnd - zStart) * t;
      const cx = getRoadCenterX(z);
      const nextZ = z - 0.5;
      const dx = getRoadCenterX(nextZ) - cx;
      const dz = -0.5;
      const len = Math.hypot(dx, dz) || 1;
      // Right-hand perpendicular vector
      const px = -dz / len;
      const pz = dx / len;

      const lx = cx - px * halfWidth;
      const lz = z - pz * halfWidth;
      const rx = cx + px * halfWidth;
      const rz = z + pz * halfWidth;

      const ly = getTerrainHeight(lx, lz) + 0.09;
      const ry = getTerrainHeight(rx, rz) + 0.09;

      positions.push(lx, ly, lz);
      positions.push(rx, ry, rz);

      uvs.push(0, t);
      uvs.push(1, t);

      if (i < steps) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2);
        indices.push(base + 1, base + 3, base + 2);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Animated water geometry (subtle gentle waves)
  const waterGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(118, 134, 48, 48);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (waterRef.current) {
      const pos = waterRef.current.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const wave =
          Math.sin(x * 0.22 + t * 1.45) * 0.06 +
          Math.cos(z * 0.19 - t * 1.1) * 0.05;
        pos.setY(i, wave);
      }
      pos.needsUpdate = true;
      waterRef.current.geometry.computeVertexNormals();
    }

    if (parkingRingRef.current) {
      const pulse = 1 + Math.sin(t * 2.6) * 0.04;
      parkingRingRef.current.scale.set(pulse, pulse, 1);
    }
  });

  return (
    <group>
      {/* Sculpted Mountain & Valley Terrain */}
      <mesh geometry={terrainGeometry} receiveShadow castShadow>
        <meshStandardMaterial
          vertexColors
          map={detailTexture}
          bumpMap={detailTexture}
          bumpScale={0.28}
          roughness={0.92}
          metalness={0.04}
        />
      </mesh>

      {/* Coastal Asphalt Road */}
      <mesh geometry={roadGeometry} receiveShadow>
        <meshStandardMaterial
          map={roadTexture}
          roughness={0.82}
          metalness={0.05}
        />
      </mesh>

      {/* Hotel Paved Drop-off Courtyard & Parking Apron */}
      <group position={[HOTEL_PLAZA.x, HOTEL_PLAZA.elevation + 0.06, -40.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[12.5, 36]} />
          <meshStandardMaterial color="#323946" roughness={0.86} />
        </mesh>
        {/* Decorative stone outer curb */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
          <ringGeometry args={[12.4, 13.4, 36]} />
          <meshStandardMaterial color="#c4b299" roughness={0.9} />
        </mesh>
        {/* Painted parking bay lines */}
        {[-6, -2, 2, 6].map((xOff) => (
          <mesh
            key={xOff}
            position={[xOff, 0.02, 2.2]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.16, 4.2]} />
            <meshBasicMaterial color="#e2e8f0" transparent opacity={0.65} />
          </mesh>
        ))}
      </group>

      {/* Glowing Drop-Off Parking Marker */}
      <mesh
        ref={parkingRingRef}
        position={[PARKING_ZONE.x, HOTEL_PLAZA.elevation + 0.1, PARKING_ZONE.z]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[2.5, 2.95, 32]} />
        <meshBasicMaterial
          color="#f97316"
          transparent
          opacity={0.78}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Animated Lake Surface — Lago Escondido */}
      <mesh
        ref={waterRef}
        geometry={waterGeometry}
        position={[-34, WATER_LEVEL, 12]}
        receiveShadow
      >
        <meshStandardMaterial
          color={isNight ? '#0c2c4a' : '#1b85a6'}
          emissive={isNight ? '#06192e' : '#0b4459'}
          emissiveIntensity={isNight ? 0.55 : 0.2}
          roughness={0.14}
          metalness={0.35}
          transparent
          opacity={0.86}
        />
      </mesh>
    </group>
  );
}
