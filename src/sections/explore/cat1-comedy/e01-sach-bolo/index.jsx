import { useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { Terminal, Send, Sparkles, ShieldAlert, CheckCircle2 } from "lucide-react";
import { E01_DATA } from "./data";
import { HapticTapWrapper, triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E01SachBolo({ onComplete, onUnlockKey, onShowToast }) {
  const [stage, setStage] = useState("rigged"); // "rigged" | "unhacking" | "real" | "done"
  const [roundIdx, setRoundIdx] = useState(0);
  const [revealedLen, setRevealedLen] = useState(0);
  const [glitchFlash, setGlitchFlash] = useState(false);

  const [realWish, setRealWish] = useState("");
  const rawBufferRef = useRef("");
  const hackerUnlockedRef = useRef(false);

  const currentRound = E01_DATA.rounds[roundIdx];
  const displayedRiggedText = currentRound
    ? currentRound.forcedText.slice(0, revealedLen)
    : "";

  const checkRawForUllu = (addedChars) => {
    if (!addedChars) return;
    rawBufferRef.current = (rawBufferRef.current + addedChars)
      .toUpperCase()
      .slice(-16);
    if (!hackerUnlockedRef.current && rawBufferRef.current.includes("ULLU")) {
      hackerUnlockedRef.current = true;
      setGlitchFlash(true);
      window.setTimeout(() => setGlitchFlash(false), 650);
      onShowToast?.("Hacker alert! Keyboard hack pakad liya! 🗝️", "gold");
      onUnlockKey?.("key-12");
    }
  };

  const handleRiggedInputChange = (e) => {
    const newVal = e.target.value;
    const prevVal = displayedRiggedText;
    // Extract newly typed character(s) from mobile or desktop input
    if (newVal.length > prevVal.length) {
      const added = newVal.slice(prevVal.length);
      checkRawForUllu(added);
    }

    triggerHaptic(8);
    setRevealedLen((len) => Math.min(currentRound.forcedText.length, len + 2));
  };

  const handleRiggedKeyDown = (e) => {
    if (e.key && e.key.length === 1) {
      checkRawForUllu(e.key);
    }
  };

  const handleSendRigged = () => {
    if (revealedLen < 4) {
      // Even if user didn't type yet, nudge them or auto-fill a bit
      setRevealedLen(currentRound.forcedText.length);
      return;
    }
    triggerHaptic(16);
    onShowToast?.(currentRound.sendToast, "info");
    logChoice({
      section: "E01 Sach Bolo",
      action: `Rigged Round ${roundIdx + 1}`,
      detail: currentRound.forcedText,
    });

    if (roundIdx + 1 < E01_DATA.rounds.length) {
      setRoundIdx((i) => i + 1);
      setRevealedLen(0);
    } else {
      setStage("unhacking");
      window.setTimeout(() => {
        setStage("real");
      }, 1500);
    }
  };

  const handleRealSubmit = (e) => {
    e.preventDefault();
    const trimmed = realWish.trim();
    if (!trimmed) {
      onShowToast?.("Kuch toh likho asli keyboard se 😜", "warn");
      return;
    }
    triggerHaptic([20, 35, 20]);
    logChoice({
      section: "E01 Sach Bolo",
      action: "Asli Wish Box",
      detail: trimmed,
    });
    setStage("done");
    onComplete?.(`Sach Bolo Wish: "${trimmed}"`);
  };

  return (
    <div className="mx-auto max-w-xl">
      <AnimatePresence mode="wait">
        {stage === "rigged" && currentRound && (
          <m.div
            key={`rigged-${currentRound.id}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`glass-plum relative overflow-hidden rounded-3xl p-5 sm:p-7 ${
              glitchFlash ? "ring-2 ring-[#4ade80] shadow-[0_0_36px_#4ade80]" : ""
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#ffe066]">
                <Terminal className="h-4 w-4 text-[#ff7eb3]" /> Truth Console •
                Round {roundIdx + 1}/3
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] text-[#ffb6d5]">
                100% Honest Mode
              </span>
            </div>

            <h3 className="mt-4 text-base font-bold leading-relaxed text-white sm:text-lg">
              {currentRound.prompt}
            </h3>

            <textarea
              rows={3}
              value={displayedRiggedText}
              onChange={handleRiggedInputChange}
              onKeyDown={handleRiggedKeyDown}
              placeholder="Apne keyboard par kuch bhi type karo..."
              className="mt-4 w-full rounded-2xl border border-[#ff7eb3]/40 bg-[#0d0514] p-4 text-sm text-[#ffe066] placeholder:text-white/35 focus:border-[#ffd700] focus:outline-none"
            />

            <div className="mt-2 flex items-center justify-between text-[11px] text-white/55">
              <span>Tip: Kuch bhi type karo, sach apne aap bahar aayega 🤭</span>
              {revealedLen < currentRound.forcedText.length && (
                <button
                  type="button"
                  onClick={() => setRevealedLen(currentRound.forcedText.length)}
                  className="cursor-pointer text-[#ff9ec7] underline"
                >
                  Auto-complete
                </button>
              )}
            </div>

            <div className="mt-5">
              <HapticTapWrapper onTap={handleSendRigged} className="w-full">
                <button
                  type="button"
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-5 py-3 text-sm font-bold text-[#17061b] shadow-lg"
                >
                  <Send className="h-4 w-4" /> Send Answer
                </button>
              </HapticTapWrapper>
            </div>
          </m.div>
        )}

        {stage === "unhacking" && (
          <m.div
            key="unhacking"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="glass-plum rounded-3xl p-8 text-center"
          >
            <ShieldAlert className="mx-auto h-12 w-12 animate-pulse text-[#4ade80]" />
            <h3 className="mt-3 text-lg font-bold text-[#4ade80]">
              Un-hacking Keyboard... 100%
            </h3>
            <p className="mt-1 text-xs text-[#ffe9f4]">
              Okay okay, mazaak khatam! Ab control wapas aapke haath mein 💛
            </p>
          </m.div>
        )}

        {stage === "real" && (
          <m.form
            key="real"
            onSubmit={handleRealSubmit}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-plum rounded-3xl p-5 sm:p-7"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7ef7b8]/15 px-3 py-1 text-xs font-bold text-[#a5ffd0]">
              <Sparkles className="h-3.5 w-3.5" /> Keyboard Un-Hacked ✓
            </span>
            <h3 className="mt-3 text-lg font-bold text-[#ffe066]">
              {E01_DATA.unhackTitle}
            </h3>
            <p className="mt-1 text-xs text-[#ffe9f4]/85">
              {E01_DATA.unhackSubtitle}
            </p>

            <textarea
              rows={4}
              value={realWish}
              onChange={(e) => setRealWish(e.target.value)}
              placeholder={E01_DATA.unhackPlaceholder}
              className="mt-4 w-full rounded-2xl border border-[#ffd700]/40 bg-[#0d0514] p-4 text-sm text-white placeholder:text-white/35 focus:border-[#ff7eb3] focus:outline-none"
            />

            <button
              type="submit"
              className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-5 py-3 text-sm font-bold text-[#17061b] shadow-lg"
            >
              <Send className="h-4 w-4" /> Save My Real Note 💛
            </button>
          </m.form>
        )}

        {stage === "done" && (
          <m.div
            key="done"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-plum rounded-3xl p-6 text-center sm:p-8"
          >
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#7ef7b8]" />
            <h3 className="mt-3 text-xl font-bold text-[#ffe066]">
              Real Note Saved to Choice Diary! 📓✨
            </h3>
            <p className="mt-2 rounded-2xl border border-white/10 bg-black/30 p-3.5 text-sm text-[#ffe9f4]">
              &ldquo;{realWish}&rdquo;
            </p>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
