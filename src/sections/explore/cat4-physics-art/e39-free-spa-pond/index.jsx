import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { CheckCircle2, Sparkles } from "lucide-react";
import { E39_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

function playWaterPlink() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const f = 520 + Math.random() * 240;
    osc.type = "sine";
    osc.frequency.setValueAtTime(f, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(f * 1.45, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.11);
    window.setTimeout(() => ctx.close().catch(() => {}), 220);
  } catch {
    // Ignore
  }
}

export default function E39FreeSpaPond({ onComplete, onShowToast }) {
  const [litWords, setLitWords] = useState([]);
  const [spaUnlocked, setSpaUnlocked] = useState(false);
  const [completedSent, setCompletedSent] = useState(false);

  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const ripplesRef = useRef([]);
  const litRef = useRef([]);
  const spaRef = useRef(false);

  const checkDone = (nextLit, nextSpa) => {
    if (nextLit.length >= 2 && nextSpa && !completedSent) {
      setCompletedSent(true);
      logChoice({
        section: "E29 Free Spa Pond",
        action: "Pond Explored",
        detail: `Illuminated ${nextLit.length}/4 words + Discovered Free Spa Spot! 🌸`,
      });
      onComplete?.("Free Spa Pond & Floating Words Explored! 🌸");
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const fireflies = Array.from({ length: 14 }, (_, i) => ({
      x: (i * 0.17 + 0.1) % 1,
      y: (i * 0.23 + 0.12) % 1,
      phase: i * 0.7,
    }));

    const loop = (now) => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 360;
      const h = canvas.clientHeight || 380;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Midnight pond water
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, w * 0.8);
      grad.addColorStop(0, "#0b2238");
      grad.addColorStop(1, "#050c18");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Drifting glowing water lilies
      [
        [0.18, 0.22],
        [0.82, 0.25],
        [0.5, 0.52],
        [0.2, 0.82],
      ].forEach(([lx, ly], i) => {
        const px = lx * w + Math.sin(now / 1500 + i) * 6;
        const py = ly * h + Math.cos(now / 1700 + i) * 5;
        ctx.fillStyle = "rgba(34, 197, 94, 0.32)";
        ctx.beginPath();
        ctx.arc(px, py, 20, 0.2, Math.PI * 1.9);
        ctx.lineTo(px, py);
        ctx.fill();
        ctx.font = "18px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🌸", px, py);
      });

      // Expanding water ripples
      const nextRipples = [];
      for (let i = 0; i < ripplesRef.current.length; i += 1) {
        const rp = ripplesRef.current[i];
        rp.r += 2.2;
        rp.alpha -= 0.015;
        if (rp.alpha > 0) {
          nextRipples.push(rp);
          ctx.strokeStyle = `rgba(125, 211, 252, ${rp.alpha})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(253, 224, 71, ${rp.alpha * 0.45})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r * 0.65, 0, Math.PI * 2);
          ctx.stroke();

          // Check floating words illumination
          E39_DATA.floatingWords.forEach((fw) => {
            const wx = fw.x * w;
            const wy = fw.y * h;
            if (Math.abs(Math.hypot(wx - rp.x, wy - rp.y) - rp.r) < 18) {
              if (!litRef.current.includes(fw.id)) {
                const next = [...litRef.current, fw.id];
                litRef.current = next;
                setLitWords(next);
                checkDone(next, spaRef.current);
              }
            }
          });
        }
      }
      ripplesRef.current = nextRipples;

      // Floating glowing words
      E39_DATA.floatingWords.forEach((fw, i) => {
        const wx = fw.x * w + Math.sin(now / 1800 + i) * 7;
        const wy = fw.y * h + Math.cos(now / 2100 + i) * 5;
        const isLit = litRef.current.includes(fw.id);
        ctx.fillStyle = isLit ? "#fde047" : "rgba(255,255,255,0.28)";
        ctx.shadowColor = isLit ? "#fde047" : "transparent";
        ctx.shadowBlur = isLit ? 14 : 0;
        ctx.font = "bold 12px Poppins, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(fw.text, wx, wy);
        ctx.shadowBlur = 0;
      });

      // Fireflies
      fireflies.forEach((ff) => {
        const fx = ff.x * w + Math.sin(now / 1200 + ff.phase) * 14;
        const fy = ff.y * h + Math.cos(now / 1400 + ff.phase) * 14;
        ctx.fillStyle = `rgba(253, 224, 71, ${0.4 + 0.4 * Math.sin(now / 400 + ff.phase)})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const spawnRippleAt = (e, withSound = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    ripplesRef.current.push({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      r: 6,
      alpha: 0.9,
    });
    if (withSound) playWaterPlink();
  };

  const handleSpaSpotTap = (e) => {
    e.stopPropagation();
    triggerHaptic([20, 35, 20]);
    playWaterPlink();
    setSpaUnlocked(true);
    spaRef.current = true;
    try {
      confetti({ particleCount: 75, spread: 75, origin: { y: 0.7 } });
    } catch {
      // Ignore
    }
    onShowToast?.(E39_DATA.freeSpaToast, "gold");
    checkDone(litRef.current, true);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="glass-plum rounded-3xl p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="text-[#7dd3fc]">
            🌸 Tap/Drag Pond to Send Ripples
          </span>
          <span className="text-[#fde047]">
            Words Lit: {litWords.length}/4 • Spa:{" "}
            {spaUnlocked ? "Found ✓" : "Hidden 👀"}
          </span>
        </div>

        <div className="relative h-[380px] w-full overflow-hidden rounded-2xl border border-[#38bdf8]/40">
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => spawnRippleAt(e, true)}
            onPointerMove={(e) => {
              if (e.buttons === 1 || e.pointerType === "touch") {
                if (Math.random() < 0.3) spawnRippleAt(e, false);
              }
            }}
            className="h-full w-full touch-none cursor-pointer"
          />

          {/* Hidden Free Spa Spot near mossy pond edge */}
          <m.button
            type="button"
            onClick={handleSpaSpotTap}
            animate={{ scale: [1, 1.12, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute bottom-3 right-3 cursor-pointer rounded-full border border-emerald-400/55 bg-emerald-950/75 px-3 py-1.5 text-xs font-bold text-emerald-200 shadow-lg backdrop-blur-sm"
            title="Mossy Free Spa Spot"
          >
            🦶✨ Free Spa Spot
          </m.button>
        </div>

        {spaUnlocked && (
          <div className="mt-3 rounded-2xl border border-[#fde047]/45 bg-black/35 p-3 text-center text-xs font-semibold text-[#fde047]">
            <Sparkles className="mr-1 inline h-3.5 w-3.5" />
            {E39_DATA.freeSpaToast}
          </div>
        )}

        {completedSent && (
          <p className="mt-3 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> Free Spa Pond Completed!
          </p>
        )}
      </div>
    </div>
  );
}
