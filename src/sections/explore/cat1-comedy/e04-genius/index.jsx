import { useEffect, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Timer, Award } from "lucide-react";
import { E04_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E04Genius({ onComplete, onUnlockKey, onShowToast }) {
  const [qIdx, setQIdx] = useState(0);
  const [usedLifelines, setUsedLifelines] = useState({
    mirror: false,
    bandar: false,
    ullu: false,
  });
  const [lifelinePopup, setLifelinePopup] = useState("");
  const [timeLeft, setTimeLeft] = useState(10);
  const [finished, setFinished] = useState(false);
  const [reactionLine, setReactionLine] = useState("");

  const cur = E04_DATA.questions[qIdx];

  // Dramatic 10-sec timer on Q5 (Math Table Trap)
  useEffect(() => {
    if (finished || !cur?.isMathTrap) return;
    setTimeLeft(10);
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(timer);
          handleFinalFinish("Timer Khatam (Sab kha-pakaa gaye! ⏰)");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIdx, finished]);

  const handleFinalFinish = (chosenText) => {
    if (finished) return;
    setFinished(true);
    triggerHaptic([20, 40, 25]);
    try {
      confetti({
        particleCount: 95,
        spread: 85,
        origin: { y: 0.6 },
        colors: ["#ffd700", "#ff7eb3", "#38bdf8"],
      });
    } catch {
      // Ignore
    }

    setReactionLine(
      `Deviyon aur Sajjano! "${chosenText}" ke saath Khushi Ji ne jeet liya hai official title:`
    );
    logChoice({
      section: "E04 Genius",
      action: "KBC Completed",
      detail: `Q5 response: ${chosenText} | Title: ${E04_DATA.awardTitle}`,
    });
    onComplete?.(`KBC Result: ${E04_DATA.awardTitle}`);
  };

  const handleOptionClick = (opt, idx) => {
    triggerHaptic(16);
    if (cur.isMathTrap) {
      handleFinalFinish(opt);
      return;
    }

    if (idx === cur.correctIdx) {
      onShowToast?.(`🎉 Sahi Jawab! ${cur.prize} Jeet Liye!`, "gold");
      logChoice({
        section: "E04 Genius",
        action: `Q${qIdx + 1} Correct`,
        detail: opt,
      });
      setLifelinePopup("");
      setQIdx((i) => i + 1);
    } else {
      onShowToast?.(
        "Arey lock thoda hil gaya! Dobara socho Guruji 😜",
        "warn"
      );
    }
  };

  const handleUseLifeline = (type) => {
    if (usedLifelines[type]) return;
    triggerHaptic(15);
    setUsedLifelines((prev) => ({ ...prev, [type]: true }));

    if (type === "mirror") {
      setLifelinePopup(cur.mirrorHint);
      if (cur.isMathTrap) {
        onUnlockKey?.("key-14");
      }
    } else if (type === "bandar") {
      setLifelinePopup(`🐒 Bandar Sena Poll: ${cur.bandarPoll}`);
    } else if (type === "ullu") {
      setLifelinePopup(`📞 ${cur.ulluPhone}`);
    }

    logChoice({
      section: "E04 Genius",
      action: "Lifeline Used",
      detail: `${type} on Q${qIdx + 1}`,
    });
  };

  if (finished) {
    return (
      <m.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-plum mx-auto max-w-xl rounded-3xl border-[#ffd700]/55 bg-gradient-to-b from-[#0b1033]/95 to-[#170720]/95 p-7 text-center"
      >
        <Award className="mx-auto h-14 w-14 text-[#ffe066]" />
        <p className="mt-3 text-xs leading-relaxed text-[#bae6fd]">
          {reactionLine}
        </p>
        <h3 className="mt-3 font-cursive text-4xl text-[#ffe066] text-glow-gold sm:text-5xl">
          {E04_DATA.awardTitle}
        </h3>
        <p className="mt-4 text-xs text-[#ffb6d5]">
          17 × 8 = 136 hota hai waise, par aapke liye sab maaf hai 💛😂
        </p>
      </m.div>
    );
  }

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Main Hot Seat Question Area */}
      <div className="glass-plum rounded-3xl border-[#ffd700]/40 bg-gradient-to-b from-[#0b0e2e]/95 to-[#160824]/95 p-5 sm:p-6 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-[#ffd700]/50 bg-[#ffd700]/15 px-3 py-1 text-xs font-bold text-[#ffe066]">
            Hot Seat • {cur.prize}
          </span>
          {cur.isMathTrap && (
            <span className="inline-flex items-center gap-1 rounded-full border border-red-400/60 bg-red-500/20 px-3 py-1 font-mono text-xs font-bold text-red-200">
              <Timer className="h-3.5 w-3.5" /> {timeLeft}s
            </span>
          )}
        </div>

        {/* 3 Lifelines */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={usedLifelines.mirror}
            onClick={() => handleUseLifeline("mirror")}
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
              usedLifelines.mirror
                ? "cursor-not-allowed border-white/10 bg-white/5 text-white/35 line-through"
                : "cursor-pointer border-[#ff7eb3]/45 bg-[#ff7eb3]/15 text-[#ffd1e6] hover:bg-[#ff7eb3]/25"
            }`}
          >
            ✨ Ask Mirror Khushi
          </button>
          <button
            type="button"
            disabled={usedLifelines.bandar}
            onClick={() => handleUseLifeline("bandar")}
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
              usedLifelines.bandar
                ? "cursor-not-allowed border-white/10 bg-white/5 text-white/35 line-through"
                : "cursor-pointer border-[#ffd700]/45 bg-[#ffd700]/15 text-[#ffe066] hover:bg-[#ffd700]/25"
            }`}
          >
            🐒 Bandar Sena Poll
          </button>
          <button
            type="button"
            disabled={usedLifelines.ullu}
            onClick={() => handleUseLifeline("ullu")}
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
              usedLifelines.ullu
                ? "cursor-not-allowed border-white/10 bg-white/5 text-white/35 line-through"
                : "cursor-pointer border-[#7dd3fc]/45 bg-[#7dd3fc]/15 text-[#bae6fd] hover:bg-[#7dd3fc]/25"
            }`}
          >
            📞 Phone-a-Ullu
          </button>
        </div>

        <AnimatePresence>
          {lifelinePopup && (
            <m.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 rounded-2xl border border-[#ffd700]/45 bg-black/40 p-3 text-xs font-medium text-[#ffe066]"
            >
              {lifelinePopup}
            </m.div>
          )}
        </AnimatePresence>

        <h3 className="mt-5 text-base font-bold leading-relaxed text-white sm:text-lg">
          {cur.q}
        </h3>

        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {cur.options.map((opt, idx) => (
            <button
              key={opt}
              type="button"
              onClick={() => handleOptionClick(opt, idx)}
              className="cursor-pointer rounded-2xl border border-[#ffd700]/35 bg-[#12163b]/85 px-4 py-3 text-left text-xs font-semibold text-[#ffe9f4] hover:border-[#ffd700] hover:bg-[#1c2257]"
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Prize Ladder */}
      <div className="glass-plum rounded-3xl p-4 lg:col-span-4">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#ffe066]">
          🏆 Prize Ladder
        </p>
        <div className="flex flex-col-reverse gap-1.5">
          {E04_DATA.ladder.map((step, i) => {
            const active = i === qIdx;
            const passed = i < qIdx;
            return (
              <div
                key={step}
                className={`rounded-xl px-3 py-2 text-xs font-bold ${
                  active
                    ? "border border-[#ffd700] bg-[#ffd700]/20 text-[#ffe066]"
                    : passed
                      ? "bg-[#123325] text-[#7ef7b8]"
                      : "bg-white/5 text-white/50"
                }`}
              >
                {i + 1}. {step}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
