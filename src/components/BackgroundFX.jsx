import { useEffect, useMemo, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { GLOBAL_CONFIG } from "../config/globalConfig";
import { audioEngine } from "../engine/audioEngine";
import { getMediaUrl } from "../utils/mediaHelper";

const STAR_STRINGS = [
  { id: 0, drop: 26, type: "star", size: 15 },
  { id: 1, drop: 44, type: "orb", size: 9 },
  { id: 2, drop: 62, type: "star", size: 18 }, // 3rd light -> Key #03
  { id: 3, drop: 34, type: "orb", size: 8 },
  { id: 4, drop: 54, type: "star", size: 14 },
  { id: 5, drop: 22, type: "orb", size: 7 },
  { id: 6, drop: 48, type: "star", size: 16 },
  { id: 7, drop: 30, type: "orb", size: 9 },
  { id: 8, drop: 58, type: "star", size: 15 },
  { id: 9, drop: 36, type: "orb", size: 8 },
  { id: 10, drop: 50, type: "star", size: 16 },
  { id: 11, drop: 24, type: "orb", size: 8 },
];

export function BackgroundFX({
  onUnlockKey,
  onShowToast,
  foundKeys = [],
  theme,
  overlayFooter = false,
}) {
  const [bassEnergy, setBassEnergy] = useState(0);
  const [bulb3Taps, setBulb3Taps] = useState(0);
  const [showGoldenButterfly, setShowGoldenButterfly] = useState(false);
  const [butterflyRunId, setButterflyRunId] = useState(0);
  const [isIdleSleepOpen, setIsIdleSleepOpen] = useState(false);
  const [ulluToastOpen, setUlluToastOpen] = useState(false);
  const idleTimerRef = useRef(null);

  const fairyGlowColor = theme?.fairyGlow || "#ffd700";
  const accentColor = theme?.accent || "#ff7eb3";

  const fairyDust = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 5) % 95}%`,
        top: `${(i * 29 + 9) % 90}%`,
        size: i % 3 === 0 ? 11 : 4 + (i % 3) * 2,
        isSparkStar: i % 3 === 0,
        delay: (i % 7) * 0.45,
        duration: 2.2 + (i % 5) * 0.55,
      })),
    []
  );

  const outlineHearts = useMemo(
    () => [
      { id: "h1", left: "10%", top: "24%", dur: 1.75, delay: 0.1 },
      { id: "h2", left: "86%", top: "22%", dur: 2.05, delay: 0.6 },
      { id: "h3", left: "18%", top: "74%", dur: 1.9, delay: 0.35 },
      { id: "h4", left: "78%", top: "68%", dur: 2.15, delay: 0.85 },
      { id: "h5", left: "52%", top: "18%", dur: 1.85, delay: 0.5 },
      { id: "h6", left: "34%", top: "82%", dur: 2.0, delay: 0.25 },
    ],
    []
  );

  useEffect(() => {
    return audioEngine.subscribeEnergy((energy) => {
      setBassEnergy(energy);
    });
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setButterflyRunId((c) => c + 1);
      setShowGoldenButterfly(true);
    }, GLOBAL_CONFIG.goldenButterflyIntervalMs);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isIdleSleepOpen) {
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      return undefined;
    }

    const resetIdleTimer = () => {
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = window.setTimeout(() => {
        setIsIdleSleepOpen(true);
      }, GLOBAL_CONFIG.inactivityDelayMs);
    };

    const events = ["pointerdown", "keydown", "scroll", "touchstart", "mousemove"];
    events.forEach((evt) =>
      window.addEventListener(evt, resetIdleTimer, { passive: true })
    );
    resetIdleTimer();

    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      events.forEach((evt) => window.removeEventListener(evt, resetIdleTimer));
    };
  }, [isIdleSleepOpen]);

  useEffect(() => {
    if (!isIdleSleepOpen) return undefined;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const blockedKeys = new Set([
      "Escape",
      " ",
      "Spacebar",
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "PageUp",
      "PageDown",
      "Home",
      "End",
    ]);

    const handleBlockedKeyDown = (e) => {
      if (blockedKeys.has(e.key)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handleBlockedScroll = (e) => {
      e.preventDefault();
    };

    window.addEventListener("keydown", handleBlockedKeyDown, { capture: true });
    window.addEventListener("wheel", handleBlockedScroll, { passive: false });
    window.addEventListener("touchmove", handleBlockedScroll, { passive: false });

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener("keydown", handleBlockedKeyDown, {
        capture: true,
      });
      window.removeEventListener("wheel", handleBlockedScroll);
      window.removeEventListener("touchmove", handleBlockedScroll);
    };
  }, [isIdleSleepOpen]);

  const handleLightTap = (index) => {
    if (index !== 2) return;
    const next = bulb3Taps + 1;
    setBulb3Taps(next);
    if (next >= 3) {
      setBulb3Taps(0);
      onUnlockKey?.("key-03");
    } else if (!foundKeys.includes("key-03")) {
      onShowToast?.(`✨ Hanging Star #3 twinkled! (${next}/3)`, "info");
    }
  };

  const handleGoldenButterflyTap = () => {
    setShowGoldenButterfly(false);
    onUnlockKey?.("key-02");
  };

  const handleFooterUlluTap = () => {
    setUlluToastOpen(true);
    window.setTimeout(() => setUlluToastOpen(false), 3200);
    onUnlockKey?.("key-06");
  };

  const handleSleepIconTap = () => {
    onUnlockKey?.("key-07");
  };

  const glowBoost = 0.78 + bassEnergy * 0.55;

  return (
    <>
      {/* Ambient Fairy Dust, Outline Hearts, Corner Butterflies & Bottom Haze */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Warm gold-pink ambient haze along bottom edge */}
        <div
          style={{
            background: `radial-gradient(ellipse 75% 30% at 50% 100%, color-mix(in srgb, ${accentColor} 22%, transparent), transparent 72%), radial-gradient(ellipse 55% 24% at 50% 100%, color-mix(in srgb, ${fairyGlowColor} 16%, transparent), transparent 75%)`,
          }}
          className="theme-surface-transition absolute inset-x-0 bottom-0 h-56"
        />

        {/* Twinkling Stars & Sparkles (chamak -> band -> chamak -> band) */}
        {fairyDust.map((sp) => {
          const starCol = sp.id % 2 === 0 ? fairyGlowColor : accentColor;
          return (
            <m.span
              key={sp.id}
              style={{
                left: sp.left,
                top: sp.top,
                width: sp.size,
                height: sp.size,
                filter: `drop-shadow(0 0 8px ${starCol})`,
              }}
              animate={{
                opacity: [0, 0.98, 0.04, 0.92, 0],
                scale: [0.35, 1.35, 0.25, 1.25, 0.35],
              }}
              transition={{
                duration: sp.duration,
                times: [0, 0.22, 0.5, 0.76, 1],
                delay: sp.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute inline-flex items-center justify-center"
            >
              {sp.isSparkStar ? (
                <svg
                  viewBox="0 0 24 24"
                  width={sp.size}
                  height={sp.size}
                  fill={starCol}
                >
                  <path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" />
                </svg>
              ) : (
                <span
                  style={{
                    backgroundColor: starCol,
                    boxShadow: `0 0 10px ${starCol}`,
                  }}
                  className="block h-full w-full rounded-full"
                />
              )}
            </m.span>
          );
        })}

        {/* Beating glowing hearts (dhadakne wale hearts) */}
        {outlineHearts.map((h) => (
          <m.span
            key={h.id}
            style={{
              left: h.left,
              top: h.top,
              color: accentColor,
              textShadow: `0 0 14px ${accentColor}`,
            }}
            animate={{
              opacity: [0.22, 0.85, 0.42, 0.94, 0.22],
              scale: [1, 1.38, 1.06, 1.48, 1],
            }}
            transition={{
              duration: h.dur,
              times: [0, 0.14, 0.28, 0.42, 1],
              delay: h.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute select-none text-base sm:text-lg"
          >
            ♡
          </m.span>
        ))}
      </div>

      {/* Top Hanging Star Fairy Lights (thin gold strings + 5-point gold stars + warm bokeh orbs) */}
      <div className="pointer-events-none fixed left-0 right-0 top-0 z-20 flex justify-center overflow-hidden">
        <div className="relative flex w-full max-w-7xl items-start justify-between px-3 sm:px-8">
          {STAR_STRINGS.map((item, idx) => {
            const isThird = idx === 2;
            const lightColor = idx % 4 === 1 ? accentColor : fairyGlowColor;
            return (
              <div key={item.id} className="flex flex-col items-center">
                {/* Delicate thin vertical gold string */}
                <div
                  style={{
                    height: `${item.drop}px`,
                    background: `linear-gradient(to bottom, rgba(255,215,0,0.18), ${fairyGlowColor})`,
                  }}
                  className="w-[1px] opacity-65"
                />
                <m.button
                  type="button"
                  aria-label={`Hanging fairy light ${idx + 1}`}
                  onClick={() => handleLightTap(idx)}
                  animate={{
                    opacity: [0.22, Math.min(1, 0.96 * glowBoost), 0.25, 1, 0.22],
                    scale: isThird
                      ? [0.92, 1.16 + bassEnergy * 0.25, 0.94, 1.14, 0.92]
                      : [0.88, 1.08 + bassEnergy * 0.16, 0.9, 1.06, 0.88],
                  }}
                  transition={{
                    duration: 2.1 + (idx % 4) * 0.45,
                    times: [0, 0.25, 0.5, 0.78, 1],
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  whileTap={{ scale: 1.35 }}
                  style={{
                    filter: `drop-shadow(0 0 ${isThird ? 12 : 8}px ${lightColor})`,
                  }}
                  className="pointer-events-auto -mt-0.5 cursor-pointer focus:outline-none"
                >
                  {item.type === "star" ? (
                    <svg
                      width={item.size}
                      height={item.size}
                      viewBox="0 0 24 24"
                      fill={lightColor}
                    >
                      <path d="M12 2.2l2.85 6.08 6.65.82-4.9 4.58 1.28 6.58L12 17.02l-5.88 3.24 1.28-6.58-4.9-4.58 6.65-.82L12 2.2z" />
                    </svg>
                  ) : (
                    <span
                      style={{
                        width: item.size,
                        height: item.size,
                        backgroundColor: lightColor,
                        boxShadow: `0 0 12px ${lightColor}`,
                      }}
                      className="block rounded-full"
                    />
                  )}
                </m.button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Golden Butterfly (Key #02) every 25s */}
      <AnimatePresence>
        {showGoldenButterfly && (
          <m.button
            key={butterflyRunId}
            type="button"
            aria-label="Catch Sunehri Titli"
            onClick={handleGoldenButterflyTap}
            initial={{ x: "-10vw", y: "35vh", opacity: 0, scale: 0.8 }}
            animate={{
              x: ["0vw", "35vw", "70vw", "105vw"],
              y: ["36vh", "22vh", "44vh", "24vh"],
              opacity: [0, 1, 1, 0],
              rotate: [-12, 14, -10, 12],
              scale: [0.95, 1.25, 1.05, 1.15],
            }}
            exit={{ opacity: 0, scale: 1.6 }}
            transition={{ duration: 7.5, ease: "easeInOut" }}
            onAnimationComplete={() => setShowGoldenButterfly(false)}
            className="fixed left-0 top-0 z-50 cursor-pointer select-none rounded-full bg-[#ffd700]/15 p-1.5 shadow-[0_0_26px_rgba(255,215,0,0.95)] ring-2 ring-[#ffe066]/70 backdrop-blur-sm"
          >
            <img
              src={getMediaUrl("00-global/butterfly-gold.webp")}
              alt="Sunehri Titli"
              draggable={false}
              className="h-11 w-11 object-contain"
            />
          </m.button>
        )}
      </AnimatePresence>

      {/* 35s Inactivity Full-Screen Freeze Lock Modal (Key #07 on 💤 tap) */}
      <AnimatePresence>
        {isIdleSleepOpen && (
          <m.div
            key="idle-sleep-lock-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Sleep Check Modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="fixed inset-0 z-[9990] flex touch-none select-none items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <m.div
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.94 }}
              transition={{ duration: 0.24 }}
              onClick={(e) => e.stopPropagation()}
              className="w-[92vw] max-w-[440px] rounded-2xl border-2 border-[#ffd700]/65 bg-[#1c0c24]/95 p-5 shadow-[0_0_38px_rgba(255,126,179,0.42),0_18px_46px_rgba(0,0,0,0.78)] backdrop-blur-xl sm:p-6"
            >
              <div className="flex items-start gap-4">
                <m.button
                  type="button"
                  aria-label="Sleepy Zzz icon"
                  onClick={handleSleepIconTap}
                  animate={{
                    boxShadow: [
                      "0 0 12px rgba(255,215,0,0.45)",
                      "0 0 26px rgba(255,126,179,0.75)",
                      "0 0 12px rgba(255,215,0,0.45)",
                    ],
                  }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                  whileTap={{ scale: 1.2 }}
                  className="flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-[#ffd700]/60 bg-[#ffd700]/15 text-3xl"
                >
                  💤
                </m.button>
                <div className="flex-1">
                  <p className="text-base font-medium leading-relaxed text-white sm:text-lg">
                    {GLOBAL_CONFIG.idleToastMessage}
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsIdleSleepOpen(false)}
                    className="mt-3 inline-flex cursor-pointer items-center rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#f472b6] px-4 py-2 text-sm font-semibold text-[#17061b] shadow-md hover:brightness-105"
                  >
                    Jaag rahi hoon! 👀
                  </button>
                </div>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Animated Footer Ullu Toast */}
      <AnimatePresence>
        {ulluToastOpen && (
          <m.div
            initial={{ opacity: 0, y: 18, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.9 }}
            className="fixed bottom-14 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#ffe066]/45 bg-[#220e2a]/95 px-4 py-2 text-xs font-medium text-[#ffe066] shadow-xl backdrop-blur-md"
          >
            🦉 Hoot Hoot! Ullu Ji ne dil se banaya hai yeh ♡
          </m.div>
        )}
      </AnimatePresence>

      {/* Subtle Bottom Footer Credit (Key #06) */}
      <footer
        className={
          overlayFooter
            ? "pointer-events-none relative z-20 -mt-10 bg-transparent py-2.5 text-center"
            : "relative z-10 mt-auto bg-transparent py-2.5 text-center"
        }
      >
        <m.button
          type="button"
          onClick={handleFooterUlluTap}
          whileTap={{ scale: 0.96 }}
          className="pointer-events-auto cursor-pointer rounded-full px-4 py-1 text-[11px] font-medium tracking-wide text-[#ffb6d5]/75 hover:text-[#ffe066]"
        >
          {GLOBAL_CONFIG.footerCredit}
        </m.button>
      </footer>
    </>
  );
}
