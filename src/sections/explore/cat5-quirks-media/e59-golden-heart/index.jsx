import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { E59_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E59GoldenHeart({ onComplete, onShowToast }) {
  const [litIds, setLitIds] = useState([]);
  const [completedSent, setCompletedSent] = useState(false);
  const audioCtxRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        try {
          audioCtxRef.current.close();
        } catch {
          // Ignore
        }
      }
    };
  }, []);

  const playWarmChime = (freq) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.75);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch {
      // Ignore audio errors
    }
  };

  const handleLightCard = (card) => {
    triggerHaptic([14, 24]);
    playWarmChime(card.freq);

    if (litIds.includes(card.id)) return;
    const next = [...litIds, card.id];
    setLitIds(next);

    if (next.length === E59_DATA.cards.length && !completedSent) {
      setCompletedSent(true);
      window.setTimeout(() => {
        try {
          confetti({
            particleCount: 95,
            spread: 85,
            origin: { y: 0.6 },
            colors: ["#fde047", "#facc15", "#f9a8d4"],
          });
        } catch {
          // Ignore
        }
        logChoice({
          section: "E46 Golden Heart",
          action: "All 4 Starry Sketches Illuminated",
          detail: "Completed Category 5 Golden Heart Dedication",
        });
        onShowToast?.("💛 Golden Heart Dedication Unlocked!", "gold");
        onComplete?.("Illuminated all 4 Golden Heart starry sketch cards!");
      }, 450);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-7">
        <h2 className="font-cursive text-3xl text-[#fde047] sm:text-4xl">
          {E59_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E59_DATA.subtitle}
        </p>

        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#fde047]/40 bg-[#fde047]/10 px-3.5 py-1 text-xs font-bold text-[#fde047]">
          <Sparkles className="h-3.5 w-3.5" /> Illuminated: {litIds.length} / 4
        </div>

        {/* 4 Dark Starry Charcoal Cards */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {E59_DATA.cards.map((card) => {
            const isLit = litIds.includes(card.id);
            return (
              <m.button
                key={card.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => handleLightCard(card)}
                className={`cursor-pointer rounded-2xl border p-4 text-left ${
                  isLit
                    ? "border-[#fde047] bg-gradient-to-br from-[#2b1712] via-[#1c0b24] to-[#2e1e08] shadow-[0_0_26px_rgba(253,224,71,0.28)]"
                    : "border-white/15 bg-[#0c0612] hover:border-[#fde047]/45"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#fde047]">
                    {card.emoji} {card.title}
                  </span>
                  <span className="text-[10px] font-bold text-white/60">
                    {isLit ? "✨ Lit" : "Tap to Glow"}
                  </span>
                </div>

                {/* SVG Sketch */}
                <div className="mt-3 flex h-32 w-full items-center justify-center rounded-xl border border-white/10 bg-[#07030b]">
                  <svg viewBox="0 0 180 130" className="h-full w-full">
                    {card.svgPaths.map((d, pIdx) => (
                      <m.path
                        key={pIdx}
                        d={d}
                        fill="none"
                        stroke={isLit ? "#fde047" : "rgba(255,255,255,0.2)"}
                        strokeWidth={isLit ? 3.2 : 1.8}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0.18, opacity: 0.35 }}
                        animate={
                          isLit
                            ? { pathLength: 1, opacity: 1 }
                            : { pathLength: 0.25, opacity: 0.35 }
                        }
                        transition={{ duration: 0.95, ease: "easeInOut" }}
                      />
                    ))}
                  </svg>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#ffe7f3]">
                  "{card.caption}"
                </p>
              </m.button>
            );
          })}
        </div>

        {/* Heartfelt Closing Dedication */}
        {litIds.length === E59_DATA.cards.length && (
          <m.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 rounded-3xl border-2 border-[#fde047]/65 bg-gradient-to-br from-[#2d1330] via-[#1c0922] to-[#30200b] p-6 shadow-[0_0_40px_rgba(253,224,71,0.22)]"
          >
            <p className="font-cursive text-3xl text-[#fde047]">
              {E59_DATA.finaleTitle}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#fff5fb] sm:text-sm">
              {E59_DATA.finaleMessage}
            </p>
            {completedSent && (
              <p className="mt-3 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
                <CheckCircle2 className="h-4 w-4" /> Category 5 Complete! Mystery Haveli Cleared!
              </p>
            )}
          </m.div>
        )}
      </div>
    </div>
  );
}
