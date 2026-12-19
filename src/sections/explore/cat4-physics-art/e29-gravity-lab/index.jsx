import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { RotateCcw, Magnet, Sparkles } from "lucide-react";
import { E29_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E29GravityLab({ onComplete, onShowToast }) {
  const [orbits, setOrbits] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [gravityStrength, setGravityStrength] = useState(1.0);
  const [won, setWon] = useState(false);

  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const wonRef = useRef(false);
  const gravityRef = useRef(1.0);
  gravityRef.current = gravityStrength;

  const simRef = useRef({
    mode: "aiming", // "aiming" | "flying"
    comet: { x: 90, y: 205, vx: 0, vy: 0 },
    dragStart: null,
    dragCur: null,
    trail: [],
    angleAccum: 0,
    prevTheta: null,
    orbitsCount: 0,
    burstParticles: [],
  });

  const resetLaunch = () => {
    const canvas = canvasRef.current;
    const w = canvas ? canvas.clientWidth || 360 : 360;
    const h = canvas ? canvas.clientHeight || 390 : 390;
    simRef.current = {
      mode: "aiming",
      comet: { x: Math.max(60, w * 0.2), y: h * 0.5, vx: 0, vy: 0 },
      dragStart: null,
      dragCur: null,
      trail: [],
      angleAccum: 0,
      prevTheta: null,
      orbitsCount: 0,
      burstParticles: [],
    };
    setOrbits(0);
  };

  const launchAutoOrbit = () => {
    const canvas = canvasRef.current;
    const w = canvas ? canvas.clientWidth || 360 : 360;
    const h = canvas ? canvas.clientHeight || 390 : 390;
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) * 0.3;
    const gConst = 190000 * gravityRef.current;
    const vCircular = Math.sqrt(gConst / r);

    simRef.current = {
      mode: "flying",
      comet: { x: cx - r, y: cy, vx: 0, vy: -vCircular },
      dragStart: null,
      dragCur: null,
      trail: [],
      angleAccum: 0,
      prevTheta: Math.atan2(0, -r),
      orbitsCount: 0,
      burstParticles: [],
    };
    setAttempts((a) => a + 1);
    setOrbits(0);
    triggerHaptic(16);
    onShowToast?.("🧲 Auto-Orbit Assist Engaged!", "gold");
  };

  useEffect(() => {
    resetLaunch();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let lastTs = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.032, (now - lastTs) / 1000);
      lastTs = now;

      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 360;
      const h = canvas.clientHeight || 390;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const cx = w / 2;
      const cy = h / 2;
      const st = simRef.current;

      // Cosmic space background
      const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(w, h) * 0.7);
      grad.addColorStop(0, "#27103b");
      grad.addColorStop(1, "#060916");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Soft gravity rings
      [0.18, 0.28, 0.38].forEach((ratio) => {
        ctx.strokeStyle = "rgba(192, 132, 252, 0.14)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.min(w, h) * ratio, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Physics step if flying
      if (st.mode === "flying") {
        const dx = cx - st.comet.x;
        const dy = cy - st.comet.y;
        const distSq = Math.max(380, dx * dx + dy * dy);
        const dist = Math.sqrt(distSq);

        // Collision with center star or escaped bounds
        if (!wonRef.current && (dist < 26 || st.comet.x < -90 || st.comet.x > w + 90 || st.comet.y < -90 || st.comet.y > h + 90)) {
          triggerHaptic(22);
          onShowToast?.(
            dist < 26
              ? "Sidha Star se takra gaye! Thoda side me launch karo ✨"
              : "Space me bahar nikal gaye! Thoda slow launch karo 🚀",
            "warn"
          );
          resetLaunch();
        } else {
          const gConst = 190000 * gravityRef.current;
          const accel = gConst / distSq;
          st.comet.vx += (dx / dist) * accel * dt;
          st.comet.vy += (dy / dist) * accel * dt;

          // Subtle velocity clamping
          const speed = Math.hypot(st.comet.vx, st.comet.vy);
          if (speed > 420) {
            st.comet.vx = (st.comet.vx / speed) * 420;
            st.comet.vy = (st.comet.vy / speed) * 420;
          }

          st.comet.x += st.comet.vx * dt;
          st.comet.y += st.comet.vy * dt;

          st.trail.push({ x: st.comet.x, y: st.comet.y });
          if (st.trail.length > 55) st.trail.shift();

          // Track orbital angle swept
          const theta = Math.atan2(st.comet.y - cy, st.comet.x - cx);
          if (st.prevTheta !== null) {
            let dTheta = theta - st.prevTheta;
            if (dTheta > Math.PI) dTheta -= Math.PI * 2;
            if (dTheta < -Math.PI) dTheta += Math.PI * 2;
            st.angleAccum += Math.abs(dTheta);
            const completedOrbits = Math.floor(st.angleAccum / (Math.PI * 2));
            if (completedOrbits > st.orbitsCount) {
              st.orbitsCount = completedOrbits;
              setOrbits(completedOrbits);
              triggerHaptic(18);
              if (completedOrbits >= 2 && !wonRef.current) {
                wonRef.current = true;
                setWon(true);
                for (let p = 0; p < 24; p += 1) {
                  const ang = (p / 24) * Math.PI * 2;
                  st.burstParticles.push({
                    x: cx,
                    y: cy,
                    vx: Math.cos(ang) * (60 + Math.random() * 90),
                    vy: Math.sin(ang) * (60 + Math.random() * 90),
                    icon: p % 2 === 0 ? "🦋" : "✨",
                    life: 2.2,
                  });
                }
                try {
                  confetti({ particleCount: 95, spread: 85, origin: { y: 0.6 } });
                } catch {
                  // Ignore
                }
                logChoice({
                  section: "E23 Gravity Lab",
                  action: "2 Orbits Completed",
                  detail: E29_DATA.winMessage,
                });
                onComplete?.("Completed 2 stable orbits around Khushi Star!");
              }
            }
          }
          st.prevTheta = theta;
        }
      }

      // Draw orbital trail
      if (st.trail.length > 1) {
        for (let i = 1; i < st.trail.length; i += 1) {
          ctx.strokeStyle = `rgba(56, 189, 248, ${(i / st.trail.length) * 0.75})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(st.trail[i - 1].x, st.trail[i - 1].y);
          ctx.lineTo(st.trail[i].x, st.trail[i].y);
          ctx.stroke();
        }
      }

      // Draw slingshot vector & predicted dots while aiming
      if (st.mode === "aiming" && st.dragStart && st.dragCur) {
        const vx = (st.dragStart.x - st.dragCur.x) * 3.1;
        const vy = (st.dragStart.y - st.dragCur.y) * 3.1;
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(st.comet.x, st.comet.y);
        ctx.lineTo(st.comet.x + vx * 0.25, st.comet.y + vy * 0.25);
        ctx.stroke();

        // Predicted path dots
        let px = st.comet.x;
        let py = st.comet.y;
        let pvx = vx;
        let pvy = vy;
        for (let step = 0; step < 8; step += 1) {
          const pdx = cx - px;
          const pdy = cy - py;
          const pdistSq = Math.max(400, pdx * pdx + pdy * pdy);
          const pdist = Math.sqrt(pdistSq);
          const pAcc = (190000 * gravityRef.current) / pdistSq;
          pvx += (pdx / pdist) * pAcc * 0.08;
          pvy += (pdy / pdist) * pAcc * 0.08;
          px += pvx * 0.08;
          py += pvy * 0.08;
          ctx.fillStyle = `rgba(253, 224, 71, ${0.85 - step * 0.09})`;
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw Center Khushi Star
      const pulse = 22 + Math.sin(now / 260) * 2.5;
      const starGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, pulse * 2.1);
      starGlow.addColorStop(0, "#ffd9ec");
      starGlow.addColorStop(0.45, "rgba(255, 126, 179, 0.85)");
      starGlow.addColorStop(1, "rgba(255, 126, 179, 0)");
      ctx.fillStyle = starGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, pulse * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffe066";
      ctx.font = "bold 11px Poppins, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(E29_DATA.starLabel, cx, cy + 36);

      // Draw Ullu Heart Comet
      ctx.font = "22px Arial";
      ctx.textBaseline = "middle";
      ctx.fillText("🦉", st.comet.x, st.comet.y);
      ctx.fillStyle = "#7dd3fc";
      ctx.font = "bold 10px Poppins, sans-serif";
      ctx.fillText("Ullu Ji", st.comet.x, st.comet.y + 18);

      // Burst stars & butterflies
      const nextBurst = [];
      for (let i = 0; i < st.burstParticles.length; i += 1) {
        const bp = st.burstParticles[i];
        bp.life -= dt;
        bp.x += bp.vx * dt;
        bp.y += bp.vy * dt;
        if (bp.life > 0) {
          nextBurst.push(bp);
          ctx.globalAlpha = Math.min(1, bp.life);
          ctx.font = "18px Arial";
          ctx.fillText(bp.icon, bp.x, bp.y);
          ctx.globalAlpha = 1;
        }
      }
      st.burstParticles = nextBurst;

      ctx.restore();
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [onComplete, onShowToast]);

  const getCanvasCoords = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e) => {
    if (simRef.current.mode !== "aiming") return;
    canvasRef.current?.setPointerCapture?.(e.pointerId);
    const pt = getCanvasCoords(e);
    simRef.current.dragStart = pt;
    simRef.current.dragCur = pt;
  };

  const handlePointerMove = (e) => {
    if (simRef.current.mode !== "aiming" || !simRef.current.dragStart) return;
    simRef.current.dragCur = getCanvasCoords(e);
  };

  const handlePointerUp = () => {
    const st = simRef.current;
    if (st.mode !== "aiming" || !st.dragStart || !st.dragCur) return;
    const vx = (st.dragStart.x - st.dragCur.x) * 3.1;
    const vy = (st.dragStart.y - st.dragCur.y) * 3.1;
    st.dragStart = null;
    st.dragCur = null;
    if (Math.hypot(vx, vy) < 18) return;
    st.comet.vx = vx;
    st.comet.vy = vy;
    st.mode = "flying";
    st.prevTheta = null;
    setAttempts((a) => a + 1);
    triggerHaptic(15);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="glass-plum rounded-3xl p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="text-[#fde047]">Orbits: {orbits} / 2</span>
          <span className="text-[#7dd3fc]">Attempts: {attempts}</span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[#c084fc]">Gravity:</span>
            <input
              type="range"
              min={0.6}
              max={1.6}
              step={0.1}
              value={gravityStrength}
              onChange={(e) => setGravityStrength(Number(e.target.value))}
              className="w-20 accent-[#c084fc]"
            />
          </div>
        </div>

        <div className="relative h-[380px] w-full overflow-hidden rounded-2xl border border-[#c084fc]/35">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="h-full w-full touch-none cursor-crosshair"
          />
          <p className="pointer-events-none absolute left-3 top-2.5 rounded-full bg-black/55 px-3 py-1 text-[10px] text-[#ffe9f4]">
            Drag &amp; pull back anywhere to slingshot Ullu Ji into orbit! 🪐
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={resetLaunch}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Launch
          </button>

          {attempts >= 4 && !won && (
            <button
              type="button"
              onClick={launchAutoOrbit}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c084fc] to-[#38bdf8] px-4 py-2 text-xs font-bold text-[#090412] shadow-lg"
            >
              <Magnet className="h-3.5 w-3.5" /> 🧲 Auto-Orbit Assist
            </button>
          )}
        </div>

        {won && (
          <m.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-2xl border border-[#fde047]/55 bg-gradient-to-r from-[#241030] to-[#112432] p-4 text-center"
          >
            <Sparkles className="mx-auto mb-1 h-5 w-5 text-[#fde047]" />
            <p className="text-xs font-bold leading-relaxed text-[#fde047] sm:text-sm">
              {E29_DATA.winMessage}
            </p>
          </m.div>
        )}
      </div>
    </div>
  );
}
