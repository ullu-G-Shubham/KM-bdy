import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Hand, CheckCircle2 } from "lucide-react";
import { E54_DATA } from "./data";
import { checkOptionalMediaExists, getMediaUrl } from "../../../../utils/mediaHelper";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

function DarkroomArtworkFallback({ theme }) {
  if (theme === "sunset") {
    return (
      <svg
        viewBox="0 0 320 260"
        className="h-full w-full"
        aria-label="Golden Sunset Artwork"
      >
        <defs>
          <linearGradient id="drSunSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#31103a" />
            <stop offset="55%" stopColor="#c2416d" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
        </defs>
        <rect width="320" height="260" fill="url(#drSunSky)" />
        <circle cx="160" cy="148" r="46" fill="#fef08a" opacity="0.92" />
        <path
          d="M0 190 Q85 162 160 184 T320 176 L320 260 L0 260 Z"
          fill="#1b0721"
        />
        <text x="160" y="72" textAnchor="middle" fontSize="34">
          ✨🦋💛
        </text>
        <text
          x="160"
          y="232"
          textAnchor="middle"
          fill="#fde047"
          fontSize="16"
          fontWeight="bold"
        >
          SUNSET ARCHIVE #01
        </text>
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 320 260"
      className="h-full w-full"
      aria-label="Yellow Rose Artwork"
    >
      <defs>
        <radialGradient id="drRoseBg" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#4c1d4b" />
          <stop offset="100%" stopColor="#12061c" />
        </radialGradient>
      </defs>
      <rect width="320" height="260" fill="url(#drRoseBg)" />
      <circle cx="160" cy="118" r="64" fill="#fde047" opacity="0.16" />
      <text x="160" y="132" textAnchor="middle" fontSize="66">
        🌹
      </text>
      <text x="108" y="88" fontSize="22">
        💛
      </text>
      <text x="202" y="92" fontSize="22">
        ✨
      </text>
      <text
        x="160"
        y="222"
        textAnchor="middle"
        fill="#fde047"
        fontSize="16"
        fontWeight="bold"
      >
        YELLOW ROSE ARCHIVE #02
      </text>
    </svg>
  );
}

export default function E54Darkroom({ onComplete, onShowToast }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [progressMap, setProgressMap] = useState({ p1: 0, p2: 0 });
  const [photoExistsMap, setPhotoExistsMap] = useState({ p1: false, p2: false });
  const [completedSent, setCompletedSent] = useState(false);

  const lastDragRef = useRef({ x: 0, y: 0 });

  const activePolaroid = E54_DATA.polaroids[activeIdx];
  const progress = progressMap[activePolaroid.id] || 0;

  useEffect(() => {
    let mounted = true;
    E54_DATA.polaroids.forEach((p) => {
      checkOptionalMediaExists(p.photoPath).then((exists) => {
        if (mounted) {
          setPhotoExistsMap((prev) => ({ ...prev, [p.id]: exists }));
        }
      });
    });
    return () => {
      mounted = false;
    };
  }, []);

  const advanceDevelop = (amount = 14) => {
    setProgressMap((prev) => {
      const cur = prev[activePolaroid.id] || 0;
      if (cur >= 100) return prev;
      const nextVal = Math.min(100, cur + amount);
      const next = { ...prev, [activePolaroid.id]: nextVal };

      if (nextVal >= 100) {
        triggerHaptic([20, 40, 20]);
        try {
          confetti({
            particleCount: 55,
            spread: 65,
            origin: { y: 0.65 },
            colors: ["#fde047", "#f472b6", "#fb923c"],
          });
        } catch {
          // Ignore
        }
        onShowToast?.(`📸 ${activePolaroid.title} Developed!`, "gold");
        if (activePolaroid.id === "p1" && !completedSent) {
          setCompletedSent(true);
          logChoice({
            section: "E42 Darkroom",
            action: "Polaroid Developed",
            detail: `Developed ${activePolaroid.title}`,
          });
          onComplete?.(`Developed vintage ${activePolaroid.title} in Darkroom`);
        }
      } else if (nextVal % 20 < amount) {
        triggerHaptic(8);
      }

      return next;
    });
  };

  const handleRubMove = (e) => {
    if (progress >= 100) return;
    if (e.buttons === 0 && e.pointerType === "mouse") return;
    const dx = Math.abs(e.clientX - lastDragRef.current.x);
    const dy = Math.abs(e.clientY - lastDragRef.current.y);
    if (dx + dy > 26) {
      lastDragRef.current = { x: e.clientX, y: e.clientY };
      advanceDevelop(5);
    }
  };

  const opacityRatio = progress / 100;
  const blurPx = Math.max(0, Math.round((1 - opacityRatio) * 14));
  const sepiaPct = Math.max(0, Math.round((1 - opacityRatio) * 90));

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum relative overflow-hidden rounded-3xl border border-amber-500/30 bg-gradient-to-b from-[#25070e]/95 via-[#18050b]/95 to-[#0d0409] p-5 sm:p-7">
        {/* Amber-red safelight glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-80 -translate-x-1/2 rounded-full bg-amber-600/20 blur-3xl"
        />

        <h2 className="font-cursive text-3xl text-amber-300 sm:text-4xl">
          {E54_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-amber-100/80 sm:text-sm">
          {E54_DATA.subtitle}
        </p>

        {/* Polaroid Switcher */}
        <div className="mt-4 flex justify-center gap-2">
          {E54_DATA.polaroids.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                idx === activeIdx
                  ? "border-amber-300 bg-amber-400/20 text-amber-200"
                  : "border-white/15 bg-white/5 text-white/75"
              }`}
            >
              Polaroid #{idx + 1}{" "}
              {(progressMap[p.id] || 0) >= 100 ? "✓" : ""}
            </button>
          ))}
        </div>

        {/* Develop Progress */}
        <div className="mx-auto mt-4 max-w-xs">
          <div className="flex justify-between text-[11px] font-bold text-amber-200">
            <span>Develop Progress</span>
            <span className="font-mono">{progress}%</span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              style={{ width: `${progress}%` }}
              className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-300"
            />
          </div>
        </div>

        {/* Polaroid Frame */}
        <m.div
          onPointerDown={(e) => {
            lastDragRef.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerMove={handleRubMove}
          whileTap={{ rotate: [-1.5, 1.5, 0] }}
          className="polaroid-card mx-auto mt-5 w-full max-w-[290px] cursor-grab touch-none select-none rounded-2xl p-3.5 pb-6 text-[#27172b]"
        >
          <div className="relative aspect-[5/4] w-full overflow-hidden rounded-lg bg-[#0d080c]">
            <div
              style={{
                opacity: 0.08 + opacityRatio * 0.92,
                filter: `blur(${blurPx}px) sepia(${sepiaPct}%) brightness(${0.25 + opacityRatio * 0.75})`,
              }}
              className="h-full w-full"
            >
              {photoExistsMap[activePolaroid.id] ? (
                <img
                  src={getMediaUrl(activePolaroid.photoPath)}
                  alt={activePolaroid.title}
                  onError={() =>
                    setPhotoExistsMap((prev) => ({
                      ...prev,
                      [activePolaroid.id]: false,
                    }))
                  }
                  className="h-full w-full object-cover"
                />
              ) : (
                <DarkroomArtworkFallback theme={activePolaroid.theme} />
              )}
            </div>

            {progress < 100 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="rounded-full bg-black/60 px-3 py-1 text-[11px] font-bold text-amber-200">
                  Rub or Shake to Develop ({progress}%)
                </span>
              </div>
            )}
          </div>

          <p className="mt-3 text-xs font-bold text-[#3f1c3d]">
            {progress >= 100
              ? activePolaroid.note
              : "⏳ Chemical film developing..."}
          </p>
        </m.div>

        {/* Controls */}
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <m.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => advanceDevelop(18)}
            disabled={progress >= 100}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-rose-400 px-5 py-2.5 text-xs font-extrabold text-[#17061b] shadow-lg disabled:opacity-45"
          >
            <Hand className="h-4 w-4" /> 👋 Shake Polaroid
          </m.button>
        </div>

        {completedSent && (
          <p className="mt-3 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> Darkroom Polaroid Developed!
          </p>
        )}
      </div>
    </div>
  );
}
