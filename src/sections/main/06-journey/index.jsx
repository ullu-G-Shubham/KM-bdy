import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { Sparkles, Check, Star } from "lucide-react";
import { JOURNEY_DATA } from "./data";
import { SmartMediaImage } from "../../../utils/mediaHelper";
import { HapticTapWrapper, triggerHaptic } from "../../../engine/hapticsEngine";
import { logChoice } from "../../../engine/choiceLogger";

export default function Section06Journey({
  onCompleteSection,
  isCompleted,
}) {
  const [openedIds, setOpenedIds] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [reactions, setReactions] = useState({});

  const totalMilestones = JOURNEY_DATA.milestones.length;
  const allOpened = openedIds.length === totalMilestones;

  const handleStarClick = (milestone) => {
    triggerHaptic(15);
    setActiveId((prev) => (prev === milestone.id ? null : milestone.id));
    if (!openedIds.includes(milestone.id)) {
      setOpenedIds((prev) => [...prev, milestone.id]);
      logChoice({
        section: "07 Journey",
        action: "Memory Opened",
        detail: `${milestone.icon} ${milestone.title}`,
      });
    }
  };

  const handleChipSelect = (e, milestone, chipText) => {
    e.stopPropagation();
    triggerHaptic(14);
    setReactions((prev) => ({ ...prev, [milestone.id]: chipText }));
    logChoice({
      section: "07 Journey",
      action: "Memory Reaction",
      detail: `${milestone.title}: "${chipText}"`,
    });
  };

  const handleNext = () => {
    triggerHaptic([18, 30, 18]);
    logChoice({
      section: "07 Journey",
      action: "Journey Completed",
      detail: `Revisited ${openedIds.length}/${totalMilestones} memories | Reactions: ${JSON.stringify(reactions)}`,
      meta: { openedIds, reactions },
    });
    onCompleteSection?.(7, { advanceTo: 8 });
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-9">
      {/* Header */}
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffd700]/40 bg-[#ffd700]/12 px-3.5 py-1 text-xs font-semibold text-[#ffe066]">
          {JOURNEY_DATA.badgeText}
        </span>
        <h2 className="mt-3 font-cursive text-4xl text-[#ff8ec0] text-glow-rose sm:text-5xl">
          {JOURNEY_DATA.heading}
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#f7d8e8]/85 sm:text-sm">
          {JOURNEY_DATA.subheading}
        </p>

        {/* Progress Tracker */}
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#ff7eb3]/35 bg-[#1b0b22]/90 px-4 py-1.5 text-xs font-semibold text-[#ffe066]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>
            {openedIds.length} / {totalMilestones} Memories Revisited ✨
          </span>
        </div>
      </div>

      {/* Starry Constellation Timeline */}
      <div className="relative mx-auto mt-8 max-w-4xl">
        {/* Vertical glowing dotted constellation line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 left-6 top-6 w-0.5 border-l-2 border-dotted border-[#ffd700]/45 md:left-1/2 md:-translate-x-1/2"
        />

        <div className="space-y-6">
          {JOURNEY_DATA.milestones.map((item, idx) => {
            const isOpened = openedIds.includes(item.id);
            const isExpanded = activeId === item.id;
            const chosenChip = reactions[item.id];
            const isLeftDesktop = idx % 2 === 0;

            return (
              <div
                key={item.id}
                className="relative grid grid-cols-1 items-start md:grid-cols-2 md:gap-10"
              >
                {/* Star Node */}
                <m.button
                  type="button"
                  onClick={() => handleStarClick(item)}
                  animate={
                    !isOpened
                      ? { scale: [1, 1.12, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 2.2, repeat: !isOpened ? Infinity : 0 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label={`Open milestone ${item.title}`}
                  className={`absolute left-6 top-4 z-10 flex h-10 w-10 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full border text-lg md:left-1/2 ${
                    isOpened
                      ? "border-[#ffd700] bg-gradient-to-br from-[#ff7eb3] to-[#ffd700] text-[#17061b] shadow-[0_0_22px_rgba(255,215,0,0.75)]"
                      : "border-[#ffd700]/55 bg-[#1c0c24] text-[#ffe066] shadow-[0_0_16px_rgba(255,215,0,0.35)]"
                  }`}
                >
                  {item.icon}
                </m.button>

                {/* Spacer column for desktop zigzag */}
                <div
                  className={`hidden md:block ${
                    isLeftDesktop ? "md:order-2" : "md:order-1"
                  }`}
                />

                {/* Card Column */}
                <div
                  className={`pl-14 md:pl-0 ${
                    isLeftDesktop
                      ? "md:order-1 md:pr-8"
                      : "md:order-2 md:pl-8"
                  }`}
                >
                  <m.div
                    onClick={() => handleStarClick(item)}
                    whileHover={{ y: -2 }}
                    className={`cursor-pointer rounded-3xl border p-4 sm:p-5 ${
                      isExpanded
                        ? "glass-plum border-[#ffd700]/65 shadow-[0_0_30px_rgba(255,215,0,0.2)]"
                        : isOpened
                          ? "glass-plum border-[#ff7eb3]/40"
                          : "border-white/15 bg-[#180a20]/85 hover:border-[#ffd700]/45"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#ffd700]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#ffe066]">
                          #{item.number}
                        </span>
                        <h3 className="text-sm font-bold text-white sm:text-base">
                          {item.title}
                        </h3>
                      </div>
                      <span className="text-[11px] font-medium text-[#ffb6d5]">
                        {isExpanded ? "Hide ▲" : isOpened ? "Opened ✓" : "Tap Star ★"}
                      </span>
                    </div>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <m.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.28 }}
                          className="overflow-hidden"
                        >
                          <div className="pt-3">
                            {/* Optional milestone image — zero placeholder if absent */}
                            {item.image && (
                              <SmartMediaImage
                                relativePath={item.image}
                                alt={item.title}
                                required={false}
                                className="mb-3 max-h-56 w-full rounded-2xl object-cover"
                              />
                            )}

                            <p className="text-xs leading-relaxed text-[#ffeef6] sm:text-sm">
                              {item.text}
                            </p>

                            {/* 2 Quick Reaction Chips */}
                            <div className="mt-3.5 flex flex-wrap gap-2">
                              {item.chips.map((chip) => {
                                const selected = chosenChip === chip;
                                return (
                                  <button
                                    key={chip}
                                    type="button"
                                    onClick={(e) => handleChipSelect(e, item, chip)}
                                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
                                      selected
                                        ? "border-[#7ef7b8] bg-[#143528] text-[#a5ffd0]"
                                        : "border-[#ff7eb3]/35 bg-white/8 text-[#ffe6f2] hover:bg-white/15"
                                    }`}
                                  >
                                    {selected && <Check className="h-3 w-3" />}
                                    <span>{chip}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </m.div>
                      )}
                    </AnimatePresence>
                  </m.div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Completion CTA */}
      <div className="mx-auto mt-8 max-w-md text-center">
        <HapticTapWrapper
          disabled={!allOpened && !isCompleted}
          onTap={handleNext}
          className="w-full"
        >
          <m.button
            type="button"
            disabled={!allOpened && !isCompleted}
            animate={
              allOpened || isCompleted
                ? {
                    boxShadow: [
                      "0 0 18px rgba(255,126,179,0.4)",
                      "0 0 32px rgba(255,215,0,0.7)",
                      "0 0 18px rgba(255,126,179,0.4)",
                    ],
                  }
                : {}
            }
            transition={{ duration: 1.8, repeat: Infinity }}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold ${
              allOpened || isCompleted
                ? "cursor-pointer bg-gradient-to-r from-[#ff7eb3] via-[#ffd700] to-[#ffe066] text-[#17061b]"
                : "cursor-not-allowed border border-white/15 bg-white/8 text-white/40"
            }`}
          >
            <Star className="h-4 w-4" />
            <span>{JOURNEY_DATA.nextBtnLabel}</span>
          </m.button>
        </HapticTapWrapper>
      </div>
    </div>
  );
}
