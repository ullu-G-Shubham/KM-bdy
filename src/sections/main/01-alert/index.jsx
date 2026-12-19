import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { AlertTriangle, Trash2, Gift } from "lucide-react";
import { ALERT_DATA } from "./data";
import { HapticTapWrapper, triggerHaptic } from "../../../engine/hapticsEngine";
import { audioEngine } from "../../../engine/audioEngine";
import { logChoice } from "../../../engine/choiceLogger";
import Section02Welcome from "../02-welcome";

export default function Section01Alert({
  onUnlockKey,
  onCompleteSection,
  onShowToast,
  isCompleted,
}) {
  const [deleteAttempts, setDeleteAttempts] = useState(0);
  const [isShaking, setIsShaking] = useState(false);

  const handlePanicTap = () => {
    triggerHaptic([15, 25, 15]);
    onUnlockKey?.("key-08");
  };

  const handleDeleteClick = () => {
    triggerHaptic([35, 30, 35]);
    const nextAttempts = deleteAttempts + 1;
    setDeleteAttempts(nextAttempts);
    setIsShaking(true);
    window.setTimeout(() => setIsShaking(false), 480);

    logChoice({
      section: "01 Alert",
      action: "Delete Attempt",
      detail: `Tried to delete screenshots (${nextAttempts}x)`,
      meta: { deleteAttempts: nextAttempts },
    });

    onShowToast?.(ALERT_DATA.deleteToast, "warn");
  };

  const handleOpenSurprise = async () => {
    triggerHaptic([20, 40, 25]);
    try {
      confetti({
        particleCount: 85,
        spread: 72,
        origin: { y: 0.65 },
        colors: ["#ff7eb3", "#ffd700", "#ffe066", "#ffffff"],
      });
    } catch {
      // Ignore confetti errors
    }

    await audioEngine.setSceneTrack("welcome", { forcePlay: true });

    logChoice({
      section: "01 Alert",
      action: "Alert Resolved",
      detail: `Surprise khola after ${deleteAttempts} delete attempt(s)`,
      meta: { deleteAttempts },
    });

    onCompleteSection?.(1, { advanceTo: 2 });
  };

  return (
    <div className="relative flex min-h-[calc(100dvh-110px)] w-full items-center justify-center overflow-hidden px-4 py-8">
      {/* Softly Blurred Atmospheric Welcome Hero Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden opacity-45 blur-md"
      >
        <div className="flex min-h-[100dvh] w-full flex-col">
          <Section02Welcome previewMode={true} />
        </div>
      </div>

      {/* System Warning Alert Modal */}
      <m.div
        animate={isShaking ? { x: [0, -10, 10, -8, 8, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-red-400/40 bg-[#160717]/92 shadow-[0_24px_70px_rgba(0,0,0,0.85)] backdrop-blur-xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-red-300">
            <AlertTriangle className="h-4 w-4 text-red-400" />
            <span>{ALERT_DATA.headerTitle}</span>
          </div>
          <span className="rounded-full bg-red-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-red-300">
            CRITICAL
          </span>
        </div>

        <div className="p-6 text-center sm:p-7">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/40 bg-red-500/15 text-red-400 shadow-[0_0_24px_rgba(239,68,68,0.28)]">
            <AlertTriangle className="h-7 w-7" />
          </div>

          <p className="text-base font-medium leading-relaxed text-[#fff2f8] sm:text-lg">
            {ALERT_DATA.warningPrefix}
            <m.button
              type="button"
              onClick={handlePanicTap}
              animate={{ scale: [1, 1.09, 1], opacity: [0.9, 1, 0.9] }}
              transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
              className="mx-0.5 inline-block cursor-pointer rounded-md bg-red-500/20 px-1.5 py-0.5 font-bold text-red-400 underline decoration-red-400/50 decoration-dotted underline-offset-4 shadow-[0_0_16px_rgba(248,113,113,0.55)]"
            >
              {ALERT_DATA.panicHighlight}
            </m.button>
            {ALERT_DATA.warningSuffix}
          </p>

          <AnimatePresence>
            {deleteAttempts >= 1 && (
              <m.div
                initial={{ opacity: 0, y: -8, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.26 }}
                className="mt-5 rounded-2xl border border-amber-300/45 bg-red-950/55 px-4 py-3.5 shadow-[0_0_24px_rgba(251,191,36,0.2)]"
              >
                <p className="text-xl font-extrabold leading-snug text-amber-300 sm:text-2xl">
                  {ALERT_DATA.rejectionTitle}
                </p>
                <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#ffe3f1] sm:text-sm">
                  {ALERT_DATA.rejectionSubline}
                </p>
                <p className="mt-2 text-xs font-semibold text-[#ffe066]">
                  Screenshots delete attempts: {deleteAttempts} (Nahi hatenge yeh!
                  😜)
                </p>
              </m.div>
            )}
          </AnimatePresence>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleDeleteClick}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/8 px-4 py-3 text-sm font-semibold text-white/85 hover:bg-white/15"
            >
              <Trash2 className="h-4 w-4 text-red-300" />
              <span>{ALERT_DATA.deleteBtnLabel}</span>
            </button>

            <AnimatePresence>
              {deleteAttempts >= 1 && (
                <m.div
                  initial={{ opacity: 0, y: 10, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.3 }}
                  className="flex-1"
                >
                  <HapticTapWrapper onTap={handleOpenSurprise} className="w-full">
                    <button
                      type="button"
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff7eb3] via-[#ff99c8] to-[#ffd700] px-4 py-3 text-sm font-bold text-[#17061b] shadow-[0_8px_28px_rgba(255,126,179,0.45)]"
                    >
                      <Gift className="h-4 w-4" />
                      <span>{ALERT_DATA.openBtnLabel}</span>
                    </button>
                  </HapticTapWrapper>
                </m.div>
              )}
            </AnimatePresence>
          </div>

          {isCompleted && (
            <p className="mt-4 text-[11px] text-[#7ef7b8]">
              ✅ Completed — dubara click karke bhi aage ja sakti ho!
            </p>
          )}
        </div>
      </m.div>
    </div>
  );
}
