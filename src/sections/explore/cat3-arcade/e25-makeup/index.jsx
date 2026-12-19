import { useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { E25_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E25Makeup({ onComplete, onShowToast }) {
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [done, setDone] = useState(false);

  const cur = E25_DATA.questions[qIdx];

  const handleOption = (opt) => {
    triggerHaptic(14);
    onShowToast?.(opt.roast, "info");
    const nextAns = [...answers, opt.label];
    setAnswers(nextAns);
    logChoice({
      section: "E21 Makeup",
      action: `Q${qIdx + 1}`,
      detail: opt.label,
    });

    if (qIdx + 1 < E25_DATA.questions.length) {
      setQIdx((i) => i + 1);
    } else {
      try {
        confetti({ particleCount: 85, spread: 80, origin: { y: 0.6 } });
      } catch {
        // Ignore
      }
      setDone(true);
      onComplete?.(E25_DATA.finalBadge);
    }
  };

  if (done) {
    return (
      <m.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-plum mx-auto max-w-lg rounded-3xl border-[#fde047]/55 p-7 text-center"
      >
        <CheckCircle2 className="mx-auto h-12 w-12 text-[#7ef7b8]" />
        <p className="mt-3 text-xs font-bold uppercase tracking-widest text-[#ffb6d5]">
          💄 Luxury Beauty Audit Complete
        </p>
        <h3 className="mt-2 font-cursive text-4xl text-[#fde047] text-glow-gold sm:text-5xl">
          {E25_DATA.finalBadge}
        </h3>
        <p className="mt-3 text-xs text-[#ffe9f4]/85">
          Parkour Mummy ki beti ko kisi filter ki zaroorat nahi! 💛✨
        </p>
      </m.div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="glass-plum rounded-3xl p-5 sm:p-7">
        <div className="flex items-center justify-between text-xs font-bold text-[#fde047]">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" /> Parkour Mummy Ki Beti Quiz
          </span>
          <span>
            {qIdx + 1} / {E25_DATA.questions.length}
          </span>
        </div>

        <h3 className="mt-4 text-base font-bold leading-relaxed text-white sm:text-lg">
          {cur.q}
        </h3>

        <div className="mt-5 space-y-2.5">
          {cur.options.map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => handleOption(opt)}
              className="w-full cursor-pointer rounded-2xl border border-[#fb7185]/35 bg-[#230e29] px-4 py-3 text-left text-xs font-semibold text-[#ffe9f4] hover:border-[#fde047]"
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
