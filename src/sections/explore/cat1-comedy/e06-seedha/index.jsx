import { useState } from "react";
import { m } from "motion/react";
import { Waves, CheckCircle2 } from "lucide-react";
import { E06_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E06Seedha({ onComplete, onShowToast }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [morphedStraight, setMorphedStraight] = useState(false);
  const [choices, setChoices] = useState([]);
  const [done, setDone] = useState(false);

  const cur = E06_DATA.rounds[roundIdx];
  const depthLabel = E06_DATA.depths[roundIdx] || E06_DATA.depths[4];
  const depthPct = Math.round(((roundIdx + 1) / E06_DATA.rounds.length) * 100);

  const advance = (pickedText) => {
    triggerHaptic(15);
    const next = [...choices, pickedText];
    setChoices(next);
    logChoice({
      section: "E06 Seedha?",
      action: `Round ${roundIdx + 1}`,
      detail: `${cur.q} -> "${pickedText}"`,
    });

    if (roundIdx + 1 < E06_DATA.rounds.length) {
      setRoundIdx((i) => i + 1);
      setMorphedStraight(false);
    } else {
      setDone(true);
      onComplete?.(`Awarded: ${E06_DATA.badge}`);
    }
  };

  const handleStraightTap = () => {
    if (!morphedStraight) {
      triggerHaptic([20, 25]);
      setMorphedStraight(true);
      onShowToast?.(
        "Seedha jawab reject ho gaya! Ghuma-fira ke bolo 🌀😜",
        "warn"
      );
    } else {
      advance("Arey matlab aisa bhi nahi ki...");
    }
  };

  if (done) {
    return (
      <m.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-plum mx-auto max-w-xl rounded-3xl p-7 text-center"
      >
        <CheckCircle2 className="mx-auto h-12 w-12 text-[#7ef7b8]" />
        <p className="mt-3 text-xs font-bold uppercase tracking-widest text-[#7dd3fc]">
          Depth Reached: 11,000m Mariana Trench 🌊
        </p>
        <h3 className="mt-2 font-cursive text-4xl text-[#ffe066] text-glow-gold sm:text-5xl">
          {E06_DATA.badge}
        </h3>
      </m.div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="glass-plum rounded-3xl p-5 sm:p-7">
        {/* Confusion Depth Meter */}
        <div className="rounded-2xl border border-[#38bdf8]/35 bg-[#061224]/80 p-3.5">
          <div className="flex items-center justify-between text-xs font-bold text-[#7dd3fc]">
            <span className="inline-flex items-center gap-1.5">
              <Waves className="h-4 w-4" /> 🌊 Confusion Depth Meter
            </span>
            <span>{depthLabel}</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <m.div
              animate={{ width: `${depthPct}%` }}
              transition={{ duration: 0.45 }}
              className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] via-[#f472b6] to-[#ffe066]"
            />
          </div>
        </div>

        <h3 className="mt-5 text-center text-lg font-bold text-white sm:text-xl">
          {cur.q}
        </h3>

        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {cur.roundabout.map((ans) => (
            <button
              key={ans}
              type="button"
              onClick={() => advance(ans)}
              className="cursor-pointer rounded-2xl border border-[#ff7eb3]/35 bg-[#230e2b] px-4 py-3 text-xs font-semibold text-[#ffe9f4] hover:border-[#ffd700]"
            >
              {ans}
            </button>
          ))}

          {/* Straight button that morphs into roundabout phrase! */}
          <m.button
            type="button"
            onClick={handleStraightTap}
            animate={morphedStraight ? { rotate: [0, 360] } : { rotate: 0 }}
            transition={{ duration: 0.45 }}
            className="cursor-pointer rounded-2xl border border-[#ffd700]/45 bg-[#291d14] px-4 py-3 text-xs font-bold text-[#ffe066]"
          >
            {morphedStraight
              ? "Arey matlab aisa bhi nahi ki..."
              : cur.straightWord}
          </m.button>
        </div>
      </div>
    </div>
  );
}
