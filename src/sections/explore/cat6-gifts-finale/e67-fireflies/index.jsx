import { useEffect, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { E67_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

const W = 440;
const H = 300;
const COUNT = 190;

function sampleFormationTargets(formationId) {
  const off = document.createElement("canvas");
  off.width = W;
  off.height = H;
  const ctx = off.getContext("2d");
  ctx.clearRect(0, 0, W, H);

  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (formationId === "khushi") {
    ctx.font = "900 84px sans-serif";
    ctx.fillText("KHUSHI", W / 2, H / 2);
  } else if (formationId === "heart") {
    ctx.beginPath();
    for (let t = 0; t <= Math.PI * 2; t += 0.04) {
      const px = W / 2 + 16 * Math.pow(Math.sin(t), 3) * 6.5;
      const py =
        H / 2 -
        (13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)) *
          6.5;
      if (t === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (formationId === "crown") {
    ctx.beginPath();
    ctx.moveTo(110, 210);
    ctx.lineTo(100, 105);
    ctx.lineTo(165, 155);
    ctx.lineTo(220, 75);
    ctx.lineTo(275, 155);
    ctx.lineTo(340, 105);
    ctx.lineTo(330, 210);
    ctx.closePath();
    ctx.fill();
  } else {
    // Cake silhouette
    ctx.fillRect(140, 165, 160, 62);
    ctx.fillRect(165, 115, 110, 48);
    ctx.fillRect(190, 72, 10, 40);
    ctx.fillRect(215, 72, 10, 40);
    ctx.fillRect(240, 72, 10, 40);
  }

  const data = ctx.getImageData(0, 0, W, H).data;
  const pts = [];
  for (let y = 0; y < H; y += 5) {
    for (let x = 0; x < W; x += 5) {
      const alpha = data[(y * W + x) * 4 + 3];
      if (alpha > 128) pts.push({ x, y });
    }
  }

  if (pts.length === 0) {
    return Array.from({ length: COUNT }, () => ({ x: W / 2, y: H / 2 }));
  }

  return Array.from({ length: COUNT }, (_, i) => {
    const pick = pts[Math.floor((i / COUNT) * pts.length) % pts.length];
    return {
      x: pick.x + (Math.random() - 0.5) * 4,
      y: pick.y + (Math.random() - 0.5) * 4,
    };
  });
}

export default function E67Fireflies({ onComplete, onShowToast }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ active: false, x: -999, y: -999 });
  const particlesRef = useRef(
    Array.from({ length: COUNT }, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: 0,
      vy: 0,
      tx: W / 2,
      ty: H / 2,
      phase: i * 0.27,
      color: i % 3 === 0 ? "#ff7eb3" : "#ffe066",
    }))
  );

  const [activeFormationId, setActiveFormationId] = useState("khushi");
  const [testedIds, setTestedIds] = useState(["khushi"]);
  const [completedSent, setCompletedSent] = useState(false);

  // Update targets whenever formation changes
  useEffect(() => {
    const targets = sampleFormationTargets(activeFormationId);
    particlesRef.current.forEach((p, idx) => {
      p.tx = targets[idx].x;
      p.ty = targets[idx].y;
    });
  }, [activeFormationId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    let rafId = 0;
    let tick = 0;

    const render = () => {
      tick += 0.05;
      ctx.fillStyle = "rgba(12, 6, 12, 0.28)";
      ctx.fillRect(0, 0, W, H);

      const list = particlesRef.current;
      const ptr = pointerRef.current;

      for (let i = 0; i < list.length; i += 1) {
        const p = list[i];
        const wobbleX = Math.sin(tick + p.phase) * 1.4;
        const wobbleY = Math.cos(tick * 1.1 + p.phase) * 1.4;

        p.vx += (p.tx + wobbleX - p.x) * 0.055;
        p.vy += (p.ty + wobbleY - p.y) * 0.055;

        if (ptr.active) {
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 68 && dist > 0.1) {
            const force = ((68 - dist) / 68) * 6.5;
            p.vx += (dx / dist) * force - (dy / dist) * 1.5;
            p.vy += (dy / dist) * force + (dx / dist) * 1.5;
          }
        }

        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;

        const pulse = 0.55 + 0.45 * Math.sin(tick * 2 + p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.4, 0, Math.PI * 2);
        ctx.fillStyle =
          p.color === "#ffe066"
            ? `rgba(255, 224, 102, ${0.18 * pulse})`
            : `rgba(255, 126, 179, ${0.18 * pulse})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleSelectFormation = (formation) => {
    triggerHaptic(12);
    setActiveFormationId(formation.id);
    setTestedIds((prev) => {
      const next = prev.includes(formation.id) ? prev : [...prev, formation.id];
      if (next.length === E67_DATA.formations.length && !completedSent) {
        setCompletedSent(true);
        logChoice({
          section: "E51 Fireflies",
          action: "All 4 Firefly Formations Tested",
          detail: `Last formation: ${formation.label}`,
        });
        onShowToast?.("✨ Saare Jugnu Formations Chamak Uthe!", "gold");
        onComplete?.(`Tested all 4 firefly swarm formations (${formation.label})`);
      }
      return next;
    });
  };

  const updatePointer = (e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    pointerRef.current = {
      active: true,
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-6">
        <h2 className="font-cursive text-3xl text-[#ffe066] sm:text-4xl">
          {E67_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E67_DATA.subtitle}
        </p>

        <div className="mx-auto mt-4 overflow-hidden rounded-2xl border-2 border-[#ffe066]/45 bg-[#0c060c] shadow-2xl">
          <canvas
            ref={canvasRef}
            onPointerDown={updatePointer}
            onPointerMove={(e) => {
              if (e.buttons > 0 || e.pointerType === "touch") updatePointer(e);
            }}
            onPointerUp={() => {
              pointerRef.current.active = false;
            }}
            onPointerLeave={() => {
              pointerRef.current.active = false;
            }}
            className="block aspect-[44/30] w-full cursor-crosshair touch-none"
          />
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {E67_DATA.formations.map((f) => {
            const active = f.id === activeFormationId;
            const tested = testedIds.includes(f.id);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => handleSelectFormation(f)}
                className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-bold ${
                  active
                    ? "border-[#ffe066] bg-[#ffe066] text-[#17061b]"
                    : tested
                      ? "border-[#7ef7b8]/45 bg-[#123325] text-[#a5ffd0]"
                      : "border-white/15 bg-white/8 text-white"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <p className="mt-2 text-[11px] text-[#ffd7eb]/80">
          Formations Tested: {testedIds.length} / 4
        </p>

        {completedSent && (
          <p className="mt-2 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> Firefly Swarm Completed!
          </p>
        )}
      </div>
    </div>
  );
}
