import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Play, RotateCcw } from "lucide-react";
import { E21_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

function playChime(freq) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.32);
    window.setTimeout(() => ctx.close().catch(() => {}), 420);
  } catch {
    // Ignore
  }
}

export default function E21EchoGame({ onComplete, onUnlockKey, onShowToast }) {
  const [phase, setPhase] = useState("ready"); // "ready" | "showing" | "input" | "won"
  const [roundIdx, setRoundIdx] = useState(0);
  const [sequence, setSequence] = useState([]);
  const [userStep, setUserStep] = useState(0);
  const [litId, setLitId] = useState(null);
  const [attempts, setAttempts] = useState(1);

  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const playSequenceForRound = (seq, rIdx) => {
    clearTimers();
    setPhase("showing");
    setUserStep(0);
    const paceMs = Math.max(420, 680 - rIdx * 50);

    seq.forEach((id, i) => {
      const t1 = window.setTimeout(() => {
        setLitId(id);
        playChime(E21_DATA.fireflies[id].freq);
      }, 400 + i * paceMs);
      const t2 = window.setTimeout(() => {
        setLitId(null);
      }, 400 + i * paceMs + Math.floor(paceMs * 0.62));
      timersRef.current.push(t1, t2);
    });

    const tDone = window.setTimeout(() => {
      setLitId(null);
      setPhase("input");
    }, 450 + seq.length * paceMs);
    timersRef.current.push(tDone);
  };

  const startRound = (rIdx) => {
    const len = E21_DATA.roundLengths[rIdx];
    const seq = Array.from({ length: len }, () => Math.floor(Math.random() * 4));
    setRoundIdx(rIdx);
    setSequence(seq);
    playSequenceForRound(seq, rIdx);
  };

  const startGame = () => {
    triggerHaptic(15);
    setAttempts(1);
    startRound(0);
  };

  const handleFireflyTap = (id) => {
    if (phase !== "input") return;
    triggerHaptic(14);
    setLitId(id);
    playChime(E21_DATA.fireflies[id].freq);
    const t = window.setTimeout(() => setLitId(null), 220);
    timersRef.current.push(t);

    if (sequence[userStep] !== id) {
      triggerHaptic([30, 30]);
      setAttempts((a) => a + 1);
      onShowToast?.("Oops! Fir se dekho, sequence repeat ho raha hai ✨", "warn");
      playSequenceForRound(sequence, roundIdx);
      return;
    }

    const nextStep = userStep + 1;
    setUserStep(nextStep);

    if (nextStep >= sequence.length) {
      if (roundIdx >= 2) {
        onUnlockKey?.("key-21");
      }
      if (roundIdx + 1 < E21_DATA.roundLengths.length) {
        onShowToast?.(`✨ Round ${roundIdx + 1}/5 Passed!`, "gold");
        const tn = window.setTimeout(() => startRound(roundIdx + 1), 650);
        timersRef.current.push(tn);
      } else {
        setPhase("won");
        triggerHaptic([20, 40, 25]);
        try {
          confetti({ particleCount: 95, spread: 85, origin: { y: 0.6 } });
        } catch {
          // Ignore
        }
        onUnlockKey?.("key-21");
        logChoice({
          section: "E19 Echo Game",
          action: "Memory Mastered",
          detail: `Passed all 5 rounds (lengths 3..7) in ${attempts} attempt(s)`,
        });
        onComplete?.(`Firefly Echo Cleared (${attempts} attempts)`);
      }
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="glass-plum rounded-3xl p-5 text-center sm:p-7">
        <div className="mb-4 flex items-center justify-between text-xs font-bold">
          <span className="text-[#fde047]">
            ✨ Round {roundIdx + 1} / {E21_DATA.roundLengths.length} (Len:{" "}
            {E21_DATA.roundLengths[roundIdx]})
          </span>
          <span className="text-[#ffb6d5]">
            {phase === "showing"
              ? "👀 Watch..."
              : phase === "input"
                ? `Tap (${userStep}/${sequence.length})`
                : "Ready"}
          </span>
        </div>

        {/* Diamond Firefly Layout */}
        <div className="relative mx-auto my-4 h-64 w-64">
          {phase !== "won" ? (
            E21_DATA.fireflies.map((ff, idx) => {
              const positions = [
                "left-1/2 top-2 -translate-x-1/2",
                "right-2 top-1/2 -translate-y-1/2",
                "left-1/2 bottom-2 -translate-x-1/2",
                "left-2 top-1/2 -translate-y-1/2",
              ];
              const isLit = litId === ff.id;
              return (
                <m.button
                  key={ff.id}
                  type="button"
                  disabled={phase !== "input"}
                  onClick={() => handleFireflyTap(ff.id)}
                  animate={isLit ? { scale: 1.18 } : { scale: 1 }}
                  whileTap={phase === "input" ? { scale: 0.9 } : undefined}
                  style={{
                    borderColor: ff.color,
                    backgroundColor: isLit
                      ? ff.color
                      : "rgba(20, 10, 30, 0.85)",
                    boxShadow: isLit
                      ? `0 0 36px ${ff.color}`
                      : `0 0 12px ${ff.color}33`,
                  }}
                  className={`absolute flex h-20 w-20 cursor-pointer items-center justify-center rounded-full border-2 text-xs font-bold ${positions[idx]} ${
                    isLit ? "text-[#14061a]" : "text-white"
                  }`}
                >
                  {ff.name}
                </m.button>
              );
            })
          ) : (
            <m.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: [0.95, 1.08, 0.95], opacity: 1 }}
              transition={{ duration: 1.8, repeat: Infinity }}
              className="flex h-full flex-col items-center justify-center"
            >
              <span className="text-6xl">❤️✨</span>
            </m.div>
          )}
        </div>

        {phase === "ready" && (
          <button
            type="button"
            onClick={startGame}
            className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#fb7185] to-[#fde047] px-6 py-3 text-sm font-bold text-[#17061b] shadow-lg"
          >
            <Play className="h-4 w-4" /> Start Firefly Echo
          </button>
        )}

        {phase === "won" && (
          <div className="space-y-4">
            <p className="text-sm font-bold leading-relaxed text-[#fde047]">
              {E21_DATA.winMessage}
            </p>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-2 text-xs font-bold text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
