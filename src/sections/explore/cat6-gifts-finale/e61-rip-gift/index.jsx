import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Gift, Scissors, CheckCircle2 } from "lucide-react";
import { E61_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E61RipGift({ onComplete, onShowToast }) {
  const stripRef = useRef(null);
  const audioCtxRef = useRef(null);

  const [tearPct, setTearPct] = useState(0);
  const [unwrapped, setUnwrapped] = useState(false);
  const [openedGifts, setOpenedGifts] = useState([]);
  const [activeGiftId, setActiveGiftId] = useState(null);
  const [completedSent, setCompletedSent] = useState(false);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const playTearSound = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      const bufferSize = Math.floor(ctx.sampleRate * 0.08);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        output[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1800;

      const gain = ctx.createGain();
      gain.gain.value = 0.14;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch {
      // Ignore
    }
  };

  const advanceTear = (targetPct) => {
    if (unwrapped) return;
    const clamped = Math.max(tearPct, Math.min(100, Math.round(targetPct)));
    if (clamped > tearPct) {
      if (clamped - tearPct >= 5) playTearSound();
      triggerHaptic(8);
      setTearPct(clamped);
    }

    if (clamped >= 95 && !unwrapped) {
      setTearPct(100);
      setUnwrapped(true);
      triggerHaptic([20, 40, 20]);
      try {
        confetti({
          particleCount: 85,
          spread: 80,
          origin: { y: 0.6 },
          colors: ["#ffe066", "#ff7eb3", "#fff"],
        });
      } catch {
        // Ignore
      }
      onShowToast?.("🎁 Gift Unwrapped! Ab 3 mini gifts open karo ✨", "gold");
    }
  };

  const handleStripPointer = (e) => {
    if (e.buttons === 0 && e.pointerType === "mouse") return;
    const rect = stripRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    advanceTear(pct);
  };

  const handleOpenMiniGift = (gift) => {
    triggerHaptic(14);
    setActiveGiftId(gift.id);
    if (!openedGifts.includes(gift.id)) {
      const next = [...openedGifts, gift.id];
      setOpenedGifts(next);

      if (next.length === E61_DATA.miniGifts.length && !completedSent) {
        setCompletedSent(true);
        logChoice({
          section: "E47 Rip Gift",
          action: "All 3 Mini Gifts Opened",
          detail: `Favourite reveal: ${gift.title}`,
        });
        onShowToast?.("🎉 Teeno Royal Gifts Open Ho Gaye!", "gold");
        onComplete?.(`Unwrapped & opened all 3 gifts (${gift.title})`);
      }
    }
  };

  const activeGift = E61_DATA.miniGifts.find((g) => g.id === activeGiftId);

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-7">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ffe066]/45 bg-[#ffe066]/15 text-[#ffe066]">
          <Gift className="h-6 w-6" />
        </div>
        <h2 className="font-cursive text-3xl text-[#ffe066] sm:text-4xl">
          {E61_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E61_DATA.subtitle}
        </p>

        {!unwrapped ? (
          <div className="mx-auto mt-6 max-w-md space-y-4">
            {/* Gift Wrapper Card */}
            <div className="relative overflow-hidden rounded-3xl border-2 border-[#ffe066]/65 bg-gradient-to-br from-[#591538] via-[#2c0c20] to-[#4a2b10] p-6 shadow-2xl">
              <div className="text-5xl">🎀🎁🎀</div>
              <p className="mt-2 text-xs font-extrabold tracking-widest text-[#ffe066]">
                VIP BIRTHDAY PARCEL • FOR KHUSHI JI
              </p>

              {/* Perforated Tear Strip */}
              <div
                ref={stripRef}
                onPointerDown={handleStripPointer}
                onPointerMove={handleStripPointer}
                className="relative mt-5 flex h-12 cursor-ew-resize touch-none select-none items-center overflow-hidden rounded-xl border-2 border-dashed border-[#ffe066] bg-[#1a0815]/90"
              >
                <div
                  style={{ width: `${tearPct}%` }}
                  className="h-full bg-gradient-to-r from-[#ffe066]/40 to-[#ff7eb3]/50"
                />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-extrabold text-[#ffe066]">
                  {tearPct === 0
                    ? "✂️ Drag Here to Tear Open ➔"
                    : `Ripping Open... ${tearPct}%`}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => advanceTear(tearPct + 34)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#ffe066]/55 bg-[#ffe066]/15 px-5 py-2 text-xs font-bold text-[#ffe066]"
            >
              <Scissors className="h-3.5 w-3.5" /> ✂️ Tear Strip
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <p className="text-xs font-bold text-[#ffe066]">
              Opened: {openedGifts.length} / 3 Velvet Mini Gifts
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              {E61_DATA.miniGifts.map((gift) => {
                const opened = openedGifts.includes(gift.id);
                const selected = activeGiftId === gift.id;
                return (
                  <m.button
                    key={gift.id}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleOpenMiniGift(gift)}
                    className={`cursor-pointer rounded-2xl border p-4 text-center ${
                      selected
                        ? "border-[#ffe066] bg-[#ffe066]/20 shadow-[0_0_20px_rgba(255,224,102,0.3)]"
                        : opened
                          ? "border-[#7ef7b8]/45 bg-[#123325]"
                          : "border-[#ff7eb3]/40 bg-[#1c0c1f] hover:border-[#ffe066]"
                    }`}
                  >
                    <div className="text-4xl">{gift.icon}</div>
                    <p className="mt-2 text-xs font-extrabold text-white">
                      {gift.title}
                    </p>
                    <span className="mt-1 inline-block text-[10px] font-bold text-[#ffe066]">
                      {opened ? "✓ Opened" : "Tap to Open"}
                    </span>
                  </m.button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              {activeGift && (
                <m.div
                  key={activeGift.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl border border-[#ffe066]/45 bg-black/45 p-4"
                >
                  <p className="text-sm font-extrabold text-[#ffe066]">
                    {activeGift.icon} {activeGift.title}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#fff5fb] sm:text-sm">
                    {activeGift.note}
                  </p>
                </m.div>
              )}
            </AnimatePresence>

            {completedSent && (
              <p className="flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
                <CheckCircle2 className="h-4 w-4" /> All 3 Velvet Mini Gifts
                Opened!
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
