import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { Pause, Play, Volume2, Sparkles, FlaskConical } from "lucide-react";
import { SUNDARTA_DATA } from "./data";
import {
  SmartMediaImage,
  checkOptionalMediaExists,
  getMediaUrl,
} from "../../../utils/mediaHelper";
import { audioEngine } from "../../../engine/audioEngine";
import { HapticTapWrapper, triggerHaptic } from "../../../engine/hapticsEngine";
import { logChoice } from "../../../engine/choiceLogger";

function CornerFiligree({ className = "" }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={`pointer-events-none h-7 w-7 sm:h-8 sm:w-8 ${className}`}
    >
      <path
        d="M4 34 C4 16, 16 4, 34 4"
        fill="none"
        stroke="#ffe066"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      <path
        d="M9 28 C9 17, 17 9, 28 9"
        fill="none"
        stroke="#ff9ec7"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
      <circle cx="8" cy="8" r="2.2" fill="#ffe066" fillOpacity="0.95" />
      <circle cx="15.5" cy="5.5" r="1.3" fill="#ff9ec7" fillOpacity="0.85" />
      <circle cx="5.5" cy="15.5" r="1.3" fill="#ff9ec7" fillOpacity="0.85" />
    </svg>
  );
}

export default function Section04Sundarta({
  onUnlockKey,
  onCompleteSection,
  onShowToast,
  isCompleted,
}) {
  const [stage, setStage] = useState("intro"); // "intro" | "slideshow" | "verdict"
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [voiceDoneForSlide, setVoiceDoneForSlide] = useState(false);
  const [floatingEmojis, setFloatingEmojis] = useState([]);
  const [reactionsLog, setReactionsLog] = useState([]);
  const [replayTotalCount, setReplayTotalCount] = useState(0);

  const slideAudioRef = useRef(null);
  const bgPausedRef = useRef(false);
  const slideReplayCountRef = useRef({});
  const advancingRef = useRef(false);

  const slides = SUNDARTA_DATA.slides;
  const currentSlide = slides[slideIndex];

  const stopSlideAudio = () => {
    if (slideAudioRef.current) {
      slideAudioRef.current.pause();
      slideAudioRef.current.onended = null;
      slideAudioRef.current.onerror = null;
      slideAudioRef.current = null;
    }
    setVoicePlaying(false);
  };

  const resumeBgIfPaused = () => {
    if (bgPausedRef.current) {
      bgPausedRef.current = false;
      audioEngine.resumeAfterVoice();
    }
  };

  useEffect(() => {
    return () => {
      stopSlideAudio();
      resumeBgIfPaused();
    };
  }, []);

  const playSlideVoice = async (slide) => {
    stopSlideAudio();
    setVoiceDoneForSlide(false);

    const exists = await checkOptionalMediaExists(slide.audio);
    if (!exists) {
      setVoiceDoneForSlide(true);
      setVoicePlaying(false);
      return;
    }

    const audio = new Audio(getMediaUrl(slide.audio));
    slideAudioRef.current = audio;
    setVoicePlaying(true);

    audio.onended = () => {
      setVoicePlaying(false);
      setVoiceDoneForSlide(true);
    };
    audio.onerror = () => {
      setVoicePlaying(false);
      setVoiceDoneForSlide(true);
    };

    try {
      await audio.play();
    } catch {
      setVoicePlaying(false);
      setVoiceDoneForSlide(true);
    }
  };

  // Start slide audio whenever slideIndex enters or changes in slideshow stage
  useEffect(() => {
    if (stage !== "slideshow" || !currentSlide) return;
    advancingRef.current = false;
    setElapsedMs(0);
    playSlideVoice(currentSlide);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, slideIndex]);

  // 10-second countdown timer (paused when user toggles Pause)
  useEffect(() => {
    if (stage !== "slideshow" || isPaused) return;
    const tick = window.setInterval(() => {
      setElapsedMs((prev) => Math.min(SUNDARTA_DATA.slideDurationMs, prev + 100));
    }, 100);
    return () => window.clearInterval(tick);
  }, [stage, isPaused, slideIndex]);

  // Auto-advance once BOTH 10s elapsed AND voice clip finished (if longer than 10s)
  useEffect(() => {
    if (stage !== "slideshow" || isPaused || advancingRef.current) return;
    if (elapsedMs >= SUNDARTA_DATA.slideDurationMs && voiceDoneForSlide) {
      advancingRef.current = true;
      if (slideIndex + 1 < slides.length) {
        setSlideIndex((idx) => idx + 1);
      } else {
        stopSlideAudio();
        resumeBgIfPaused();
        setStage("verdict");
        logChoice({
          section: "05 Sundarta",
          action: "Sundarta Completed",
          detail: `Completed 6 slides | Reactions: ${reactionsLog.length} | Replays: ${replayTotalCount}`,
          meta: { reactionsLog, replayTotalCount },
        });
        onCompleteSection?.(5, { advanceTo: null });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsedMs, voiceDoneForSlide, stage, isPaused, slideIndex]);

  const handleStartResearch = () => {
    triggerHaptic([18, 30, 18]);
    if (!bgPausedRef.current) {
      bgPausedRef.current = true;
      audioEngine.pauseForVoice();
    }
    setSlideIndex(0);
    setElapsedMs(0);
    setIsPaused(false);
    setStage("slideshow");
  };

  const handleTogglePause = () => {
    triggerHaptic(12);
    setIsPaused((prev) => {
      const nextPaused = !prev;
      if (slideAudioRef.current) {
        if (nextPaused) {
          slideAudioRef.current.pause();
          setVoicePlaying(false);
        } else if (!voiceDoneForSlide) {
          slideAudioRef.current
            .play()
            .then(() => setVoicePlaying(true))
            .catch(() => setVoiceDoneForSlide(true));
        }
      }
      return nextPaused;
    });
  };

  const handleReplayVoice = () => {
    if (!currentSlide) return;
    triggerHaptic(15);
    const nextTotal = replayTotalCount + 1;
    setReplayTotalCount(nextTotal);

    const prevForSlide = slideReplayCountRef.current[currentSlide.id] || 0;
    const nextForSlide = prevForSlide + 1;
    slideReplayCountRef.current[currentSlide.id] = nextForSlide;

    if (nextForSlide >= 2) {
      onUnlockKey?.("key-10");
    } else {
      onShowToast?.("🔊 Tareef dubara sunai ja rahi hai... (1 more for secret!)", "info");
    }

    logChoice({
      section: "05 Sundarta",
      action: "Replay Voice",
      detail: `Replayed Slide ${slideIndex + 1} voice`,
    });

    setElapsedMs(0);
    playSlideVoice(currentSlide);
  };

  const handleEmojiReaction = (emoji) => {
    triggerHaptic(12);
    const id = `${Date.now()}-${Math.random()}`;
    setFloatingEmojis((prev) => [
      ...prev,
      { id, emoji, xOffset: Math.round((Math.random() - 0.5) * 90) },
    ]);
    window.setTimeout(() => {
      setFloatingEmojis((prev) => prev.filter((item) => item.id !== id));
    }, 1500);

    const entry = `Slide ${slideIndex + 1}: ${emoji}`;
    setReactionsLog((prev) => [...prev, entry]);
    logChoice({
      section: "05 Sundarta",
      action: "Sundarta Reaction",
      detail: entry,
    });
  };

  const progressPct = Math.min(
    100,
    Math.round((elapsedMs / SUNDARTA_DATA.slideDurationMs) * 100)
  );
  const secondsLeft = Math.max(
    0,
    Math.ceil((SUNDARTA_DATA.slideDurationMs - elapsedMs) / 1000)
  );

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <AnimatePresence mode="wait">
        {stage === "intro" && (
          <m.div
            key="intro"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="mx-auto mt-6 max-w-xl px-2 py-4 text-center sm:p-6"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#ffd700]/45 bg-gradient-to-br from-[#ff7eb3]/20 to-[#ffd700]/20 text-[#ffe066] shadow-[0_0_28px_rgba(255,215,0,0.28)]">
              <FlaskConical className="h-8 w-8" />
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#ff9ec7]">
              Official Scientific Observation
            </p>
            <h2 className="mt-3 text-lg font-semibold leading-relaxed text-white sm:text-xl">
              {SUNDARTA_DATA.introText}
            </h2>
            <p className="mt-2 text-xs text-[#f7d8e8]/75">
              6 slides • 10 seconds per observation • Background music automatically
              pause hogi 🎧
            </p>

            <div className="mt-6">
              <HapticTapWrapper onTap={handleStartResearch}>
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff7eb3] via-[#ffd700] to-[#ffe066] px-6 py-3.5 text-sm font-bold text-[#17061b] shadow-[0_10px_30px_rgba(255,126,179,0.45)]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{SUNDARTA_DATA.startBtnLabel}</span>
                </button>
              </HapticTapWrapper>
            </div>
          </m.div>
        )}

        {stage === "slideshow" && currentSlide && (
          <m.div
            key={currentSlide.id}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.35 }}
            className="relative mx-auto max-w-xl px-1 py-2 sm:px-4"
          >
            {/* Slim 10-second progress bar */}
            <div className="mb-3 flex items-center justify-between text-xs text-[#ffe066]">
              <span className="font-semibold">
                Observation {slideIndex + 1} / {slides.length}
              </span>
              <span className="font-mono">
                {isPaused ? "Paused" : `${secondsLeft}s`}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <m.div
                style={{ width: `${progressPct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#ffd700]"
              />
            </div>

            {/* Royal Rose-Gold Filigree Photo Frame */}
            <div className="relative mx-auto mt-6 w-full max-w-[325px] sm:max-w-[360px]">
              {/* Top Center Decorative Frame Crest */}
              <div className="pointer-events-none absolute -top-3.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-[#ffe066]/70 bg-[#1a0821] px-3.5 py-0.5 text-[11px] font-semibold tracking-wider text-[#ffe066] shadow-[0_0_16px_rgba(255,215,0,0.35)]">
                <span className="text-[#ff7eb3]">♡</span>
                <span className="whitespace-nowrap">
                  Frame {slideIndex + 1} / {slides.length}
                </span>
                <span className="text-[#ff7eb3]">♡</span>
              </div>

              {/* Sculpted Metallic Rose-Gold Outer Bezel */}
              <div className="rounded-[26px] bg-gradient-to-br from-[#ffe066]/80 via-[#ff7eb3]/75 to-[#ffd700]/80 p-[3px] shadow-[0_0_52px_rgba(255,126,179,0.32),0_18px_46px_rgba(0,0,0,0.7)]">
                {/* Inner Velvet-Plum Mat with 4 Ornate SVG Filigree Corners */}
                <div className="relative rounded-[23px] bg-gradient-to-b from-[#200a28] via-[#15061c] to-[#1d0923] p-3 sm:p-3.5">
                  <CornerFiligree className="absolute left-1.5 top-1.5 z-10" />
                  <CornerFiligree className="absolute right-1.5 top-1.5 z-10 rotate-90" />
                  <CornerFiligree className="absolute bottom-1.5 left-1.5 z-10 -rotate-90" />
                  <CornerFiligree className="absolute bottom-1.5 right-1.5 z-10 rotate-180" />

                  {/* Inner Gold-Trimmed Portrait Window */}
                  <div className="relative aspect-[4/5] max-h-[395px] w-full overflow-hidden rounded-[16px] border border-[#ffe066]/45 bg-[#120618] shadow-[inset_0_0_24px_rgba(0,0,0,0.65)]">
                    <SmartMediaImage
                      relativePath={currentSlide.image}
                      alt={`Sundarta Slide ${slideIndex + 1}`}
                      required={true}
                      className="h-full w-full object-cover"
                      placeholderClassName="h-full w-full rounded-none border-0"
                    />

                    {/* Animated Waveform Overlay */}
                    <div className="absolute bottom-3 left-3 flex items-end gap-1 rounded-full bg-black/55 px-3 py-1.5 backdrop-blur-md">
                      {[0, 1, 2, 3, 4].map((bar) => (
                        <m.span
                          key={bar}
                          animate={
                            voicePlaying && !isPaused
                              ? { height: ["6px", `${12 + (bar % 3) * 6}px`, "7px"] }
                              : { height: "6px" }
                          }
                          transition={{
                            duration: 0.55 + bar * 0.08,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className="w-1 rounded-full bg-[#ffe066]"
                        />
                      ))}
                      <span className="ml-1 text-[10px] font-medium text-[#ffe9f4]">
                        {voicePlaying ? "Voice" : "Timer"}
                      </span>
                    </div>

                    {/* Floating Emojis Layer */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
                      <AnimatePresence>
                        {floatingEmojis.map((item) => (
                          <m.span
                            key={item.id}
                            initial={{ opacity: 1, y: 0, x: item.xOffset, scale: 0.9 }}
                            animate={{ opacity: 0, y: -150, scale: 1.5 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1.35, ease: "easeOut" }}
                            className="absolute text-2xl"
                          >
                            {item.emoji}
                          </m.span>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Caption */}
            <p className="mt-4 text-center text-base font-semibold text-[#ffeef6] sm:text-lg">
              &ldquo;{currentSlide.caption}&rdquo;
            </p>

            {/* Controls + Floating Reactions */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePause}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20"
                >
                  {isPaused ? (
                    <>
                      <Play className="h-3.5 w-3.5" /> ▶️ Resume
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" /> ⏸️ Pause
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReplayVoice}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#ffd700]/45 bg-[#ffd700]/15 px-3.5 py-2 text-xs font-semibold text-[#ffe066] hover:bg-[#ffd700]/25"
                >
                  <Volume2 className="h-3.5 w-3.5" /> 🔊 Replay Voice
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {SUNDARTA_DATA.reactionEmojis.map((emoji) => (
                  <m.button
                    key={emoji}
                    type="button"
                    whileTap={{ scale: 1.35 }}
                    onClick={() => handleEmojiReaction(emoji)}
                    className="cursor-pointer rounded-full border border-[#ff7eb3]/35 bg-[#24102b] px-2.5 py-1.5 text-lg hover:bg-[#33163d]"
                  >
                    {emoji}
                  </m.button>
                ))}
              </div>
            </div>
          </m.div>
        )}

        {stage === "verdict" && (
          <m.div
            key="verdict"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mx-auto mt-6 max-w-xl px-2 py-4 text-center sm:p-6"
          >
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ffd700]/15 text-3xl">
              😍
            </div>
            <h2 className="text-xl font-bold text-[#ffe066] sm:text-2xl">
              {SUNDARTA_DATA.verdictTitle}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#ffe6f2]">
              {SUNDARTA_DATA.verdictSubtext}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={handleStartResearch}
                className="cursor-pointer rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-xs font-semibold text-white hover:bg-white/15"
              >
                🔄 Rewatch Slideshow
              </button>

              <HapticTapWrapper
                onTap={() => onCompleteSection?.(5, { advanceTo: 6 })}
              >
                <button
                  type="button"
                  className="w-full cursor-pointer rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-6 py-3 text-sm font-bold text-[#17061b] shadow-lg"
                >
                  {SUNDARTA_DATA.nextBtnLabel}
                </button>
              </HapticTapWrapper>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {isCompleted && stage === "intro" && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => onCompleteSection?.(5, { advanceTo: 6 })}
            className="cursor-pointer text-xs font-semibold text-[#7ef7b8] underline underline-offset-4"
          >
            ✅ Completed — Seedhe Section 06 par jaayein →
          </button>
        </div>
      )}
    </div>
  );
}
