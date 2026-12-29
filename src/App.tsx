import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ExteriorScene } from './scenes/ExteriorScene';
import { LobbyScene } from './scenes/LobbyScene';
import { HUD } from './components/ui/HUD';
import { ReceptionModal } from './components/ui/ReceptionModal';
import { CheckoutScreen } from './components/ui/CheckoutScreen';
import { FadeOverlay } from './components/ui/FadeOverlay';
import { useGameStore } from './store/useGameStore';

export function App() {
  const scene = useGameStore((s) => s.scene);
  const phase = useGameStore((s) => s.phase);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0e1424]">
      {/* 3D World Canvas (hidden underneath when Checkout full screen is open) */}
      {phase !== 'CHECKOUT' && (
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 46, near: 0.3, far: 450, position: [15, 16, 78] }}
          className="h-full w-full"
        >
          <Suspense fallback={null}>
            {scene === 'EXTERIOR' ? <ExteriorScene /> : <LobbyScene />}
          </Suspense>
        </Canvas>
      )}

      {/* Modern HUD Overlay (inspired by reference image) */}
      <HUD />

      {/* Reception Dialogue & Room Selection Modal */}
      <ReceptionModal />

      {/* Simulated Checkout & Confirmation Screen */}
      <CheckoutScreen />

      {/* Smooth Fade-to-Black Transition Curtain */}
      <FadeOverlay />
    </div>
  );
}

export default App;
