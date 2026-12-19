import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { E47_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E47Guruji({ onComplete, onShowToast }) {
  const [selectedTopicId, setSelectedTopicId] = useState(E47_DATA.topics[0].id);
  const [tapCount, setTapCount] = useState(0);
  const [isChanneling, setIsChanneling] = useState(false);
  const [pickedReaction, setPickedReaction] = useState(null);

  const activeTopic =
    E47_DATA.topics.find((t) => t.id === selectedTopicId) || E47_DATA.topics[0];

  const handleSelectTopic = (topicId) => {
    triggerHaptic(10);
    setSelectedTopicId(topicId);
    if (tapCount < 3) {
      setTapCount(0);
    }
  };

  const handleConsultGuruji = () => {
    if (isChanneling) return;
    triggerHaptic(18);
    const nextTap = tapCount + 1;

    if (nextTap >= 3) {
      setIsChanneling(true);
      window.setTimeout(() => {
        setIsChanneling(false);
        setTapCount(3);
        triggerHaptic([20, 40, 20]);
        onShowToast?.("Guruji ki RAM full ho gayi! 🐟😂", "warn");
      }, 850);
    } else {
      setTapCount(nextTap);
    }
  };

  const handlePickReaction = (option) => {
    triggerHaptic([15, 25]);
    setPickedReaction(option.id);
    try {
      confetti({
        particleCount: 55,
        spread: 60,
        origin: { y: 0.7 },
        colors: ["#fde047", "#f472b6", "#38bdf8"],
      });
    } catch {
      // Ignore
    }
    logChoice({
      section: "E36 Guruji",
      action: "Goldfish Twist Reaction",
      detail: `Topic: "${activeTopic.label}" -> Reaction: "${option.label}"`,
    });
    onShowToast?.("Guruji Goldfish Wisdom Unlocked! 🧘‍♀️🐟", "gold");
    onComplete?.(`Consulted Guruji & reacted: ${option.label}`);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-7">
        <div className="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#fde047]/55 bg-[radial-gradient(circle,#3d173d_0%,#14081d_80%)] text-3xl shadow-[0_0_28px_rgba(253,224,71,0.3)]">
          {tapCount >= 3 ? "🐟" : "🧘‍♀️"}
        </div>
        <h2 className="font-cursive text-3xl text-[#fde047] sm:text-4xl">
          {E47_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E47_DATA.subtitle}
        </p>

        {/* 5 Problem Chips */}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {E47_DATA.topics.map((topic) => {
            const active = topic.id === selectedTopicId;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => handleSelectTopic(topic.id)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                  active
                    ? "border-[#fde047] bg-[#fde047]/20 text-[#fde047] shadow-[0_0_16px_rgba(253,224,71,0.28)]"
                    : "border-white/15 bg-white/8 text-white/80 hover:bg-white/15"
                }`}
              >
                {topic.emoji} {topic.label}
              </button>
            );
          })}
        </div>

        {/* Crystal Advice Display */}
        <div className="mt-5 min-h-[165px] rounded-2xl border border-[#f472b6]/35 bg-[#12061c]/85 p-5">
          <AnimatePresence mode="wait">
            {isChanneling ? (
              <m.div
                key="channeling"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-6"
              >
                <div className="text-3xl">🔮✨</div>
                <p className="mt-2 text-xs font-bold tracking-wider text-[#fde047]">
                  Divya Gyaan Channel Ho Raha Hai...
                </p>
              </m.div>
            ) : tapCount === 0 ? (
              <m.div
                key="idle"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="py-4"
              >
                <p className="text-sm text-[#ffd7eb]">
                  Topic select karke neeche Crystal Desk pe tap karo — Guruji
                  special gyaan dengi ✨
                </p>
              </m.div>
            ) : tapCount === 1 ? (
              <m.div
                key="tap1"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-2"
              >
                <span className="inline-block rounded-full bg-[#f472b6]/20 px-3 py-0.5 text-[11px] font-bold text-[#f9a8d4]">
                  Sach me wise ho ji! 🧘‍♀️✨ (Wisdom 1/2)
                </span>
                <p className="text-sm leading-relaxed text-white">
                  {activeTopic.advice1}
                </p>
              </m.div>
            ) : tapCount === 2 ? (
              <m.div
                key="tap2"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-2"
              >
                <span className="inline-block rounded-full bg-[#fde047]/20 px-3 py-0.5 text-[11px] font-bold text-[#fde047]">
                  Sach me wise ho ji! 🧘‍♀️✨ (Deep Wisdom 2/2)
                </span>
                <p className="text-sm leading-relaxed text-white">
                  {activeTopic.advice2}
                </p>
              </m.div>
            ) : (
              <m.div
                key="tap3"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-3"
              >
                <div className="text-5xl">🐟💦</div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#fde047]">
                  {E47_DATA.goldfishTwist.headline}
                </p>
                <p className="text-sm font-bold leading-relaxed text-[#ffd9ec] sm:text-base">
                  {E47_DATA.goldfishTwist.reveal}
                </p>
                <p className="text-[11px] text-white/60">
                  {E47_DATA.goldfishTwist.subnote}
                </p>
              </m.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Button or Final Reaction */}
        {tapCount < 3 ? (
          <m.button
            type="button"
            whileTap={{ scale: 0.96 }}
            disabled={isChanneling}
            onClick={handleConsultGuruji}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#f472b6] to-[#fde047] px-6 py-2.5 text-xs font-extrabold text-[#17061b] shadow-lg disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {tapCount === 0
              ? "🔮 Ask Guruji Khushi"
              : tapCount === 1
                ? "✨ Ask Deep Advice (Tap 2)"
                : "🌟 Ask Ultimate Secret (Tap 3)"}
          </m.button>
        ) : (
          <div className="mt-5 space-y-3">
            <p className="text-xs font-semibold text-[#ffd7eb]">
              Apna reaction chuno ji:
            </p>
            <div className="flex flex-wrap justify-center gap-2.5">
              {E47_DATA.reactionOptions.map((opt) => (
                <m.button
                  key={opt.id}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handlePickReaction(opt)}
                  className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-bold ${
                    pickedReaction === opt.id
                      ? "border-[#fde047] bg-[#fde047] text-[#17061b]"
                      : "border-[#f472b6]/55 bg-[#f472b6]/20 text-white hover:bg-[#f472b6]/30"
                  }`}
                >
                  {opt.label}
                </m.button>
              ))}
            </div>
            {pickedReaction && (
              <p className="flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
                <CheckCircle2 className="h-4 w-4" /> Guruji Darbar Completed!
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
