import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { Film, Play, Sparkles } from "lucide-react";
import { KM_REEL_DATA } from "./data";
import {
  checkOptionalMediaExists,
  getExpectedPublicPath,
  getMediaUrl,
} from "../../../utils/mediaHelper";
import { audioEngine } from "../../../engine/audioEngine";
import { HapticTapWrapper, triggerHaptic } from "../../../engine/hapticsEngine";
import { logChoice } from "../../../engine/choiceLogger";

export default function Section07KmReel({
  onCompleteSection,
  onShowToast,
  isCompleted,
}) {
  const [videoExists, setVideoExists] = useState(null);
  const [videoError, setVideoError] = useState(false);
  const [reelReadyToAdvance, setReelReadyToAdvance] = useState(false);
  const [simulatingPreview, setSimulatingPreview] = useState(false);
  const [emojiCounts, setEmojiCounts] = useState({});
  const [floatingEmojis, setFloatingEmojis] = useState([]);

  const videoRef = useRef(null);
  const bgPausedRef = useRef(false);

  const videoUrl = getMediaUrl(KM_REEL_DATA.videoPath);

  useEffect(() => {
    let active = true;
    checkOptionalMediaExists(KM_REEL_DATA.videoPath).then((exists) => {
      if (active) setVideoExists(exists);
    });
    return () => {
      active = false;
      if (bgPausedRef.current) {
        bgPausedRef.current = false;
        audioEngine.resumeAfterVoice();
      }
    };
  }, []);

  const pauseBgForVideo = () => {
    if (!bgPausedRef.current) {
      bgPausedRef.current = true;
      audioEngine.pauseForVoice();
    }
  };

  const resumeBgAfterVideo = () => {
    if (bgPausedRef.current) {
      bgPausedRef.current = false;
      audioEngine.resumeAfterVoice();
    }
  };

  const handleVideoTimeUpdate = () => {
    const el = videoRef.current;
    if (!el || !el.duration || Number.isNaN(el.duration)) return;
    if (el.currentTime / el.duration >= 0.7 && !reelReadyToAdvance) {
      setReelReadyToAdvance(true);
    }
  };

  const handleSimulatePreview = () => {
    triggerHaptic(16);
    setSimulatingPreview(true);
    onShowToast?.("🎬 Reel preview simulated! Reactions bhi try karo ✨", "info");
    window.setTimeout(() => {
      setReelReadyToAdvance(true);
    }, 900);
  };

  const handleEmojiTap = (emoji) => {
    triggerHaptic(12);
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const leftPct = 15 + Math.round(Math.random() * 70);
    setFloatingEmojis((prev) => [...prev.slice(-18), { id, emoji, leftPct }]);
    window.setTimeout(() => {
      setFloatingEmojis((prev) => prev.filter((item) => item.id !== id));
    }, 1500);

    setEmojiCounts((prev) => ({
      ...prev,
      [emoji]: (prev[emoji] || 0) + 1,
    }));
  };

  const handleNext = () => {
    triggerHaptic([18, 30, 18]);
    resumeBgAfterVideo();
    logChoice({
      section: "08 KM Reel",
      action: "Reel Completed",
      detail: `Emoji reactions: ${JSON.stringify(emojiCounts)}`,
      meta: { emojiCounts },
    });
    onCompleteSection?.(8, { advanceTo: 9 });
  };

  const showMissingFallback = videoExists === false || videoError;
  const canAdvance = reelReadyToAdvance || isCompleted;

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff7eb3]/40 bg-[#ff7eb3]/12 px-3.5 py-1 text-xs font-semibold text-[#ffb6d5]">
          🎬 KM Reel Theatre
        </span>
        <h2 className="mt-3 font-cursive text-4xl text-[#ff8ec0] text-glow-rose sm:text-5xl">
          {KM_REEL_DATA.heading}
        </h2>
        <p className="mt-1.5 text-xs font-medium text-[#ffe066] sm:text-sm">
          {KM_REEL_DATA.subtitle}
        </p>
      </div>

      {/* Open Cinema Video Frame */}
      <div className="relative mt-6 overflow-hidden">
        <div className="relative overflow-hidden rounded-2xl border border-[#ff7eb3]/35 bg-[#09040d]">
          {!showMissingFallback ? (
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              playsInline
              preload="metadata"
              onPlay={pauseBgForVideo}
              onPause={resumeBgAfterVideo}
              onEnded={() => {
                resumeBgAfterVideo();
                setReelReadyToAdvance(true);
              }}
              onTimeUpdate={handleVideoTimeUpdate}
              onError={() => setVideoError(true)}
              className="mx-auto max-h-[62dvh] w-full bg-black object-contain"
            />
          ) : (
            <div className="flex min-h-[280px] flex-col items-center justify-center bg-gradient-to-br from-[#1d0c24] via-[#120618] to-[#271327] p-6 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#ffd700]/40 bg-[#ffd700]/12 text-[#ffe066]">
                <Film className="h-7 w-7" />
              </div>
              <p className="text-sm font-bold text-[#ffe066]">
                {simulatingPreview
                  ? "✨ Cinema Preview Mode Active!"
                  : "Special Reel Video Slot Ready 🎬"}
              </p>
              <p className="mt-2 max-w-sm break-all rounded-xl border border-[#ff7eb3]/30 bg-black/45 px-3 py-2 font-mono text-[11px] text-[#ffd7e8]">
                Add file: {getExpectedPublicPath(KM_REEL_DATA.videoPath)}
              </p>
              <button
                type="button"
                onClick={handleSimulatePreview}
                className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-4 py-2 text-xs font-bold text-[#17061b] shadow-lg"
              >
                <Play className="h-3.5 w-3.5" /> Simulate Reel Preview ✨
              </button>
            </div>
          )}

          {/* Instagram-Live Style Floating Emoji Overlay */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <AnimatePresence>
              {floatingEmojis.map((item) => (
                <m.span
                  key={item.id}
                  style={{ left: `${item.leftPct}%` }}
                  initial={{ opacity: 0.95, bottom: 12, scale: 0.85 }}
                  animate={{
                    opacity: 0,
                    bottom: "82%",
                    scale: 1.55,
                    x: [0, -12, 12, 0],
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.45, ease: "easeOut" }}
                  className="absolute text-2xl sm:text-3xl"
                >
                  {item.emoji}
                </m.span>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Live Floating Emoji Reaction Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {KM_REEL_DATA.reactionEmojis.map((emoji) => (
            <m.button
              key={emoji}
              type="button"
              whileTap={{ scale: 1.3 }}
              onClick={() => handleEmojiTap(emoji)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#ff7eb3]/35 bg-[#230e2b] px-3 py-1.5 text-base hover:border-[#ffd700]/65"
            >
              <span>{emoji}</span>
              {emojiCounts[emoji] ? (
                <span className="font-mono text-[11px] font-bold text-[#ffe066]">
                  {emojiCounts[emoji]}
                </span>
              ) : null}
            </m.button>
          ))}
        </div>

        {/* Next Button */}
        <div className="mt-5 text-center">
          <HapticTapWrapper
            disabled={!canAdvance}
            onTap={handleNext}
            className="w-full sm:w-auto"
          >
            <button
              type="button"
              disabled={!canAdvance}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold sm:w-auto ${
                canAdvance
                  ? "cursor-pointer bg-gradient-to-r from-[#ff7eb3] via-[#ffd700] to-[#ffe066] text-[#17061b] shadow-lg"
                  : "cursor-not-allowed border border-white/15 bg-white/8 text-white/45"
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>{KM_REEL_DATA.nextBtnLabel}</span>
            </button>
          </HapticTapWrapper>
          {!canAdvance && (
            <p className="mt-2 text-[11px] text-[#f7d8e8]/70">
              Reel kam se kam 70% dekhne ke baad Next button khulega ✨
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
