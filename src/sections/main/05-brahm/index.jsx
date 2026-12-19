import { useEffect, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Sparkles, CheckCircle2, FastForward } from "lucide-react";
import { BRAHM_DATA } from "./data";
import { HapticTapWrapper, triggerHaptic } from "../../../engine/hapticsEngine";
import { logChoice } from "../../../engine/choiceLogger";

export default function Section05Brahm({
  onCompleteSection,
  onShowToast,
  isCompleted,
}) {
  const [stage, setStage] = useState("shayari"); // "shayari" | "quiz" | "done"
  const fullShayari = BRAHM_DATA.shayariLines.join("\n");
  const [typedCount, setTypedCount] = useState(0);

  const [roundIdx, setRoundIdx] = useState(0);
  const [runawayPos, setRunawayPos] = useState({ x: 0, y: 0 });
  const [roundChases, setRoundChases] = useState(0);
  const [totalChases, setTotalChases] = useState(0);

  const typingFinished = typedCount >= fullShayari.length;

  useEffect(() => {
    if (stage !== "shayari" || typingFinished) return;
    const timer = window.setTimeout(() => {
      setTypedCount((c) => c + 1);
    }, 30);
    return () => window.clearTimeout(timer);
  }, [stage, typedCount, typingFinished]);

  const currentRound = BRAHM_DATA.quizRounds[roundIdx];

  const handleRunawayDodge = () => {
    triggerHaptic([12, 20]);
    const nextRoundChases = roundChases + 1;
    const nextTotal = totalChases + 1;
    setRoundChases(nextRoundChases);
    setTotalChases(nextTotal);

    const randX = Math.round((Math.random() - 0.5) * 180);
    const randY = Math.round((Math.random() - 0.5) * 95);
    setRunawayPos({ x: randX, y: randY });

    const taunts = BRAHM_DATA.runawayTaunts;
    onShowToast?.(taunts[(nextTotal - 1) % taunts.length], "info");
  };

  const handleStayAnswer = () => {
    triggerHaptic(18);
    logChoice({
      section: "06 Brahm",
      action: `Quiz Round ${roundIdx + 1}`,
      detail: `Selected "${currentRound.stayLabel}" after ${roundChases} chase(s)`,
      meta: { round: roundIdx + 1, chases: roundChases },
    });

    if (roundIdx + 1 < BRAHM_DATA.quizRounds.length) {
      setRoundIdx((i) => i + 1);
      setRoundChases(0);
      setRunawayPos({ x: 0, y: 0 });
    } else {
      try {
        confetti({
          particleCount: 95,
          spread: 75,
          origin: { y: 0.65 },
          colors: ["#ff7eb3", "#ffd700", "#ffe066", "#7ef7b8"],
        });
      } catch {
        // Ignore confetti errors
      }
      logChoice({
        section: "06 Brahm",
        action: "Quiz Completed",
        detail: `Finished all 5 rounds with ${totalChases} total runaway chases`,
        meta: { totalChases },
      });
      setStage("done");
      onCompleteSection?.(6, { advanceTo: null });
    }
  };

  const finalVerdictText = BRAHM_DATA.verdictTemplate.replace(
    "{chaseCount}",
    String(totalChases)
  );

  return (
    <div className="relative z-10 mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
      <AnimatePresence mode="wait">
        {stage === "shayari" && (
          <m.div
            key="shayari"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="mx-auto max-w-2xl px-1 py-4 sm:px-4"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffd700]/40 bg-[#ffd700]/12 px-3 py-1 text-xs font-semibold text-[#ffe066]">
              {BRAHM_DATA.badgeText}
            </span>

            <h2 className="mt-4 font-cursive text-4xl text-[#ff8ec0] text-glow-rose sm:text-5xl">
              {BRAHM_DATA.shayariHeading}
            </h2>

            <div className="mt-5 min-h-[190px] rounded-2xl border border-[#ffd700]/30 bg-black/35 p-5">
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#fff4fa] sm:text-base sm:leading-loose">
                {fullShayari.slice(0, typedCount)}
                {!typingFinished && (
                  <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-[#ffe066] align-middle" />
                )}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              {!typingFinished ? (
                <button
                  type="button"
                  onClick={() => setTypedCount(fullShayari.length)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white/85 hover:bg-white/15"
                >
                  <FastForward className="h-3.5 w-3.5" /> Skip Typing
                </button>
              ) : (
                <span className="text-xs font-medium text-[#ffe066]">
                  ✨ Waah waah!
                </span>
              )}

              <HapticTapWrapper
                disabled={!typingFinished && !isCompleted}
                onTap={() => {
                  setRoundIdx(0);
                  setRoundChases(0);
                  setRunawayPos({ x: 0, y: 0 });
                  setStage("quiz");
                }}
              >
                <button
                  type="button"
                  disabled={!typingFinished && !isCompleted}
                  className={`rounded-2xl px-5 py-3 text-sm font-bold ${
                    typingFinished || isCompleted
                      ? "cursor-pointer bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] text-[#17061b] shadow-lg"
                      : "cursor-not-allowed bg-white/10 text-white/40"
                  }`}
                >
                  {BRAHM_DATA.stage2StartBtn}
                </button>
              </HapticTapWrapper>
            </div>
          </m.div>
        )}

        {stage === "quiz" && currentRound && (
          <m.div
            key={currentRound.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="mx-auto max-w-2xl px-1 py-4 text-center sm:px-4"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#ffb6d5]">
              <span>{BRAHM_DATA.quizIntro}</span>
              <span className="shrink-0 rounded-full bg-[#ffd700]/15 px-2.5 py-0.5 text-[#ffe066]">
                Q{roundIdx + 1}/{BRAHM_DATA.quizRounds.length}
              </span>
            </div>

            <h3 className="mt-4 text-lg font-bold leading-snug text-white sm:text-xl">
              {currentRound.question}
            </h3>

            {/* Runaway Arena */}
            <div className="relative mt-6 flex min-h-[185px] flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl border border-white/10 bg-black/25 p-5 sm:flex-row">
              <HapticTapWrapper onTap={handleStayAnswer}>
                <button
                  type="button"
                  className="cursor-pointer rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-5 py-3 text-sm font-bold text-[#17061b] shadow-lg"
                >
                  {currentRound.stayLabel}
                </button>
              </HapticTapWrapper>

              <m.button
                type="button"
                animate={{ x: runawayPos.x, y: runawayPos.y }}
                transition={{ type: "spring", stiffness: 360, damping: 20 }}
                onMouseEnter={handleRunawayDodge}
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleRunawayDodge();
                }}
                onClick={handleRunawayDodge}
                className="cursor-pointer rounded-2xl border border-white/25 bg-[#26112e] px-4 py-3 text-xs font-semibold text-white/85"
              >
                {currentRound.runawayLabel}
              </m.button>
            </div>

            <p className="mt-3 text-xs text-[#ffe066]">
              Button Chase Count:{" "}
              <span className="font-bold">{totalChases}</span>
            </p>
          </m.div>
        )}

        {stage === "done" && (
          <m.div
            key="done"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mx-auto max-w-xl px-2 py-4 text-center sm:px-6"
          >
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7ef7b8]/15 text-[#7ef7b8]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold text-[#ffe066] sm:text-2xl">
              {BRAHM_DATA.completedHeading}
            </h2>
            <p className="mt-3 rounded-2xl border border-[#ffd700]/30 bg-black/30 px-4 py-3 text-sm font-medium leading-relaxed text-[#ffe9f4]">
              {finalVerdictText}
            </p>

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setRoundIdx(0);
                  setRoundChases(0);
                  setTotalChases(0);
                  setRunawayPos({ x: 0, y: 0 });
                  setStage("quiz");
                }}
                className="cursor-pointer rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-xs font-semibold text-white hover:bg-white/15"
              >
                🔄 Replay Quiz
              </button>

              <HapticTapWrapper
                onTap={() => onCompleteSection?.(6, { advanceTo: 7 })}
              >
                <button
                  type="button"
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-6 py-3 text-sm font-bold text-[#17061b] shadow-lg"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{BRAHM_DATA.nextBtnLabel}</span>
                </button>
              </HapticTapWrapper>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {isCompleted && stage === "shayari" && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => onCompleteSection?.(6, { advanceTo: 7 })}
            className="cursor-pointer text-xs font-semibold text-[#7ef7b8] underline underline-offset-4"
          >
            ✅ Completed — Seedhe Section 07 par jaayein →
          </button>
        </div>
      )}
    </div>
  );
}
