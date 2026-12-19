import { useMemo, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { WELCOME_DATA } from "./data";
import { SmartMediaImage, getMediaUrl } from "../../../utils/mediaHelper";
import { HapticTapWrapper, triggerHaptic } from "../../../engine/hapticsEngine";
import { logChoice } from "../../../engine/choiceLogger";

export default function Section02Welcome({
  onUnlockKey,
  onCompleteSection,
  previewMode = false,
}) {
  const [collectedOrder, setCollectedOrder] = useState([]);
  const [activeWishId, setActiveWishId] = useState(null);
  const [bgError, setBgError] = useState(false);
  const polaroidTapRef = useRef(0);

  const bgUrl = getMediaUrl(WELCOME_DATA.bgImage);

  const stardust = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: `${(i * 19 + 7) % 92}%`,
        top: `${(i * 23 + 11) % 86}%`,
        size: i % 3 === 0 ? 4 : 3,
        delay: (i % 6) * 0.65,
        duration: 3.8 + (i % 4) * 0.7,
      })),
    []
  );

  const handlePolaroidTap = () => {
    if (previewMode) return;
    const now = Date.now();
    if (now - polaroidTapRef.current < 450) {
      triggerHaptic([15, 25, 15]);
      onUnlockKey?.("key-09");
      polaroidTapRef.current = 0;
    } else {
      polaroidTapRef.current = now;
    }
  };

  const handleWishStarClick = (wish) => {
    if (previewMode) return;
    triggerHaptic(12);
    setActiveWishId((prev) => (prev === wish.id ? null : wish.id));
    if (!collectedOrder.includes(wish.id)) {
      const next = [...collectedOrder, wish.id];
      setCollectedOrder(next);
      logChoice({
        section: "02 Welcome",
        action: "Wish Star Collected",
        detail: `${wish.label}: ${wish.text}`,
      });
    }
  };

  const activeWish = WELCOME_DATA.wishes.find((w) => w.id === activeWishId);

  const handleStartJourney = () => {
    if (previewMode) return;
    triggerHaptic([20, 35, 20]);
    logChoice({
      section: "02 Welcome",
      action: "Surprise Opened",
      detail:
        collectedOrder.length > 0
          ? `Collected ${collectedOrder.length}/5 wish stars (${collectedOrder.join(" -> ")})`
          : "Opened Surprise directly from Welcome Hero",
      meta: { collectedOrder },
    });
    onCompleteSection?.(2, { advanceTo: 3 });
  };

  return (
    <section className="relative flex min-h-0 w-full flex-1 flex-col items-center justify-center overflow-hidden px-4 pt-16 pb-10 sm:pt-[76px] sm:pb-12">
      {/* Full-Bleed Photorealistic Scene OR Fallback Corner SVGs (never doubled) */}
      {!bgError ? (
        <img
          src={bgUrl}
          alt=""
          aria-hidden="true"
          onError={() => setBgError(true)}
          className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-cover object-bottom brightness-[0.86] contrast-[1.06] saturate-[1.08]"
        />
      ) : (
        <DreamyCornerDecorations />
      )}

      {/* Soft Subtle Dark Radial Glow ONLY Behind Center Column */}
      <div
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 48% 60% at 50% 48%, rgba(9, 2, 14, 0.8) 0%, rgba(12, 4, 18, 0.44) 55%, rgba(12, 4, 18, 0) 100%)",
        }}
        className="pointer-events-none absolute inset-0 z-[1]"
      />

      {/* Subtle Slow Floating Golden Stardust Sparkles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
      >
        {stardust.map((sp) => (
          <m.span
            key={sp.id}
            style={{
              left: sp.left,
              top: sp.top,
              width: sp.size,
              height: sp.size,
              backgroundColor: sp.id % 2 === 0 ? "#ffe066" : "#ffd6e6",
              boxShadow:
                sp.id % 2 === 0
                  ? "0 0 10px rgba(255, 224, 102, 0.85)"
                  : "0 0 10px rgba(255, 182, 213, 0.8)",
            }}
            animate={
              previewMode
                ? undefined
                : {
                    opacity: [0.15, 0.75, 0.15],
                    y: [0, -10, 0],
                    scale: [0.75, 1.2, 0.75],
                  }
            }
            transition={{
              duration: sp.duration,
              delay: sp.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute rounded-full"
          />
        ))}
      </div>

      {/* Centered Romantic Hero Stack */}
      <div className="relative z-10 flex w-full max-w-xl flex-col items-center text-center">
        {/* 1. Tilted Vintage Ivory-Blush Polaroid Card (toned down from stark white) */}
        <m.div
          initial={previewMode ? false : { opacity: 0, y: 14, rotate: -2.5 }}
          animate={{ opacity: 1, y: 0, rotate: -2.5 }}
          whileHover={previewMode ? undefined : { rotate: 0, scale: 1.02 }}
          transition={{ duration: 0.5 }}
          onClick={handlePolaroidTap}
          title="Double-tap for a secret ♡"
          className="w-[185px] cursor-pointer select-none rounded-[5px] border border-[#ff9ec7]/30 bg-[#eedce4] p-2.5 pb-7 shadow-[0_18px_50px_rgba(0,0,0,0.68),0_0_32px_rgba(244,114,182,0.24)] sm:w-[225px] sm:p-3 sm:pb-9"
        >
          <div className="aspect-[4/4.3] w-full overflow-hidden rounded-[2px] bg-[#16081a]">
            <SmartMediaImage
              relativePath={WELCOME_DATA.polaroidImage}
              alt="Khushi Ji Birthday Polaroid"
              required={true}
              className="h-full w-full object-cover"
              placeholderClassName="h-full w-full rounded-none border-0"
            />
          </div>
        </m.div>

        {/* 2. Glowing Two-Line Cursive Headline (rich rose-pink & warm gold) */}
        <div className="mt-3 flex flex-col items-center sm:mt-4">
          <h1 className="font-cursive bg-gradient-to-b from-[#ffc4de] via-[#ff84b5] to-[#e84c88] bg-clip-text text-[44px] font-bold leading-[1.08] text-transparent drop-shadow-[0_0_24px_rgba(255,100,165,0.62)] sm:text-[62px]">
            {WELCOME_DATA.heroMainTitle}
          </h1>
          <p className="font-cursive -mt-1 bg-gradient-to-b from-[#ffd4a3] via-[#ff9ec7] to-[#f4689c] bg-clip-text text-[46px] font-bold leading-[1.08] text-transparent drop-shadow-[0_0_24px_rgba(255,126,179,0.58)] sm:text-[66px]">
            {WELCOME_DATA.heroSubTitle}
          </p>
        </div>

        {/* 3. Glowing Deep Rose-Pink Pill CTA Button */}
        <HapticTapWrapper disabled={previewMode} onTap={handleStartJourney}>
          <m.button
            type="button"
            disabled={previewMode}
            whileHover={previewMode ? undefined : { scale: 1.03 }}
            whileTap={previewMode ? undefined : { scale: 0.97 }}
            animate={
              previewMode
                ? undefined
                : {
                    boxShadow: [
                      "0 0 22px rgba(236,72,153,0.42)",
                      "0 0 34px rgba(244,114,182,0.62)",
                      "0 0 22px rgba(236,72,153,0.42)",
                    ],
                  }
            }
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            className="mt-4 cursor-pointer rounded-full border border-[#ffd6e6]/30 bg-gradient-to-r from-[#d8487f] via-[#e2558d] to-[#d9725b] px-8 py-3 text-[15px] font-medium tracking-wide text-[#fff2f7] shadow-[0_0_26px_rgba(236,72,153,0.45)] sm:mt-5 sm:px-10 sm:py-3.5 sm:text-[17px]"
          >
            {WELCOME_DATA.ctaLabel}
          </m.button>
        </HapticTapWrapper>

        {/* 4. Minimal Translucent 5 ✦ Wish Stars Row + Soft Whisper */}
        <div className="mt-3.5 flex flex-col items-center gap-1.5 sm:mt-4">
          <div className="flex items-center justify-center gap-3">
            {WELCOME_DATA.wishes.map((wish, idx) => {
              const isCollected = collectedOrder.includes(wish.id);
              const isSelected = activeWishId === wish.id;
              return (
                <m.button
                  key={wish.id}
                  type="button"
                  aria-label={wish.label}
                  title={wish.label}
                  onClick={() => handleWishStarClick(wish)}
                  animate={
                    previewMode
                      ? undefined
                      : {
                          opacity: isSelected ? 1 : isCollected ? 0.92 : [0.55, 0.9, 0.55],
                          scale: isSelected ? 1.25 : 1,
                        }
                  }
                  transition={{
                    duration: 2.6 + idx * 0.25,
                    repeat: isSelected || isCollected ? 0 : Infinity,
                    ease: "easeInOut",
                  }}
                  whileTap={previewMode ? undefined : { scale: 0.85 }}
                  className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-sm focus:outline-none ${
                    isSelected
                      ? "text-[#ffe066] drop-shadow-[0_0_12px_rgba(255,224,102,0.95)]"
                      : isCollected
                        ? "text-[#ff9ec7] drop-shadow-[0_0_8px_rgba(255,126,179,0.85)]"
                        : "text-[#f9a8d4]/60 hover:text-[#ffe066]"
                  }`}
                >
                  ✦
                </m.button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {activeWish && (
              <m.p
                key={activeWish.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.2 }}
                className="max-w-sm px-2 text-[11px] font-light italic leading-snug text-[#f9c6dc] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-xs"
              >
                {activeWish.emoji} {activeWish.text}
              </m.p>
            )}
          </AnimatePresence>
        </div>

        {/* 5. Soft Closing Cursive Line */}
        <p className="mt-3 font-cursive text-[22px] text-[#f7b8d4]/90 drop-shadow-[0_0_14px_rgba(255,126,179,0.4)] sm:mt-4 sm:text-[28px]">
          {WELCOME_DATA.footerSignature}
        </p>
      </div>
    </section>
  );
}

/**
 * Rendered ONLY if public/media/main/02-welcome/welcome-bg-1.jpg fails to load.
 * Keeps fallback corner gift boxes, mason jar, and roses without ever overlapping the photo.
 */
function DreamyCornerDecorations() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <div
        style={{
          background:
            "radial-gradient(ellipse 85% 45% at 50% 100%, rgba(255,126,179,0.22) 0%, rgba(255,215,0,0.08) 45%, rgba(14,5,18,0) 78%)",
        }}
        className="absolute inset-x-0 bottom-0 h-56"
      />

      {/* Bottom-Left: Layered Gift Boxes & Warm Glowing Fairy-Light Mason Jar */}
      <svg
        viewBox="0 0 280 220"
        className="absolute -bottom-3 -left-4 h-44 w-56 opacity-90 sm:left-0 sm:h-52 sm:w-64"
        style={{
          maskImage: "linear-gradient(to top, black 78%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to top, black 78%, transparent 100%)",
        }}
      >
        <defs>
          <radialGradient id="jarHalo" cx="50%" cy="55%" r="55%">
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#ff7eb3" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#ff7eb3" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="giftBox1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5c1b47" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#26091e" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id="giftBox2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3d1233" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#1c0717" stopOpacity="0.88" />
          </linearGradient>
        </defs>

        <circle cx="172" cy="134" r="70" fill="url(#jarHalo)" />

        <rect
          x="22"
          y="132"
          width="70"
          height="66"
          rx="10"
          fill="url(#giftBox1)"
          stroke="#ff7eb3"
          strokeOpacity="0.45"
        />
        <rect
          x="18"
          y="121"
          width="78"
          height="15"
          rx="6"
          fill="#6e2153"
          fillOpacity="0.92"
        />
        <rect
          x="52"
          y="121"
          width="10"
          height="77"
          fill="#ff9ec7"
          fillOpacity="0.65"
        />
        <path
          d="M57 121 C41 103, 29 114, 49 121 C69 114, 73 103, 57 121 Z"
          fill="#fde047"
          fillOpacity="0.82"
        />

        <rect
          x="80"
          y="154"
          width="48"
          height="44"
          rx="8"
          fill="url(#giftBox2)"
          stroke="#ffe066"
          strokeOpacity="0.45"
        />
        <rect
          x="100"
          y="154"
          width="8"
          height="44"
          fill="#fde047"
          fillOpacity="0.6"
        />

        <rect
          x="140"
          y="92"
          width="62"
          height="92"
          rx="16"
          fill="rgba(255,215,0,0.1)"
          stroke="rgba(255,224,102,0.55)"
          strokeWidth="1.5"
        />
        <rect
          x="148"
          y="81"
          width="46"
          height="11"
          rx="5"
          fill="rgba(255,215,0,0.48)"
        />
        <path
          d="M171 149 C157 136, 151 124, 160 117 C166 113, 171 120, 171 120 C171 120, 176 113, 182 117 C191 124, 185 136, 171 149 Z"
          fill="#ff7eb3"
          opacity="0.92"
        />
        <circle cx="156" cy="110" r="2.2" fill="#ffe066" />
        <circle cx="186" cy="133" r="2.4" fill="#ffe066" />
        <circle cx="162" cy="162" r="2" fill="#ffe066" />
      </svg>

      {/* Bottom-Right: Dreamy Translucent Pink Rose Bouquet */}
      <svg
        viewBox="0 0 260 220"
        className="absolute -bottom-3 -right-4 h-44 w-52 opacity-90 sm:right-0 sm:h-52 sm:w-64"
        style={{
          maskImage: "linear-gradient(to top, black 78%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to top, black 78%, transparent 100%)",
        }}
      >
        <defs>
          <radialGradient id="roseHalo" cx="58%" cy="58%" r="55%">
            <stop offset="0%" stopColor="#ff7eb3" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#fde047" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#ff7eb3" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="bouquetWrap" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4c153d" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#1e0819" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        <circle cx="152" cy="138" r="88" fill="url(#roseHalo)" />

        <path
          d="M126 205 L90 128 L208 112 L185 208 Z"
          fill="url(#bouquetWrap)"
          stroke="#ff7eb3"
          strokeOpacity="0.35"
        />
        <path
          d="M131 169 Q155 156 177 171"
          stroke="#fde047"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />

        {[
          [120, 124, 23, "#ff7eb3"],
          [154, 108, 26, "#ff9ec7"],
          [184, 125, 22, "#f472b6"],
          [139, 142, 20, "#ffb6d5"],
          [171, 144, 19, "#ff7eb3"],
        ].map(([cx, cy, r, fill], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy} r={r + 5} fill={fill} fillOpacity="0.16" />
            <circle cx={cx} cy={cy} r={r} fill={fill} fillOpacity="0.86" />
            <circle
              cx={cx}
              cy={cy}
              r={r * 0.56}
              fill="#ffd9ec"
              fillOpacity="0.42"
            />
            <circle
              cx={cx}
              cy={cy}
              r={r * 0.25}
              fill="#fff5fb"
              fillOpacity="0.7"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
