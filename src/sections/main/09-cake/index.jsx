import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Wind, Sparkles, Utensils } from "lucide-react";
import { CAKE_DATA } from "./data";
import { audioEngine } from "../../../engine/audioEngine";
import { HapticTapWrapper, triggerHaptic } from "../../../engine/hapticsEngine";
import { logChoice } from "../../../engine/choiceLogger";

const CANDLE_COUNT = 5;

/**
 * Pure Web Audio API Happy Birthday chime melody (zero external files).
 */
function playBirthdayMelody(onComplete) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      onComplete?.();
      return;
    }
    const ctx = new AudioCtx();
    const notes = [
      [261.63, 0.25],
      [261.63, 0.25],
      [293.66, 0.45],
      [261.63, 0.45],
      [349.23, 0.45],
      [329.63, 0.75],
      [261.63, 0.25],
      [261.63, 0.25],
      [293.66, 0.45],
      [261.63, 0.45],
      [392.0, 0.45],
      [349.23, 0.85],
    ];

    let time = ctx.currentTime + 0.08;
    notes.forEach(([freq, dur]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.exponentialRampToValueAtTime(0.16, time + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + dur + 0.02);
      time += dur * 0.92;
    });

    const totalMs = Math.ceil((time - ctx.currentTime) * 1000) + 200;
    window.setTimeout(() => {
      ctx.close().catch(() => {});
      onComplete?.();
    }, totalMs);
  } catch {
    onComplete?.();
  }
}

