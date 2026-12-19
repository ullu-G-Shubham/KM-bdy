import { useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Eye, Sparkles, CheckCircle2 } from "lucide-react";
import { E35_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E35Perspective({ onComplete, onShowToast }) {
  const [stageIdx, setStageIdx] = useState(0);
  const [rotX, setRotX] = useState(42);
  const [rotY, setRotY] = useState(-48);
  const [solvedIds, setSolvedIds] = useState([]);

  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const curStage = E35_DATA.stages[stageIdx];

  const distDeg = Math.hypot(rotX - curStage.targetX, rotY - curStage.targetY);
  const alignmentPct = Math.max(0, Math.min(100, Math.round(100 - distDeg * 1.45)));
  const isAligned = alignmentPct >= 90;
  const isStageSolved = solvedIds.includes(curStage.id);

  const checkSolved = (rx, ry) => {
    const d = Math.hypot(rx - curStage.targetX, ry - curStage.targetY);
    const pct = Math.max(0, Math.min(100, Math.round(100 - d * 1.45)));
    if (pct >= 90 && !solvedIds.includes(curStage.id)) {
      triggerHaptic([18, 35, 18]);
      const next = [...solvedIds, curStage.id];
      setSolvedIds(next);
      try {
        confetti({ particleCount: 70, spread: 75, origin: { y: 0.6 } });
      } catch {
        // Ignore
      }
      logChoice({
        section: "E26 Perspective",
        action: `Illusion ${stageIdx + 1} Aligned`,
        detail: curStage.fullLine,
      });
      onShowToast?.(`👁️ Aligned: ${curStage.fullLine}`, "gold");

      if (next.length >= E35_DATA.stages.length) {
        onComplete?.("Solved all 3 Anamorphic 3D Perspective Illusions!");
      }
    }
  };

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;

    const nextY = Math.max(-75, Math.min(75, rotY + dx * 0.45));
    const nextX = Math.max(-75, Math.min(75, rotX - dy * 0.45));
    setRotX(nextX);
    setRotY(nextY);
    checkSolved(nextX, nextY);
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const relX = rotX - curStage.targetX;
  const relY = rotY - curStage.targetY;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="glass-plum rounded-3xl p-5 sm:p-6">
        {/* Stage Pills + Alignment Ring */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {E35_DATA.stages.map((st, idx) => {
              const done = solvedIds.includes(st.id);
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setStageIdx(idx);
                    setRotX(idx % 2 === 0 ? 45 : -42);
                    setRotY(idx % 2 === 0 ? -48 : 48);
                  }}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-bold ${
                    stageIdx === idx
                      ? "border-[#fde047] bg-[#fde047]/20 text-[#fde047]"
                      : done
                        ? "border-[#7ef7b8]/50 bg-[#123325] text-[#a5ffd0]"
                        : "border-white/15 bg-white/8 text-white/75"
                  }`}
                >
                  {done ? "✓ " : ""}Illusion #{idx + 1}
                </button>
              );
            })}
          </div>

          <span
            className={`rounded-full border px-3 py-1 text-xs font-bold ${
              isAligned || isStageSolved
                ? "border-[#fde047] bg-[#fde047]/20 text-[#fde047]"
                : "border-[#38bdf8]/40 bg-[#38bdf8]/12 text-[#bae6fd]"
            }`}
          >
            🎯 Angle Alignment: {isStageSolved ? 100 : alignmentPct}%
          </span>
        </div>

        {/* Pure CSS 3D Perspective Stage */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ perspective: "900px" }}
          className="relative flex h-72 w-full cursor-grab touch-none select-none items-center justify-center overflow-hidden rounded-2xl border border-[#c084fc]/35 bg-[radial-gradient(circle,#241033_0%,#080512_80%)] active:cursor-grabbing"
        >
          <div
            style={{
              transformStyle: "preserve-3d",
              transform: `rotateX(${isStageSolved ? 0 : relX}deg) rotateY(${isStageSolved ? 0 : relY}deg)`,
            }}
            className="flex flex-col items-center justify-center gap-2 text-center"
          >
            {curStage.words.map((w, i) => (
              <div
                key={i}
                style={{
                  transform: `translateZ(${isStageSolved || isAligned ? 0 : w.z * 2.2}px) scale(${isStageSolved || isAligned ? 1 : 1 - w.z * 0.004})`,
                  color: w.color,
                  textShadow: isStageSolved || isAligned ? `0 0 24px ${w.color}` : "none",
                }}
                className="text-2xl font-extrabold tracking-wider sm:text-4xl"
              >
                {w.text}
              </div>
            ))}
          </div>

          <p className="pointer-events-none absolute bottom-2.5 text-[10px] text-white/50">
            <Eye className="mr-1 inline h-3 w-3" /> Drag anywhere to rotate 3D
            angle until words align!
          </p>
        </div>

        {/* Accessibility Precision Sliders */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <div className="flex justify-between text-[11px] text-[#c084fc]">
              <span>Tilt X</span>
              <span>{Math.round(rotX)}°</span>
            </div>
            <input
              type="range"
              min={-75}
              max={75}
              value={Math.round(rotX)}
              onChange={(e) => {
                const v = Number(e.target.value);
                setRotX(v);
                checkSolved(v, rotY);
              }}
              className="w-full accent-[#c084fc]"
            />
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-[#38bdf8]">
              <span>Pan Y</span>
              <span>{Math.round(rotY)}°</span>
            </div>
            <input
              type="range"
              min={-75}
              max={75}
              value={Math.round(rotY)}
              onChange={(e) => {
                const v = Number(e.target.value);
                setRotY(v);
                checkSolved(rotX, v);
              }}
              className="w-full accent-[#38bdf8]"
            />
          </div>
        </div>

        {isStageSolved && (
          <m.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#fde047]/45 bg-black/35 px-4 py-3 text-xs"
          >
            <span className="font-bold text-[#fde047]">
              <Sparkles className="mr-1 inline h-3.5 w-3.5" />
              {curStage.fullLine}
            </span>
            {stageIdx + 1 < E35_DATA.stages.length ? (
              <button
                type="button"
                onClick={() => {
                  const nextIdx = stageIdx + 1;
                  setStageIdx(nextIdx);
                  setRotX(44);
                  setRotY(-46);
                }}
                className="cursor-pointer rounded-full bg-gradient-to-r from-[#c084fc] to-[#fde047] px-3.5 py-1.5 font-bold text-[#17061b]"
              >
                Next Illusion →
              </button>
            ) : (
              <span className="inline-flex items-center gap-1 font-bold text-[#7ef7b8]">
                <CheckCircle2 className="h-4 w-4" /> All 3 Solved!
              </span>
            )}
          </m.div>
        )}
      </div>
    </div>
  );
}
