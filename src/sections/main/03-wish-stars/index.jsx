import { useEffect, useMemo, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Sparkles, Star, X, ArrowRight } from "lucide-react";
import { WISH_STARS_DATA, WISH_STARS_STORAGE_KEY } from "./data";
import { triggerHaptic } from "../../../engine/hapticsEngine";
import { logChoice } from "../../../engine/choiceLogger";

function StarSvg({ color, glow, className = "h-12 w-12" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      style={{
        filter: `drop-shadow(0 0 12px ${glow})`,
      }}
      aria-hidden="true"
    >
      <path
        d="M32 5 L39.8 21.8 L58.2 24.1 L44.6 36.9 L48.1 55.2 L32 46.2 L15.9 55.2 L19.4 36.9 L5.8 24.1 L24.2 21.8 Z"
        fill={color}
        stroke="#fff7fc"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="5" fill="#ffffff" fillOpacity="0.35" />
    </svg>
  );
}

function playStarChime(pitchIndex = 0) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 587.33, 659.25, 783.99, 880];
    const freq = notes[pitchIndex % notes.length];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      freq * 1.5,
      ctx.currentTime + 0.16
    );
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.34);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 450);
  } catch {
    // Ignore Web Audio failures
  }
}

function loadSavedWishIds(validIds) {
  try {
    const raw = window.localStorage.getItem(WISH_STARS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed.filter((id) => validIds.has(id))));
  } catch {
    return [];
  }
}

