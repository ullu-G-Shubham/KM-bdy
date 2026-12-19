import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { RotateCcw, Sparkles, CheckCircle2 } from "lucide-react";
import { E52_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E52Multiverse({ onComplete, onShowToast }) {
  const [nodeId, setNodeId] = useState("ch1");
  const [endingId, setEndingId] = useState(null);
  const [trail, setTrail] = useState([]);
  const [collectedEndings, setCollectedEndings] = useState([]);

  const currentNode = E52_DATA.nodes[nodeId];
  const currentEnding = endingId ? E52_DATA.endings[endingId] : null;

  const handleChoose = (choice) => {
    triggerHaptic(14);
    const nextTrail = [...trail, choice.label];
    setTrail(nextTrail);

    if (choice.ending) {
      const endMeta = E52_DATA.endings[choice.ending];
      setEndingId(choice.ending);
      if (!collectedEndings.includes(choice.ending)) {
        setCollectedEndings((prev) => [...prev, choice.ending]);
      }
      try {
        confetti({
          particleCount: 70,
          spread: 75,
          origin: { y: 0.65 },
          colors: ["#fde047", "#f472b6", "#c084fc"],
        });
      } catch {
        // Ignore
      }
      logChoice({
        section: "E41 Multiverse",
        action: "Story Ending Reached",
        detail: `${endMeta.title} via [${nextTrail.join(" -> ")}]`,
      });
      onShowToast?.(`${endMeta.icon} ${endMeta.title}!`, "gold");
      onComplete?.(`Reached multiverse ending: ${endMeta.title}`);
      return;
    }

    if (choice.next) {
      setNodeId(choice.next);
    }
  };

  const handleReplay = () => {
    triggerHaptic(12);
    setNodeId("ch1");
    setEndingId(null);
    setTrail([]);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-7">
        <h2 className="font-cursive text-3xl text-[#fde047] sm:text-4xl">
          {E52_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E52_DATA.subtitle}
        </p>

        {/* Collected Endings Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#fde047]/30 bg-[#12061c]/85 px-4 py-2.5 text-xs">
          <span className="font-bold text-[#fde047]">
            Endings Collected: {collectedEndings.length} / 3
          </span>
          <div className="flex gap-1.5">
            {Object.values(E52_DATA.endings).map((end) => {
              const unlocked = collectedEndings.includes(end.id);
              return (
                <span
                  key={end.id}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                    unlocked
                      ? "border-[#fde047] bg-[#fde047]/20 text-[#fde047]"
                      : "border-white/15 bg-white/5 text-white/40"
                  }`}
                >
                  {unlocked ? end.icon : "🔒"}
                </span>
              );
            })}
          </div>
        </div>

        {/* Story Stage */}
        <div className="mt-5">
          <AnimatePresence mode="wait">
            {currentEnding ? (
              <m.div
                key={currentEnding.id}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl border-2 border-[#fde047]/60 bg-gradient-to-br from-[#281031] via-[#15071f] to-[#291b0c] p-6"
              >
                <div className="text-5xl">{currentEnding.icon}</div>
                <span className="mt-3 inline-block rounded-full bg-[#fde047]/20 px-3 py-1 text-[11px] font-extrabold text-[#fde047]">
                  {currentEnding.badge}
                </span>
                <h3 className="mt-2 text-lg font-extrabold text-white sm:text-xl">
                  {currentEnding.title}
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-[#ffe7f3] sm:text-sm">
                  {currentEnding.text}
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <m.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={handleReplay}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#f472b6] to-[#fde047] px-5 py-2.5 text-xs font-extrabold text-[#17061b] shadow-lg"
                  >
                    <RotateCcw className="h-4 w-4" /> 🔄 Explore Another Universe
                  </m.button>
                </div>

                <p className="mt-3 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
                  <CheckCircle2 className="h-4 w-4" /> Multiverse Journey Logged!
                </p>
              </m.div>
            ) : (
              <m.div
                key={nodeId}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                className="rounded-2xl border border-[#f472b6]/40 bg-[#12061c]/90 p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="rounded-full bg-[#f472b6]/20 px-3 py-0.5 font-bold text-[#f9a8d4]">
                    {currentNode.chapter}
                  </span>
                  <span className="rounded-full border border-[#fde047]/35 bg-[#fde047]/10 px-2.5 py-0.5 font-bold text-[#fde047]">
                    {currentNode.badge}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-white sm:text-base">
                  {currentNode.text}
                </p>

                <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {currentNode.choices.map((choice) => (
                    <m.button
                      key={choice.id}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleChoose(choice)}
                      className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#fde047]/45 bg-gradient-to-r from-[#280f2e] to-[#1a0a24] px-4 py-3 text-xs font-bold text-[#fde047] hover:border-[#fde047]"
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#f472b6]" />
                      <span>{choice.label}</span>
                    </m.button>
                  ))}
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
