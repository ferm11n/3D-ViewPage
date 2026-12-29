import { create } from 'zustand';
import { ROOM_OPTIONS, RoomOption } from '../data/rooms';
import { CAR_START } from '../utils/terrainMath';

export type GamePhase =
  | 'DRIVING'
  | 'WALKING_EXTERIOR'
  | 'LOBBY_WALK'
  | 'RECEPTION_UI'
  | 'WALKING_TO_DOOR'
  | 'CHECKOUT';

export type SceneMode = 'EXTERIOR' | 'LOBBY';

export interface ActivePrompt {
  id: string;
  keyLabel: string;
  text: string;
  action: () => void;
}

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

interface GameState {
  scene: SceneMode;
  phase: GamePhase;
  isNight: boolean;
  aerialView: boolean;
  soundEnabled: boolean;
  showControls: boolean;

  // Fade overlay state (0 = transparent, 1 = solid black)
  fadeOpacity: number;
  fadeMessage: string | null;

  // Dynamic HUD info
  zoneLabel: string;
  activePrompt: ActivePrompt | null;
  speedKmh: number;
  nearHotel: boolean;
  dialogueBanner: string | null;

  // Persistent car position so getting out & back in keeps car in place
  carPosition: Vec3Tuple;
  carRotationY: number;

  // Exterior player position when walking outside
  exteriorPlayerPos: Vec3Tuple;
  exteriorPlayerRotY: number;

  // Booking selection
  selectedRoom: RoomOption;
  nights: number;
  guests: number;
  reservationCode: string | null;

  // Actions
  setPhase: (phase: GamePhase) => void;
  toggleNight: () => void;
  toggleAerialView: () => void;
  setAerialView: (v: boolean) => void;
  toggleSound: () => void;
  toggleControls: () => void;
  setZoneLabel: (label: string) => void;
  setActivePrompt: (prompt: ActivePrompt | null) => void;
  setSpeedKmh: (kmh: number) => void;
  setNearHotel: (near: boolean) => void;
  setDialogueBanner: (text: string | null) => void;
  updateCarTransform: (pos: Vec3Tuple, rotY: number) => void;
  updateExteriorPlayer: (pos: Vec3Tuple, rotY: number) => void;

  // Booking actions
  setSelectedRoom: (room: RoomOption) => void;
  setNights: (nights: number) => void;
  setGuests: (guests: number) => void;
  setReservationCode: (code: string | null) => void;

  // High-level transitions
  exitCar: () => void;
  enterCar: () => void;
  enterHotelLobby: () => void;
  exitHotelToExterior: () => void;
  openReceptionUI: () => void;
  closeReceptionUI: () => void;
  startDoorCutscene: () => void;
  finishDoorCutsceneToCheckout: () => void;
  returnToWorldFromCheckout: (mode: 'LOBBY' | 'EXTERIOR') => void;
  teleportToHotel: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  scene: 'EXTERIOR',
  phase: 'DRIVING',
  isNight: false,
  aerialView: false,
  soundEnabled: true,
  showControls: false,

  fadeOpacity: 0,
  fadeMessage: null,

  zoneLabel: 'Ruta Costera · Lago Escondido',
  activePrompt: null,
  speedKmh: 0,
  nearHotel: false,
  dialogueBanner: null,

  carPosition: { x: CAR_START.x, y: 1.55, z: CAR_START.z },
  carRotationY: CAR_START.rotationY,

  exteriorPlayerPos: { x: -2, y: 2.6, z: -40 },
  exteriorPlayerRotY: Math.PI,

  selectedRoom: ROOM_OPTIONS[1], // Suite Vista al Lago default
  nights: 2,
  guests: 2,
  reservationCode: null,

  setPhase: (phase) => set({ phase }),
  toggleNight: () => set((s) => ({ isNight: !s.isNight })),
  toggleAerialView: () => set((s) => ({ aerialView: !s.aerialView })),
  setAerialView: (aerialView) => set({ aerialView }),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  toggleControls: () => set((s) => ({ showControls: !s.showControls })),
  setZoneLabel: (zoneLabel) => set({ zoneLabel }),
  setActivePrompt: (activePrompt) => set({ activePrompt }),
  setSpeedKmh: (speedKmh) => set({ speedKmh }),
  setNearHotel: (nearHotel) => set({ nearHotel }),
  setDialogueBanner: (dialogueBanner) => set({ dialogueBanner }),

  updateCarTransform: (carPosition, carRotationY) =>
    set({ carPosition, carRotationY }),

  updateExteriorPlayer: (exteriorPlayerPos, exteriorPlayerRotY) =>
    set({ exteriorPlayerPos, exteriorPlayerRotY }),

