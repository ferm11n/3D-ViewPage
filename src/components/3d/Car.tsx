import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface CarProps {
  position: [number, number, number];
  rotationY: number;
  speed: number;
  steerAngle: number;
  braking: boolean;
  isNight: boolean;
}

export function Car({
  position,
  rotationY,
  speed,
  steerAngle,
  braking,
  isNight,
}: CarProps) {
  const wheelFL = useRef<THREE.Group>(null);
  const wheelFR = useRef<THREE.Group>(null);
  const wheelRL = useRef<THREE.Mesh>(null);
  const wheelRR = useRef<THREE.Mesh>(null);
  const spinFL = useRef<THREE.Mesh>(null);
  const spinFR = useRef<THREE.Mesh>(null);
  const bodyRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const spinDelta = speed * dt * 1.45;

    if (wheelFL.current) wheelFL.current.rotation.y = steerAngle * 0.45;
    if (wheelFR.current) wheelFR.current.rotation.y = steerAngle * 0.45;

    if (spinFL.current) spinFL.current.rotation.x += spinDelta;
    if (spinFR.current) spinFR.current.rotation.x += spinDelta;
    if (wheelRL.current) wheelRL.current.rotation.x += spinDelta;
    if (wheelRR.current) wheelRR.current.rotation.x += spinDelta;

    // Subtle suspension body roll when steering & pitch when accelerating
    if (bodyRef.current) {
      const targetRoll = -steerAngle * Math.min(Math.abs(speed) * 0.012, 0.08);
      const targetPitch = braking ? 0.035 : -speed * 0.002;
      bodyRef.current.rotation.z = THREE.MathUtils.lerp(
        bodyRef.current.rotation.z,
        targetRoll,
        dt * 8
      );
      bodyRef.current.rotation.x = THREE.MathUtils.lerp(
        bodyRef.current.rotation.x,
        targetPitch,
        dt * 8
      );
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main chassis & cabin */}
      <group ref={bodyRef} position={[0, 0.56, 0]}>
        {/* Lower dark bumper / skirt */}
        <mesh position={[0, -0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.02, 0.24, 4.28]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>

        {/* Main SUV painted body (warm orange matching reference HUD accent) */}
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.96, 0.58, 4.12]} />
          <meshStandardMaterial color="#f97316" roughness={0.34} metalness={0.18} />
        </mesh>

        {/* Hood bevel accent */}
        <mesh position={[0, 0.54, 1.25]} castShadow>
          <boxGeometry args={[1.72, 0.08, 1.35]} />
          <meshStandardMaterial color="#ea580c" roughness={0.38} metalness={0.15} />
        </mesh>

        {/* Cabin greenhouse */}
        <mesh position={[0, 0.85, -0.22]} castShadow receiveShadow>
          <boxGeometry args={[1.72, 0.66, 2.25]} />
          <meshStandardMaterial color="#131c31" roughness={0.18} metalness={0.65} />
        </mesh>

        {/* Cabin roof cap */}
        <mesh position={[0, 1.2, -0.24]} castShadow>
          <boxGeometry args={[1.76, 0.1, 2.12]} />
          <meshStandardMaterial color="#fff7ed" roughness={0.4} />
        </mesh>

        {/* Roof rack + little travel suitcase for road-trip charm */}
        <mesh position={[0, 1.29, -0.35]} castShadow>
          <boxGeometry args={[1.1, 0.05, 1.3]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        <mesh position={[0.12, 1.44, -0.45]} castShadow>
          <boxGeometry args={[0.74, 0.26, 0.92]} />
          <meshStandardMaterial color="#0f766e" roughness={0.55} />
        </mesh>
        <mesh position={[-0.32, 1.41, -0.2]} castShadow>
          <boxGeometry args={[0.38, 0.2, 0.62]} />
          <meshStandardMaterial color="#b45309" roughness={0.65} />
        </mesh>

        {/* Side mirrors */}
        <mesh position={[-1.06, 0.64, 0.55]} castShadow>
          <boxGeometry args={[0.2, 0.14, 0.16]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[1.06, 0.64, 0.55]} castShadow>
          <boxGeometry args={[0.2, 0.14, 0.16]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>

        {/* Front grille */}
        <mesh position={[0, 0.2, 2.08]}>
          <boxGeometry args={[1.1, 0.26, 0.06]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>

        {/* Headlights */}
        {[-0.68, 0.68].map((x) => (
          <mesh key={x} position={[x, 0.28, 2.07]}>
            <boxGeometry args={[0.36, 0.18, 0.08]} />
            <meshStandardMaterial
              color="#fef9c3"
              emissive="#fef08a"
              emissiveIntensity={isNight ? 3.2 : 0.7}
            />
          </mesh>
        ))}

        {/* Headlight glow cones visible at night */}
        {isNight && (
          <>
            <mesh position={[-0.68, 0.05, 5.4]} rotation={[Math.PI / 2 + 0.08, 0, 0]}>
              <coneGeometry args={[1.4, 6.8, 16, 1, true]} />
              <meshBasicMaterial
                color="#fef08a"
                transparent
                opacity={0.14}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0.68, 0.05, 5.4]} rotation={[Math.PI / 2 + 0.08, 0, 0]}>
              <coneGeometry args={[1.4, 6.8, 16, 1, true]} />
              <meshBasicMaterial
                color="#fef08a"
                transparent
                opacity={0.14}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <pointLight
              position={[0, 0.6, 3.6]}
              color="#fef08a"
              intensity={12}
              distance={22}
              decay={2}
            />
          </>
        )}

        {/* Taillights */}
        {[-0.68, 0.68].map((x) => (
          <mesh key={x} position={[x, 0.3, -2.07]}>
            <boxGeometry args={[0.38, 0.16, 0.08]} />
            <meshStandardMaterial
              color="#ef4444"
              emissive="#ef4444"
              emissiveIntensity={braking ? 3.5 : isNight ? 1.8 : 0.5}
            />
          </mesh>
        ))}
      </group>

      {/* Front Left Wheel */}
      <group ref={wheelFL} position={[-1.02, 0.42, 1.32]}>
        <mesh ref={spinFL} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.32, 16]} />
          <meshStandardMaterial color="#18181b" roughness={0.85} />
          <mesh position={[0, 0.17, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.04, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
          </mesh>
        </mesh>
      </group>

      {/* Front Right Wheel */}
      <group ref={wheelFR} position={[1.02, 0.42, 1.32]}>
        <mesh ref={spinFR} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.32, 16]} />
          <meshStandardMaterial color="#18181b" roughness={0.85} />
          <mesh position={[0, -0.17, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.04, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
          </mesh>
        </mesh>
      </group>

      {/* Rear Left Wheel */}
      <mesh
        ref={wheelRL}
        position={[-1.02, 0.42, -1.28]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.42, 0.42, 0.32, 16]} />
        <meshStandardMaterial color="#18181b" roughness={0.85} />
        <mesh position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.04, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
        </mesh>
      </mesh>

      {/* Rear Right Wheel */}
      <mesh
        ref={wheelRR}
        position={[1.02, 0.42, -1.28]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.42, 0.42, 0.32, 16]} />
        <meshStandardMaterial color="#18181b" roughness={0.85} />
        <mesh position={[0, -0.17, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.04, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
        </mesh>
      </mesh>
    </group>
  );
}
