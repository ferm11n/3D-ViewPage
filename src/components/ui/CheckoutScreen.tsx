import { FormEvent, useState } from 'react';
import {
  Calendar,
  Car,
  CheckCircle2,
  CreditCard,
  Hotel,
  Lock,
  ShieldCheck,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { soundFX } from '../../utils/sound';

export function CheckoutScreen() {
  const phase = useGameStore((s) => s.phase);
  const selectedRoom = useGameStore((s) => s.selectedRoom);
  const nights = useGameStore((s) => s.nights);
  const guests = useGameStore((s) => s.guests);
  const reservationCode = useGameStore((s) => s.reservationCode);
  const soundEnabled = useGameStore((s) => s.soundEnabled);

  const setReservationCode = useGameStore((s) => s.setReservationCode);
  const returnToWorldFromCheckout = useGameStore((s) => s.returnToWorldFromCheckout);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (phase !== 'CHECKOUT') return null;

  const subtotal = selectedRoom.pricePerNight * nights;
  const serviceFee = Math.round(subtotal * 0.08);
  const total = subtotal + serviceFee;

  const fillDemoData = () => {
    soundFX.playClick(soundEnabled);
    setFullName('Lucas Fernández');
    setEmail('lucas.viajero@ejemplo.com');
    setCardNumber('4532 8810 2940 1122');
    setExpiry('09/29');
    setCvv('428');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;
    soundFX.playClick(soundEnabled);
    setIsProcessing(true);

    setTimeout(() => {
      const code = `LM-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      setReservationCode(code);
      setIsProcessing(false);
      soundFX.playSuccess(soundEnabled);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-30 overflow-y-auto bg-[radial-gradient(circle_at_top,#1b274b_0%,#0b1020_60%,#070a14_100%)] text-white">
      <div className="mx-auto flex min-h-full max-w-5xl flex-col justify-center px-4 py-10 sm:px-6">
        {/* Top Brand Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f48225] text-[#111827] shadow-lg">
              <Hotel className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white">
                Hotel Lago Mirador
              </h1>
              <p className="text-xs font-medium text-slate-400">
                Finalización de Reserva · Experiencia 3D Simulada
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-bold text-amber-300">
            <ShieldCheck className="h-4 w-4" />
            <span>Entorno de Simulación — Sin cobros reales</span>
          </div>
        </div>

        {/* CONFIRMED TICKET VIEW */}
        {reservationCode ? (
          <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-white/15 bg-[#121a33]/92 p-8 text-center shadow-2xl backdrop-blur-xl">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-400/40">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <div className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-400">
              Reserva simulada confirmada
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-white">
              ¡Te esperamos en Lago Escondido!
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Enviamos el comprobante ficticio a{' '}
              <span className="font-semibold text-white">
                {email || 'tu correo electrónico'}
              </span>
              .
            </p>

            {/* Voucher Card */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#0d1428] p-5 text-left">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-white/15 pb-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Código de reserva
                  </div>
                  <div className="font-mono text-xl font-extrabold text-[#f97316]">
                    {reservationCode}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Total simulado
                  </div>
                  <div className="text-xl font-extrabold text-white">USD ${total}</div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
                <div>
                  <div className="text-slate-400">Habitación</div>
                  <div className="mt-0.5 font-bold text-white">{selectedRoom.name}</div>
                </div>
                <div>
                  <div className="text-slate-400">Huésped titular</div>
                  <div className="mt-0.5 font-bold text-white">
                    {fullName || 'Invitado Demo'}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Estadía</div>
                  <div className="mt-0.5 font-bold text-white">
                    {nights} {nights === 1 ? 'noche' : 'noches'}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Huéspedes</div>
                  <div className="mt-0.5 font-bold text-white">{guests} personas</div>
                </div>
              </div>
            </div>

            {/* Return to 3D World Actions */}
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                onClick={() => {
                  soundFX.playClick(soundEnabled);
                  returnToWorldFromCheckout('EXTERIOR');
                }}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#f48225] px-6 py-3.5 text-sm font-extrabold text-[#111827] shadow-lg transition hover:bg-[#fb923c]"
              >
                <Car className="h-4 w-4" />
                <span>Volver a manejar junto al lago</span>
              </button>
              <button
                onClick={() => {
                  soundFX.playClick(soundEnabled);
                  returnToWorldFromCheckout('LOBBY');
                }}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
              >
                <Hotel className="h-4 w-4 text-[#f97316]" />
                <span>Volver al Lobby 3D</span>
              </button>
            </div>
          </div>
        ) : (
          /* CHECKOUT FORM + SUMMARY */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Left: Guest & Simulated Payment Form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-6 rounded-3xl border border-white/15 bg-[#121a33]/92 p-6 shadow-2xl backdrop-blur-xl lg:col-span-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-white">
                  Datos del huésped y pago simulado
                </h2>
                <button
                  type="button"
                  onClick={fillDemoData}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#f97316]/40 bg-[#f97316]/15 px-3 py-1.5 text-xs font-bold text-[#fb923c] transition hover:bg-[#f97316]/25"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Autocompletar datos demo</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-300">
                    Nombre y apellido
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      required
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ej. Lucas Fernández"
                      className="w-full rounded-xl border border-white/15 bg-[#0d1428] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#f97316]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-300">
                    Correo electrónico
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nombre@ejemplo.com"
                    className="w-full rounded-xl border border-white/15 bg-[#0d1428] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#f97316]"
                  />
                </div>
              </div>

              <div className="border-t border-white/10 pt-5">
                <div className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
                  <CreditCard className="h-4 w-4 text-[#f97316]" />
                  <span>Tarjeta de crédito (ficticia)</span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-300">
                      Número de tarjeta de prueba
                    </label>
                    <input
                      required
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4532 8810 2940 1122"
                      className="w-full rounded-xl border border-white/15 bg-[#0d1428] px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 outline-none focus:border-[#f97316]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-300">
                        Vencimiento
                      </label>
                      <input
                        required
                        type="text"
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        placeholder="09/29"
                        className="w-full rounded-xl border border-white/15 bg-[#0d1428] px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 outline-none focus:border-[#f97316]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-300">
                        Código CVV
                      </label>
                      <input
                        required
                        type="text"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        placeholder="428"
                        className="w-full rounded-xl border border-white/15 bg-[#0d1428] px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 outline-none focus:border-[#f97316]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick(soundEnabled);
                    returnToWorldFromCheckout('LOBBY');
                  }}
                  className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-xs font-bold text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  ← Volver al Lobby 3D
                </button>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#f48225] px-7 py-3.5 text-sm font-extrabold text-[#111827] shadow-[0_10px_30px_rgba(244,130,37,0.4)] transition hover:bg-[#fb923c] disabled:opacity-60"
                >
                  <Lock className="h-4 w-4" />
                  <span>
                    {isProcessing
                      ? 'Confirmando reserva...'
                      : `Finalizar compra · USD $${total}`}
                  </span>
                </button>
              </div>
            </form>

            {/* Right: Booking Summary Card */}
            <div className="flex flex-col justify-between rounded-3xl border border-white/15 bg-[#121a33]/92 p-6 shadow-2xl backdrop-blur-xl lg:col-span-2">
              <div>
                <div className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Resumen de tu estadía
                </div>

                {/* Selected Room Badge */}
                <div
                  className="mb-5 overflow-hidden rounded-2xl border border-white/10 p-4"
                  style={{
                    background: `linear-gradient(135deg, ${selectedRoom.accentColor}26 0%, #0d1428 100%)`,
                  }}
                >
                  <span
                    className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0f172a]"
                    style={{ backgroundColor: selectedRoom.accentColor }}
                  >
                    {selectedRoom.tag}
                  </span>
                  <h3 className="mt-2 text-lg font-extrabold text-white">
                    {selectedRoom.name}
                  </h3>
                  <p className="text-xs text-slate-300">{selectedRoom.view}</p>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="inline-flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#f97316]" />
                      Duración
                    </span>
                    <span className="font-bold text-white">
                      {nights} {nights === 1 ? 'noche' : 'noches'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="inline-flex items-center gap-2">
                      <Users className="h-4 w-4 text-[#f97316]" />
                      Huéspedes
                    </span>
                    <span className="font-bold text-white">{guests}</span>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="mt-6 space-y-2.5 border-t border-white/10 pt-4 text-sm">
                  <div className="flex justify-between text-slate-300">
                    <span>
                      USD ${selectedRoom.pricePerNight} × {nights}{' '}
                      {nights === 1 ? 'noche' : 'noches'}
                    </span>
                    <span className="font-semibold text-white">USD ${subtotal}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Tasa turística y servicios (8%)</span>
                    <span className="font-semibold text-white">USD ${serviceFee}</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-3 text-base font-extrabold">
                    <span className="text-white">Total final</span>
                    <span className="text-[#f97316]">USD ${total}</span>
                  </div>
                </div>
              </div>

              <p className="mt-6 rounded-xl bg-white/5 p-3 text-[11px] leading-relaxed text-slate-400">
                Incluye desayuno patagónico, estacionamiento frente al hotel y acceso libre al
                muelle de Lago Escondido.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
