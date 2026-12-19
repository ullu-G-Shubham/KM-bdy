import { useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Flashlight, CheckCircle2 } from "lucide-react";
import { E33_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E33UvRoom({ onComplete, onUnlockKey, onShowToast }) {
  const [activePlaqueIdx, setActivePlaqueIdx] = useState(0);
  const [uncoveredIds, setUncoveredIds] = useState([]);
  const [favTruth, setFavTruth] = useState("");
  const [completedSent, setCompletedSent] = useState(false);

  const stageRef = useRef(null);
  const plaqueZoneRef = useRef(null);
  const uncoveredRef = useRef([]);

  const curPlaque = E33_DATA.plaques[activePlaqueIdx];

  const markPlaqueUncovered = (plaqueId) => {
    if (uncoveredRef.current.includes(plaqueId)) return;
    const next = [...uncoveredRef.current, plaqueId];
    uncoveredRef.current = next;
    setUncoveredIds(next);
    triggerHaptic(14);
    logChoice({
      section: "E25 UV Room",
      action: "UV Truth Revealed",
      detail: plaqueId,
    });

    if (next.length >= E33_DATA.plaques.length && !completedSent) {
      setCompletedSent(true);
      onShowToast?.("🔦 All 4 UV Truths Uncovered! ✨", "gold");
      onComplete?.("Uncovered all 4 UV Blacklight Truths");
    }
  };

  const updateTorchCoords = (clientX, clientY) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    // Direct DOM CSS custom property updates — zero React re-renders per pointer move!
    stage.style.setProperty("--csr-x", `${x}px`);
    stage.style.setProperty("--csr-y", `${y}px`);

    // Check if spotlight hovers over secret plaque zone
    if (plaqueZoneRef.current) {
      const zRect = plaqueZoneRef.current.getBoundingClientRect();
      if (
        clientX >= zRect.left - 35 &&
        clientX <= zRect.right + 35 &&
        clientY >= zRect.top - 35 &&
        clientY <= zRect.bottom + 35
      ) {
        markPlaqueUncovered(E33_DATA.plaques[activePlaqueIdx].id);
      }
    }
  };

  const handlePointerMove = (e) => {
    updateTorchCoords(e.clientX, e.clientY);
  };

  const handleUnlockUvKey = (e) => {
    e.stopPropagation();
    triggerHaptic([20, 35, 20]);
    try {
      confetti({
        particleCount: 65,
        spread: 75,
        origin: { y: 0.7 },
        colors: ["#c084fc", "#fde047", "#38bdf8"],
      });
    } catch {
      // Ignore
    }
    onUnlockKey?.("key-18");
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="glass-plum rounded-3xl p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 text-[#c084fc]">
            <Flashlight className="h-4 w-4" /> Drag/Move Torch Across Dark Room
          </span>
          <span className="text-[#fde047]">
            {uncoveredIds.length} / 4 Truths Uncovered
          </span>
        </div>

        {/* 4 Switchable Mystery Plaques */}
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          {E33_DATA.plaques.map((pl, idx) => {
            const done = uncoveredIds.includes(pl.id);
            return (
              <button
                key={pl.id}
                type="button"
                onClick={() => setActivePlaqueIdx(idx)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-bold ${
                  activePlaqueIdx === idx
                    ? "border-[#c084fc] bg-[#c084fc]/25 text-[#f3e8ff]"
                    : done
                      ? "border-[#7ef7b8]/50 bg-[#123325] text-[#a5ffd0]"
                      : "border-white/15 bg-white/8 text-white/75"
                }`}
              >
                {done ? "✓ " : ""}Plaque #{idx + 1}
              </button>
            );
          })}
        </div>

        {/* Dark UV Stage with CSS Mask Spotlight */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerMove}
          onPointerMove={handlePointerMove}
          style={{ "--csr-x": "50%", "--csr-y": "42%" }}
          className="relative h-80 w-full touch-none select-none overflow-hidden rounded-2xl border border-[#c084fc]/35 bg-[#05030a] p-6"
        >
          {/* Dim Normal Light Layer */}
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="text-[11px] uppercase tracking-widest text-white/30">
              Normal Light Plaque #{activePlaqueIdx + 1}
            </p>
            <h3 className="mt-2 text-base font-bold text-white/50 sm:text-xl">
              &ldquo;{curPlaque.dim}&rdquo;
            </h3>
            <p className="mt-20 text-[10px] text-white/25">
              Sweep UV Blacklight below to reveal hidden truth... (Also check dark
              corners 👀)
            </p>
          </div>

          {/* UV Blacklight Masked Reveal Layer */}
          <div
            style={{
              WebkitMaskImage:
                "radial-gradient(circle 115px at var(--csr-x) var(--csr-y), #000 55%, transparent 100%)",
              maskImage:
                "radial-gradient(circle 115px at var(--csr-x) var(--csr-y), #000 55%, transparent 100%)",
              background:
                "radial-gradient(circle 125px at var(--csr-x) var(--csr-y), rgba(168, 85, 247, 0.25), rgba(12, 5, 24, 0.95))",
            }}
            className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center"
          >
            <div
              ref={plaqueZoneRef}
              className="rounded-2xl border border-[#fde047]/65 bg-[#1b092e]/85 px-5 py-4 shadow-[0_0_28px_rgba(192,132,252,0.65)]"
            >
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#c084fc]">
                🔦 UV Secret Ink Revealed
              </p>
              <p className="mt-1 text-base font-extrabold text-[#fde047] sm:text-lg">
                {curPlaque.secret}
              </p>
            </div>

            {/* Hidden Key #18 in bottom-left dark corner (only visible/clickable under UV light!) */}
            <m.button
              type="button"
              onClick={handleUnlockUvKey}
              whileTap={{ scale: 1.3 }}
              className="absolute bottom-3 left-3 cursor-pointer rounded-full border border-[#fde047] bg-[#2a123d] px-3 py-1.5 text-lg shadow-[0_0_22px_#fde047]"
              title="Invisible UV Key!"
            >
              🗝️
            </m.button>
          </div>
        </div>

        {/* Favourite truth selector after uncovering */}
        {uncoveredIds.includes(curPlaque.id) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setFavTruth(curPlaque.secret);
                logChoice({
                  section: "E25 UV Room",
                  action: "Favourite Truth",
                  detail: curPlaque.secret,
                });
                onShowToast?.("💛 Marked as Favourite UV Truth!", "gold");
              }}
              className="cursor-pointer rounded-full border border-[#fde047]/45 bg-[#fde047]/15 px-3.5 py-1.5 font-bold text-[#fde047]"
            >
              {favTruth === curPlaque.secret
                ? "★ Favourite Truth Saved"
                : "♡ Mark This Truth Favourite"}
            </button>

            {completedSent && (
              <span className="inline-flex items-center gap-1 font-bold text-[#7ef7b8]">
                <CheckCircle2 className="h-4 w-4" /> UV Room Complete!
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
