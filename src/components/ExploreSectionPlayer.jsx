import { Suspense, useEffect } from "react";
import { ArrowLeft, CheckCircle2, ArrowRight } from "lucide-react";
import { audioEngine } from "../engine/audioEngine";
import {
  EXPLORE_CATEGORIES,
  EXPLORE_ITEMS,
  EXPLORE_SECTION_REGISTRY,
} from "../config/sectionsRegistry";

export default function ExploreSectionPlayer({
  itemId,
  progressState,
  activeMoodAura,
  onSetMoodAura,
  onBackToTown,
  onSelectExploreItem,
  onCompleteExploreItem,
  onUnlockKey,
  onShowToast,
}) {
  // Ensure any leftover voice-pause lock from a previous section is cleared cleanly between transitions
  useEffect(() => {
    return () => {
      audioEngine.resetVoicePause();
    };
  }, [itemId]);
  const itemMeta = EXPLORE_ITEMS.find((it) => it.id === itemId);
  const categoryMeta = itemMeta
    ? EXPLORE_CATEGORIES.find((c) => c.id === itemMeta.catId)
    : null;
  const SectionComponent = EXPLORE_SECTION_REGISTRY[itemId];

  const categoryItems = itemMeta
    ? EXPLORE_ITEMS.filter((it) => it.catId === itemMeta.catId && it.implemented)
    : [];
  const curIdx = categoryItems.findIndex((it) => it.id === itemId);
  const nextItem =
    curIdx !== -1 && curIdx + 1 < categoryItems.length
      ? categoryItems[curIdx + 1]
      : null;

  const isCompleted = progressState.completedExplore.includes(itemId);

  const nextButtonText =
    itemMeta?.catId === "cat-2"
      ? "Next in Cyber Cafe →"
      : itemMeta?.catId === "cat-3"
        ? "Next in Arcade →"
        : itemMeta?.catId === "cat-4"
          ? "Next in Physics & Art Lab →"
          : itemMeta?.catId === "cat-5"
            ? "Next in Mystery Haveli →"
            : itemMeta?.catId === "cat-6"
              ? "Next in Rose Garden →"
              : `Next in ${categoryMeta?.name?.split(" ")[0] || "Category"} →`;

  const handleComplete = (summaryText) => {
    onCompleteExploreItem?.(itemId, summaryText || `${itemMeta?.title} completed`);
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-5xl px-3 py-3 sm:px-6">
      {/* Sleek Floating Top Header Bar */}
      <div className="glass-plum mb-5 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5">
        <button
          type="button"
          onClick={onBackToTown}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> ← Back to Khushi Nagri
        </button>

        {itemMeta && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff7eb3]/45 bg-[#ff7eb3]/15 px-3 py-1 text-xs font-bold text-[#ffd9ec]">
              <span>{itemMeta.id}</span>
              <span>{itemMeta.icon}</span>
              <span>{itemMeta.title}</span>
            </span>

            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#7ef7b8]/45 bg-[#123325] px-2.5 py-1 text-[11px] font-semibold text-[#a5ffd0]">
                <CheckCircle2 className="h-3 w-3" /> Completed
              </span>
            )}
          </div>
        )}

        {nextItem ? (
          <button
            type="button"
            onClick={() => onSelectExploreItem?.(nextItem.id)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-3.5 py-1.5 text-xs font-bold text-[#17061b] shadow-md"
          >
            <span>{nextButtonText}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onBackToTown}
            className="cursor-pointer rounded-full border border-[#ffd700]/45 bg-[#ffd700]/15 px-3 py-1.5 text-xs font-bold text-[#ffe066]"
          >
            🗺️ Town Map
          </button>
        )}
      </div>

      {/* Section Stage */}
      {SectionComponent ? (
        <Suspense
          fallback={
            <div className="flex min-h-[50dvh] items-center justify-center">
              <div className="glass-plum rounded-2xl px-6 py-4 text-sm font-medium text-[#ffe066]">
                ✨ Loading {itemMeta?.title}...
              </div>
            </div>
          }
        >
          <SectionComponent
            itemMeta={itemMeta}
            progressState={progressState}
            activeMoodAura={activeMoodAura}
            onSetMoodAura={onSetMoodAura}
            isCompleted={isCompleted}
            onComplete={handleComplete}
            onUnlockKey={onUnlockKey}
            onShowToast={onShowToast}
            onNext={nextItem ? () => onSelectExploreItem?.(nextItem.id) : null}
            onBackToTown={onBackToTown}
          />
        </Suspense>
      ) : (
        <div className="glass-plum rounded-3xl p-8 text-center text-sm text-[#ffe066]">
          Section not found.
        </div>
      )}
    </div>
  );
}
