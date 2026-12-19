import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import {
  Download,
  Copy,
  MessageCircle,
  Sparkles,
  Check,
  Compass,
  FastForward,
} from "lucide-react";
import { LETTER_DATA } from "./data";
import { GLOBAL_CONFIG } from "../../../config/globalConfig";
import {
  SmartMediaImage,
  getMediaUrl,
} from "../../../utils/mediaHelper";
import { HapticTapWrapper, triggerHaptic } from "../../../engine/hapticsEngine";
import {
  formatFullDiaryText,
  getWhatsAppReportUrl,
  logChoice,
} from "../../../engine/choiceLogger";

export default function Section10Letter({
  progressState,
  onCompleteSection,
  onEnterExplore,
  onShowToast,
  isCompleted,
}) {
  const [stage, setStage] = useState(isCompleted ? "finale" : "envelope"); // "envelope" | "letter" | "finale"
  const [sealCracked, setSealCracked] = useState(false);

  const [typedCount, setTypedCount] = useState(0);
  const [colorReply, setColorReply] = useState("");
  const [colorSaved, setColorSaved] = useState(false);

  // Press & Hold Hug (2.5s)
  const [hugProgress, setHugProgress] = useState(0);
  const [hugDone, setHugDone] = useState(isCompleted);
  const hugIntervalRef = useRef(null);
  const hugStartRef = useRef(0);

  // Grand Finale puzzle dissolve flash
  const [puzzleDissolved, setPuzzleDissolved] = useState(isCompleted);
  const [copiedDiary, setCopiedDiary] = useState(false);

  const typingFinished = typedCount >= LETTER_DATA.letterText.length;

  useEffect(() => {
    if (stage !== "letter" || typingFinished) return;
    const t = window.setTimeout(() => {
      setTypedCount((c) => c + 1);
    }, 24);
    return () => window.clearTimeout(t);
  }, [stage, typedCount, typingFinished]);

  useEffect(() => {
    return () => {
      if (hugIntervalRef.current) {
        window.clearInterval(hugIntervalRef.current);
      }
    };
  }, []);

  const handleOpenEnvelope = () => {
    if (sealCracked) return;
    triggerHaptic([20, 35, 20]);
    setSealCracked(true);
    window.setTimeout(() => {
      setStage("letter");
    }, 650);
  };

  const handleSaveColorReply = (e) => {
    e.preventDefault();
    const val = colorReply.trim();
    if (!val) {
      onShowToast?.("Kuch toh likho na 😆", "info");
      return;
    }
    triggerHaptic(16);
    setColorSaved(true);
    logChoice({
      section: "11 Letter",
      action: "Outfit Color Reply",
      detail: val,
    });
    onShowToast?.(`🤭 Saved "${val}"! Ullu Ji khush ho gaye 💛`, "gold");
  };

  const stopHugHold = () => {
    if (hugIntervalRef.current) {
      window.clearInterval(hugIntervalRef.current);
      hugIntervalRef.current = null;
    }
    if (!hugDone) {
      setHugProgress(0);
    }
  };

  const startHugHold = () => {
    if (hugDone || hugIntervalRef.current) return;
    hugStartRef.current = Date.now();
    triggerHaptic(14);

    hugIntervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - hugStartRef.current;
      const pct = Math.min(
        100,
        Math.round((elapsed / LETTER_DATA.hugHoldDurationMs) * 100)
      );
      setHugProgress(pct);

      if (pct % 25 === 0 && pct > 0 && pct < 100) {
        triggerHaptic(12);
      }

      if (pct >= 100) {
        window.clearInterval(hugIntervalRef.current);
        hugIntervalRef.current = null;
        setHugDone(true);
        triggerHaptic([25, 40, 35]);

        try {
          confetti({
            particleCount: 110,
            spread: 90,
            origin: { y: 0.6 },
            colors: ["#ff7eb3", "#ffd700", "#ffe066", "#ffffff"],
          });
        } catch {
          // Ignore
        }

        logChoice({
          section: "11 Letter",
          action: "Hug Sent",
          detail: "Held for 2.5s — Hug Received by Ullu Ji! 🤗💛",
        });

        onCompleteSection?.(11, { advanceTo: null, exploreUnlocked: true });
        onShowToast?.("🤗 Hug Received by Ullu Ji! 💛", "gold");

        window.setTimeout(() => {
          setStage("finale");
          window.setTimeout(() => setPuzzleDissolved(true), 600);
        }, 900);
      }
    }, 40);
  };

  const handleDownloadHdPhoto = async () => {
    const photoUrl = getMediaUrl(GLOBAL_CONFIG.media.mainPuzzleImage);
    try {
      const res = await fetch(photoUrl);
      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (!res.ok || ct.includes("text/html")) {
        onShowToast?.(
          "Photo file add hone ke baad download ready hogi: public/media/00-global/mystery-puzzle-1.jpg",
          "info"
        );
        return;
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = "Khushi_Birthday_Memory.jpg";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
      onShowToast?.("📥 HD Photo downloaded!", "success");
    } catch {
      onShowToast?.(
        "Photo download abhi unavailable hai — file public/media/00-global/mystery-puzzle-1.jpg check karein.",
        "warn"
      );
    }
  };

  const handleDownloadDiaryTxt = () => {
    const text = formatFullDiaryText(progressState);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Khushi_Birthday_Diary.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onShowToast?.("📥 Khushi_Birthday_Diary.txt downloaded!", "success");
  };

  const handleCopyDiary = async () => {
    const text = formatFullDiaryText(progressState);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDiary(true);
      window.setTimeout(() => setCopiedDiary(false), 2000);
      onShowToast?.("📋 Full Diary Text copied!", "success");
    } catch {
      onShowToast?.("Clipboard blocked — .txt download try karo!", "warn");
    }
  };

  const handleSendWhatsApp = () => {
    window.open(getWhatsAppReportUrl(progressState), "_blank", "noopener,noreferrer");
  };

  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (hugProgress / 100) * ringCircumference;

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-9">
      <AnimatePresence mode="wait">
        {/* STAGE 1: YELLOW-ROSE WAX SEAL ENVELOPE */}
        {stage === "envelope" && (
          <m.div
            key="envelope"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94 }}
            className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-center justify-center"
          >
            <div className="relative w-full overflow-hidden rounded-3xl border border-[#ffd700]/45 bg-gradient-to-br from-[#2a0e2e] via-[#1c0821] to-[#240b26] p-8 text-center shadow-[0_24px_65px_rgba(0,0,0,0.75)]">
              {/* Envelope V-flap visual */}
              <div
                aria-hidden="true"
                className="pointer-events-none mx-auto mb-4 h-16 w-full max-w-xs border-b-2 border-[#ffd700]/30 bg-gradient-to-b from-[#39123d]/70 to-transparent [clip-path:polygon(0_0,100%_0,50%_100%)]"
              />

              <p className="font-cursive text-4xl text-[#ffe066] text-glow-gold">
                A Letter For You
              </p>
              <p className="mt-1 text-xs text-[#ffb6d5]">
                Yellow-Rose Wax Seal ke peeche chhupa dil ka paigaam ✨
              </p>

              <m.button
                type="button"
                onClick={handleOpenEnvelope}
                animate={
                  sealCracked
                    ? { scale: [1, 1.35, 0], rotate: [0, 18, -24], opacity: 0 }
                    : { scale: [1, 1.07, 1] }
                }
                transition={{
                  duration: sealCracked ? 0.55 : 1.7,
                  repeat: sealCracked ? 0 : Infinity,
                }}
                whileTap={{ scale: 0.92 }}
                className="mx-auto mt-6 flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-[#ffe066] bg-gradient-to-br from-[#ffd700] via-[#f4c430] to-[#d49b00] text-[#280b18] shadow-[0_0_36px_rgba(255,215,0,0.7)]"
              >
                <span className="text-3xl">💛</span>
                <span className="mt-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                  {LETTER_DATA.sealPrompt}
                </span>
              </m.button>
            </div>
          </m.div>
        )}

        {/* STAGE 2 & 3: LETTER + CHEEKY REPLY + PRESS & HOLD HUG */}
        {stage === "letter" && (
          <m.div
            key="letter"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-6"
          >
            {/* Parchment Letter Card */}
            <div className="glass-plum rounded-3xl border-[#ffd700]/45 p-5 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-cursive text-4xl text-[#ffe066] text-glow-gold sm:text-5xl">
                  {LETTER_DATA.letterHeading}
                </h2>
                {!typingFinished && (
                  <button
                    type="button"
                    onClick={() => setTypedCount(LETTER_DATA.letterText.length)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/85"
                  >
                    <FastForward className="h-3 w-3" /> Show Full Letter
                  </button>
                )}
              </div>

              <div className="mt-4 rounded-2xl border border-[#ffe066]/30 bg-gradient-to-b from-[#251226]/90 to-[#160a1b]/95 p-5 shadow-inner">
                <p className="text-sm leading-relaxed text-[#fff5fb] sm:text-base sm:leading-loose">
                  {LETTER_DATA.letterText.slice(0, typedCount)}
                  {!typingFinished && (
                    <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-[#ffe066] align-middle" />
                  )}
                </p>
              </div>

              {/* Cheeky Outfit Color Reply Box */}
              <form
                onSubmit={handleSaveColorReply}
                className="mt-5 rounded-2xl border border-[#ff7eb3]/35 bg-black/30 p-4"
              >
                <label className="block text-xs font-semibold text-[#ffb6d5]">
                  {LETTER_DATA.cheekyPrompt}
                </label>
                <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={colorReply}
                    onChange={(e) => setColorReply(e.target.value)}
                    placeholder="Color batao jaldi... 😆"
                    className="flex-1 rounded-xl border border-white/15 bg-[#120718] px-3.5 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#ffd700] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-4 py-2 text-xs font-bold text-[#17061b]"
                  >
                    {colorSaved && <Check className="h-3.5 w-3.5" />}
                    <span>{LETTER_DATA.cheekySaveLabel}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Stage 3: Press & Hold Hug */}
            <div className="glass-plum rounded-3xl p-6 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#ffe066]">
                One Last Ritual Before The Grand Reveal
              </p>
              <p className="mt-1 text-sm text-[#ffe9f4]">
                Button ko 2.5 seconds tak dabaye rakho ✨
              </p>

              <div className="mt-5 flex flex-col items-center justify-center">
                <div className="relative flex h-28 w-28 items-center justify-center">
                  <svg
                    className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                    viewBox="0 0 104 104"
                  >
                    <circle
                      cx="52"
                      cy="52"
                      r={ringRadius}
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="6"
                      fill="none"
                    />
                    <circle
                      cx="52"
                      cy="52"
                      r={ringRadius}
                      stroke="#ffd700"
                      strokeWidth="6"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>

                  <m.button
                    type="button"
                    onPointerDown={startHugHold}
                    onPointerUp={stopHugHold}
                    onPointerLeave={stopHugHold}
                    onPointerCancel={stopHugHold}
                    whileTap={{ scale: 0.94 }}
                    className="flex h-20 w-20 cursor-pointer select-none flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#ff7eb3] to-[#ffd700] text-2xl text-[#17061b] shadow-[0_0_28px_rgba(255,126,179,0.5)]"
                  >
                    <span>🤗</span>
                    <span className="text-[10px] font-extrabold">
                      {hugDone ? "100%" : `${hugProgress}%`}
                    </span>
                  </m.button>
                </div>

                <p className="mt-3 text-xs font-bold text-[#ffe066]">
                  {hugDone ? LETTER_DATA.hugReceivedText : LETTER_DATA.hugBtnLabel}
                </p>
              </div>
            </div>
          </m.div>
        )}

        {/* STAGE 4: GRAND BIRTHDAY FINALE REWARD HUB */}
        {stage === "finale" && (
          <m.div
            key="finale"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            {/* 1. 10/10 Mystery Photo #1 Grand HD Reveal */}
            <div className="px-2 py-4 text-center sm:p-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ffd700]/20 px-3.5 py-1 text-xs font-bold text-[#ffe066]">
                <Sparkles className="h-3.5 w-3.5" /> {LETTER_DATA.puzzleRevealTitle}
              </span>

              <div className="relative mx-auto mt-5 aspect-[2/3] w-full max-w-[300px] overflow-hidden rounded-2xl border-2 border-[#ffd700]/65 shadow-[0_0_40px_rgba(255,215,0,0.3)]">
                <SmartMediaImage
                  relativePath={GLOBAL_CONFIG.media.mainPuzzleImage}
                  alt="Mystery Photo #1 Revealed"
                  required={true}
                  className="h-full w-full object-cover"
                  placeholderClassName="h-full w-full rounded-none border-0"
                />

                {/* Golden Flash / Grid Dissolve Overlay */}
                <AnimatePresence>
                  {!puzzleDissolved && (
                    <m.div
                      initial={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.9 }}
                      className="pointer-events-none absolute inset-0 grid grid-cols-2 grid-rows-5 gap-[2px] bg-[#ffd700]/30"
                    >
                      {Array.from({ length: 10 }, (_, i) => (
                        <div
                          key={i}
                          className="bg-gradient-to-br from-[#ff7eb3]/60 to-[#ffd700]/60 backdrop-blur-[2px]"
                        />
                      ))}
                    </m.div>
                  )}
                </AnimatePresence>
              </div>

              <p className="mt-4 text-sm font-medium text-[#ffe9f4]">
                {LETTER_DATA.puzzleRevealCaption}
              </p>

              <button
                type="button"
                onClick={handleDownloadHdPhoto}
                className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[#ffd700]/55 bg-[#ffd700]/15 px-5 py-2.5 text-xs font-bold text-[#ffe066] hover:bg-[#ffd700]/25"
              >
                <Download className="h-4 w-4" /> 📥 Download Photo
              </button>
            </div>

            {/* 2. Choice Diary Share Card (3 buttons) */}
            <div className="px-2 py-4 sm:p-4">
              <h3 className="text-center text-base font-bold text-[#ffb6d5]">
                📓 Share &amp; Save Your Birthday Diary
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={handleDownloadDiaryTxt}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#ffd700]/45 bg-[#ffd700]/15 px-3 py-3 text-xs font-semibold text-[#ffe066] hover:bg-[#ffd700]/25"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span>📥 Save My Birthday Diary (.txt)</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyDiary}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#ff7eb3]/45 bg-[#ff7eb3]/15 px-3 py-3 text-xs font-semibold text-[#ffd1e6] hover:bg-[#ff7eb3]/25"
                >
                  {copiedDiary ? (
                    <Check className="h-4 w-4 shrink-0" />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0" />
                  )}
                  <span>📋 Copy Full Diary Text</span>
                </button>

                <button
                  type="button"
                  onClick={handleSendWhatsApp}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#7ef7b8]/45 bg-[#7ef7b8]/15 px-3 py-3 text-xs font-semibold text-[#a5ffd0] hover:bg-[#7ef7b8]/25"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>💬 Send Short Report to Ullu Ji</span>
                </button>
              </div>
            </div>

            {/* 3. Khushi Nagri Explore Portal Card */}
            <div className="relative px-2 py-6 text-center sm:p-8">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ffd700]/20 text-3xl">
                🌍
              </div>
              <h3 className="text-lg font-bold leading-relaxed text-[#ffe066] sm:text-xl">
                {LETTER_DATA.explorePortalTitle}
              </h3>

              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setStage("letter")}
                  className="cursor-pointer rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-semibold text-white hover:bg-white/15"
                >
                  💌 Re-read Letter
                </button>

                <HapticTapWrapper onTap={() => onEnterExplore?.()}>
                  <button
                    type="button"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff7eb3] via-[#ffd700] to-[#ffe066] px-6 py-3 text-sm font-bold text-[#17061b] shadow-lg"
                  >
                    <Compass className="h-4 w-4" />
                    <span>{LETTER_DATA.explorePortalBtn}</span>
                  </button>
                </HapticTapWrapper>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
