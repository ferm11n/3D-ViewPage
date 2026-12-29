import { useState } from 'react';
import {
  ArrowRight,
  BedDouble,
  Check,
  Maximize2,
  MessageSquare,
  Minus,
  Plus,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { RECEPTIONIST_DIALOGUE, ROOM_OPTIONS } from '../../data/rooms';
import { useGameStore } from '../../store/useGameStore';
import { soundFX } from '../../utils/sound';

type DialogueStep = 'GREETING' | 'ABOUT' | 'ROOMS';

export function ReceptionModal() {
  const phase = useGameStore((s) => s.phase);
  const selectedRoom = useGameStore((s) => s.selectedRoom);
  const nights = useGameStore((s) => s.nights);
  const guests = useGameStore((s) => s.guests);
  const soundEnabled = useGameStore((s) => s.soundEnabled);

  const setSelectedRoom = useGameStore((s) => s.setSelectedRoom);
  const setNights = useGameStore((s) => s.setNights);
  const setGuests = useGameStore((s) => s.setGuests);
  const closeReceptionUI = useGameStore((s) => s.closeReceptionUI);
  const startDoorCutscene = useGameStore((s) => s.startDoorCutscene);

  const [step, setStep] = useState<DialogueStep>('GREETING');

  if (phase !== 'RECEPTION_UI') return null;

  const totalPrice = selectedRoom.pricePerNight * nights;

  const handleClose = () => {
    soundFX.playClick(soundEnabled);
    setStep('GREETING');
    closeReceptionUI();
  };

  const handleConfirmBooking = () => {
    soundFX.playReceptionBell(soundEnabled);
    setStep('GREETING');
    startDoorCutscene();
  };

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-[#090d1a]/55 p-4 backdrop-blur-[3px] sm:items-center sm:p-6">
      <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/15 bg-[#121a33]/96 text-white shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        {/* Top Receptionist Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f97316] to-[#ea580c] text-lg font-extrabold text-white shadow-lg">
              M
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold tracking-tight text-white">
                  Martín · Recepción
                </h2>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400">
                  En línea
                </span>
              </div>
              <p className="text-xs text-slate-400">Hotel Lago Mirador · Lago Escondido</p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
            title="Volver al lobby"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6">
          {/* Speech Bubble */}
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-white/10 bg-[#192343] p-4">
            <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#f97316]" />
            <p className="text-sm leading-relaxed text-slate-100 sm:text-[15px]">
              {step === 'GREETING' && RECEPTIONIST_DIALOGUE.greeting}
              {step === 'ABOUT' && RECEPTIONIST_DIALOGUE.aboutHotel}
              {step === 'ROOMS' && RECEPTIONIST_DIALOGUE.showRooms}
            </p>
          </div>

          {/* Step 1 & 2: Dialogue Choices */}
          {(step === 'GREETING' || step === 'ABOUT') && (
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => {
                  soundFX.playClick(soundEnabled);
                  setStep('ROOMS');
                }}
                className="flex flex-1 items-center justify-between rounded-2xl bg-[#f48225] px-5 py-4 text-left text-sm font-extrabold text-[#111827] shadow-lg transition hover:bg-[#fb923c]"
              >
                <span>Quiero preguntar por las habitaciones disponibles</span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </button>

              {step === 'GREETING' && (
                <button
                  onClick={() => {
                    soundFX.playClick(soundEnabled);
                    setStep('ABOUT');
                  }}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/5 px-5 py-4 text-left text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                >
                  <span>¿Qué incluye la estadía?</span>
                  <Sparkles className="h-4 w-4 text-[#f97316]" />
                </button>
              )}
            </div>
          )}

          {/* Step 3: Interactive 3-Room Catalog */}
          {step === 'ROOMS' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {ROOM_OPTIONS.map((room) => {
                  const isSelected = selectedRoom.id === room.id;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => {
                        soundFX.playClick(soundEnabled);
                        setSelectedRoom(room);
                        if (guests > room.maxGuests) setGuests(room.maxGuests);
                      }}
                      className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition ${
                        isSelected
                          ? 'border-[#f97316] bg-[#1b274b] shadow-[0_0_0_1px_#f97316,0_16px_40px_rgba(249,115,22,0.22)]'
                          : 'border-white/10 bg-[#16203d] hover:border-white/25 hover:bg-[#1a2648]'
                      }`}
                    >
                      {/* Stylized scenic banner matching room accent */}
                      <div
                        className="relative h-24 w-full overflow-hidden p-3.5"
                        style={{
                          background: `linear-gradient(135deg, ${room.accentColor}38 0%, #0f172a 100%)`,
                        }}
                      >
                        <div
                          className="absolute inset-y-0 left-0 w-1.5"
                          style={{ backgroundColor: room.accentColor }}
                        />
                        <div className="flex items-start justify-between">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#0f172a]"
                            style={{ backgroundColor: room.accentColor }}
                          >
                            {room.tag}
                          </span>
                          {isSelected && (
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f97316] text-[#111827]">
                              <Check className="h-3.5 w-3.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <div className="mt-4">
                          <div className="text-base font-extrabold leading-tight text-white">
                            {room.name}
                          </div>
                          <div className="text-[11px] font-medium text-slate-300">
                            {room.view}
                          </div>
                        </div>
                      </div>

                      {/* Room Details */}
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="mb-2.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-300">
                            <span className="inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-1">
                              <Maximize2 className="h-3 w-3 text-[#f97316]" />
                              {room.size}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-1">
                              <BedDouble className="h-3 w-3 text-[#f97316]" />
                              {room.bed}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-1">
                              <Users className="h-3 w-3 text-[#f97316]" />
                              Hasta {room.maxGuests}
                            </span>
                          </div>

                          <p className="mb-3 text-xs leading-relaxed text-slate-300">
                            {room.description}
                          </p>

                          <div className="mb-4 flex flex-wrap gap-1.5">
                            {room.amenities.map((item) => (
                              <span
                                key={item}
                                className="rounded-full border border-white/10 bg-[#0f172a]/70 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
                          <div>
                            <span className="text-xl font-extrabold text-white">
                              USD ${room.pricePerNight}
                            </span>
                            <span className="text-xs text-slate-400"> / noche</span>
                          </div>
                          <span
                            className={`text-xs font-bold ${
                              isSelected ? 'text-[#f97316]' : 'text-slate-400'
                            }`}
                          >
                            {isSelected ? 'Seleccionada' : 'Elegir'}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Stay Configuration & Confirm Footer */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0d1428] p-4 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-5">
                  {/* Nights stepper */}
                  <div>
                    <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Noches
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#16203d] px-2 py-1">
                      <button
                        type="button"
                        onClick={() => setNights(nights - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-white hover:bg-white/15"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center text-sm font-extrabold">{nights}</span>
                      <button
                        type="button"
                        onClick={() => setNights(nights + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-white hover:bg-white/15"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Guests stepper */}
                  <div>
                    <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Huéspedes
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#16203d] px-2 py-1">
                      <button
                        type="button"
                        onClick={() => setGuests(guests - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-white hover:bg-white/15"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center text-sm font-extrabold">
                        {Math.min(guests, selectedRoom.maxGuests)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setGuests(Math.min(selectedRoom.maxGuests, guests + 1))
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-white hover:bg-white/15"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Total summary */}
                  <div className="border-l border-white/10 pl-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Total estimado
                    </div>
                    <div className="text-xl font-extrabold text-[#f97316]">
                      USD ${totalPrice}
                    </div>
                  </div>
                </div>

                {/* Confirm & Walk to Door Cutscene CTA */}
                <button
                  type="button"
                  onClick={handleConfirmBooking}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#f48225] px-6 py-3.5 text-sm font-extrabold text-[#111827] shadow-[0_10px_30px_rgba(244,130,37,0.4)] transition hover:scale-[1.02] hover:bg-[#fb923c] active:scale-[0.98]"
                >
                  <span>Reservar y avanzar a la puerta</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
