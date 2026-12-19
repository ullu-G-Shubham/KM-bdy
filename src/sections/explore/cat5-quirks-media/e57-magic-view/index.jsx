import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { CheckCircle2, Sparkles } from "lucide-react";
import { E57_DATA } from "./data";
import { checkOptionalMediaExists, getMediaUrl } from "../../../../utils/mediaHelper";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

function BuiltInDreamLayer({ variant, sceneId }) {
  const isBefore = variant === "before";
  if (sceneId === "rose-magic") {
    return (
      <svg
        viewBox="0 0 600 400"
        className="h-full w-full"
        aria-label={isBefore ? "Monochrome Garden" : "Yellow Rose Garden"}
      >
        <defs>
          <linearGradient id="mvRoseAfter" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#31103a" />
            <stop offset="50%" stopColor="#701a52" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id="mvRoseBefore" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f111a" />
            <stop offset="100%" stopColor="#262938" />
          </linearGradient>
        </defs>
        <rect
          width="600"
          height="400"
          fill={isBefore ? "url(#mvRoseBefore)" : "url(#mvRoseAfter)"}
        />
        <circle
          cx="300"
          cy="170"
          r="95"
          fill={isBefore ? "#475569" : "#fde047"}
          opacity={isBefore ? "0.18" : "0.28"}
        />
        <text
          x="300"
          y="205"
          textAnchor="middle"
          fontSize="108"
          style={{ filter: isBefore ? "grayscale(100%) brightness(0.6)" : "none" }}
        >
          🌹
        </text>
        <text
          x="300"
          y="310"
          textAnchor="middle"
          fill={isBefore ? "#cbd5e1" : "#fef08a"}
          fontSize="24"
          fontWeight="bold"
        >
          {isBefore ? "Quiet Midnight Sketch" : "Blooming Yellow Rose Glow ✨"}
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 600 400"
      className="h-full w-full"
      aria-label={isBefore ? "Midnight Sketch" : "Ghibli Dreamscape"}
    >
      <defs>
        <linearGradient id="mvDreamAfter" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e0b36" />
          <stop offset="55%" stopColor="#be185d" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <linearGradient id="mvDreamBefore" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#090b10" />
          <stop offset="100%" stopColor="#272a34" />
        </linearGradient>
      </defs>
      <rect
        width="600"
        height="400"
        fill={isBefore ? "url(#mvDreamBefore)" : "url(#mvDreamAfter)"}
      />
      <circle
        cx="300"
        cy="170"
        r="74"
        fill={isBefore ? "#64748b" : "#fef08a"}
        opacity={isBefore ? "0.28" : "0.9"}
      />
      <path
        d="M0 295 Q160 225 300 278 T600 265 L600 400 L0 400 Z"
        fill={isBefore ? "#14161f" : "#210926"}
      />
      {!isBefore && (
        <text x="300" y="105" textAnchor="middle" fontSize="42">
          🦋 ✨ 💛
        </text>
      )}
      <text
        x="300"
        y="346"
        textAnchor="middle"
        fill={isBefore ? "#94a3b8" : "#fde047"}
        fontSize="22"
        fontWeight="bold"
      >
        {isBefore
          ? "Monochrome Midnight Sketch"
          : "Golden-Rose Ghibli Dreamscape"}
      </text>
    </svg>
  );
}

export default function E57MagicView({ onComplete, onShowToast }) {
  const frameRef = useRef(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [splitPct, setSplitPct] = useState(50);
  const [hitLeft, setHitLeft] = useState(false);
  const [hitRight, setHitRight] = useState(false);
  const [beforeExists, setBeforeExists] = useState(false);
  const [afterExists, setAfterExists] = useState(false);
  const [completedSent, setCompletedSent] = useState(false);

  const activeScene = E57_DATA.scenes[sceneIdx];

  useEffect(() => {
    let mounted = true;
    setBeforeExists(false);
    setAfterExists(false);
    if (activeScene.beforePath) {
      checkOptionalMediaExists(activeScene.beforePath).then((ok) => {
        if (mounted) setBeforeExists(ok);
      });
    }
    if (activeScene.afterPath) {
      checkOptionalMediaExists(activeScene.afterPath).then((ok) => {
        if (mounted) setAfterExists(ok);
      });
    }
    return () => {
      mounted = false;
    };
  }, [activeScene]);

  const updateSplit = (nextPct) => {
    const clamped = Math.max(2, Math.min(98, nextPct));
    setSplitPct(clamped);

    const nextLeft = hitLeft || clamped < 15;
    const nextRight = hitRight || clamped > 85;
    if (nextLeft !== hitLeft) setHitLeft(nextLeft);
    if (nextRight !== hitRight) setHitRight(nextRight);

    if (nextLeft && nextRight && !completedSent) {
      setCompletedSent(true);
      triggerHaptic([18, 35, 18]);
      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.65 },
          colors: ["#fde047", "#f472b6", "#fff"],
        });
      } catch {
        // Ignore
      }
      logChoice({
        section: "E44 Magic View",
        action: "Full Comparison Unlocked",
        detail: `Slid full Before/After curtain on ${activeScene.label}`,
      });
      onShowToast?.(activeScene.revealBadge, "gold");
      onComplete?.(`Explored Before/After Magic Curtain on ${activeScene.label}`);
    }
  };

  const handlePointerSlide = (e) => {
    if (e.buttons === 0 && e.pointerType === "mouse") return;
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    updateSplit(pct);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-6">
        <h2 className="font-cursive text-3xl text-[#fde047] sm:text-4xl">
          {E57_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E57_DATA.subtitle}
        </p>

        {/* Scene Switcher */}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {E57_DATA.scenes.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setSceneIdx(idx);
              }}
              className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-bold ${
                idx === sceneIdx
                  ? "border-[#fde047] bg-[#fde047] text-[#17061b]"
                  : "border-white/15 bg-white/8 text-white"
              }`}
            >
              {sc.label}
            </button>
          ))}
        </div>

        {/* Comparison Frame */}
        <div
          ref={frameRef}
          onPointerDown={handlePointerSlide}
          onPointerMove={handlePointerSlide}
          className="relative mx-auto mt-5 aspect-[3/2] w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-2xl border-2 border-[#fde047]/55 bg-[#0b0412] shadow-2xl"
        >
          {/* Base Layer: AFTER (Right) */}
          <div className="absolute inset-0">
            {afterExists && activeScene.afterPath ? (
              <img
                src={getMediaUrl(activeScene.afterPath)}
                alt={activeScene.afterTag}
                onError={() => setAfterExists(false)}
                className="h-full w-full object-cover"
              />
            ) : (
              <BuiltInDreamLayer variant="after" sceneId={activeScene.id} />
            )}
            <span className="absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-bold text-[#fde047]">
              {activeScene.afterTag}
            </span>
          </div>

          {/* Clipped Overlay Layer: BEFORE (Left) */}
          <div
            style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
            className="absolute inset-0"
          >
            {beforeExists && activeScene.beforePath ? (
              <img
                src={getMediaUrl(activeScene.beforePath)}
                alt={activeScene.beforeTag}
                onError={() => setBeforeExists(false)}
                className="h-full w-full object-cover"
              />
            ) : (
              <BuiltInDreamLayer variant="before" sceneId={activeScene.id} />
            )}
            <span className="absolute left-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-bold text-slate-200">
              {activeScene.beforeTag}
            </span>
          </div>

          {/* Vertical Divider Line + Draggable Knob */}
          <div
            style={{ left: `${splitPct}%` }}
            className="pointer-events-none absolute inset-y-0 -translate-x-1/2"
          >
            <div className="h-full w-0.5 bg-[#fde047] shadow-[0_0_14px_#fde047]" />
            <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#fde047] bg-[#1a0924] text-sm font-extrabold text-[#fde047] shadow-[0_0_20px_rgba(253,224,71,0.65)]">
              ↔
            </div>
          </div>
        </div>

        {/* Accessible Range Control */}
        <div className="mt-4">
          <input
            type="range"
            min={2}
            max={98}
            value={Math.round(splitPct)}
            onChange={(e) => updateSplit(Number(e.target.value))}
            aria-label="Before and After Slider"
            className="h-2 w-full cursor-pointer accent-[#fde047]"
          />
          <div className="mt-1 flex justify-between text-[11px] font-semibold text-[#ffd7eb]/80">
            <span>Left Extreme (&lt;15%): {hitLeft ? "✓" : "Pending"}</span>
            <span>{Math.round(splitPct)}%</span>
            <span>Right Extreme (&gt;85%): {hitRight ? "✓" : "Pending"}</span>
          </div>
        </div>

        {completedSent && (
          <m.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-2xl border border-[#fde047]/45 bg-[#1a0924] p-3"
          >
            <p className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-[#fde047]">
              <Sparkles className="h-4 w-4" /> {activeScene.revealBadge}
            </p>
            <p className="mt-1 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
              <CheckCircle2 className="h-4 w-4" /> Magic Curtain Completed!
            </p>
          </m.div>
        )}
      </div>
    </div>
  );
}
