import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Sky, Stars } from '@react-three/drei';
import { TerrainAndLake } from '../components/3d/TerrainAndLake';
import { Car } from '../components/3d/Car';
import { Character } from '../components/3d/Character';
import { HotelExterior } from '../components/3d/HotelExterior';
import { EnvironmentProps } from '../components/3d/EnvironmentProps';
import { useGameStore } from '../store/useGameStore';
import {
  HOTEL_ENTRANCE,
  PARKING_ZONE,
  PIER_POS,
  getTerrainHeight,
  isPositionDriveable,
  isPositionWalkableExterior,
} from '../utils/terrainMath';
import { soundFX } from '../utils/sound';

export function ExteriorScene() {
  const { camera } = useThree();

  const phase = useGameStore((s) => s.phase);
  const isNight = useGameStore((s) => s.isNight);
  const aerialView = useGameStore((s) => s.aerialView);
  const storeCarPos = useGameStore((s) => s.carPosition);
  const storeCarRot = useGameStore((s) => s.carRotationY);
  const storePlayerPos = useGameStore((s) => s.exteriorPlayerPos);
  const storePlayerRot = useGameStore((s) => s.exteriorPlayerRotY);

  // Live physics refs (zero React re-renders per frame)
  const keys = useRef<Record<string, boolean>>({});
  const carPosRef = useRef(new THREE.Vector3(storeCarPos.x, storeCarPos.y, storeCarPos.z));
  const carRotRef = useRef(storeCarRot);
  const carSpeedRef = useRef(0);
  const steerRef = useRef(0);

  const playerPosRef = useRef(
    new THREE.Vector3(storePlayerPos.x, storePlayerPos.y, storePlayerPos.z)
  );
  const playerRotRef = useRef(storePlayerRot);

  // Lightweight state synced for Car/Character props rendering
  const [carRender, setCarRender] = useState({
    pos: [storeCarPos.x, storeCarPos.y, storeCarPos.z] as [number, number, number],
    rot: storeCarRot,
    speed: 0,
    steer: 0,
    braking: false,
  });
  const [playerRender, setPlayerRender] = useState({
    pos: [storePlayerPos.x, storePlayerPos.y, storePlayerPos.z] as [number, number, number],
    rot: storePlayerRot,
    moving: false,
  });

  const camTargetRef = useRef(new THREE.Vector3(storeCarPos.x, storeCarPos.y + 1, storeCarPos.z));
  const activePromptIdRef = useRef<string | null>(null);
  const lastZoneRef = useRef<string>('');
  const hudSyncTimer = useRef(0);

  // Sync refs when store teleports or resets car / spawns player
  useEffect(() => {
    const y = getTerrainHeight(storeCarPos.x, storeCarPos.z);
    carPosRef.current.set(storeCarPos.x, y, storeCarPos.z);
    carRotRef.current = storeCarRot;
    carSpeedRef.current = 0;
    setCarRender((prev) => ({
      ...prev,
      pos: [storeCarPos.x, y, storeCarPos.z],
      rot: storeCarRot,
      speed: 0,
    }));
  }, [storeCarPos.x, storeCarPos.z, storeCarRot]);

  useEffect(() => {
    const y = getTerrainHeight(storePlayerPos.x, storePlayerPos.z);
    playerPosRef.current.set(storePlayerPos.x, y, storePlayerPos.z);
    playerRotRef.current = storePlayerRot;
    setPlayerRender({
      pos: [storePlayerPos.x, y, storePlayerPos.z],
      rot: storePlayerRot,
      moving: false,
    });
  }, [storePlayerPos.x, storePlayerPos.z, storePlayerRot, phase]);

  // Keyboard listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)
      ) {
        e.preventDefault();
      }
      keys.current[e.code] = true;
      if (e.code === 'KeyE') {
        const prompt = useGameStore.getState().activePrompt;
        if (prompt) {
          soundFX.playClick(useGameStore.getState().soundEnabled);
          prompt.action();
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

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const state = useGameStore.getState();
    const k = keys.current;

    const forward = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
    const turn = (k.KeyA || k.ArrowLeft ? 1 : 0) - (k.KeyD || k.ArrowRight ? 1 : 0);

    if (state.phase === 'DRIVING') {
      const maxSpeed = 16.5;
      const maxReverse = -7.0;
      const accel = 18.0;
      const brakePower = 26.0;
      const drag = 7.5;

      let speed = carSpeedRef.current;
      const braking =
        (forward < 0 && speed > 0.5) || (forward > 0 && speed < -0.5) || Boolean(k.Space);

      if (k.Space) {
        if (Math.abs(speed) < 0.4) speed = 0;
        else speed -= Math.sign(speed) * brakePower * dt;
      } else if (forward > 0) {
        speed += accel * dt;
      } else if (forward < 0) {
        speed -= (speed > 0 ? brakePower : accel * 0.75) * dt;
      } else {
        if (Math.abs(speed) < 0.25) speed = 0;
        else speed -= Math.sign(speed) * drag * dt;
      }

      speed = THREE.MathUtils.clamp(speed, maxReverse, maxSpeed);
      carSpeedRef.current = speed;

      // Smooth steering angle
      steerRef.current = THREE.MathUtils.lerp(steerRef.current, turn, dt * 10);

      // Apply turn proportional to movement speed
      if (Math.abs(speed) > 0.15) {
        const turnRate = 2.05 * Math.min(Math.abs(speed) / 6.5, 1) * Math.sign(speed);
        carRotRef.current += steerRef.current * turnRate * dt;
      }

      // Compute candidate next position
      const vx = Math.sin(carRotRef.current) * speed * dt;
      const vz = Math.cos(carRotRef.current) * speed * dt;
      const nextX = carPosRef.current.x + vx;
      const nextZ = carPosRef.current.z + vz;

      if (isPositionDriveable(nextX, nextZ)) {
        carPosRef.current.x = nextX;
        carPosRef.current.z = nextZ;
      } else if (isPositionDriveable(nextX, carPosRef.current.z)) {
        carPosRef.current.x = nextX;
        carSpeedRef.current *= 0.72;
      } else if (isPositionDriveable(carPosRef.current.x, nextZ)) {
        carPosRef.current.z = nextZ;
        carSpeedRef.current *= 0.72;
      } else {
        carSpeedRef.current *= -0.2;
      }

      const groundY = getTerrainHeight(carPosRef.current.x, carPosRef.current.z);
      carPosRef.current.y = THREE.MathUtils.lerp(carPosRef.current.y, groundY, dt * 16);

      setCarRender({
        pos: [carPosRef.current.x, carPosRef.current.y, carPosRef.current.z],
        rot: carRotRef.current,
        speed: carSpeedRef.current,
        steer: steerRef.current,
        braking,
      });

      // Contextual zone & hotel parking proximity check
      const distHotel = Math.hypot(
        carPosRef.current.x - PARKING_ZONE.x,
        carPosRef.current.z - PARKING_ZONE.z
      );
      const distPier = Math.hypot(
        carPosRef.current.x - (PIER_POS.x + 12),
        carPosRef.current.z - PIER_POS.z
      );

      let zone = 'Ruta Costera · Lago Escondido';
      if (distHotel < 16) zone = 'Hotel Lago Mirador · Estacionamiento';
      else if (distPier < 16) zone = 'Mirador & Muelle · Lago Escondido';
      else if (carPosRef.current.z < -15) zone = 'Acceso Norte · Hotel Lago Mirador';

      if (zone !== lastZoneRef.current) {
        lastZoneRef.current = zone;
        state.setZoneLabel(zone);
      }

      const isNearParking = distHotel < 15.5;
      if (state.nearHotel !== isNearParking) {
        state.setNearHotel(isNearParking);
      }

      // Prompt to get out of the car near the hotel (or anywhere when nearly stopped near hotel/pier)
      const canExitCar = (isNearParking && Math.abs(speed) < 6.5) || (distPier < 14 && Math.abs(speed) < 3.5);
      const desiredPromptId = canExitCar ? 'exit-car' : null;
      if (desiredPromptId !== activePromptIdRef.current) {
        activePromptIdRef.current = desiredPromptId;
        if (canExitCar) {
          state.setActivePrompt({
            id: 'exit-car',
            keyLabel: 'E',
            text: isNearParking ? 'Bajar del auto' : 'Bajar a mirar el lago',
            action: () => {
              useGameStore.getState().updateCarTransform(
                {
                  x: carPosRef.current.x,
                  y: carPosRef.current.y,
                  z: carPosRef.current.z,
                },
                carRotRef.current
              );
              useGameStore.getState().exitCar();
            },
          });
        } else {
          state.setActivePrompt(null);
        }
      }

      // Periodic HUD speed update
      hudSyncTimer.current += dt;
      if (hudSyncTimer.current > 0.12) {
        hudSyncTimer.current = 0;
        state.setSpeedKmh(Math.round(Math.abs(speed) * 3.6));
      }
    } else if (state.phase === 'WALKING_EXTERIOR') {
      // Character exterior walking controls (camera-relative WASD)
      const moveX = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
      const moveZ = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0);
      const isMoving = moveX !== 0 || moveZ !== 0;

      if (isMoving) {
        const len = Math.hypot(moveX, moveZ) || 1;
        const walkSpeed = 6.4;
        const nx = playerPosRef.current.x + (moveX / len) * walkSpeed * dt;
        const nz = playerPosRef.current.z + (moveZ / len) * walkSpeed * dt;

        if (isPositionWalkableExterior(nx, nz)) {
          playerPosRef.current.x = nx;
          playerPosRef.current.z = nz;
        } else if (isPositionWalkableExterior(nx, playerPosRef.current.z)) {
          playerPosRef.current.x = nx;
        } else if (isPositionWalkableExterior(playerPosRef.current.x, nz)) {
          playerPosRef.current.z = nz;
        }

        const targetRot = Math.atan2(moveX, moveZ);
        let diff = targetRot - playerRotRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerRotRef.current += diff * Math.min(dt * 12, 1);
      }

      const groundY = getTerrainHeight(playerPosRef.current.x, playerPosRef.current.z);
      playerPosRef.current.y = THREE.MathUtils.lerp(playerPosRef.current.y, groundY, dt * 16);

      setPlayerRender({
        pos: [playerPosRef.current.x, playerPosRef.current.y, playerPosRef.current.z],
        rot: playerRotRef.current,
        moving: isMoving,
      });

      // Check distance to Hotel Entrance vs Car
      const distEntrance = Math.hypot(
        playerPosRef.current.x - HOTEL_ENTRANCE.x,
        playerPosRef.current.z - HOTEL_ENTRANCE.z
      );
      const distCar = Math.hypot(
        playerPosRef.current.x - carPosRef.current.x,
        playerPosRef.current.z - carPosRef.current.z
      );

      let desiredPromptId: string | null = null;
      if (distEntrance < 4.6) desiredPromptId = 'enter-hotel';
      else if (distCar < 4.5) desiredPromptId = 'enter-car';

      if (desiredPromptId !== activePromptIdRef.current) {
        activePromptIdRef.current = desiredPromptId;
        if (desiredPromptId === 'enter-hotel') {
          state.setActivePrompt({
            id: 'enter-hotel',
            keyLabel: 'E',
            text: 'Entrar al Hotel',
            action: () => {
              soundFX.playDoorOpen(useGameStore.getState().soundEnabled);
              useGameStore.getState().enterHotelLobby();
            },
          });
        } else if (desiredPromptId === 'enter-car') {
          state.setActivePrompt({
            id: 'enter-car',
            keyLabel: 'E',
            text: 'Subir al auto',
            action: () => useGameStore.getState().enterCar(),
          });
        } else {
          state.setActivePrompt(null);
        }
      }
    }

    // Smooth diorama camera system
    const desiredCamPos = new THREE.Vector3();
    const desiredLookAt = new THREE.Vector3();

    if (state.aerialView) {
      // Sweeping overview inspired by the reference screenshot
      desiredCamPos.set(44, 60, 40);
      desiredLookAt.set(-8, 2, -6);
    } else if (state.phase === 'DRIVING') {
      // Elevated 3rd-person diorama follow camera (shows car + lake + road ahead)
      const backX = -Math.sin(carRotRef.current) * 16.5;
      const backZ = -Math.cos(carRotRef.current) * 16.5;
      desiredCamPos.set(
        carPosRef.current.x + backX * 0.88 + 5.5,
        carPosRef.current.y + 13.8,
        carPosRef.current.z + backZ * 0.88 + 5.0
      );
      desiredLookAt.set(
        carPosRef.current.x + Math.sin(carRotRef.current) * 5.0,
        carPosRef.current.y + 1.2,
        carPosRef.current.z + Math.cos(carRotRef.current) * 5.0
      );
    } else {
      // Walking exterior — clean elevated isometric angle facing the hotel
      desiredCamPos.set(
        playerPosRef.current.x + 2.5,
        playerPosRef.current.y + 11.2,
        playerPosRef.current.z + 13.0
      );
      desiredLookAt.set(
        playerPosRef.current.x,
        playerPosRef.current.y + 1.4,
        playerPosRef.current.z - 2.0
      );
    }

    camera.position.lerp(desiredCamPos, Math.min(dt * 4.2, 1));
    camTargetRef.current.lerp(desiredLookAt, Math.min(dt * 5.5, 1));
    camera.lookAt(camTargetRef.current);
  });

  return (
    <>
      {/* Sky & Atmospheric Fog */}
      <color attach="background" args={[isNight ? '#0a1020' : '#d4e6f5']} />
      <fog attach="fog" args={[isNight ? '#0d152a' : '#d8e4ee', 75, 220]} />

      {!isNight ? (
        <Sky
          distance={450000}
          sunPosition={[80, 42, 35]}
          inclination={0.52}
          azimuth={0.22}
          turbidity={4.5}
          rayleigh={1.1}
        />
      ) : (
        <Stars radius={160} depth={50} count={2400} factor={4} saturation={0.2} fade speed={0.5} />
      )}

      {/* Warm Golden Directional Sun / Cool Night Moon Lighting */}
      <ambientLight intensity={isNight ? 0.32 : 0.62} color={isNight ? '#60a5fa' : '#fff5e4'} />
      <hemisphereLight
        args={[isNight ? '#1e3a8a' : '#bae6fd', isNight ? '#0f172a' : '#8c6d46', isNight ? 0.45 : 0.58]}
      />
      <directionalLight
        position={isNight ? [-45, 55, 25] : [68, 62, 34]}
        intensity={isNight ? 0.85 : 2.35}
        color={isNight ? '#93c5fd' : '#ffedd5'}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={10}
        shadow-camera-far={220}
        shadow-camera-left={-95}
        shadow-camera-right={95}
        shadow-camera-top={95}
        shadow-camera-bottom={-95}
        shadow-bias={-0.0004}
      />

      {/* World Elements */}
      <TerrainAndLake />
      <EnvironmentProps isNight={isNight} />
      <HotelExterior isNight={isNight} />

      {/* Player's Low-Poly Car */}
      <Car
        position={carRender.pos}
        rotationY={carRender.rot}
        speed={carRender.speed}
        steerAngle={carRender.steer}
        braking={carRender.braking}
        isNight={isNight}
      />

      {/* Player on Foot (visible once exited the car) */}
      {phase === 'WALKING_EXTERIOR' && (
        <Character
          position={playerRender.pos}
          rotationY={playerRender.rot}
          isMoving={playerRender.moving}
          scale={1.08}
        />
      )}
    </>
  );
}
