import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { RotateCcw, Play, Award } from "lucide-react";
import { E17_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

function playCatchTone(isGood) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isGood ? "sine" : "sawtooth";
    osc.frequency.setValueAtTime(isGood ? 560 : 170, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      isGood ? 840 : 95,
      ctx.currentTime + 0.1
    );
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.13);
    window.setTimeout(() => ctx.close().catch(() => {}), 250);
  } catch {
    // Ignore
  }
}

export default function E17CatchIt({ onComplete, onShowToast }) {
  const [phase, setPhase] = useState("ready"); // "ready" | "playing" | "lost" | "won"
  const [waveIdx, setWaveIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(E17_DATA.waves[0].durationSec);
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [shaking, setShaking] = useState(false);

  const canvasRef = useRef(null);
  const stateRef = useRef({
    basketX: 0.5,
    items: [],
    popups: [],
    score: 0,
    hearts: 3,
    waveIdx: 0,
    waveElapsed: 0,
    lastSpawn: 0,
    keys: { left: false, right: false },
  });
  const rafRef = useRef(null);

  const startGame = () => {
    triggerHaptic(16);
    stateRef.current = {
      basketX: 0.5,
      items: [],
      popups: [],
      score: 0,
      hearts: 3,
      waveIdx: 0,
      waveElapsed: 0,
      lastSpawn: 0,
      keys: { left: false, right: false },
    };
    setWaveIdx(0);
    setTimeLeft(E17_DATA.waves[0].durationSec);
    setScore(0);
    setHearts(3);
    setPhase("playing");
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") stateRef.current.keys.left = true;
      if (e.key === "ArrowRight" || e.key === "d") stateRef.current.keys.right = true;
    };
    const onKeyUp = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") stateRef.current.keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d") stateRef.current.keys.right = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useEffect(() => {
    if (phase !== "playing") {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let lastTs = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const dpr = window.devicePixelRatio || 1;
      const cssW = canvas.clientWidth || 360;
      const cssH = canvas.clientHeight || 420;
      if (canvas.width !== Math.floor(cssW * dpr) || canvas.height !== Math.floor(cssH * dpr)) {
        canvas.width = Math.floor(cssW * dpr);
        canvas.height = Math.floor(cssH * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const st = stateRef.current;
      const wave = E17_DATA.waves[st.waveIdx];

      // Keyboard movement
      if (st.keys.left) st.basketX = Math.max(0.08, st.basketX - dt * 0.85);
      if (st.keys.right) st.basketX = Math.min(0.92, st.basketX + dt * 0.85);

      // Wave progression timer
      st.waveElapsed += dt;
      const rem = Math.max(0, Math.ceil(wave.durationSec - st.waveElapsed));
      setTimeLeft(rem);

      if (st.waveElapsed >= wave.durationSec) {
        if (st.waveIdx + 1 < E17_DATA.waves.length) {
          st.waveIdx += 1;
          st.waveElapsed = 0;
          setWaveIdx(st.waveIdx);
          onShowToast?.(`🔥 ${E17_DATA.waves[st.waveIdx].label}`, "gold");
        } else {
          // Survived all 3 waves!
          finishWin(st.score);
          ctx.restore();
          return;
        }
      }

      // Spawn falling items
      if (now - st.lastSpawn > wave.spawnMs) {
        st.lastSpawn = now;
        const isBad = Math.random() < (st.waveIdx === 0 ? 0.28 : 0.36);
        const tpl = isBad
          ? E17_DATA.badItems[Math.floor(Math.random() * E17_DATA.badItems.length)]
          : E17_DATA.goodItems[Math.floor(Math.random() * E17_DATA.goodItems.length)];
        st.items.push({
          x: 0.08 + Math.random() * 0.84,
          y: -20,
          vy: (130 + Math.random() * 75) * wave.speedMult,
          isBad,
          ...tpl,
        });
      }

      // Clear background
      const grad = ctx.createLinearGradient(0, 0, 0, cssH);
      grad.addColorStop(0, "#0b0518");
      grad.addColorStop(1, "#220a2e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cssW, cssH);

      const basketPx = st.basketX * cssW;
      const basketPy = cssH - 42;
      const basketW = 84;

      // Update & draw falling items
      const remaining = [];
      for (let i = 0; i < st.items.length; i += 1) {
        const it = st.items[i];
        it.y += it.vy * dt;
        const ix = it.x * cssW;

        // Check catch collision
        if (
          it.y >= basketPy - 18 &&
          it.y <= basketPy + 22 &&
          Math.abs(ix - basketPx) <= basketW * 0.58
        ) {
          if (it.isBad) {
            st.hearts -= 1;
            setHearts(st.hearts);
            playCatchTone(false);
            triggerHaptic([30, 30, 30]);
            if (it.shake) {
              setShaking(true);
              window.setTimeout(() => setShaking(false), 420);
            }
            st.popups.push({ x: ix, y: basketPy - 20, text: it.roast, color: "#fb7185", life: 1 });
            if (st.hearts <= 0) {
              setPhase("lost");
              ctx.restore();
              return;
            }
          } else {
            st.score += it.points;
            setScore(st.score);
            playCatchTone(true);
            triggerHaptic(12);
            st.popups.push({
              x: ix,
              y: basketPy - 20,
              text: `+${it.points} ${it.name}`,
              color: "#fde047",
              life: 0.9,
            });
            if (st.score >= E17_DATA.targetWinScore && st.waveIdx === 2) {
              finishWin(st.score);
              ctx.restore();
              return;
            }
          }
          continue;
        }

        if (it.y < cssH + 30) {
          remaining.push(it);
          ctx.font = "28px Arial";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(it.emoji, ix, it.y);
          if (it.isBad && it.name === "Dairy Milk") {
            ctx.font = "bold 9px Arial";
            ctx.fillStyle = "#fda4af";
            ctx.fillText("DAIRY", ix, it.y + 18);
          }
        }
      }
      st.items = remaining;

      // Draw pink-gold basket
      ctx.save();
      ctx.fillStyle = "#ff7eb3";
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(basketPx - basketW / 2, basketPy - 12, basketW, 24, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#17061b";
      ctx.font = "bold 11px Poppins, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("RASGULLA", basketPx, basketPy);
      ctx.restore();

      // Draw floating popups
      const nextPopups = [];
      for (let i = 0; i < st.popups.length; i += 1) {
        const p = st.popups[i];
        p.life -= dt;
        p.y -= 38 * dt;
        if (p.life > 0) {
          nextPopups.push(p);
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.font = "bold 12px Poppins, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(p.text, Math.min(cssW - 65, Math.max(65, p.x)), p.y);
          ctx.globalAlpha = 1;
        }
      }
      st.popups = nextPopups;

      ctx.restore();
      rafRef.current = requestAnimationFrame(loop);
    };

    const finishWin = (finalScore) => {
      setPhase("won");
      triggerHaptic([20, 40, 25]);
      try {
        confetti({
          particleCount: 90,
          spread: 80,
          origin: { y: 0.6 },
        });
      } catch {
        // Ignore
      }
      logChoice({
        section: "E16 Catch It",
        action: "Arcade Cleared",
        detail: `Score: ${finalScore} pts across 3 waves`,
      });
      onComplete?.(`Catch It Score: ${finalScore}`);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, onComplete, onShowToast]);

  const handlePointerMove = (e) => {
    if (phase !== "playing" || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    stateRef.current.basketX = Math.max(0.08, Math.min(0.92, relX));
  };

  return (
    <div className="mx-auto max-w-xl">
      <m.div
        animate={shaking ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="glass-plum overflow-hidden rounded-3xl p-4 sm:p-5"
      >
        {/* Top HUD */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="rounded-full bg-[#fb7185]/20 px-3 py-1 text-[#fda4af]">
            {E17_DATA.waves[waveIdx].label}
          </span>
          <span className="text-[#fde047]">
            Score: {score} • ⏱️ {timeLeft}s
          </span>
          <span>{"❤️".repeat(Math.max(0, hearts))}</span>
        </div>

        {/* Canvas Arena */}
        <div className="relative h-[400px] w-full overflow-hidden rounded-2xl border border-[#fde047]/35">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerMove}
            onPointerMove={handlePointerMove}
            className="h-full w-full touch-none cursor-ew-resize"
          />

          {phase === "ready" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 p-6 text-center backdrop-blur-sm">
              <p className="text-3xl">🍫🍦💛</p>
              <h3 className="mt-2 text-lg font-bold text-[#fde047]">
                3-Wave Survival Catcher
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#ffe9f4]">
                Catch KitKat, Ice-Cream, Yellow Rose &amp; Coffee. Avoid Angoor
                🍇, Earthworms 🐛 &amp; Dairy Milk!
              </p>
              <button
                type="button"
                onClick={startGame}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#fb7185] to-[#fde047] px-6 py-3 text-sm font-bold text-[#17061b]"
              >
                <Play className="h-4 w-4" /> Start Game
              </button>
            </div>
          )}

          {phase === "lost" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 p-6 text-center backdrop-blur-sm">
              <p className="text-4xl">🍇🐛😱</p>
              <h3 className="mt-2 text-lg font-bold text-[#fb7185]">
                Hearts Khatam Ho Gayi!
              </h3>
              <p className="mt-1 text-xs text-white/80">
                Score: {score} pts — ek aur try karo madam!
              </p>
              <button
                type="button"
                onClick={startGame}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#fb7185] to-[#fde047] px-5 py-2.5 text-xs font-bold text-[#17061b]"
              >
                <RotateCcw className="h-4 w-4" /> Retry Game
              </button>
            </div>
          )}

          {phase === "won" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 p-6 text-center backdrop-blur-sm">
              <Award className="h-12 w-12 text-[#fde047]" />
              <h3 className="mt-2 text-xl font-bold text-[#fde047]">
                Supreme Snack Catcher! 🏆
              </h3>
              <p className="mt-1 text-xs text-[#ffe9f4]">
                Final Score: {score} pts • Zero Angoor Eaten!
              </p>
              <button
                type="button"
                onClick={startGame}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-2 text-xs font-bold text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Play Again
              </button>
            </div>
          )}
        </div>
      </m.div>
    </div>
  );
}
