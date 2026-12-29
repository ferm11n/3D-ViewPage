import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Character } from '../components/3d/Character';
import { Receptionist } from '../components/3d/Receptionist';
import { FloatingPin } from '../components/3d/FloatingPin';
import { useGameStore } from '../store/useGameStore';
import { soundFX } from '../utils/sound';

const RECEPTION_TARGET = { x: 0, z: -1.4 };
const LOBBY_EXIT_EXTERIOR = { x: 0, z: 6.4 };
const CHECKOUT_DOOR_WAYPOINT = { x: 8.6, z: -2.0 };

function isWalkableLobby(x: number, z: number): boolean {
  // Lobby room bounds
  if (x < -8.2 || x > 8.1 || z < -6.2 || z > 6.8) return false;
  // Reception counter collision box (x ∈ [-3.6, 3.6], z ∈ [-5.6, -2.5])
  if (x > -3.7 && x < 3.7 && z < -2.4 && z > -5.9) return false;
  // Lounge sofa area on west side (x ∈ [-8.5, -4.4], z ∈ [-1.2, 4.2])
  if (x < -4.3 && z > -1.2 && z < 4.2) return false;
  // Luggage cart collision on east-south corner
  if (x > 5.2 && z > 2.2 && z < 5.5) return false;
  return true;
}

