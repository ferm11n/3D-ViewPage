import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface ReceptionistProps {
  position: [number, number, number];
  isPlayerNear: boolean;
}

export function Receptionist({ position, isPlayerNear }: ReceptionistProps) {
  const rightArmRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    // Subtle friendly breathing motion
    if (bodyRef.current) {
      bodyRef.current.position.y = Math.sin(t * 2.2) * 0.025;
    }

    // Friendly wave when player approaches the reception desk
    if (rightArmRef.current) {
      const targetZ = isPlayerNear ? 2.4 + Math.sin(t * 7.5) * 0.35 : 0.12;
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.z,
        targetZ,
        dt * 7
      );
    }

    if (headRef.current) {
      const targetNod = isPlayerNear ? Math.sin(t * 3.5) * 0.08 : Math.sin(t * 1.1) * 0.04;
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        targetNod,
        dt * 5
      );
    }
  });

  return (
    <group position={position}>
      <group ref={bodyRef}>
        {/* Legs (partially behind counter) */}
        <mesh position={[-0.16, 0.42, 0]} castShadow>
          <boxGeometry args={[0.2, 0.84, 0.22]} />
          <meshStandardMaterial color="#0f172a" roughness={0.75} />
        </mesh>
        <mesh position={[0.16, 0.42, 0]} castShadow>
          <boxGeometry args={[0.2, 0.84, 0.22]} />
          <meshStandardMaterial color="#0f172a" roughness={0.75} />
        </mesh>

        {/* Hotel Uniform Navy Blazer */}
        <mesh position={[0, 1.18, 0]} castShadow>
          <boxGeometry args={[0.64, 0.78, 0.34]} />
          <meshStandardMaterial color="#172554" roughness={0.55} />
        </mesh>

        {/* White Shirt Collar & Orange Accent Tie */}
        <mesh position={[0, 1.32, 0.18]}>
          <boxGeometry args={[0.22, 0.38, 0.04]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.24, 0.205]}>
          <boxGeometry args={[0.09, 0.34, 0.03]} />
          <meshStandardMaterial color="#f97316" roughness={0.4} />
        </mesh>

        {/* Name badge */}
        <mesh position={[0.19, 1.36, 0.185]}>
          <boxGeometry args={[0.14, 0.07, 0.02]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.6} roughness={0.3} />
        </mesh>

        {/* Left Arm */}
        <group position={[-0.41, 1.46, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <boxGeometry args={[0.17, 0.58, 0.19]} />
            <meshStandardMaterial color="#172554" roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.58, 0]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshStandardMaterial color="#f1c29b" roughness={0.55} />
          </mesh>
        </group>

        {/* Right Arm (waves when player stands at reception) */}
        <group ref={rightArmRef} position={[0.41, 1.46, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <boxGeometry args={[0.17, 0.58, 0.19]} />
            <meshStandardMaterial color="#172554" roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.58, 0]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshStandardMaterial color="#f1c29b" roughness={0.55} />
          </mesh>
        </group>

        {/* Head */}
        <group ref={headRef} position={[0, 1.82, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.44, 0.44, 0.44]} />
            <meshStandardMaterial color="#f1c29b" roughness={0.55} />
          </mesh>
          {/* Styled Hair */}
          <mesh position={[0, 0.22, -0.02]} castShadow>
            <boxGeometry args={[0.48, 0.15, 0.48]} />
            <meshStandardMaterial color="#3f2e22" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.06, -0.22]}>
            <boxGeometry args={[0.46, 0.24, 0.09]} />
            <meshStandardMaterial color="#3f2e22" roughness={0.8} />
          </mesh>
          {/* Friendly Eyes */}
          <mesh position={[-0.1, 0.04, 0.225]}>
            <boxGeometry args={[0.055, 0.055, 0.02]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0.1, 0.04, 0.225]}>
            <boxGeometry args={[0.055, 0.055, 0.02]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