  setSelectedRoom: (selectedRoom) => set({ selectedRoom }),
  setNights: (nights) => set({ nights: Math.max(1, Math.min(14, nights)) }),
  setGuests: (guests) => set({ guests: Math.max(1, Math.min(4, guests)) }),
  setReservationCode: (reservationCode) => set({ reservationCode }),

  exitCar: () => {
    const { carPosition, carRotationY } = get();
    // Spawn player neatly to the driver's left side of the car
    const sideOffset = 2.4;
    const px = carPosition.x - Math.cos(carRotationY) * sideOffset;
    const pz = carPosition.z + Math.sin(carRotationY) * sideOffset;
    set({
      phase: 'WALKING_EXTERIOR',
      aerialView: false,
      speedKmh: 0,
      exteriorPlayerPos: { x: px, y: carPosition.y, z: pz },
      exteriorPlayerRotY: Math.PI,
      activePrompt: null,
      zoneLabel: 'Hotel Lago Mirador · Exterior',
    });
  },

  enterCar: () => {
    set({
      phase: 'DRIVING',
      activePrompt: null,
      zoneLabel: 'Ruta Costera · Lago Escondido',
    });
  },

  enterHotelLobby: () => {
    set({ fadeOpacity: 1, fadeMessage: 'Entrando a Hotel Lago Mirador...', activePrompt: null });
    setTimeout(() => {
      set({
        scene: 'LOBBY',
        phase: 'LOBBY_WALK',
        aerialView: false,
        zoneLabel: 'Hotel Lago Mirador · Lobby & Recepción',
      });
      setTimeout(() => {
        set({ fadeOpacity: 0, fadeMessage: null });
      }, 250);
    }, 600);
  },

  exitHotelToExterior: () => {
    set({ fadeOpacity: 1, fadeMessage: 'Saliendo al exterior...', activePrompt: null });
    setTimeout(() => {
      set({
        scene: 'EXTERIOR',
        phase: 'WALKING_EXTERIOR',
        exteriorPlayerPos: { x: -2, y: 2.6, z: -44.2 },
        exteriorPlayerRotY: 0,
        zoneLabel: 'Hotel Lago Mirador · Exterior',
      });
      setTimeout(() => {
        set({ fadeOpacity: 0, fadeMessage: null });
      }, 250);
    }, 550);
  },

  openReceptionUI: () => {
    set({
      phase: 'RECEPTION_UI',
      activePrompt: null,
      dialogueBanner: null,
    });
  },

  closeReceptionUI: () => {
    set({
      phase: 'LOBBY_WALK',
      dialogueBanner: null,
    });
  },

  startDoorCutscene: () => {
    set({
      phase: 'WALKING_TO_DOOR',
      activePrompt: null,
      dialogueBanner:
        'Recepcionista: "¡Perfecto! Tu llave está casi lista. Pasá por la puerta para finalizar tu reserva."',
    });
  },

  finishDoorCutsceneToCheckout: () => {
    set({
      fadeOpacity: 1,
      fadeMessage: 'Preparando finalización de reserva...',
      dialogueBanner: null,
    });
    setTimeout(() => {
      set({
        phase: 'CHECKOUT',
        zoneLabel: 'Finalizar Reserva · Simulación',
      });
      setTimeout(() => {
        set({ fadeOpacity: 0, fadeMessage: null });
      }, 380);
    }, 850);
  },

  returnToWorldFromCheckout: (mode) => {
    set({
      fadeOpacity: 1,
      fadeMessage: 'Volviendo al recorrido 3D...',
      activePrompt: null,
      dialogueBanner: null,
    });
    setTimeout(() => {
      if (mode === 'EXTERIOR') {
        set({
          scene: 'EXTERIOR',
          phase: 'DRIVING',
          aerialView: false,
          carPosition: { x: CAR_START.x, y: 1.55, z: CAR_START.z },
          carRotationY: CAR_START.rotationY,
          reservationCode: null,
          zoneLabel: 'Ruta Costera · Lago Escondido',
        });
      } else {
        set({
          scene: 'LOBBY',
          phase: 'LOBBY_WALK',
          aerialView: false,
          reservationCode: null,
          zoneLabel: 'Hotel Lago Mirador · Lobby & Recepción',
        });
      }
      setTimeout(() => {
        set({ fadeOpacity: 0, fadeMessage: null });
      }, 300);
    }, 550);
  },

  teleportToHotel: () => {
    set({
      scene: 'EXTERIOR',
      phase: 'DRIVING',
      aerialView: false,
      carPosition: { x: -2, y: 2.6, z: -38.2 },
      carRotationY: Math.PI,
      zoneLabel: 'Hotel Lago Mirador · Estacionamiento',
    });
  },
}));
