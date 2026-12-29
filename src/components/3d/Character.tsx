import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface CharacterProps {
  position: [number, number, number];
  rotationY: number;
  isMoving: boolean;
  scale?: number;
  jacketColor?: string;
}

export function Character({
  position,
  rotationY,
  isMoving,
  scale = 1,
  jacketColor = '#f97316',
}: CharacterProps) {
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const walkPhase = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (isMoving) {
      walkPhase.current += dt * 10.5;
    } else {
      walkPhase.current = THREE.MathUtils.lerp(walkPhase.current, 0, dt * 8);
    }

    const swing = isMoving ? Math.sin(walkPhase.current) * 0.65 : 0;
    const bounce = isMoving ? Math.abs(Math.sin(walkPhase.current)) * 0.08 : 0;

    if (leftLeg.current)
      leftLeg.current.rotation.x = THREE.MathUtils.lerp(leftLeg.current.rotation.x, swing, dt * 14);
    if (rightLeg.current)
      rightLeg.current.rotation.x = THREE.MathUtils.lerp(rightLeg.current.rotation.x, -swing, dt * 14);
    if (leftArm.current)
      leftArm.current.rotation.x = THREE.MathUtils.lerp(leftArm.current.rotation.x, -swing * 0.75, dt * 14);
    if (rightArm.current)
      rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, swing * 0.75, dt * 14);
    if (torso.current)
      torso.current.position.y = THREE.MathUtils.lerp(torso.current.position.y, bounce, dt * 14);
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <group ref={torso}>
        {/* Left Leg */}
        <group ref={leftLeg} position={[-0.17, 0.72, 0]}>
          <mesh position={[0, -0.34, 0]} castShadow>
            <boxGeometry args={[0.22, 0.68, 0.24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.68, 0.05]} castShadow>
            <boxGeometry args={[0.24, 0.14, 0.34]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
        </group>

        {/* Right Leg */}
        <group ref={rightLeg} position={[0.17, 0.72, 0]}>
          <mesh position={[0, -0.34, 0]} castShadow>
            <boxGeometry args={[0.22, 0.68, 0.24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.68, 0.05]} castShadow>
            <boxGeometry args={[0.24, 0.14, 0.34]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
        </group>

        {/* Torso / Jacket */}
        <mesh position={[0, 1.12, 0]} castShadow>
          <boxGeometry args={[0.62, 0.76, 0.36]} />
          <meshStandardMaterial color={jacketColor} roughness={0.55} />
        </mesh>

        {/* Traveler Backpack */}
        <mesh position={[0, 1.16, -0.25]} castShadow>
          <boxGeometry args={[0.42, 0.52, 0.18]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>

        {/* Left Arm */}
        <group ref={leftArm} position={[-0.41, 1.4, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <boxGeometry args={[0.18, 0.6, 0.2]} />
            <meshStandardMaterial color={jacketColor} roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.6, 0]} castShadow>
            <sphereGeometry args={[0.095, 10, 10]} />
            <meshStandardMaterial color="#f1c29b" roughness={0.6} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rightArm} position={[0.41, 1.4, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <boxGeometry args={[0.18, 0.6, 0.2]} />
            <meshStandardMaterial color={jacketColor} roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.6, 0]} castShadow>
            <sphereGeometry args={[0.095, 10, 10]} />
            <meshStandardMaterial color="#f1c29b" roughness={0.6} />
          </mesh>
        </group>

        {/* Head */}
        <mesh position={[0, 1.76, 0]} castShadow>
          <boxGeometry args={[0.44, 0.44, 0.44]} />
          <meshStandardMaterial color="#f1c29b" roughness={0.55} />
        </mesh>

        {/* Hair cap */}
        <mesh position={[0, 1.98, -0.02]} castShadow>
          <boxGeometry args={[0.48, 0.16, 0.48]} />
          <meshStandardMaterial color="#27272a" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.82, -0.22]} castShadow>
          <boxGeometry args={[0.46, 0.26, 0.1]} />
          <meshStandardMaterial color="#27272a" roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
}