export function LobbyScene() {
  const { camera } = useThree();
  const phase = useGameStore((s) => s.phase);
  const isNight = useGameStore((s) => s.isNight);

  const keys = useRef<Record<string, boolean>>({});
  const playerPosRef = useRef(new THREE.Vector3(0, 0, 5.2));
  const playerRotRef = useRef(Math.PI); // facing reception desk (-Z)
  const camTargetRef = useRef(new THREE.Vector3(0, 1.4, 2.0));

  const doorLeafRef = useRef<THREE.Group>(null);
  const receptionRingRef = useRef<THREE.Mesh>(null);

  const activePromptIdRef = useRef<string | null>(null);
  const cutsceneTriggeredFade = useRef(false);
  const doorSoundPlayed = useRef(false);

  const [playerRender, setPlayerRender] = useState({
    pos: [0, 0, 5.2] as [number, number, number],
    rot: Math.PI,
    moving: false,
  });
  const [nearReception, setNearReception] = useState(false);

  // Reset cutscene state when returning to lobby walk
  useEffect(() => {
    if (phase === 'LOBBY_WALK') {
      cutsceneTriggeredFade.current = false;
      doorSoundPlayed.current = false;
    }
  }, [phase]);

  // Keyboard listener for walking and [E] interaction
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
      if (e.code === 'KeyE') {
        const state = useGameStore.getState();
        if (state.phase === 'LOBBY_WALK' && state.activePrompt) {
          state.activePrompt.action();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const state = useGameStore.getState();
    const k = keys.current;

    if (receptionRingRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 3.0) * 0.07;
      receptionRingRef.current.scale.set(s, s, 1);
    }

    if (state.phase === 'LOBBY_WALK') {
      const moveX = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
      const moveZ = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0);
      const isMoving = moveX !== 0 || moveZ !== 0;

      if (isMoving) {
        const len = Math.hypot(moveX, moveZ) || 1;
        const speed = 5.4;
        const nx = playerPosRef.current.x + (moveX / len) * speed * dt;
        const nz = playerPosRef.current.z + (moveZ / len) * speed * dt;

        if (isWalkableLobby(nx, nz)) {
          playerPosRef.current.x = nx;
          playerPosRef.current.z = nz;
        } else if (isWalkableLobby(nx, playerPosRef.current.z)) {
          playerPosRef.current.x = nx;
        } else if (isWalkableLobby(playerPosRef.current.x, nz)) {
          playerPosRef.current.z = nz;
        }

        const targetRot = Math.atan2(moveX, moveZ);
        let diff = targetRot - playerRotRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerRotRef.current += diff * Math.min(dt * 12, 1);
      }

      setPlayerRender({
        pos: [playerPosRef.current.x, 0, playerPosRef.current.z],
        rot: playerRotRef.current,
        moving: isMoving,
      });

      // Check proximity to Reception Desk & Exterior Exit Door
      const distReception = Math.hypot(
        playerPosRef.current.x - RECEPTION_TARGET.x,
        playerPosRef.current.z - RECEPTION_TARGET.z
      );
      const distExit = Math.hypot(
        playerPosRef.current.x - LOBBY_EXIT_EXTERIOR.x,
        playerPosRef.current.z - LOBBY_EXIT_EXTERIOR.z
      );

      const isCloseToDesk = distReception < 3.1;
      if (isCloseToDesk !== nearReception) {
        setNearReception(isCloseToDesk);
      }

      let desiredPrompt: string | null = null;
      if (isCloseToDesk) desiredPrompt = 'talk-reception';
      else if (distExit < 2.2) desiredPrompt = 'exit-lobby';

      if (desiredPrompt !== activePromptIdRef.current) {
        activePromptIdRef.current = desiredPrompt;
        if (desiredPrompt === 'talk-reception') {
          state.setActivePrompt({
            id: 'talk-reception',
            keyLabel: 'E',
            text: 'Preguntar por habitaciones',
            action: () => {
              soundFX.playReceptionBell(useGameStore.getState().soundEnabled);
              useGameStore.getState().openReceptionUI();
            },
          });
        } else if (desiredPrompt === 'exit-lobby') {
          state.setActivePrompt({
            id: 'exit-lobby',
            keyLabel: 'E',
            text: 'Salir al estacionamiento',
            action: () => {
              soundFX.playDoorOpen(useGameStore.getState().soundEnabled);
              useGameStore.getState().exitHotelToExterior();
            },
          });
        } else {
          state.setActivePrompt(null);
        }
      }

      // Close checkout door when idle
      if (doorLeafRef.current) {
        doorLeafRef.current.rotation.y = THREE.MathUtils.lerp(
          doorLeafRef.current.rotation.y,
          0,
          dt * 4
        );
      }
    } else if (state.phase === 'RECEPTION_UI') {
      // Face the receptionist cleanly while dialogue/catalog is open
      const targetRot = Math.atan2(
        0 - playerPosRef.current.x,
        -4.2 - playerPosRef.current.z
      );
      let diff = targetRot - playerRotRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      playerRotRef.current += diff * Math.min(dt * 8, 1);
      setPlayerRender({
        pos: [playerPosRef.current.x, 0, playerPosRef.current.z],
        rot: playerRotRef.current,
        moving: false,
      });
    } else if (state.phase === 'WALKING_TO_DOOR') {
      // Autonomous cinematic walk straight to the illuminated checkout door
      const dx = CHECKOUT_DOOR_WAYPOINT.x - playerPosRef.current.x;
      const dz = CHECKOUT_DOOR_WAYPOINT.z - playerPosRef.current.z;
      const dist = Math.hypot(dx, dz);

      const walkSpeed = 3.8;
      if (dist > 0.35) {
        playerPosRef.current.x += (dx / dist) * walkSpeed * dt;
        playerPosRef.current.z += (dz / dist) * walkSpeed * dt;

        const targetRot = Math.atan2(dx, dz);
        let diff = targetRot - playerRotRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerRotRef.current += diff * Math.min(dt * 10, 1);

        setPlayerRender({
          pos: [playerPosRef.current.x, 0, playerPosRef.current.z],
          rot: playerRotRef.current,
          moving: true,
        });
      } else {
        setPlayerRender({
          pos: [playerPosRef.current.x, 0, playerPosRef.current.z],
          rot: playerRotRef.current,
          moving: false,
        });
      }

      // Open door smoothly when character approaches
      if (dist < 3.6) {
        if (!doorSoundPlayed.current) {
          doorSoundPlayed.current = true;
          soundFX.playDoorOpen(state.soundEnabled);
        }
        if (doorLeafRef.current) {
          doorLeafRef.current.rotation.y = THREE.MathUtils.lerp(
            doorLeafRef.current.rotation.y,
            -Math.PI * 0.56,
            dt * 3.8
          );
        }
      }

      // Trigger fade to black & transition to simulated checkout as character enters doorway
      if (dist < 1.15 && !cutsceneTriggeredFade.current) {
        cutsceneTriggeredFade.current = true;
        state.finishDoorCutsceneToCheckout();
      }
    }

    // Lobby Camera — smooth diorama / architectural 3rd-person view
    const desiredCamPos = new THREE.Vector3();
    const desiredLookAt = new THREE.Vector3();

    if (state.phase === 'RECEPTION_UI') {
      // Cozy framing on receptionist & player during conversation
      desiredCamPos.set(3.2, 4.8, 3.6);
      desiredLookAt.set(0, 1.8, -3.2);
    } else if (state.phase === 'WALKING_TO_DOOR') {
      // Cinematic tracking camera following player walking toward the glowing doorway
      desiredCamPos.set(
        playerPosRef.current.x - 3.6,
        5.4,
        playerPosRef.current.z + 6.4
      );
      desiredLookAt.set(
        THREE.MathUtils.lerp(playerPosRef.current.x, CHECKOUT_DOOR_WAYPOINT.x, 0.45),
        1.7,
        THREE.MathUtils.lerp(playerPosRef.current.z, CHECKOUT_DOOR_WAYPOINT.z, 0.45)
      );
    } else {
      // Free walk architectural elevated camera
      desiredCamPos.set(
        playerPosRef.current.x * 0.55 + 1.2,
        9.4,
        playerPosRef.current.z + 9.2
      );
      desiredLookAt.set(
        playerPosRef.current.x * 0.65,
        1.4,
        playerPosRef.current.z - 1.5
      );
    }

    camera.position.lerp(desiredCamPos, Math.min(dt * 4.5, 1));
    camTargetRef.current.lerp(desiredLookAt, Math.min(dt * 5.2, 1));
    camera.lookAt(camTargetRef.current);
  });

  return (
    <>
      <color attach="background" args={['#111827']} />
      <fog attach="fog" args={['#111827', 24, 52]} />

      {/* Warm Boutique Hotel Interior Lighting */}
      <ambientLight intensity={0.62} color="#fff1dc" />
      <hemisphereLight args={['#ffedd5', '#3b281c', 0.52]} />
      <directionalLight
        position={[-8, 12, 6]}
        intensity={1.25}
        color={isNight ? '#93c5fd' : '#fde68a'}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      {/* Warm pendant lights over reception & lounge */}
      <pointLight position={[0, 4.6, -3.5]} color="#fbbf24" intensity={14} distance={15} decay={2} />
      <pointLight position={[-5.5, 4.2, 1.5]} color="#fdba74" intensity={10} distance={13} decay={2} />
      <pointLight position={[8.2, 3.2, -2.0]} color="#fb923c" intensity={12} distance={12} decay={2} />

      {/* Lobby Floor (Warm Patagonian Oak Timber) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[19.5, 15.5]} />
        <meshStandardMaterial color="#b08968" roughness={0.72} />
      </mesh>

      {/* Center Navy & Terracotta Runner Carpet leading to Reception */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 1.6]} receiveShadow>
        <planeGeometry args={[3.4, 9.8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1.6]} receiveShadow>
        <planeGeometry args={[2.8, 9.2]} />
        <meshStandardMaterial color="#c2410c" roughness={0.9} />
      </mesh>

      {/* Carpet path branching toward the Final Checkout Door */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4.5, 0.018, -2.0]} receiveShadow>
        <planeGeometry args={[8.5, 2.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.92} />
      </mesh>

      {/* Architectural Walls */}
      {/* North Back Wall behind Reception */}
      <mesh position={[0, 3.2, -7.6]} receiveShadow>
        <boxGeometry args={[19.8, 6.4, 0.45]} />
        <meshStandardMaterial color="#e7dccb" roughness={0.85} />
      </mesh>
      {/* Decorative slatted timber accent panel behind receptionist */}
      <mesh position={[0, 2.8, -7.32]} receiveShadow>
        <boxGeometry args={[7.4, 4.8, 0.14]} />
        <meshStandardMaterial color="#6b3e26" roughness={0.76} />
      </mesh>
      {/* Golden Hotel Emblem Bar on Back Wall */}
      <mesh position={[0, 4.35, -7.22]}>
        <boxGeometry args={[4.4, 0.42, 0.08]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.5} roughness={0.3} />
      </mesh>

      {/* West Wall with Panoramic Window overlooking Lago Escondido */}
      <group position={[-9.6, 0, 0]}>
        <mesh position={[0, 0.6, 0]} receiveShadow>
          <boxGeometry args={[0.45, 1.2, 15.5]} />
          <meshStandardMaterial color="#e7dccb" roughness={0.85} />
        </mesh>
        <mesh position={[0, 5.7, 0]} receiveShadow>
          <boxGeometry args={[0.45, 1.4, 15.5]} />
          <meshStandardMaterial color="#e7dccb" roughness={0.85} />
        </mesh>
        {/* Window pillars */}
        {[-6.5, -2.2, 2.2, 6.5].map((z) => (
          <mesh key={z} position={[0, 3.2, z]} castShadow>
            <boxGeometry args={[0.5, 6.4, 0.45]} />
            <meshStandardMaterial color="#4a2e1d" roughness={0.75} />
          </mesh>
        ))}
        {/* Stylized Backdrop Vista outside window (Lake & Mountains) */}
        <mesh position={[-1.4, 3.2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[16, 6]} />
          <meshBasicMaterial color={isNight ? '#0f1d38' : '#7dd3fc'} />
        </mesh>
        <mesh position={[-1.2, 1.5, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[16, 2.2]} />
          <meshBasicMaterial color={isNight ? '#0c2c4a' : '#1b85a6'} />
        </mesh>
      </group>

      {/* East Wall (split cleanly around the Grand Checkout Door at z = -2.0) */}
      <group position={[9.6, 0, 0]}>
        {/* North segment */}
        <mesh position={[0, 3.2, -5.6]} receiveShadow>
          <boxGeometry args={[0.45, 6.4, 4.2]} />
          <meshStandardMaterial color="#e7dccb" roughness={0.85} />
        </mesh>
        {/* South segment */}
        <mesh position={[0, 3.2, 3.7]} receiveShadow>
          <boxGeometry args={[0.45, 6.4, 8.2]} />
          <meshStandardMaterial color="#e7dccb" roughness={0.85} />
        </mesh>
        {/* Header wall above checkout door */}
        <mesh position={[0, 5.15, -2.0]} receiveShadow>
          <boxGeometry args={[0.45, 2.5, 3.2]} />
          <meshStandardMaterial color="#e7dccb" roughness={0.85} />
        </mesh>

        {/* Illuminated Checkout Portal Frame */}
        <mesh position={[-0.1, 3.9, -2.0]}>
          <boxGeometry args={[0.55, 0.24, 3.1]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        <mesh position={[-0.1, 1.95, -3.45]}>
          <boxGeometry args={[0.55, 3.9, 0.24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        <mesh position={[-0.1, 1.95, -0.55]}>
          <boxGeometry args={[0.55, 3.9, 0.24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>

        {/* Glowing Void / Warm Passage behind the Door */}
        <mesh position={[0.42, 1.95, -2.0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[2.7, 3.8]} />
          <meshBasicMaterial color="#0b0f19" />
        </mesh>

        {/* Hinged Animated Door Leaf (swings open during cutscene!) */}
        <group ref={doorLeafRef} position={[-0.08, 0, -3.32]}>
          <mesh position={[0, 1.9, 1.32]} castShadow>
            <boxGeometry args={[0.16, 3.76, 2.6]} />
            <meshStandardMaterial color="#5c341d" roughness={0.55} />
          </mesh>
          {/* Decorative brass accent panels & handle */}
          <mesh position={[-0.1, 1.9, 2.25]}>
            <boxGeometry args={[0.08, 0.55, 0.08]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.25} />
          </mesh>
          <mesh position={[-0.09, 2.4, 1.32]}>
            <boxGeometry args={[0.04, 1.2, 1.7]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#f59e0b"
              emissiveIntensity={0.45}
            />
          </mesh>
        </group>

        {/* Pin above the Final Checkout Door */}
        <FloatingPin
          position={[-0.6, 3.95, -2.0]}
          title="Puerta de Registro"
          subtitle="Finalizar Reserva"
          accentColor="#f97316"
          poleHeight={1.6}
          distanceFactor={15}
        />
      </group>

      {/* Reception Desk Counter */}
      <group position={[0, 0, -3.8]}>
        {/* Main counter block */}
        <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 1.36, 1.45]} />
          <meshStandardMaterial color="#1e293b" roughness={0.55} />
        </mesh>
        {/* Warm oak counter top */}
        <mesh position={[0, 1.4, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[6.65, 0.14, 1.65]} />
          <meshStandardMaterial color="#9a5c32" roughness={0.45} />
        </mesh>
        {/* Warm glowing amber LED accent bar on counter front */}
        <mesh position={[0, 1.22, 0.74]}>
          <boxGeometry args={[5.9, 0.08, 0.04]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f97316"
            emissiveIntensity={1.6}
          />
        </mesh>
        {/* Desk computer monitor */}
        <mesh position={[-1.4, 1.82, -0.1]} rotation={[0, 0.2, 0]} castShadow>
          <boxGeometry args={[0.85, 0.52, 0.08]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} />
        </mesh>
        <mesh position={[-1.4, 1.54, -0.1]}>
          <boxGeometry args={[0.14, 0.16, 0.14]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        {/* Brass Reception Desk Bell */}
        <mesh position={[1.1, 1.54, 0.45]} castShadow>
          <sphereGeometry args={[0.14, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Small desk lamp */}
        <mesh position={[2.25, 1.75, 0.15]}>
          <cylinderGeometry args={[0.18, 0.28, 0.35, 12]} />
          <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={1.1} />
        </mesh>

        {/* Overhead Floating Pin */}
        <FloatingPin
          position={[0, 2.75, -0.6]}
          title="Recepción"
          subtitle="Consultá habitaciones"
          accentColor="#22c55e"
          poleHeight={1.6}
          distanceFactor={15}
        />
      </group>

      {/* Pulsing Floor Ring in front of Reception Desk */}
      {phase === 'LOBBY_WALK' && (
        <mesh
          ref={receptionRingRef}
          position={[RECEPTION_TARGET.x, 0.04, RECEPTION_TARGET.z]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.78, 1.02, 28]} />
          <meshBasicMaterial
            color="#f97316"
            transparent
            opacity={0.85}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Friendly Receptionist NPC behind the desk */}
      <Receptionist position={[0, 0, -5.05]} isPlayerNear={nearReception || phase === 'RECEPTION_UI'} />

      {/* Cozy Lounge Furniture (West side) */}
      <group position={[-6.4, 0, 1.5]}>
        {/* Sofa 1 */}
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.3, 0.55, 3.4]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
        <mesh position={[-0.52, 0.85, 0]} castShadow>
          <boxGeometry args={[0.32, 0.65, 3.4]} />
          <meshStandardMaterial color="#1e293b" roughness={0.8} />
        </mesh>
        {/* Warm Accent Pillows */}
        <mesh position={[-0.25, 0.8, -0.95]} rotation={[0, 0.2, 0.15]}>
          <boxGeometry args={[0.25, 0.4, 0.45]} />
          <meshStandardMaterial color="#f97316" roughness={0.85} />
        </mesh>
        <mesh position={[-0.25, 0.8, 0.95]} rotation={[0, -0.2, 0.15]}>
          <boxGeometry args={[0.25, 0.4, 0.45]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.85} />
        </mesh>
        {/* Coffee table */}
        <mesh position={[1.55, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.14, 1.9]} />
          <meshStandardMaterial color="#7c4a28" roughness={0.6} />
        </mesh>
        <mesh position={[1.55, 0.18, 0]}>
          <boxGeometry args={[0.85, 0.32, 1.5]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
      </group>

      {/* Indoor Potted Plants */}
      {[
        [-8.0, -5.8],
        [7.6, -5.8],
        [-8.0, 5.4],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.32, 0.9, 10]} />
            <meshStandardMaterial color="#9a5c32" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.45, 0]} castShadow>
            <coneGeometry args={[0.75, 1.5, 7]} />
            <meshStandardMaterial color="#2d6a4f" roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0, 2.15, 0]} castShadow>
            <coneGeometry args={[0.52, 1.1, 7]} />
            <meshStandardMaterial color="#40916c" roughness={0.85} flatShading />
          </mesh>
        </group>
      ))}

      {/* Classic Brass Hotel Luggage Cart (East-South) */}
      <group position={[6.6, 0, 3.8]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 0.2, 0]} castShadow>
          <boxGeometry args={[1.4, 0.14, 0.9]} />
          <meshStandardMaterial color="#c2410c" roughness={0.75} />
        </mesh>
        {/* Brass frame arches */}
        {[-0.6, 0.6].map((x) => (
          <mesh key={x} position={[x, 1.15, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.85, 8]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
          </mesh>
        ))}
        <mesh position={[0, 2.08, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 1.25, 8]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Stacked suitcases */}
        <mesh position={[0, 0.52, 0]} castShadow>
          <boxGeometry args={[0.85, 0.48, 0.58]} />
          <meshStandardMaterial color="#0f766e" roughness={0.6} />
        </mesh>
        <mesh position={[0.08, 0.92, 0]} castShadow>
          <boxGeometry args={[0.58, 0.34, 0.44]} />
          <meshStandardMaterial color="#b45309" roughness={0.65} />
        </mesh>
      </group>

      {/* Player Character inside the Lobby */}
      <Character
        position={playerRender.pos}
        rotationY={playerRender.rot}
        isMoving={playerRender.moving}
        scale={1.08}
      />
    </>
  );
}