export default function Section09Cake({
  onCompleteSection,
  isCompleted,
}) {
  const [stage, setStage] = useState("wish"); // "wish" | "candles" | "cut" | "sliced"
  const [wishText, setWishText] = useState("");
  const [litCandles, setLitCandles] = useState([true, true, true, true, true]);
  const [blowMethod, setBlowMethod] = useState("Tap");

  const [blowMeter, setBlowMeter] = useState(0);
  const [windTilt, setWindTilt] = useState(false);

  const holdIntervalRef = useRef(null);
  const meterRef = useRef(0);
  const bgPausedRef = useRef(false);
  const celebratedRef = useRef(false);

  const stopHoldWind = () => {
    if (holdIntervalRef.current) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    setWindTilt(false);
  };

  useEffect(() => {
    return () => {
      stopHoldWind();
      if (bgPausedRef.current) {
        bgPausedRef.current = false;
        audioEngine.resumeAfterVoice();
      }
    };
  }, []);

  const triggerStage3Celebration = (methodUsed) => {
    if (celebratedRef.current) return;
    celebratedRef.current = true;
    stopHoldWind();

    if (!bgPausedRef.current) {
      bgPausedRef.current = true;
      audioEngine.pauseForVoice();
    }

    triggerHaptic([30, 40, 30]);
    try {
      confetti({
        particleCount: 110,
        spread: 90,
        origin: { y: 0.58 },
        colors: ["#ff7eb3", "#ffd700", "#ffe066", "#7ef7b8", "#ffffff"],
      });
      window.setTimeout(() => {
        confetti({
          particleCount: 70,
          spread: 110,
          origin: { y: 0.48 },
        });
      }, 380);
    } catch {
      // Ignore confetti errors
    }

    setStage("cut");
    playBirthdayMelody(() => {
      if (bgPausedRef.current) {
        bgPausedRef.current = false;
        audioEngine.resumeAfterVoice();
      }
    });

    logChoice({
      section: "10 Cake",
      action: "Candles Extinguished",
      detail: `Method: ${methodUsed} | Wish: ${wishText.trim() || "(Secret kept in heart)"}`,
      meta: { methodUsed, wish: wishText.trim() },
    });
  };

  const extinguishCandleAt = (idx, methodUsed = "Tap") => {
    setBlowMethod(methodUsed);
    setLitCandles((prev) => {
      if (!prev[idx]) return prev;
      const next = [...prev];
      next[idx] = false;
      triggerHaptic(16);
      if (next.every((c) => !c)) {
        window.setTimeout(() => triggerStage3Celebration(methodUsed), 240);
      }
      return next;
    });
  };

  const handleBringCake = () => {
    triggerHaptic(18);
    celebratedRef.current = false;
    meterRef.current = 0;
    setBlowMeter(0);
    setLitCandles([true, true, true, true, true]);
    if (wishText.trim()) {
      logChoice({
        section: "10 Cake",
        action: "Birthday Wish Typed",
        detail: wishText.trim(),
      });
    }
    setStage("candles");
  };

  const handleStartHoldWind = () => {
    stopHoldWind();
    setWindTilt(true);
    setBlowMethod("Wind Hold");
    triggerHaptic(12);

    holdIntervalRef.current = window.setInterval(() => {
      const nextVal = Math.min(100, meterRef.current + 5);
      meterRef.current = nextVal;
      setBlowMeter(nextVal);

      // Extinguish 1 candle per ~20% wind charge
      const targetOutCount = Math.min(CANDLE_COUNT, Math.floor(nextVal / 20));
      setLitCandles((prev) => {
        const currentOutCount = prev.filter((c) => !c).length;
        if (targetOutCount <= currentOutCount) return prev;
        const next = [...prev];
        const nextIdx = next.findIndex((lit) => lit);
        if (nextIdx !== -1) {
          next[nextIdx] = false;
          triggerHaptic(18);
        }
        if (next.every((c) => !c)) {
          window.setTimeout(() => triggerStage3Celebration("Wind Hold"), 220);
        }
        return next;
      });

      if (nextVal >= 100) {
        stopHoldWind();
      }
    }, 65);
  };

  const handleBlowAllTap = () => {
    setBlowMethod("Tap");
    setLitCandles([false, false, false, false, false]);
    triggerStage3Celebration("Tap");
  };

  const handleCutCake = () => {
    triggerHaptic([25, 35, 25]);
    try {
      confetti({
        particleCount: 80,
        spread: 75,
        origin: { y: 0.62 },
        colors: ["#ffe066", "#ff7eb3", "#ffd700"],
      });
    } catch {
      // Ignore
    }
    setStage("sliced");
    logChoice({
      section: "10 Cake",
      action: "Cake Cut",
      detail: `Cut cake (${blowMethod} mode)`,
    });
    onCompleteSection?.(10, { advanceTo: null });
  };

  const litCount = litCandles.filter(Boolean).length;

  return (
    <div className="relative z-10 mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-9">
      <AnimatePresence mode="wait">
        {stage === "wish" && (
          <m.div
            key="wish"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="mx-auto max-w-xl px-2 py-4 text-center sm:p-6"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#ffd700]/45 bg-[#ffd700]/15 text-3xl shadow-[0_0_24px_rgba(255,215,0,0.3)]">
              🎂
            </div>
            <h2 className="font-cursive text-4xl text-[#ff8ec0] text-glow-rose sm:text-5xl">
              Make a Birthday Wish
            </h2>
            <p className="mt-2 text-sm font-medium text-[#ffe9f4] sm:text-base">
              {CAKE_DATA.wishPrompt}
            </p>

            <input
              type="text"
              value={wishText}
              onChange={(e) => setWishText(e.target.value)}
              placeholder={CAKE_DATA.wishPlaceholder}
              className="mt-5 w-full rounded-2xl border border-[#ff7eb3]/35 bg-black/35 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#ffd700] focus:outline-none"
            />

            <div className="mt-6">
              <HapticTapWrapper onTap={handleBringCake}>
                <button
                  type="button"
                  className="cursor-pointer rounded-2xl bg-gradient-to-r from-[#ff7eb3] via-[#ffd700] to-[#ffe066] px-7 py-3.5 text-sm font-bold text-[#17061b] shadow-lg"
                >
                  {CAKE_DATA.bringCakeBtn}
                </button>
              </HapticTapWrapper>
            </div>
          </m.div>
        )}

        {(stage === "candles" || stage === "cut" || stage === "sliced") && (
          <m.div
            key="cake-stage"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mx-auto max-w-xl px-2 py-3 text-center sm:p-5"
          >
            <h2 className="text-base font-bold text-[#ffe066] sm:text-lg">
              {CAKE_DATA.cakeTitle}
            </h2>
            <p className="mt-1 text-xs text-[#ffb6d5]">
              {stage === "candles"
                ? `Wind button dabaye rakho ya har candle par tap karke bujhao (${litCount}/${CANDLE_COUNT} baaki)`
                : stage === "cut"
                  ? "Candles bujh gayi! Ab cake kaatne ka waqt hai 🎉"
                  : CAKE_DATA.sliceMessage}
            </p>

            {/* Custom Layered KitKat + Yellow Rose Cake */}
            <div className="relative mx-auto mt-7 flex w-full max-w-[310px] flex-col items-center pt-6">
              {/* Animated Air Streaks when blowing */}
              {windTilt && stage === "candles" && (
                <m.div
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: [0.35, 0.95, 0.35], x: [0, 24, 0] }}
                  transition={{ duration: 0.45, repeat: Infinity }}
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 inset-x-0 z-20 flex justify-center gap-6 text-sm text-[#ffe066]"
                >
                  <span>〰️💨</span>
                  <span>〰️💨</span>
                </m.div>
              )}

              {/* 5 Flickering Candles */}
              <div className="z-10 flex items-end justify-center gap-4 sm:gap-5">
                {litCandles.map((isLit, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => extinguishCandleAt(idx, "Tap")}
                    aria-label={`Candle ${idx + 1}`}
                    className="group relative flex cursor-pointer flex-col items-center focus:outline-none"
                  >
                    {/* Flame or Puff Smoke */}
                    <div className="relative flex h-9 w-6 items-end justify-center">
                      {isLit ? (
                        <m.div
                          animate={{
                            scale: [1, 1.15, 0.95, 1.1],
                            rotate: windTilt ? [22, 34, 20] : [-4, 4, -3, 3],
                          }}
                          transition={{ duration: 0.4, repeat: Infinity }}
                          className="h-7 w-4 rounded-full bg-gradient-to-t from-[#ff7b00] via-[#ffd700] to-[#fff7cc] shadow-[0_0_22px_rgba(255,215,0,0.95)]"
                        />
                      ) : (
                        <m.span
                          initial={{ opacity: 0.9, y: 0, scale: 0.8 }}
                          animate={{ opacity: 0, y: -22, scale: 1.4 }}
                          transition={{ duration: 0.9 }}
                          className="text-sm text-white/60"
                        >
                          💨
                        </m.span>
                      )}
                    </div>

                    {/* Candle Body */}
                    <div
                      className={`h-11 w-3 rounded-t-sm border border-white/25 ${
                        idx % 2 === 0
                          ? "bg-gradient-to-b from-[#ff7eb3] to-[#d9468f]"
                          : "bg-gradient-to-b from-[#ffe066] to-[#e0a800]"
                      }`}
                    />
                  </button>
                ))}
              </div>

              {/* Cake Top Frosting + KitKat & Yellow Roses */}
              <div className="relative -mt-1 flex w-64 flex-col items-center">
                <div className="relative z-10 flex h-8 w-56 items-center justify-around rounded-t-2xl border-b-4 border-[#ffd700]/60 bg-gradient-to-r from-[#ff7eb3] via-[#ff9ec7] to-[#ff7eb3] px-3 shadow-md">
                  <span className="text-sm">💛</span>
                  <span className="rounded bg-[#5c2214] px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#ffd9c2]">
                    KitKat
                  </span>
                  <span className="text-sm">💛</span>
                  <span className="rounded bg-[#5c2214] px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#ffd9c2]">
                    KitKat
                  </span>
                  <span className="text-sm">💛</span>
                </div>

                {/* Middle Tier */}
                <m.div
                  animate={stage === "sliced" ? { x: -6, rotate: -1 } : { x: 0 }}
                  className="flex h-14 w-60 items-center justify-center gap-3 border-x border-[#ffd700]/40 bg-gradient-to-b from-[#4a183b] to-[#32102a] shadow-inner"
                >
                  <span className="text-xs text-[#ffe066]">✨ 💛 ✨</span>
                </m.div>

                {/* Base Tier */}
                <m.div
                  animate={stage === "sliced" ? { x: 6, rotate: 1 } : { x: 0 }}
                  className="flex h-16 w-68 items-center justify-around rounded-b-2xl border border-[#ffd700]/45 bg-gradient-to-b from-[#6e214d] to-[#3c112d] px-4 shadow-[0_14px_30px_rgba(0,0,0,0.6)]"
                >
                  <span className="text-base">🌹</span>
                  <span className="font-cursive text-2xl text-[#ffe066] text-glow-gold">
                    Khushi Ji
                  </span>
                  <span className="text-base">🌹</span>
                </m.div>

                {/* Golden Cake Stand */}
                <div className="mt-1 h-2.5 w-76 rounded-full bg-gradient-to-r from-[#ffd700]/40 via-[#ffe066] to-[#ffd700]/40 shadow-lg" />
              </div>
            </div>

            {/* Zero-Permission Wind Gust + Tap Blow Controls */}
            {stage === "candles" && (
              <div className="mt-6 space-y-4">
                <div className="mx-auto max-w-xs rounded-2xl border border-[#ffd700]/35 bg-black/35 p-3">
                  <div className="mb-1 flex justify-between text-[11px] font-semibold text-[#ffe066]">
                    <span>Wind Gust Meter 💨</span>
                    <span>{blowMeter}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                    <m.div
                      animate={{ width: `${blowMeter}%` }}
                      transition={{ duration: 0.08 }}
                      className="h-full rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#ffe066]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <m.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onPointerDown={handleStartHoldWind}
                    onPointerUp={stopHoldWind}
                    onPointerLeave={stopHoldWind}
                    onPointerCancel={stopHoldWind}
                    className="inline-flex cursor-pointer touch-none select-none items-center gap-2 rounded-2xl border border-[#ffd700]/60 bg-gradient-to-r from-[#ffe066]/20 to-[#ff7eb3]/20 px-4 py-2.5 text-xs font-bold text-[#ffe066] hover:bg-[#ffd700]/25"
                  >
                    <Wind className="h-4 w-4" /> {CAKE_DATA.holdBlowBtnLabel}
                  </m.button>

                  <button
                    type="button"
                    onClick={handleBlowAllTap}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-[#ff7eb3]/45 bg-[#ff7eb3]/15 px-4 py-2.5 text-xs font-bold text-[#ffd1e6] hover:bg-[#ff7eb3]/25"
                  >
                    <Wind className="h-4 w-4" /> {CAKE_DATA.blowAllBtnLabel}
                  </button>
                </div>
              </div>
            )}

            {/* Stage 3 Cut Cake CTA */}
            {stage === "cut" && (
              <div className="mt-6">
                <HapticTapWrapper onTap={handleCutCake}>
                  <button
                    type="button"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff7eb3] via-[#ffd700] to-[#ffe066] px-7 py-3.5 text-sm font-bold text-[#17061b] shadow-[0_10px_28px_rgba(255,215,0,0.45)]"
                  >
                    <Utensils className="h-4 w-4" />
                    <span>{CAKE_DATA.cutCakeBtnLabel}</span>
                  </button>
                </HapticTapWrapper>
              </div>
            )}

            {/* Stage 3 Sliced -> Proceed */}
            {stage === "sliced" && (
              <m.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-4"
              >
                <div className="mx-auto max-w-sm rounded-2xl border border-[#ffd700]/45 bg-black/35 p-3.5 text-sm font-semibold text-[#ffe066]">
                  🍰 {CAKE_DATA.sliceMessage}
                </div>
                <HapticTapWrapper
                  onTap={() => onCompleteSection?.(10, { advanceTo: 11 })}
                >
                  <button
                    type="button"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-6 py-3.5 text-sm font-bold text-[#17061b] shadow-lg"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{CAKE_DATA.nextBtnLabel}</span>
                  </button>
                </HapticTapWrapper>
              </m.div>
            )}
          </m.div>
        )}
      </AnimatePresence>

      {isCompleted && stage === "wish" && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => onCompleteSection?.(10, { advanceTo: 11 })}
            className="cursor-pointer text-xs font-semibold text-[#7ef7b8] underline underline-offset-4"
          >
            ✅ Completed — Seedhe Section 11 Letter par jaayein →
          </button>
        </div>
      )}
    </div>
  );
}
