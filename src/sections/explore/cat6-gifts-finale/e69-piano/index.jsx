import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Music, RotateCcw, CheckCircle2 } from "lucide-react";
import { E69_DATA } from "./data";
import { audioEngine } from "../../../../engine/audioEngine";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E69Piano({ onComplete, onShowToast }) {
  const audioCtxRef = useRef(null);
  const bgPausedRef = useRef(false);

  const [guidedMode, setGuidedMode] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  const [pressedKey, setPressedKey] = useState(null);
  const [songCompleted, setSongCompleted] = useState(false);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
      if (bgPausedRef.current) {
        bgPausedRef.current = false;
        audioEngine.resumeAfterVoice();
      }
    };
  }, []);

  const playPianoKey = (keyMeta) => {
    if (!bgPausedRef.current) {
      bgPausedRef.current = true;
      audioEngine.pauseForVoice();
    }

    triggerHaptic(10);
    setPressedKey(keyMeta.id);
    window.setTimeout(() => setPressedKey(null), 160);

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") ctx.resume().catch(() => {});

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(keyMeta.freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.72);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.75);
      }
    } catch {
      // Ignore
    }

    if (guidedMode && !songCompleted) {
      const targetId = E69_DATA.melody[stepIdx];
      if (keyMeta.id === targetId) {
        const nextStep = stepIdx + 1;
        setStepIdx(nextStep);
        if (nextStep >= E69_DATA.melody.length) {
          setSongCompleted(true);
          triggerHaptic([20, 40, 20]);
          try {
            confetti({
              particleCount: 95,
              spread: 85,
              origin: { y: 0.6 },
              colors: ["#ffe066", "#ff7eb3", "#fff"],
            });
          } catch {
            // Ignore
          }
          logChoice({
            section: "E52 Piano",
            action: "Birthday Song Played",
            detail: "Played full 25-note Happy Birthday melody",
          });
          onShowToast?.("Mozart ji bhi fan ho gaye! 🎹✨", "gold");
          onComplete?.("Played full Happy Birthday tune on Neon Piano!");
        }
      }
    }
  };

  const targetKeyId =
    guidedMode && !songCompleted ? E69_DATA.melody[stepIdx] : null;

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-7">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ffe066]/45 bg-[#ffe066]/15 text-[#ffe066]">
          <Music className="h-6 w-6" />
        </div>
        <h2 className="font-cursive text-3xl text-[#ffe066] sm:text-4xl">
          {E69_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E69_DATA.subtitle}
        </p>

        {/* Mode & Progress Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-xs">
          <button
            type="button"
            onClick={() => setGuidedMode(true)}
            className={`cursor-pointer rounded-full border px-4 py-1.5 font-bold ${
              guidedMode
                ? "border-[#ffe066] bg-[#ffe066] text-[#17061b]"
                : "border-white/15 bg-white/8 text-white"
            }`}
          >
            ✨ Play Happy Birthday Yourself
          </button>
          <button
            type="button"
            onClick={() => setGuidedMode(false)}
            className={`cursor-pointer rounded-full border px-4 py-1.5 font-bold ${
              !guidedMode
                ? "border-[#ff7eb3] bg-[#ff7eb3] text-[#17061b]"
                : "border-white/15 bg-white/8 text-white"
            }`}
          >
            🎹 Free Play Mode
          </button>
          <button
            type="button"
            onClick={() => {
              setStepIdx(0);
              setSongCompleted(false);
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 font-semibold text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        {guidedMode && (
          <div className="mt-3 text-xs font-extrabold text-[#ffe066]">
            {songCompleted
              ? "🎵 Complete 25/25 Notes Played! Mozart Ji Fan Ho Gaye! 🎹✨"
              : `Progress: ${stepIdx} / 25 Notes • Next Key: ${targetKeyId}`}
          </div>
        )}

        {/* 8-Key Neon Piano Keyboard */}
        <div className="mx-auto mt-5 grid max-w-xl grid-cols-4 gap-2 sm:grid-cols-8">
          {E69_DATA.keys.map((k) => {
            const isTarget = targetKeyId === k.id;
            const isPressed = pressedKey === k.id;
            return (
              <m.button
                key={k.id}
                type="button"
                whileTap={{ scale: 0.94, y: 4 }}
                onPointerDown={() => playPianoKey(k)}
                className={`relative flex h-36 cursor-pointer touch-none select-none flex-col items-center justify-between rounded-2xl border-2 p-2.5 sm:h-44 ${
                  isTarget
                    ? "border-[#ffe066] bg-gradient-to-b from-[#ffe066]/35 via-[#3b1525] to-[#26111c] shadow-[0_0_25px_rgba(255,224,102,0.55)]"
                    : isPressed
                      ? "border-[#ff7eb3] bg-[#ff7eb3]/30"
                      : "border-white/20 bg-gradient-to-b from-[#23101d] to-[#12070e] hover:border-[#ffe066]/55"
                }`}
              >
                {isTarget && (
                  <m.span
                    animate={{ scale: [1, 1.35, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="h-3 w-3 rounded-full bg-[#ffe066] shadow-[0_0_12px_#ffe066]"
                  />
                )}
                {!isTarget && <span className="h-3 w-3" />}

                <div className="text-center">
                  <div className="font-mono text-xs font-extrabold text-white">
                    {k.note}
                  </div>
                  <div className="text-[10px] font-bold text-[#ff9ec7]">
                    {k.label}
                  </div>
                </div>
              </m.button>
            );
          })}
        </div>

        {songCompleted && (
          <p className="mt-4 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> Happy Birthday Piano Melody
            Completed!
          </p>
        )}
      </div>
    </div>
  );
}
