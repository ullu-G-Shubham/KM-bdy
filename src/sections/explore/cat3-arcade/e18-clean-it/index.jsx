import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Sparkles, RotateCcw, Play } from "lucide-react";
import { E18_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

function playWipeSqueak() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(780, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1120, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
    window.setTimeout(() => ctx.close().catch(() => {}), 200);
  } catch {
    // Ignore
  }
}

export default function E18CleanIt({ onComplete, onShowToast }) {
  const [phase, setPhase] = useState("ready"); // "ready" | "playing" | "failed" | "won"
  const [roundIdx, setRoundIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(E18_DATA.rounds[0].durationSec);
  const [messItems, setMessItems] = useState([]);
  const [cleanedCount, setCleanedCount] = useState(0);
  const [sparks, setSparks] = useState([]);

  const tableRef = useRef(null);
  const roundRef = useRef(0);
  const cleanedRef = useRef(0);
  const pointerDownRef = useRef(false);

  const curRound = E18_DATA.rounds[roundIdx];
  const hyperPct = Math.min(
    100,
    Math.round((messItems.length / curRound.maxMess) * 100)
  );

  const startRound = (idx = 0) => {
    triggerHaptic(15);
    roundRef.current = idx;
    if (idx === 0) {
      cleanedRef.current = 0;
      setCleanedCount(0);
    }
    setRoundIdx(idx);
    setTimeLeft(E18_DATA.rounds[idx].durationSec);
    setMessItems([
      {
        id: `init-${Date.now()}`,
        x: 35,
        y: 45,
        ...E18_DATA.messTypes[0],
      },
      {
        id: `init2-${Date.now()}`,
        x: 68,
        y: 62,
        ...E18_DATA.messTypes[1],
      },
    ]);
    setPhase("playing");
  };

  useEffect(() => {
    if (phase !== "playing") return;
    const round = E18_DATA.rounds[roundIdx];

    const secTimer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(secTimer);
          if (roundIdx + 1 < E18_DATA.rounds.length) {
            onShowToast?.(`✨ Round ${roundIdx + 1} Clean! Next speed!`, "gold");
            startRound(roundIdx + 1);
          } else {
            setPhase("won");
            try {
              confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
            } catch {
              // Ignore
            }
            logChoice({
              section: "E17 Clean It",
              action: "Table Certified",
              detail: `Cleaned ${cleanedRef.current} spills across 3 rounds`,
            });
            onComplete?.(`Cleaned ${cleanedRef.current} spills!`);
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const spawnTimer = window.setInterval(() => {
      const tpl =
        E18_DATA.messTypes[
          Math.floor(Math.random() * E18_DATA.messTypes.length)
        ];
      setMessItems((prev) => {
        const next = [
          ...prev,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            x: 12 + Math.random() * 76,
            y: 16 + Math.random() * 68,
            ...tpl,
          },
        ];
        if (next.length >= round.maxMess) {
          setPhase("failed");
        }
        return next;
      });
    }, round.spawnMs);

    return () => {
      window.clearInterval(secTimer);
      window.clearInterval(spawnTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, roundIdx]);

  const cleanMessById = (item) => {
    triggerHaptic(10);
    playWipeSqueak();
    cleanedRef.current += 1;
    setCleanedCount(cleanedRef.current);
    setMessItems((prev) => prev.filter((mItem) => mItem.id !== item.id));

    const sid = `${Date.now()}-${Math.random()}`;
    setSparks((prev) => [...prev.slice(-6), { id: sid, x: item.x, y: item.y }]);
    window.setTimeout(() => {
      setSparks((prev) => prev.filter((s) => s.id !== sid));
    }, 500);
  };

  const handleTablePointerMove = (e) => {
    if (phase !== "playing" || !pointerDownRef.current || !tableRef.current)
      return;
    const rect = tableRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    messItems.forEach((it) => {
      if (Math.hypot(it.x - px, it.y - py) < 11) {
        cleanMessById(it);
      }
    });
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="glass-plum rounded-3xl p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="text-[#fde047]">{curRound.label}</span>
          <span className="text-[#7ef7b8]">
            Cleaned: {cleanedCount} • ⏱️ {timeLeft}s
          </span>
        </div>

        {/* Hyper-Cleanliness Meter */}
        <div className="mb-3 rounded-2xl border border-white/10 bg-black/35 p-3">
          <div className="mb-1 flex justify-between text-[11px] font-bold">
            <span className="text-[#fda4af]">😤 Hyper-Cleanliness Meter</span>
            <span className="text-[#fde047]">{hyperPct}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <m.div
              animate={{ width: `${hyperPct}%` }}
              className={`h-full rounded-full ${
                hyperPct > 70
                  ? "bg-red-500"
                  : "bg-gradient-to-r from-[#7ef7b8] to-[#fde047]"
              }`}
            />
          </div>
          {hyperPct > 60 && phase === "playing" && (
            <p className="mt-1 text-[10px] font-semibold text-red-300">
              Arey paani gir gaya!! Jaldi wipe karo! 🧽
            </p>
          )}
        </div>

        {/* Virtual Marble/Dark-Wood Table Stage */}
        <div
          ref={tableRef}
          onPointerDown={() => {
            pointerDownRef.current = true;
          }}
          onPointerUp={() => {
            pointerDownRef.current = false;
          }}
          onPointerLeave={() => {
            pointerDownRef.current = false;
          }}
          onPointerMove={handleTablePointerMove}
          className="relative h-80 w-full touch-none select-none overflow-hidden rounded-2xl border-2 border-[#d6b370]/35 bg-gradient-to-br from-[#231510] via-[#180e0c] to-[#281913] shadow-inner"
        >
          {messItems.map((it) => (
            <m.button
              key={it.id}
              type="button"
              style={{ left: `${it.x}%`, top: `${it.y}%` }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileTap={{ scale: 1.3 }}
              onPointerDown={(e) => {
                e.stopPropagation();
                pointerDownRef.current = true;
                cleanMessById(it);
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-white/10 p-2 text-2xl shadow-md"
            >
              {it.emoji}
            </m.button>
          ))}

          {sparks.map((sp) => (
            <m.span
              key={sp.id}
              style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
              initial={{ opacity: 1, scale: 0.7 }}
              animate={{ opacity: 0, scale: 1.6, y: -18 }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-lg"
            >
              ✨
            </m.span>
          ))}

          {phase === "ready" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 p-6 text-center backdrop-blur-sm">
              <p className="text-3xl">🧹💧☕</p>
              <h3 className="mt-2 text-lg font-bold text-[#fde047]">
                Table Disaster Cleanup Rush!
              </h3>
              <p className="mt-1 text-xs text-[#ffe9f4]">
                Tap ya drag/wipe karke saare paani drops, spills aur wrappers
                saaf karo!
              </p>
              <button
                type="button"
                onClick={() => startRound(0)}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#fb7185] to-[#fde047] px-6 py-3 text-sm font-bold text-[#17061b]"
              >
                <Play className="h-4 w-4" /> Start Cleaning
              </button>
            </div>
          )}

          {phase === "failed" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/82 p-6 text-center backdrop-blur-sm">
              <p className="text-4xl">😤💧</p>
              <h3 className="mt-2 text-lg font-bold text-[#fb7185]">
                Table Ganda Ho Gaya!
              </h3>
              <p className="mt-1 text-xs text-white/80">
                Cleaned: {cleanedCount} items — dobara fast wipe karo!
              </p>
              <button
                type="button"
                onClick={() => startRound(roundIdx)}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#fb7185] to-[#fde047] px-5 py-2.5 text-xs font-bold text-[#17061b]"
              >
                <RotateCcw className="h-4 w-4" /> Retry Round {roundIdx + 1}
              </button>
            </div>
          )}

          {phase === "won" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/82 p-6 text-center backdrop-blur-sm">
              <Sparkles className="h-12 w-12 text-[#fde047]" />
              <h3 className="mt-2 text-xl font-bold text-[#fde047]">
                Chamakta Saaf Table Certified ✨
              </h3>
              <p className="mt-1 text-xs text-[#ffe9f4]">
                Total Spills Cleaned: {cleanedCount} • VIP Nap Approved! 🛏️
              </p>
              <button
                type="button"
                onClick={() => startRound(0)}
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
