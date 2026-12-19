import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Wind, CheckCircle2 } from "lucide-react";
import { E65_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E65WindChimes({ onComplete, onShowToast }) {
  const audioCtxRef = useRef(null);
  const lastChimeTimeRef = useRef({});
  const wishIdxRef = useRef(0);

  const [swayingIds, setSwayingIds] = useState({});
  const [floatingBubbles, setFloatingBubbles] = useState([]);
  const [unlockedWishes, setUnlockedWishes] = useState([]);
  const [completedSent, setCompletedSent] = useState(false);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const playChimeTone = (freq, delay = 0) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(0.14, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 1.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 1.3);
    } catch {
      // Ignore
    }
  };

  const triggerChime = (chime) => {
    const now = Date.now();
    if (now - (lastChimeTimeRef.current[chime.id] || 0) < 220) return;
    lastChimeTimeRef.current[chime.id] = now;

    triggerHaptic(8);
    playChimeTone(chime.freq);

    setSwayingIds((prev) => ({ ...prev, [chime.id]: (prev[chime.id] || 0) + 1 }));

    const nextWish =
      E65_DATA.wishes[wishIdxRef.current % E65_DATA.wishes.length];
    wishIdxRef.current += 1;

    const bubbleId = `${now}-${Math.random().toString(36).slice(2, 6)}`;
    setFloatingBubbles((prev) => [...prev.slice(-5), { id: bubbleId, text: nextWish }]);
    window.setTimeout(() => {
      setFloatingBubbles((prev) => prev.filter((b) => b.id !== bubbleId));
    }, 1800);

    setUnlockedWishes((prev) => {
      if (prev.includes(nextWish)) return prev;
      const updated = [...prev, nextWish];
      if (updated.length === E65_DATA.wishes.length && !completedSent) {
        setCompletedSent(true);
        // Play gentle Birthday chord arpeggio
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) =>
          playChimeTone(f, idx * 0.12)
        );
        try {
          confetti({
            particleCount: 75,
            spread: 75,
            origin: { y: 0.55 },
            colors: ["#ffe066", "#ff7eb3", "#fff"],
          });
        } catch {
          // Ignore
        }
        logChoice({
          section: "E50 Wind Chimes",
          action: "All 12 Chime Wishes Unlocked",
          detail: "Played synchronized Birthday Chime Chord",
        });
        onShowToast?.("🎐 12/12 Peaceful Wishes Unlocked!", "gold");
        onComplete?.("Played Pentatonic Wind Chimes & unlocked all 12 wishes");
      }
      return updated;
    });
  };

  const handleRackPointerMove = (e) => {
    if (e.buttons === 0 && e.pointerType === "mouse") return;
    const target = document.elementFromPoint(e.clientX, e.clientY);
    const chimeId = target?.getAttribute?.("data-chime-id");
    if (chimeId) {
      const chime = E65_DATA.chimes.find((c) => c.id === chimeId);
      if (chime) triggerChime(chime);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-7">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ffe066]/45 bg-[#ffe066]/15 text-[#ffe066]">
          <Wind className="h-6 w-6" />
        </div>
        <h2 className="font-cursive text-3xl text-[#ffe066] sm:text-4xl">
          {E65_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E65_DATA.subtitle}
        </p>

        <p className="mt-3 text-xs font-extrabold text-[#ffe066]">
          Wishes Unlocked: {unlockedWishes.length} / 12
        </p>

        {/* Wind Chime Rack */}
        <div
          onPointerMove={handleRackPointerMove}
          className="relative mx-auto mt-5 flex min-h-[245px] max-w-md touch-none select-none flex-col items-center overflow-hidden rounded-3xl border border-[#ffe066]/35 bg-[#12070d]/90 p-5"
        >
          {/* Floating Wish Bubbles */}
          <div className="pointer-events-none absolute inset-x-0 bottom-2 z-20 flex flex-col items-center gap-1">
            <AnimatePresence>
              {floatingBubbles.map((b) => (
                <m.span
                  key={b.id}
                  initial={{ opacity: 0, y: 12, scale: 0.9 }}
                  animate={{ opacity: 1, y: -34, scale: 1 }}
                  exit={{ opacity: 0, y: -64 }}
                  transition={{ duration: 1.1 }}
                  className="rounded-full border border-[#ffe066]/55 bg-[#291322]/90 px-3 py-1 text-[11px] font-bold text-[#ffe066] shadow-lg"
                >
                  {b.text}
                </m.span>
              ))}
            </AnimatePresence>
          </div>

          {/* Wooden Crown Top Bar */}
          <div className="h-3.5 w-64 rounded-full border border-[#ffe066]/45 bg-gradient-to-r from-[#522911] via-[#80411a] to-[#522911]" />

          {/* 7 Golden Tubes */}
          <div className="flex items-start justify-center gap-3 sm:gap-4">
            {E65_DATA.chimes.map((chime) => {
              const swayTick = swayingIds[chime.id] || 0;
              return (
                <div key={chime.id} className="flex flex-col items-center">
                  <div className="h-5 w-[1px] bg-[#ffe066]/60" />
                  <m.button
                    type="button"
                    data-chime-id={chime.id}
                    onPointerDown={() => triggerChime(chime)}
                    key={swayTick}
                    animate={
                      swayTick > 0
                        ? { rotate: [0, -10, 8, -5, 3, 0] }
                        : { rotate: 0 }
                    }
                    transition={{ duration: 0.9, ease: "easeOut" }}
                    style={{
                      height: `${chime.height}px`,
                      transformOrigin: "top center",
                    }}
                    className="flex w-6 cursor-pointer flex-col items-center justify-end rounded-full border border-[#fef08a]/70 bg-gradient-to-b from-[#fef08a] via-[#eab308] to-[#854d0e] pb-2 text-[9px] font-extrabold text-[#2a1204] shadow-[0_6px_16px_rgba(255,224,102,0.35)] sm:w-7"
                  >
                    {chime.note}
                  </m.button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Collected Wishes Strip */}
        {unlockedWishes.length > 0 && (
          <div className="mt-4 flex flex-wrap justify-center gap-1.5">
            {unlockedWishes.map((w) => (
              <span
                key={w}
                className="rounded-full border border-[#ffe066]/35 bg-[#ffe066]/10 px-2.5 py-1 text-[10px] font-semibold text-[#ffe066]"
              >
                {w}
              </span>
            ))}
          </div>
        )}

        {completedSent && (
          <p className="mt-4 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> All 12 Chime Wishes Unlocked!
          </p>
        )}
      </div>
    </div>
  );
}