export default function Section03WishStars({
  onCompleteSection,
  onShowToast,
  isCompleted,
}) {
  const validIdSet = useMemo(
    () => new Set(WISH_STARS_DATA.wishes.map((w) => w.id)),
    []
  );

  const [caughtIds, setCaughtIds] = useState(() => loadSavedWishIds(validIdSet));
  const [activePopWish, setActivePopWish] = useState(null);
  const completedNotifiedRef = useRef(isCompleted || false);

  const ambientDots = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 9) % 94}%`,
        top: `${(i * 23 + 7) % 92}%`,
        size: i % 4 === 0 ? 3.5 : 2,
        delay: (i % 6) * 0.55,
        duration: 2.8 + (i % 4) * 0.7,
      })),
    []
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        WISH_STARS_STORAGE_KEY,
        JSON.stringify(caughtIds)
      );
    } catch {
      // Ignore storage errors
    }
  }, [caughtIds]);

  const floatingWishes = useMemo(
    () => WISH_STARS_DATA.wishes.filter((w) => !caughtIds.includes(w.id)),
    [caughtIds]
  );

  const collectedWishes = useMemo(
    () =>
      caughtIds
        .map((id) => WISH_STARS_DATA.wishes.find((w) => w.id === id))
        .filter(Boolean),
    [caughtIds]
  );

  const allCaught = caughtIds.length >= WISH_STARS_DATA.wishes.length;

  useEffect(() => {
    if (allCaught && !completedNotifiedRef.current) {
      completedNotifiedRef.current = true;
      onCompleteSection?.(3, { advanceTo: null });
    }
  }, [allCaught, onCompleteSection]);

  const handleCatchStar = (wish) => {
    if (caughtIds.includes(wish.id)) return;
    const nextIdx = caughtIds.length;
    triggerHaptic([16, 26, 16]);
    playStarChime(nextIdx);

    try {
      confetti({
        particleCount: 38,
        spread: 62,
        origin: { y: 0.55 },
        colors: [wish.starColor, "#ffd700", "#ffffff"],
      });
    } catch {
      // Ignore confetti errors
    }

    const nextIds = [...caughtIds, wish.id];
    setCaughtIds(nextIds);
    setActivePopWish(wish);

    logChoice({
      section: "03 Wish Stars",
      action: "Birthday Star Caught",
      detail: `${wish.label}: ${wish.text}`,
      meta: { totalCaught: nextIds.length },
    });

    if (nextIds.length === WISH_STARS_DATA.wishes.length) {
      onShowToast?.("✨ Saare 5 Birthday Stars Collect Ho Gaye!", "gold");
    }
  };

  const handleContinue = () => {
    triggerHaptic([18, 30, 18]);
    onCompleteSection?.(3, { advanceTo: 4 });
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
      {/* Header */}
      <div className="mb-5 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffd700]/40 bg-[#ffd700]/10 px-3.5 py-1 text-xs font-semibold text-[#ffe066]">
          <Star className="h-3.5 w-3.5 fill-[#ffe066]" />
          <span>{WISH_STARS_DATA.badge}</span>
          <span className="ml-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white">
            {caughtIds.length}/{WISH_STARS_DATA.wishes.length}
          </span>
        </span>
        <h1 className="font-cursive mt-2.5 text-4xl font-bold text-[#ff9ec7] drop-shadow-[0_0_16px_rgba(255,126,179,0.45)] sm:text-5xl">
          {WISH_STARS_DATA.heading}
        </h1>
        <p className="mx-auto mt-1.5 max-w-2xl text-xs text-[#f6d5e7]/85 sm:text-sm">
          {WISH_STARS_DATA.subheading}
        </p>
      </div>

      {/* Main 2-Column Interactive Layout: Floating Sky + Side Collected Tray */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_370px] lg:items-start lg:gap-5">
        {/* Left: Open Floating Colored Stars Arena (Zero Outer Box) */}
        <div className="relative min-h-[340px] p-1 sm:min-h-[450px] sm:p-3">
          {/* Ambient Twinkling Sky Dots */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {ambientDots.map((dot) => (
              <m.span
                key={dot.id}
                style={{
                  left: dot.left,
                  top: dot.top,
                  width: dot.size,
                  height: dot.size,
                }}
                animate={{ opacity: [0.15, 0.85, 0.15], scale: [0.8, 1.3, 0.8] }}
                transition={{
                  duration: dot.duration,
                  delay: dot.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute rounded-full bg-[#ffe8f6]"
              />
            ))}
          </div>

          {/* Sky Hint Strip */}
          {!allCaught && (
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3 py-1 text-[11px] font-medium text-[#ffe6f3]">
                <Sparkles className="h-3.5 w-3.5 text-[#ffe066]" />
                <span>{WISH_STARS_DATA.skyHint}</span>
              </span>
              <span className="rounded-full border border-[#ff7eb3]/35 bg-[#ff7eb3]/15 px-2.5 py-1 text-[11px] font-bold text-[#ffb6d5]">
                {floatingWishes.length} left
              </span>
            </div>
          )}

          {/* Floating Stars */}
          <div className="relative z-10 mt-2 h-[290px] w-full sm:h-[370px]">
            <AnimatePresence>
              {floatingWishes.map((wish) => (
                <m.button
                  key={wish.id}
                  type="button"
                  onClick={() => handleCatchStar(wish)}
                  style={{
                    left: `${wish.startX}%`,
                    top: `${wish.startY}%`,
                  }}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{
                    opacity: 1,
                    scale: [1, 1.07, 0.97, 1],
                    x: [0, wish.driftX, -wish.driftX * 0.65, 0],
                    y: [0, wish.driftY, -wish.driftY * 0.65, 0],
                    rotate: [-5, 6, -4, -5],
                  }}
                  exit={{
                    opacity: 0,
                    scale: 1.55,
                    rotate: 35,
                    transition: { duration: 0.3 },
                  }}
                  transition={{
                    duration: wish.duration,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  whileHover={{ scale: 1.16 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label={`Catch ${wish.label}`}
                  className="group absolute flex cursor-pointer select-none flex-col items-center gap-1 focus:outline-none"
                >
                  <div className="relative flex items-center justify-center">
                    <StarSvg
                      color={wish.starColor}
                      glow={wish.glowColor}
                      className="h-14 w-14 sm:h-16 sm:w-16"
                    />
                    <span className="pointer-events-none absolute text-lg sm:text-xl">
                      {wish.emoji}
                    </span>
                  </div>
                  <span
                    style={{
                      borderColor: wish.starColor,
                      color: "#fff8fc",
                      boxShadow: `0 0 12px ${wish.glowColor}`,
                    }}
                    className="rounded-full border bg-black/70 px-2.5 py-0.5 text-[10px] font-bold tracking-wide sm:text-[11px]"
                  >
                    {wish.label}
                  </span>
                </m.button>
              ))}
            </AnimatePresence>

            {/* All Caught Celebration Inside Sky */}
            {allCaught && !activePopWish && (
              <m.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex h-full flex-col items-center justify-center px-4 text-center"
              >
                <div className="mb-3 flex items-center justify-center gap-2">
                  {WISH_STARS_DATA.wishes.map((w) => (
                    <StarSvg
                      key={w.id}
                      color={w.starColor}
                      glow={w.glowColor}
                      className="h-8 w-8 sm:h-9 sm:w-9"
                    />
                  ))}
                </div>
                <h2 className="text-lg font-bold text-[#ffe066] sm:text-xl">
                  {WISH_STARS_DATA.allCaughtTitle}
                </h2>
                <p className="mt-1.5 max-w-md text-xs text-[#f6d5e7]/85 sm:text-sm">
                  {WISH_STARS_DATA.allCaughtSubtitle}
                </p>
                <button
                  type="button"
                  onClick={handleContinue}
                  className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#ff7eb3] via-[#f472b6] to-[#ffd700] px-6 py-3 text-sm font-bold text-[#18071c] shadow-[0_0_26px_rgba(255,126,179,0.5)] hover:brightness-105"
                >
                  <span>{WISH_STARS_DATA.continueBtnLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </m.div>
            )}
          </div>

          {/* Popped Wish Message Card Overlay */}
          <AnimatePresence>
            {activePopWish && (
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActivePopWish(null)}
                className="absolute inset-0 z-20 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
              >
                <m.div
                  initial={{ opacity: 0, scale: 0.86, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 8 }}
                  transition={{ duration: 0.24 }}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    borderColor: activePopWish.starColor,
                    boxShadow: `0 0 38px ${activePopWish.glowColor}`,
                  }}
                  className="relative w-full max-w-md rounded-3xl border-2 bg-[#160822]/96 p-5 text-center sm:p-6"
                >
                  <button
                    type="button"
                    aria-label="Close wish message"
                    onClick={() => setActivePopWish(null)}
                    className="absolute right-3.5 top-3.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/80 hover:bg-white/20"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <div className="mx-auto flex items-center justify-center">
                    <div className="relative flex items-center justify-center">
                      <StarSvg
                        color={activePopWish.starColor}
                        glow={activePopWish.glowColor}
                        className="h-16 w-16"
                      />
                      <span className="absolute text-2xl">
                        {activePopWish.emoji}
                      </span>
                    </div>
                  </div>

                  <p
                    style={{ color: activePopWish.starColor }}
                    className="mt-2 text-xs font-extrabold uppercase tracking-widest"
                  >
                    {activePopWish.emoji} {activePopWish.label} Unlocked
                  </p>

                  <p className="mt-2.5 text-base font-semibold leading-relaxed text-white sm:text-lg">
                    {activePopWish.text}
                  </p>

                  <p className="mt-3 text-[11px] text-[#f6d5e7]/75">
                    Saved to side tray — kabhi bhi dobara padh sakti ho ✨
                  </p>

                  <button
                    type="button"
                    onClick={() => setActivePopWish(null)}
                    style={{
                      backgroundColor: activePopWish.starColor,
                    }}
                    className="mt-4 cursor-pointer rounded-full px-5 py-2 text-xs font-bold text-[#140519] shadow-md hover:brightness-105"
                  >
                    {allCaught ? "Awesome! ✨" : "Next Star Pakdo 🌟"}
                  </button>
                </m.div>
              </m.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Side Panel: Open Airy Collected Wishes Tray */}
        <aside className="pt-2 lg:border-l lg:border-white/10 lg:pl-6">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <h2 className="text-sm font-bold text-[#ffe066] sm:text-base">
                🌟 {WISH_STARS_DATA.sideTitle}
              </h2>
              <p className="mt-0.5 text-[11px] leading-snug text-[#f6d5e7]/75">
                {WISH_STARS_DATA.sideSubtitle}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-[#ffd700]/15 px-2.5 py-1 text-xs font-extrabold text-[#ffe066]">
              {caughtIds.length}/{WISH_STARS_DATA.wishes.length}
            </span>
          </div>

          <div className="mt-3 space-y-2">
            {collectedWishes.length === 0 ? (
              <p className="px-2 py-5 text-center text-xs text-white/55">
                {WISH_STARS_DATA.emptySideText}
              </p>
            ) : (
              <AnimatePresence initial={false}>
                {collectedWishes.map((wish) => {
                  const isPopped = activePopWish?.id === wish.id;
                  return (
                    <m.button
                      key={wish.id}
                      type="button"
                      initial={{ opacity: 0, x: 16, scale: 0.96 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      onClick={() => {
                        triggerHaptic(10);
                        setActivePopWish(wish);
                      }}
                      style={{
                        borderLeftColor: wish.starColor,
                        boxShadow: isPopped
                          ? `0 0 18px ${wish.glowColor}`
                          : "none",
                      }}
                      className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl border-l-2 bg-white/[0.04] px-3 py-2.5 text-left hover:bg-white/[0.08]"
                    >
                      <div className="relative mt-0.5 flex shrink-0 items-center justify-center">
                        <StarSvg
                          color={wish.starColor}
                          glow={wish.glowColor}
                          className="h-8 w-8"
                        />
                        <span className="absolute text-xs">{wish.emoji}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            style={{ color: wish.starColor }}
                            className="text-[11px] font-bold uppercase tracking-wider"
                          >
                            {wish.label}
                          </span>
                          <span className="text-[10px] text-white/45">
                            Tap to pop ✨
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#fff2fa]">
                          {wish.text}
                        </p>
                      </div>
                    </m.button>
                  );
                })}
              </AnimatePresence>
            )}
          </div>

          {allCaught && (
            <m.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 border-t border-white/10 pt-3.5"
            >
              <button
                type="button"
                onClick={handleContinue}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-4 py-3 text-xs font-bold text-[#18071c] shadow-lg hover:brightness-105 sm:text-sm"
              >
                <span>{WISH_STARS_DATA.continueBtnLabel}</span>
              </button>
            </m.div>
          )}
        </aside>
      </div>

      {isCompleted && !allCaught && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={handleContinue}
            className="cursor-pointer text-xs font-semibold text-[#7ef7b8] underline underline-offset-4"
          >
            {WISH_STARS_DATA.skipCompletedLabel}
          </button>
        </div>
      )}
    </div>
  );
}
