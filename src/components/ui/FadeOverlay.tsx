import { useGameStore } from '../../store/useGameStore';

export function FadeOverlay() {
  const fadeOpacity = useGameStore((s) => s.fadeOpacity);
  const fadeMessage = useGameStore((s) => s.fadeMessage);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-black transition-opacity duration-700 ease-in-out"
      style={{ opacity: fadeOpacity }}
    >
      {fadeMessage && fadeOpacity > 0.5 && (
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#f97316] border-t-transparent" />
          <p className="text-sm font-semibold tracking-wide text-slate-200">
            {fadeMessage}
          </p>
        </div>
      )}
    </div>
  );
}
