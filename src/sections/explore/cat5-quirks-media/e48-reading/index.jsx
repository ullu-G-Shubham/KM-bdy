import { useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { BookOpen, CheckCircle2 } from "lucide-react";
import { E48_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E48Reading({ onComplete, onUnlockKey, onShowToast }) {
  const scrollBoxRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [roseTapped, setRoseTapped] = useState(false);
  const [pickedReaction, setPickedReaction] = useState(null);

  const handleScroll = () => {
    const el = scrollBoxRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setProgress(100);
      return;
    }
    const pct = Math.min(100, Math.round((el.scrollTop / maxScroll) * 100));
    setProgress((prev) => Math.max(prev, pct));
  };

  const activeMilestone = [...E48_DATA.milestones]
    .reverse()
    .find((mStone) => progress >= mStone.threshold);

  const handleTapYellowRose = () => {
    triggerHaptic([20, 40, 20]);
    setRoseTapped(true);
    try {
      confetti({
        particleCount: 75,
        spread: 75,
        origin: { y: 0.6 },
        colors: ["#fde047", "#facc15", "#fef08a"],
      });
    } catch {
      // Ignore
    }
    onShowToast?.(
      "Hazaaron lines ke beech peela gulab mil gaya! 💛🗝️",
      "gold"
    );
    onUnlockKey?.("key-22");
  };

  const handleSelectReaction = (opt) => {
    triggerHaptic(18);
    setPickedReaction(opt.id);
    logChoice({
      section: "E37 Reading",
      action: "Daily Reading Legend Completed",
      detail: `Scrolled 100% | Reaction: ${opt.label}`,
    });
    onShowToast?.("🏆 Certified Daily Reading Legend!", "gold");
    onComplete?.(`Read full essay (100%) & picked: ${opt.label}`);
  };

  const reachedBottom = progress >= 95;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="glass-plum rounded-3xl p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#fde047]/45 bg-[#fde047]/15 text-[#fde047]">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-cursive text-2xl text-[#fde047] sm:text-3xl">
              {E48_DATA.title}
            </h2>
            <p className="text-[11px] text-[#ffd7eb] sm:text-xs">
              {E48_DATA.subtitle}
            </p>
          </div>
        </div>

        {/* Sticky Progress Header */}
        <div className="mt-4 rounded-2xl border border-[#f472b6]/35 bg-[#12061c]/90 p-3">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#f9a8d4]">Reading Progress</span>
            <span className="font-mono text-[#fde047]">{progress}%</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              style={{ width: `${progress}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#f472b6] to-[#fde047]"
            />
          </div>
          {activeMilestone && (
            <p className="mt-2 text-center text-[11px] font-semibold text-[#fde047]">
              {activeMilestone.text}
            </p>
          )}
        </div>

        {/* Long Essay Scrollable Container */}
        <div
          ref={scrollBoxRef}
          onScroll={handleScroll}
          className="mt-4 max-h-[380px] space-y-4 overflow-y-auto rounded-2xl border border-[#fde047]/25 bg-[#0e0516]/95 p-4 text-left sm:p-5"
        >
          {E48_DATA.paragraphs.map((para) => (
            <div
              key={para.id}
              className={`rounded-2xl border p-4 ${
                para.highlight
                  ? "border-[#fde047]/55 bg-[#2a1715]/80"
                  : "border-white/10 bg-white/[0.04]"
              }`}
            >
              <span className="inline-block rounded-full bg-[#f472b6]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#f9a8d4]">
                {para.tag}
              </span>
              <p className="mt-2 text-xs leading-relaxed text-[#fff2f9] sm:text-sm">
                {para.text}
                {para.hasYellowRoseKey && (
                  <m.button
                    type="button"
                    whileTap={{ scale: 1.4 }}
                    onClick={handleTapYellowRose}
                    title="Secret Peela Gulab"
                    className={`ml-2 inline-flex cursor-pointer items-center justify-center rounded-full border px-2 py-0.5 text-sm shadow-[0_0_16px_rgba(253,224,71,0.55)] ${
                      roseTapped
                        ? "border-[#fde047] bg-[#fde047]/30"
                        : "border-[#fde047]/50 bg-[#fde047]/15"
                    }`}
                  >
                    💛
                  </m.button>
                )}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom Award + Completion Reaction */}
        {reachedBottom ? (
          <m.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-2xl border border-[#fde047]/50 bg-[#1a0924] p-4 text-center"
          >
            <p className="text-sm font-extrabold text-[#fde047]">
              🏆 Certified Daily Reading Legend!
            </p>
            <p className="mt-1 text-xs text-[#ffd7eb]">
              Poora essay padh liya bina ek complain kiye! Reaction select karo:
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {E48_DATA.reactions.map((opt) => (
                <m.button
                  key={opt.id}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSelectReaction(opt)}
                  className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-bold ${
                    pickedReaction === opt.id
                      ? "border-[#fde047] bg-[#fde047] text-[#17061b]"
                      : "border-[#f472b6]/55 bg-[#f472b6]/20 text-white"
                  }`}
                >
                  {opt.label}
                </m.button>
              ))}
            </div>
            {pickedReaction && (
              <p className="mt-2 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
                <CheckCircle2 className="h-4 w-4" /> Reading Challenge Completed!
              </p>
            )}
          </m.div>
        ) : (
          <p className="mt-3 text-center text-[11px] text-[#ffd7eb]/75">
            Scroll down to 100% (aur beech me chamakta 💛 bhi dhyaan se dekhna!)
          </p>
        )}
      </div>
    </div>
  );
}
