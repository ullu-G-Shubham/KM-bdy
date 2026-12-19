import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import { Download, Sparkles, Pencil, Eraser } from "lucide-react";
import { E32_DATA } from "./data";
import { checkOptionalMediaExists, getMediaUrl } from "../../../../utils/mediaHelper";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

const MIRROR_W = 360;
const MIRROR_H = 440;

export default function E32FogMirror({ onComplete, onShowToast }) {
  const [hasPhoto, setHasPhoto] = useState(false);
  const [mode, setMode] = useState("wipe"); // "wipe" | "doodle"
  const [clearPct, setClearPct] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const fogCanvasRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef(null);
  const strokeCountRef = useRef(0);
  const completedRef = useRef(false);
  const imgRef = useRef(null);

  const photoUrl = getMediaUrl(E32_DATA.optionalPhotoPath);

  useEffect(() => {
    let active = true;
    checkOptionalMediaExists(E32_DATA.optionalPhotoPath).then((ok) => {
      if (active) setHasPhoto(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  const fillFrostedFog = () => {
    const canvas = fogCanvasRef.current;
    if (!canvas) return;
    canvas.width = MIRROR_W;
    canvas.height = MIRROR_H;
    const ctx = canvas.getContext("2d");

    ctx.globalCompositeOperation = "source-over";
    const grad = ctx.createLinearGradient(0, 0, MIRROR_W, MIRROR_H);
    grad.addColorStop(0, "rgba(218, 224, 240, 0.94)");
    grad.addColorStop(0.5, "rgba(200, 208, 228, 0.96)");
    grad.addColorStop(1, "rgba(225, 212, 232, 0.94)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, MIRROR_W, MIRROR_H);

    // Subtle steam drops texture
    for (let i = 0; i < 65; i += 1) {
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.beginPath();
      ctx.arc(
        ((i * 73) % (MIRROR_W - 20)) + 10,
        ((i * 119) % (MIRROR_H - 20)) + 10,
        1.5 + (i % 4),
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    setClearPct(0);
  };

  useEffect(() => {
    fillFrostedFog();
  }, []);

  const computeClearPercentage = () => {
    const canvas = fogCanvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext("2d");
    const imgData = ctx.getImageData(0, 0, MIRROR_W, MIRROR_H).data;
    let cleared = 0;
    let sampled = 0;
    for (let i = 3; i < imgData.length; i += 64) {
      sampled += 1;
      if (imgData[i] < 100) cleared += 1;
    }
    return Math.round((cleared / Math.max(1, sampled)) * 100);
  };

  const applyBrushAt = (x, y) => {
    const canvas = fogCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    if (mode === "wipe") {
      ctx.globalCompositeOperation = "destination-out";
      const rad = ctx.createRadialGradient(x, y, 6, x, y, 34);
      rad.addColorStop(0, "rgba(0,0,0,1)");
      rad.addColorStop(0.6, "rgba(0,0,0,0.65)");
      rad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(x, y, 34, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = "#ff7eb3";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.shadowColor = "#fde047";
      ctx.shadowBlur = 8;
      if (lastPtRef.current) {
        ctx.beginPath();
        ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }
    lastPtRef.current = { x, y };
  };

  const getPt = (e) => {
    const rect = fogCanvasRef.current.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * MIRROR_W,
      y: ((e.clientY - rect.top) / rect.height) * MIRROR_H,
    };
  };

  const handlePointerDown = (e) => {
    fogCanvasRef.current?.setPointerCapture?.(e.pointerId);
    drawingRef.current = true;
    const pt = getPt(e);
    lastPtRef.current = pt;
    applyBrushAt(pt.x, pt.y);
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current) return;
    const pt = getPt(e);
    applyBrushAt(pt.x, pt.y);
    strokeCountRef.current += 1;

    if (mode === "wipe" && strokeCountRef.current % 8 === 0) {
      const pct = computeClearPercentage();
      setClearPct(pct);
      if (pct >= 70 && !revealed) {
        setRevealed(true);
        triggerHaptic([18, 35, 18]);
        onShowToast?.(E32_DATA.revealMessage, "gold");
        if (!completedRef.current) {
          completedRef.current = true;
          logChoice({
            section: "E24 Fog Mirror",
            action: "Mirror Cleared",
            detail: `Cleared ${pct}% steam`,
          });
          onComplete?.(`Fog Mirror cleared (${pct}%)`);
        }
      }
    }
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
    if (mode === "wipe") {
      const pct = computeClearPercentage();
      setClearPct(pct);
      if (pct >= 70 && !revealed) {
        setRevealed(true);
        if (!completedRef.current) {
          completedRef.current = true;
          onComplete?.(`Fog Mirror cleared (${pct}%)`);
        }
      }
    }
  };

  const handleReFogDoodle = () => {
    triggerHaptic(14);
    fillFrostedFog();
    setMode("doodle");
    onShowToast?.("✏️ Re-Fogged! Ab ungli se dil ya initials draw karo 💖", "info");
  };

  const handleResetWipe = () => {
    triggerHaptic(14);
    fillFrostedFog();
    setMode("wipe");
    setRevealed(false);
  };

  const handleSavePng = () => {
    const out = document.createElement("canvas");
    out.width = MIRROR_W;
    out.height = MIRROR_H;
    const ctx = out.getContext("2d");

    // Draw background portrait or photo
    if (hasPhoto && imgRef.current) {
      ctx.drawImage(imgRef.current, 0, 0, MIRROR_W, MIRROR_H);
    } else {
      const g = ctx.createRadialGradient(180, 180, 20, 180, 220, 260);
      g.addColorStop(0, "#381235");
      g.addColorStop(1, "#0d0515");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, MIRROR_W, MIRROR_H);
      ctx.textAlign = "center";
      ctx.font = "54px Arial";
      ctx.fillText("👓✨", 180, 190);
      ctx.font = "40px Arial";
      ctx.fillText("💛🌹💛", 180, 270);
      ctx.fillStyle = "#ffe066";
      ctx.font = "italic bold 26px Georgia, serif";
      ctx.fillText("Mirror Wali Khushi ♡", 180, 345);
    }

    if (fogCanvasRef.current) {
      ctx.drawImage(fogCanvasRef.current, 0, 0);
    }

    const a = document.createElement("a");
    a.href = out.toDataURL("image/png");
    a.download = "Khushi_Fog_Mirror.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onShowToast?.("📥 Khushi_Fog_Mirror.png saved!", "success");
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="glass-plum rounded-3xl p-4 text-center sm:p-6">
        <div className="mb-3 flex items-center justify-between text-xs font-bold">
          <span className="text-[#7dd3fc]">
            {mode === "wipe" ? `Steam Cleared: ${clearPct}%` : "✏️ Doodle Mode"}
          </span>
          <span className="text-[#fde047]">
            {revealed ? "Mirror Revealed ✨" : "Wipe to 70%"}
          </span>
        </div>

        {/* Steamy Mirror Frame */}
        <div className="relative mx-auto aspect-[360/440] w-full max-w-[340px] overflow-hidden rounded-[36px] border-4 border-[#fde047]/50 bg-[#14071d] shadow-[0_0_40px_rgba(192,132,252,0.28)]">
          {/* Underneath Portrait / Photo */}
          {hasPhoto ? (
            <img
              ref={imgRef}
              src={photoUrl}
              alt="Mirror Wali Khushi"
              crossOrigin="anonymous"
              onError={() => setHasPhoto(false)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#3b1238_0%,#15071f_70%,#09030f_100%)] p-6 text-center">
              <div className="mb-2 flex gap-4 text-xl">✨ 💛 ✨</div>
              <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#fde047]/65 bg-black/30 text-5xl shadow-[0_0_32px_rgba(255,126,179,0.45)]">
                👓
              </div>
              <p className="mt-4 font-cursive text-4xl text-[#ffe066] text-glow-gold">
                Mirror Wali Khushi ♡
              </p>
              <p className="mt-2 text-xs text-[#ffb6d5]">
                🌹 Natural Glow: 1000/10 🌹
              </p>
            </div>
          )}

          {/* Frosted Fog Canvas */}
          <canvas
            ref={fogCanvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="absolute inset-0 h-full w-full touch-none cursor-crosshair"
          />
        </div>

        {revealed && (
          <m.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 rounded-2xl border border-[#fde047]/45 bg-black/35 px-3 py-2 text-xs font-bold text-[#fde047]"
          >
            <Sparkles className="mr-1 inline h-3.5 w-3.5" />
            {E32_DATA.revealMessage}
          </m.p>
        )}

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={handleReFogDoodle}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#c084fc]/50 bg-[#c084fc]/15 px-3.5 py-2 text-xs font-bold text-[#e9d5ff]"
          >
            <Pencil className="h-3.5 w-3.5" /> 🌫️ Re-Fog &amp; Doodle Mode
          </button>

          <button
            type="button"
            onClick={handleResetWipe}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white"
          >
            <Eraser className="h-3.5 w-3.5" /> Wipe Again
          </button>

          <button
            type="button"
            onClick={handleSavePng}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#fde047] px-4 py-2 text-xs font-bold text-[#17061b]"
          >
            <Download className="h-3.5 w-3.5" /> 📥 Save Mirror Doodle (PNG)
          </button>
        </div>
      </div>
    </div>
  );
}
