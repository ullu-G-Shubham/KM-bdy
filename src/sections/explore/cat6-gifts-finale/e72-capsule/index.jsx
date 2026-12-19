import { useEffect, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Hourglass, Lock, Unlock, CheckCircle2 } from "lucide-react";
import { E72_DATA } from "./data";
import { TOTAL_EXPLORE_SECTIONS } from "../../khushiNagriData";
import { GLOBAL_CONFIG } from "../../../../config/globalConfig";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

const CAPSULE_NOTE_KEY = "khushi_e72_future_note_v1";

function loadSealedNote() {
  try {
    const raw = window.localStorage.getItem(CAPSULE_NOTE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function E72Capsule({ progressState, onComplete, onShowToast }) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [creatorPreviewOpen, setCreatorPreviewOpen] = useState(false);
  const [sealedNote, setSealedNote] = useState(() => loadSealedNote());
  const [noteInput, setNoteInput] = useState("");
  const [completedSent, setCompletedSent] = useState(() =>
    Boolean(loadSealedNote())
  );

  useEffect(() => {
    const t = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  const unlockMs = new Date(GLOBAL_CONFIG.timeCapsuleUnlockDate).getTime();
  const remainingSec = Math.max(0, Math.floor((unlockMs - nowMs) / 1000));
  const days = Math.floor(remainingSec / 86400);
  const hours = Math.floor((remainingSec % 86400) / 3600);
  const mins = Math.floor((remainingSec % 3600) / 60);
  const secs = remainingSec % 60;

  const isLetterOpen = remainingSec === 0 || creatorPreviewOpen;

  const handleCreatorPreview = () => {
    triggerHaptic([18, 35, 18]);
    setCreatorPreviewOpen(true);
    try {
      confetti({
        particleCount: 70,
        spread: 75,
        origin: { y: 0.6 },
        colors: ["#ffe066", "#ff7eb3", "#fff"],
      });
    } catch {
      // Ignore
    }
  };

  const handleSealFutureNote = (e) => {
    e.preventDefault();
    const text = noteInput.trim();
    if (!text) {
      onShowToast?.("Future Khushi Ji ke liye kuch toh likho ji! 💌", "warn");
      return;
    }

    triggerHaptic([20, 40, 20]);
    const saved = {
      text,
      sealedAt: new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    };
    setSealedNote(saved);
    setNoteInput("");

    try {
      window.localStorage.setItem(CAPSULE_NOTE_KEY, JSON.stringify(saved));
    } catch {
      // Ignore
    }

    try {
      confetti({
        particleCount: 95,
        spread: 85,
        origin: { y: 0.65 },
        colors: ["#ffe066", "#ff7eb3", "#7ef7b8"],
      });
    } catch {
      // Ignore
    }

    logChoice({
      section: "E55 Capsule",
      action: "Time Capsule Sealed",
      detail: `Future Self Note: "${text}"`,
    });
    onShowToast?.("🕰️ Future Time Capsule Wax-Sealed!", "gold");

    if (!completedSent) {
      setCompletedSent(true);
      onComplete?.(`Sealed Future Note for ${GLOBAL_CONFIG.timeCapsuleUnlockDate}`);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      {/* Stage 1: Sealed Time Capsule & Live Countdown */}
      <div className="glass-plum rounded-3xl p-5 sm:p-7">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ffe066]/45 bg-[#ffe066]/15 text-[#ffe066]">
          <Hourglass className="h-6 w-6" />
        </div>
        <h2 className="font-cursive text-3xl text-[#ffe066] sm:text-4xl">
          {E72_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E72_DATA.subtitle}
        </p>

        {!isLetterOpen ? (
          <div className="mt-5 rounded-2xl border border-[#ffe066]/45 bg-black/45 p-5">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#ff9ec7]">
              <Lock className="h-4 w-4" /> Sealed Until{" "}
              {new Date(GLOBAL_CONFIG.timeCapsuleUnlockDate).toLocaleDateString(
                "en-IN",
                { day: "numeric", month: "long", year: "numeric" }
              )}
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2">
              {[
                { v: days, k: "Days" },
                { v: hours, k: "Hours" },
                { v: mins, k: "Mins" },
                { v: secs, k: "Secs" },
              ].map((cell) => (
                <div
                  key={cell.k}
                  className="rounded-xl border border-white/10 bg-[#1a0a18] p-2.5"
                >
                  <div className="font-mono text-xl font-extrabold text-[#ffe066]">
                    {cell.k === "Days" ? cell.v : String(cell.v).padStart(2, "0")}
                  </div>
                  <div className="text-[10px] text-white/65">{cell.k}</div>
                </div>
              ))}
            </div>

            {progressState?.creatorMode && (
              <button
                type="button"
                onClick={handleCreatorPreview}
                className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#ffe066]/55 bg-[#ffe066]/15 px-4 py-1.5 text-xs font-bold text-[#ffe066]"
              >
                <Unlock className="h-3.5 w-3.5" /> 🔓 Creator Preview Unlock
              </button>
            )}
          </div>
        ) : (
          <m.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-5 rounded-2xl border-2 border-[#ffe066] bg-gradient-to-br from-[#2d1322] via-[#1c0a17] to-[#30200b] p-5"
          >
            <p className="text-sm font-extrabold text-[#ffe066]">
              {E72_DATA.futureLetterTitle}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#fff5fb] sm:text-sm">
              {E72_DATA.futureLetterBody}
            </p>
          </m.div>
        )}
      </div>

      {/* Stage 2: Always Open — Write a Note to Future Khushi */}
      <div className="glass-plum rounded-3xl p-5 sm:p-6">
        <h3 className="text-sm font-extrabold text-[#ffe066] sm:text-base">
          {E72_DATA.futureNotePrompt}
        </h3>

        {sealedNote ? (
          <m.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 space-y-3 rounded-2xl border-2 border-[#ffe066]/60 bg-[#261214]/90 p-5"
          >
            <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-[#ffe066]/20 px-3.5 py-1 text-xs font-extrabold text-[#ffe066]">
              💮 Wax-Sealed on {sealedNote.sealedAt}
            </div>
            <p className="text-sm italic leading-relaxed text-[#fff5fb]">
              "{sealedNote.text}"
            </p>
            <p className="flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
              <CheckCircle2 className="h-4 w-4" /> {TOTAL_EXPLORE_SECTIONS}/
              {TOTAL_EXPLORE_SECTIONS} Final Time Capsule Sealed!
            </p>
          </m.div>
        ) : (
          <form onSubmit={handleSealFutureNote} className="mt-4 space-y-3">
            <textarea
              rows={3}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder={E72_DATA.futureNotePlaceholder}
              className="w-full rounded-2xl border border-[#ffe066]/40 bg-black/45 p-3.5 text-xs text-white placeholder:text-white/40 focus:border-[#ffe066] focus:outline-none sm:text-sm"
            />
            <m.button
              type="submit"
              whileTap={{ scale: 0.96 }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#ffe066] px-6 py-2.5 text-xs font-extrabold text-[#17061b] shadow-lg"
            >
              🕰️ Seal My Future Note
            </m.button>
          </form>
        )}
      </div>
    </div>
  );
}
