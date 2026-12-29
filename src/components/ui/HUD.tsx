import {
  Compass,
  Eye,
  HelpCircle,
  MapPin,
  Moon,
  Navigation,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { soundFX } from '../../utils/sound';

export function HUD() {
  const scene = useGameStore((s) => s.scene);
  const phase = useGameStore((s) => s.phase);
  const isNight = useGameStore((s) => s.isNight);
  const aerialView = useGameStore((s) => s.aerialView);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const showControls = useGameStore((s) => s.showControls);
  const zoneLabel = useGameStore((s) => s.zoneLabel);
  const activePrompt = useGameStore((s) => s.activePrompt);
  const speedKmh = useGameStore((s) => s.speedKmh);
  const nearHotel = useGameStore((s) => s.nearHotel);
  const dialogueBanner = useGameStore((s) => s.dialogueBanner);

  const toggleNight = useGameStore((s) => s.toggleNight);
  const toggleAerialView = useGameStore((s) => s.toggleAerialView);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const toggleControls = useGameStore((s) => s.toggleControls);
  const teleportToHotel = useGameStore((s) => s.teleportToHotel);

  if (phase === 'CHECKOUT') return null;

  // Map current phase to the 4 bottom progress pills (styled like the reference image bottom bar)
  const stepIndex =
    phase === 'DRIVING' && !nearHotel
      ? 0
      : phase === 'DRIVING' || phase === 'WALKING_EXTERIOR'
      ? 1
      : phase === 'LOBBY_WALK' || phase === 'RECEPTION_UI'
      ? 2
      : 3;

  const steps = [
    { label: 'Ruta al Lago', dot: '#38bdf8' },
    { label: 'Llegar al Hotel', dot: '#f59e0b' },
    { label: 'Recepción', dot: '#22c55e' },
    { label: 'Finalizar Compra', dot: '#f97316' },
  ];

  const objectiveHint =
    phase === 'DRIVING' && !nearHotel
      ? 'Manejá con WASD / Flechas bordeando el lago hasta llegar al Hotel Lago Mirador'
      : phase === 'DRIVING' && nearHotel
      ? 'Llegaste al hotel: frená y presioná [E] para bajar del auto'
      : phase === 'WALKING_EXTERIOR'
      ? 'Caminá hacia la entrada iluminada del hotel y presioná [E] para entrar'
      : phase === 'LOBBY_WALK'
      ? 'Acercate al mostrador de recepción y presioná [E] para preguntar por las habitaciones'
      : phase === 'WALKING_TO_DOOR'
      ? 'Caminando hacia la puerta principal...'
      : '';

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
      {/* TOP BAR */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Top-left location badge (matches reference image top-left tag) */}
        <div className="pointer-events-auto flex flex-col gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#121a33]/85 px-4 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md sm:text-sm">
            <MapPin className="h-4 w-4 text-[#f97316]" />
            <span>{zoneLabel}</span>
          </div>

          {/* Subtle objective guide */}
          {objectiveHint && phase !== 'RECEPTION_UI' && (
            <div className="max-w-md rounded-xl border border-white/10 bg-[#0d1428]/78 px-3.5 py-2 text-xs text-slate-200 shadow-md backdrop-blur-md">
              <span className="mr-1.5 font-bold text-[#f97316]">Objetivo:</span>
              {objectiveHint}
            </div>
          )}
        </div>

        {/* Top-right pill buttons (matching reference image: Vista aérea | Noche | etc.) */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {scene === 'EXTERIOR' && phase === 'DRIVING' && !nearHotel && (
            <button
              onClick={() => {
                soundFX.playClick(soundEnabled);
                teleportToHotel();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#121a33]/85 px-4 py-2 text-xs font-semibold text-slate-100 shadow-lg backdrop-blur-md transition hover:border-[#f97316]/60 hover:bg-[#1b274b]"
              title="Ir directo al estacionamiento del hotel"
            >
              <Navigation className="h-3.5 w-3.5 text-[#f97316]" />
              <span>Ir al Hotel</span>
            </button>
          )}

          {scene === 'EXTERIOR' && (
            <button
              onClick={() => {
                soundFX.playClick(soundEnabled);
                toggleAerialView();
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold shadow-lg backdrop-blur-md transition ${
                aerialView
                  ? 'border-[#f97316] bg-[#f97316] text-[#111827]'
                  : 'border-white/15 bg-[#121a33]/85 text-white hover:bg-[#1b274b]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Vista aérea</span>
            </button>
          )}

          <button
            onClick={() => {
              soundFX.playClick(soundEnabled);
              toggleNight();
            }}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold shadow-lg backdrop-blur-md transition ${
              isNight
                ? 'border-[#f97316] bg-[#f97316] text-[#111827]'
                : 'border-white/15 bg-[#121a33]/85 text-white hover:bg-[#1b274b]'
            }`}
          >
            {isNight ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{isNight ? 'Día' : 'Noche'}</span>
          </button>

          <button
            onClick={toggleSound}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#121a33]/85 text-white shadow-lg backdrop-blur-md transition hover:bg-[#1b274b]"
            title={soundEnabled ? 'Silenciar efectos' : 'Activar efectos'}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
          </button>

          <button
            onClick={() => {
              soundFX.playClick(soundEnabled);
              toggleControls();
            }}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition ${
              showControls
                ? 'border-[#f97316] bg-[#f97316] text-[#111827]'
                : 'border-white/15 bg-[#121a33]/85 text-white hover:bg-[#1b274b]'
            }`}
            title="Ver controles"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Optional Controls Popover */}
      {showControls && (
        <div className="pointer-events-auto absolute right-5 top-18 w-72 rounded-2xl border border-white/15 bg-[#121a33]/94 p-4 text-xs text-slate-200 shadow-2xl backdrop-blur-xl">
          <div className="mb-2.5 flex items-center justify-between font-bold text-white">
            <span>Controles</span>
            <button
              onClick={toggleControls}
              className="text-slate-400 hover:text-white"
            >
              Cerrar
            </button>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span>Conducir / Caminar</span>
              <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] font-bold text-[#f97316]">
                W A S D / Flechas
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Freno de mano (auto)</span>
              <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] font-bold text-[#f97316]">
                Espacio
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Interactuar (bajar / entrar / hablar)</span>
              <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] font-bold text-[#f97316]">
                Tecla E
              </span>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM SECTION */}
      <div className="flex flex-col items-center gap-3">
        {/* Cutscene Dialogue Subtitle Banner */}
        {dialogueBanner && (
          <div className="max-w-xl rounded-2xl border border-[#f97316]/40 bg-[#121a33]/92 px-5 py-3 text-center text-sm font-medium text-white shadow-2xl backdrop-blur-md">
            {dialogueBanner}
          </div>
        )}

        {/* Contextual Action Prompt — Exact style of "[E] Ver Veladero" */}
        {activePrompt && phase !== 'RECEPTION_UI' && phase !== 'WALKING_TO_DOOR' && (
          <button
            onClick={() => {
              soundFX.playClick(soundEnabled);
              activePrompt.action();
            }}
            className="pointer-events-auto group flex items-center gap-3 rounded-xl bg-[#f48225] px-4 py-2.5 text-sm font-extrabold text-[#111827] shadow-[0_10px_30px_rgba(244,130,37,0.45)] transition duration-150 hover:scale-105 hover:bg-[#fb923c] active:scale-95"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#121a33] font-mono text-xs font-extrabold text-white shadow-inner">
              {activePrompt.keyLabel}
            </span>
            <span className="pr-1 tracking-tight">{activePrompt.text}</span>
          </button>
        )}

        {/* Bottom Status Pill Bar (inspired by reference image bottom category bar) + Speedometer */}
        <div className="flex w-full items-end justify-between gap-4">
          {/* Left compact speedometer / mode pill */}
          <div className="hidden items-center gap-2 rounded-full border border-white/15 bg-[#121a33]/85 px-4 py-2 text-xs font-semibold text-slate-200 shadow-lg backdrop-blur-md md:inline-flex">
            <Compass className="h-4 w-4 text-[#f97316]" />
            {phase === 'DRIVING' ? (
              <span>
                <strong className="font-mono text-sm text-white">{speedKmh}</strong> km/h
              </span>
            ) : (
              <span>Modo a pie</span>
            )}
          </div>

          {/* Center Journey Progress Pills */}
          <div className="mx-auto flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#121a33]/85 p-1.5 shadow-xl backdrop-blur-md">
            {steps.map((step, i) => {
              const isCurrent = i === stepIndex;
              const isDone = i < stepIndex;
              return (
                <div
                  key={step.label}
                  className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    isCurrent
                      ? 'bg-white text-[#121a33] shadow-sm'
                      : isDone
                      ? 'text-slate-200 opacity-90'
                      : 'text-slate-400'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: isCurrent ? '#f97316' : step.dot,
                      opacity: isCurrent || isDone ? 1 : 0.45,
                    }}
                  />
                  <span>{step.label}</span>
                </div>
              );
            })}
          </div>

          {/* Right compact keycap reminder */}
          <div className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#121a33]/85 px-3.5 py-2 text-[11px] font-semibold text-slate-300 shadow-lg backdrop-blur-md md:inline-flex">
            <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-white">WASD</span>
            <span>moverse</span>
            <span className="mx-1 text-slate-500">·</span>
            <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[#f97316]">E</span>
            <span>acción</span>
          </div>
        </div>
      </div>
    </div>
  );
}
