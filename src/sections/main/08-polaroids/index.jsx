import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import {
  MessageCircle,
  RotateCw,
  X,
  Send,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { POLAROIDS_DATA } from "./data";
import { SmartMediaImage } from "../../../utils/mediaHelper";
import { HapticTapWrapper, triggerHaptic } from "../../../engine/hapticsEngine";
import { logChoice } from "../../../engine/choiceLogger";

const COMMENTS_STORAGE_KEY = "khushi_bday_polaroid_comments_v1";

function loadCustomComments() {
  try {
    const raw = window.localStorage.getItem(COMMENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function Section08Polaroids({
  onUnlockKey,
  onCompleteSection,
  onShowToast,
  isCompleted,
}) {
  const [inspectedIds, setInspectedIds] = useState([]);
  const [activePolaroid, setActivePolaroid] = useState(null);
  const [isModalFlipped, setIsModalFlipped] = useState(false);

  const [commentsOpen, setCommentsOpen] = useState(false);
  const [openedCommentsOnce, setOpenedCommentsOnce] = useState(false);
  const [customComments, setCustomComments] = useState(() =>
    loadCustomComments()
  );
  const [commentInput, setCommentInput] = useState("");

  const handleOpenPolaroid = (pol) => {
    triggerHaptic(14);
    setActivePolaroid(pol);
    setIsModalFlipped(false);
    if (!inspectedIds.includes(pol.id)) {
      setInspectedIds((prev) => [...prev, pol.id]);
      logChoice({
        section: "09 Polaroids",
        action: "Polaroid Inspected",
        detail: `${pol.caption}`,
      });
    }
  };

  const handleOpenComments = () => {
    triggerHaptic(12);
    setCommentsOpen(true);
    setOpenedCommentsOnce(true);
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    const trimmed = commentInput.trim();
    if (!trimmed) return;
    triggerHaptic(15);
    const newEntry = {
      id: `custom-${Date.now()}`,
      author: "@Khushi_Ji",
      text: trimmed,
      isCustom: true,
    };
    const next = [...customComments, newEntry];
    setCustomComments(next);
    try {
      window.localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
    setCommentInput("");
    logChoice({
      section: "09 Polaroids",
      action: "Comment Posted",
      detail: trimmed,
    });
    onShowToast?.("💬 Comment posted on Comment Street!", "success");
  };

  const canAdvance =
    isCompleted || (inspectedIds.length >= 3 && openedCommentsOnce);

  const handleNext = () => {
    triggerHaptic([18, 30, 18]);
    logChoice({
      section: "09 Polaroids",
      action: "Polaroids Completed",
      detail: `Inspected ${inspectedIds.length}/6 polaroids | Custom comments: ${customComments.length}`,
      meta: { inspectedCount: inspectedIds.length, customComments },
    });
    onCompleteSection?.(9, { advanceTo: 10 });
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffd700]/40 bg-[#ffd700]/12 px-3.5 py-1 text-xs font-semibold text-[#ffe066]">
            📸 Scrapbook Wall &amp; Comment Street
          </span>
          <h2 className="mt-2 font-cursive text-4xl text-[#ff8ec0] text-glow-rose sm:text-5xl">
            {POLAROIDS_DATA.heading}
          </h2>
          <p className="mt-1 text-xs text-[#f7d8e8]/85 sm:text-sm">
            {POLAROIDS_DATA.subheading}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenComments}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl border border-[#ff7eb3]/45 bg-gradient-to-r from-[#28102e] to-[#231424] px-4 py-2.5 text-xs font-bold text-[#ffe066] shadow-lg hover:border-[#ffd700]"
        >
          <MessageCircle className="h-4 w-4 text-[#ff7eb3]" />
          <span>💬 Read Comments</span>
        </button>
      </div>

      {/* Progress Strip */}
      <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold ${
            inspectedIds.length >= 3
              ? "border-[#7ef7b8]/50 bg-[#123325] text-[#a5ffd0]"
              : "border-white/15 bg-black/30 text-[#ffe066]"
          }`}
        >
          {inspectedIds.length >= 3 && <CheckCircle2 className="h-3.5 w-3.5" />}
          Polaroids Flipped: {inspectedIds.length}/3 min
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold ${
            openedCommentsOnce
              ? "border-[#7ef7b8]/50 bg-[#123325] text-[#a5ffd0]"
              : "border-white/15 bg-black/30 text-[#ffb6d5]"
          }`}
        >
          {openedCommentsOnce && <CheckCircle2 className="h-3.5 w-3.5" />}
          Comment Street: {openedCommentsOnce ? "Visited ✓" : "Open once 💬"}
        </span>
      </div>

      {/* Scrapbook Polaroids Grid */}
      <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {POLAROIDS_DATA.polaroids.map((pol) => {
          const isInspected = inspectedIds.includes(pol.id);
          return (
            <m.div
              key={pol.id}
              initial={{ opacity: 0, y: 16, rotate: pol.tilt }}
              animate={{ opacity: 1, y: 0, rotate: pol.tilt }}
              whileHover={{ rotate: 0, scale: 1.02 }}
              className="polaroid-card relative mx-auto flex w-full max-w-[310px] flex-col rounded-md p-3.5 pb-4"
            >
              {/* Masking Tape */}
              <div className="masking-tape pointer-events-none absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rotate-1 rounded-xs" />

              <button
                type="button"
                onClick={() => handleOpenPolaroid(pol)}
                className="group cursor-pointer text-left"
              >
                <div className="aspect-[4/5] w-full overflow-hidden rounded-xs bg-[#140718]">
                  <SmartMediaImage
                    relativePath={pol.image}
                    alt={pol.caption}
                    required={true}
                    className="h-full w-full object-cover"
                    placeholderClassName="h-full w-full rounded-none border-0"
                  />
                </div>
                <p className="mt-3 text-center font-cursive text-3xl text-[#3c1430]">
                  {pol.caption}
                </p>
              </button>

              <div className="mt-2 flex items-center justify-between border-t border-[#4a183b]/15 pt-2">
                <button
                  type="button"
                  onClick={() => handleOpenPolaroid(pol)}
                  className="cursor-pointer text-[11px] font-semibold text-[#8c275f] hover:underline"
                >
                  {isInspected ? "✓ Note Read (View)" : "↻ Tap to Flip Note"}
                </button>
                <button
                  type="button"
                  onClick={handleOpenComments}
                  className="cursor-pointer rounded-full bg-[#4a183b]/10 px-2.5 py-1 text-[11px] font-semibold text-[#4a183b] hover:bg-[#4a183b]/20"
                >
                  💬 Read Comments
                </button>
              </div>
            </m.div>
          );
        })}
      </div>

      {/* Next CTA */}
      <div className="mx-auto mt-9 max-w-md text-center">
        <HapticTapWrapper
          disabled={!canAdvance}
          onTap={handleNext}
          className="w-full"
        >
          <button
            type="button"
            disabled={!canAdvance}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold ${
              canAdvance
                ? "cursor-pointer bg-gradient-to-r from-[#ff7eb3] via-[#ffd700] to-[#ffe066] text-[#17061b] shadow-lg"
                : "cursor-not-allowed border border-white/15 bg-white/8 text-white/45"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>{POLAROIDS_DATA.nextBtnLabel}</span>
          </button>
        </HapticTapWrapper>
      </div>

      {/* Enlarged 3D Flip Polaroid Modal */}
      <AnimatePresence>
        {activePolaroid && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActivePolaroid(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />

            <m.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative z-10 w-full max-w-sm"
            >
              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(14);
                    setIsModalFlipped((f) => !f);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#ffd700]/50 bg-[#1e0d25] px-4 py-1.5 text-xs font-bold text-[#ffe066]"
                >
                  <RotateCw className="h-3.5 w-3.5" /> Flip Note ↻
                </button>
                <button
                  type="button"
                  onClick={() => setActivePolaroid(null)}
                  aria-label="Close Polaroid"
                  className="cursor-pointer rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div
                onClick={() => setIsModalFlipped((f) => !f)}
                className="perspective-1000 h-[430px] w-full cursor-pointer"
              >
                <m.div
                  animate={{ rotateY: isModalFlipped ? 180 : 0 }}
                  transition={{ duration: 0.55 }}
                  className="preserve-3d relative h-full w-full"
                >
                  {/* Front */}
                  <div className="backface-hidden polaroid-card absolute inset-0 flex flex-col rounded-md p-4 pb-6">
                    <div className="flex-1 overflow-hidden rounded-xs bg-[#140718]">
                      <SmartMediaImage
                        relativePath={activePolaroid.image}
                        alt={activePolaroid.caption}
                        required={true}
                        className="h-full w-full object-cover"
                        placeholderClassName="h-full w-full rounded-none border-0"
                      />
                    </div>
                    <p className="mt-3 text-center font-cursive text-3xl text-[#3c1430]">
                      {activePolaroid.caption}
                    </p>
                  </div>

                  {/* Back Handwritten Note */}
                  <div className="backface-hidden rotate-y-180 polaroid-card absolute inset-0 flex flex-col items-center justify-center rounded-md p-7 text-center">
                    <span className="text-3xl">💌</span>
                    <h3 className="mt-3 font-cursive text-4xl text-[#9d1d5d]">
                      {activePolaroid.caption}
                    </h3>
                    <p className="mt-4 text-sm font-medium leading-relaxed text-[#3a1630]">
                      {activePolaroid.backNote}
                    </p>
                    <p className="mt-6 text-[11px] font-semibold text-[#8c275f]/70">
                      Tap card to flip back ↻
                    </p>
                  </div>
                </m.div>
              </div>
            </m.div>
          </div>
        )}
      </AnimatePresence>

      {/* Fake Comment Street Drawer */}
      <AnimatePresence>
        {commentsOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCommentsOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />

            <m.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#ff7eb3]/25 bg-[#120718] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 bg-[#1a0a21] px-4 py-4">
                <div>
                  <h3 className="text-base font-bold text-[#ffe066]">
                    💬 Comment Street
                  </h3>
                  <p className="text-xs text-[#ffb6d5]">
                    Public demand par khule reactions ✨
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCommentsOpen(false)}
                  aria-label="Close Comments"
                  className="cursor-pointer rounded-full p-2 text-white/75 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {POLAROIDS_DATA.presetComments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-2xl border border-white/10 bg-[#1b0b22] p-3.5 text-xs"
                  >
                    <p className="font-bold text-[#ff8ec0]">{c.author}</p>
                    <p className="mt-1 leading-relaxed text-[#ffeef6]">
                      {c.text}
                    </p>
                  </div>
                ))}

                {customComments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-2xl border border-[#ffd700]/35 bg-[#251029] p-3.5 text-xs"
                  >
                    <p className="font-bold text-[#ffe066]">{c.author}</p>
                    <p className="mt-1 leading-relaxed text-white">{c.text}</p>
                  </div>
                ))}

                {/* Key #11 (Comment Street) at the bottom */}
                <m.button
                  type="button"
                  onClick={() => onUnlockKey?.("key-11")}
                  animate={{
                    boxShadow: [
                      "0 0 8px rgba(255,215,0,0.18)",
                      "0 0 22px rgba(255,215,0,0.48)",
                      "0 0 8px rgba(255,215,0,0.18)",
                    ],
                  }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                  className="w-full cursor-pointer rounded-2xl border border-[#ffd700]/45 bg-gradient-to-r from-[#281326] to-[#282011] p-3.5 text-left text-xs"
                >
                  <p className="font-bold text-[#ffe066]">
                    {POLAROIDS_DATA.secretKeyComment.author} ✨
                  </p>
                  <p className="mt-1 leading-relaxed text-[#fff5d6]">
                    {POLAROIDS_DATA.secretKeyComment.text}
                  </p>
                </m.button>
              </div>

              {/* Add Comment Input */}
              <form
                onSubmit={handleAddComment}
                className="flex items-center gap-2 border-t border-white/10 bg-[#1a0a21] p-3.5"
              >
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Add a comment as Khushi Ji..."
                  className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#ff7eb3] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-3.5 py-2 text-xs font-bold text-[#17061b]"
                >
                  <Send className="h-3.5 w-3.5" /> Post
                </button>
              </form>
            </m.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
