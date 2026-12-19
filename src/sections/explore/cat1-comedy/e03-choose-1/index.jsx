import { useState } from "react";
import { m } from "motion/react";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { E03_DATA } from "./data";
import { HapticTapWrapper, triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E03Choose1({ onComplete }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedSide, setPickedSide] = useState(null); // "left" | "right" | null
  const [history, setHistory] = useState([]);
  const [done, setDone] = useState(false);

  const cur = E03_DATA.rounds[roundIdx];

  const handlePick = (side) => {
    if (pickedSide) return;
    triggerHaptic(16);
    setPickedSide(side);
    const chosen = cur[side];
    const nextHistory = [
      ...history,
      { id: cur.id, label: chosen.label, tag: chosen.tag },
    ];
    setHistory(nextHistory);
    logChoice({
      section: "E03 Choose 1",
      action: `Round ${roundIdx + 1}`,
      detail: chosen.label,
    });
  };

  const handleNext = () => {
    triggerHaptic(14);
    if (roundIdx + 1 < E03_DATA.rounds.length) {
      setRoundIdx((i) => i + 1);
      setPickedSide(null);
    } else {
      const comfortCount = history.filter((h) => h.tag === "comfort").length;
      const verdict =
        comfortCount >= 5
          ? "Comfort & KitKat Queen 🍫👑"
          : "Certified Anti-Angoor Drama Legend 🎭✨";
      logChoice({
        section: "E03 Choose 1",
        action: "Verdict Awarded",
        detail: verdict,
      });
      setDone(true);
      onComplete?.(`Would You Rather Verdict: ${verdict}`);
    }
  };

  const comfortCount = history.filter((h) => h.tag === "comfort").length;
  const verdictBadge =
    comfortCount >= 5
      ? "Comfort & KitKat Queen 🍫👑"
      : "Certified Anti-Angoor Drama Legend 🎭✨";

  if (done) {
    return (
      <m.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-plum mx-auto max-w-xl rounded-3xl p-6 text-center sm:p-8"
      >
        <CheckCircle2 className="mx-auto h-12 w-12 text-[#7ef7b8]" />
        <p className="mt-3 text-xs font-bold uppercase tracking-widest text-[#ffb6d5]">
          Your Official Personality Verdict
        </p>
        <h3 className="mt-2 font-cursive text-4xl text-[#ffe066] text-glow-gold sm:text-5xl">
          {verdictBadge}
        </h3>
        <p className="mt-3 text-xs text-[#ffe9f4]/85">
          Saare 8 mushkil faisle Choice Diary me lock ho chuke hain! 📓✨
        </p>
      </m.div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between text-xs font-semibold text-[#ffe066]">
        <span>⚡ Would You Rather — Khushi Edition</span>
        <span className="rounded-full bg-white/10 px-3 py-0.5">
          {roundIdx + 1} / {E03_DATA.rounds.length}
        </span>
      </div>

      {/* Glowing VS Split Cards */}
      <div className="relative grid grid-cols-1 gap-4 md:grid-cols-2">
        {["left", "right"].map((side) => {
          const opt = cur[side];
          const isSelected = pickedSide === side;
          return (
            <m.button
              key={side}
              type="button"
              onClick={() => handlePick(side)}
              whileTap={{ scale: 0.97 }}
              className={`flex min-h-[165px] cursor-pointer flex-col justify-between rounded-3xl border p-5 text-left ${
                isSelected
                  ? "border-[#ffd700] bg-gradient-to-br from-[#351332] to-[#261a11] shadow-[0_0_28px_rgba(255,215,0,0.35)]"
                  : pickedSide
                    ? "border-white/10 bg-[#14071a]/70 opacity-75"
                    : side === "left"
                      ? "border-[#ff7eb3]/45 bg-gradient-to-br from-[#270e29] to-[#14071a] hover:border-[#ff7eb3]"
                      : "border-[#ffd700]/45 bg-gradient-to-br from-[#251326] to-[#1b1214] hover:border-[#ffd700]"
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#ffb6d5]">
                {side === "left" ? "Option A" : "Option B"}
              </span>
              <p className="my-2 text-base font-bold leading-snug text-white sm:text-lg">
                {opt.label}
              </p>

              {pickedSide ? (
                <div className="mt-2">
                  <div className="mb-1 flex justify-between text-[11px] font-bold text-[#ffe066]">
                    <span>Public Poll</span>
                    <span>{opt.pct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <m.div
                      initial={{ width: 0 }}
                      animate={{ width: `${opt.pct}%` }}
                      transition={{ duration: 0.5 }}
                      className="h-full rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#ffd700]"
                    />
                  </div>
                </div>
              ) : (
                <span className="text-[11px] text-white/55">
                  Tap to choose ✨
                </span>
              )}
            </m.button>
          );
        })}

        {/* Center VS Badge */}
        <div className="pointer-events-none hidden md:flex absolute left-1/2 top-1/2 h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#ffd700] bg-[#16071b] text-xs font-extrabold text-[#ffe066] shadow-lg">
          VS
        </div>
      </div>

      {pickedSide && (
        <m.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-plum mt-5 rounded-2xl p-4 text-center"
        >
          <p className="text-sm font-medium text-[#ffe066]">
            {cur[pickedSide].roast}
          </p>
          <div className="mt-4">
            <HapticTapWrapper onTap={handleNext}>
              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-6 py-2.5 text-xs font-bold text-[#17061b]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {roundIdx + 1 < E03_DATA.rounds.length
                    ? "Next Question →"
                    : "See Personality Verdict 👑"}
                </span>
              </button>
            </HapticTapWrapper>
          </div>
        </m.div>
      )}
    </div>
  );
}
