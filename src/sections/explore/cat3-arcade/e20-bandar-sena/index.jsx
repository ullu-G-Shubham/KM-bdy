import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Play, RotateCcw, Award } from "lucide-react";
import { E20_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E20BandarSena({ onComplete, onShowToast }) {
  const [phase, setPhase] = useState("ready"); // "ready" | "playing" | "won"
  const [waveIdx, setWaveIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(E20_DATA.waves[0].durationSec);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [desks, setDesks] = useState(Array(9).fill(null));

  const scoreRef = useRef(0);
  const timeoutRefs = useRef([]);

  const clearAllTimeouts = () => {
    timeoutRefs.current.forEach((id) => window.clearTimeout(id));
    timeoutRefs.current = [];
  };

  useEffect(() => {
    return () => clearAllTimeouts();
  }, []);

  const startWave = (idx = 0) => {
    clearAllTimeouts();
    triggerHaptic(15);
    if (idx === 0) {
      scoreRef.current = 0;
      setScore(0);
      setCombo(0);
    }
    setWaveIdx(idx);
    setTimeLeft(E20_DATA.waves[idx].durationSec);
    setDesks(Array(9).fill(null));
    setPhase("playing");
  };

  useEffect(() => {
    if (phase !== "playing") return;
    const wave = E20_DATA.waves[waveIdx];

    const secTimer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(secTimer);
          if (waveIdx + 1 < E20_DATA.waves.length) {
            onShowToast?.(`🔔 ${E20_DATA.waves[waveIdx + 1].label}!`, "gold");
            startWave(waveIdx + 1);
          } else {
            setPhase("won");
            try {
              confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
            } catch {
              // Ignore
            }
            logChoice({
              section: "E18 Bandar Sena",
              action: "Class Controlled",
              detail: `Score: ${scoreRef.current} | Badge: ${E20_DATA.winBadge}`,
            });
            onComplete?.(
              `Bandar Sena Controlled! Score: ${scoreRef.current}`
            );
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const spawnTimer = window.setInterval(() => {
      const slot = Math.floor(Math.random() * 9);
      const roll = Math.random();
      const occupant =
        roll < 0.7
          ? {
              type: "kid",
              emoji: "🐒",
              bubble:
                E20_DATA.bubbles[
                  Math.floor(Math.random() * E20_DATA.bubbles.length)
                ],
            }
          : roll < 0.85
            ? { type: "good", emoji: "😇", bubble: "Padh raha hoon!" }
            : { type: "kitkat", emoji: "🍫", bubble: "KitKat Break" };

      setDesks((prev) => {
        const next = [...prev];
        next[slot] = { ...occupant, id: Date.now() + slot };
        return next;
      });

      const tid = window.setTimeout(() => {
        setDesks((prev) => {
          const next = [...prev];
          next[slot] = null;
          return next;
        });
      }, wave.stayMs);
      timeoutRefs.current.push(tid);
    }, wave.spawnMs);

    return () => {
      window.clearInterval(secTimer);
      window.clearInterval(spawnTimer);
      clearAllTimeouts();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, waveIdx]);

  const handleTapDesk = (slotIdx) => {
    const occ = desks[slotIdx];
    if (!occ) return;

    setDesks((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });

    if (occ.type === "kid") {
      triggerHaptic(14);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      const pts = 10 + Math.min(15, nextCombo * 2);
      scoreRef.current += pts;
      setScore(scoreRef.current);
      if (nextCombo % 4 === 0) {
        onShowToast?.(`Shant baitho! 🤫 (${nextCombo}x Combo!)`, "gold");
      }
    } else {
      triggerHaptic([30, 25]);
      setCombo(0);
      scoreRef.current = Math.max(0, scoreRef.current - 5);
      setScore(scoreRef.current);
      onShowToast?.(
        occ.type === "good"
          ? "Main toh padh raha tha ma'am! 😭 (-5)"
          : "KitKat pe gussa mat nikalo! 🍫 (-5)",
        "warn"
      );
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="glass-plum rounded-3xl p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="text-[#fde047]">{E20_DATA.waves[waveIdx].label}</span>
          <span className="text-[#7ef7b8]">
            Score: {score} • Combo: {combo}x • ⏱️ {timeLeft}s
          </span>
        </div>

        <div className="relative">
          <div className="grid grid-cols-3 gap-3">
            {desks.map((occ, idx) => (
              <div
                key={idx}
                className="relative flex h-28 flex-col items-center justify-end rounded-2xl border border-[#fde047]/30 bg-[#1a0b24] p-2 shadow-inner"
              >
                {occ && (
                  <m.button
                    key={occ.id}
                    type="button"
                    initial={{ y: 20, opacity: 0, scale: 0.8 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    whileTap={{ scale: 0.85 }}
                    onClick={() => handleTapDesk(idx)}
                    className="flex cursor-pointer flex-col items-center"
                  >
                    <span className="mb-1 rounded-lg bg-white/95 px-1.5 py-0.5 text-[9px] font-bold leading-tight text-[#17061b] shadow">
                      {occ.bubble}
                    </span>
                    <span className="text-3xl">{occ.emoji}</span>
                  </m.button>
                )}
                <div className="mt-1 h-2 w-full rounded bg-[#5e3824]" />
              </div>
            ))}
          </div>

          {phase === "ready" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/80 p-6 text-center backdrop-blur-sm">
              <p className="text-3xl">🐒🏫👓</p>
              <h3 className="mt-2 text-lg font-bold text-[#fde047]">
                Bandar Sena Tuition Control
              </h3>
              <p className="mt-1 text-xs text-[#ffe9f4]">
                Shaitaan 🐒 bacchon ko tap karke shant karo! Good Students 😇
                aur KitKat 🍫 ko mat tap karna!
              </p>
              <button
                type="button"
                onClick={() => startWave(0)}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#fb7185] to-[#fde047] px-6 py-3 text-sm font-bold text-[#17061b]"
              >
                <Play className="h-4 w-4" /> Start Class!
              </button>
            </div>
          )}

          {phase === "won" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/85 p-6 text-center backdrop-blur-sm">
              <Award className="h-12 w-12 text-[#fde047]" />
              <h3 className="mt-2 text-xl font-bold text-[#fde047]">
                {E20_DATA.winBadge}
              </h3>
              <p className="mt-1 text-xs text-[#ffe9f4]">
                Final Score: {score} pts! Poori class shant ho gayi ✨
              </p>
              <button
                type="button"
                onClick={() => startWave(0)}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-2 text-xs font-bold text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Play Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
