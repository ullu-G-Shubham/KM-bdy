import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import { ZoomIn, ZoomOut, Sparkles, CheckCircle2 } from "lucide-react";
import { E37_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

// Map slider 0..100 logarithmically to 1x..1000x
function sliderToZoom(val) {
  return Math.round(Math.pow(10, (val / 100) * 3));
}
function zoomToSlider(zoom) {
  return Math.round((Math.log10(Math.max(1, zoom)) / 3) * 100);
}

export default function E37TinyWorld({ onComplete, onShowToast }) {
  const [sliderVal, setSliderVal] = useState(0); // 0..100 -> 1x..1000x
  const [discoveredNotes, setDiscoveredNotes] = useState([]);
  const [zoomedOutFinale, setZoomedOutFinale] = useState(false);

  const viewportRef = useRef(null);
  const pointersRef = useRef(new Map());
  const pinchStartDistRef = useRef(null);
  const pinchStartSliderRef = useRef(0);
  const animTimerRef = useRef(null);

  const zoomDepth = sliderToZoom(sliderVal);

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const onWheel = (e) => {
      e.preventDefault();
      setSliderVal((prev) =>
        Math.max(0, Math.min(100, prev + (e.deltaY < 0 ? 4 : -4)))
      );
    };
    vp.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      vp.removeEventListener("wheel", onWheel);
      if (animTimerRef.current) window.clearInterval(animTimerRef.current);
    };
  }, []);

  const handlePointerDown = (e) => {
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      pinchStartDistRef.current = Math.hypot(
        pts[0].x - pts[1].x,
        pts[0].y - pts[1].y
      );
      pinchStartSliderRef.current = sliderVal;
    }
  };

  const handlePointerMove = (e) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 2 && pinchStartDistRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const delta = ((dist - pinchStartDistRef.current) / 140) * 45;
      setSliderVal(
        Math.max(0, Math.min(100, Math.round(pinchStartSliderRef.current + delta)))
      );
    }
  };

  const handlePointerUp = (e) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartDistRef.current = null;
    }
  };

  const handleMicroNoteTap = (idx) => {
    triggerHaptic(14);
    const note = E37_DATA.microNotes[idx];
    onShowToast?.(note, "gold");
    if (!discoveredNotes.includes(idx)) {
      setDiscoveredNotes((prev) => [...prev, idx]);
    }
  };

  const handleZoomAllWayOut = () => {
    triggerHaptic([18, 35, 18]);
    if (animTimerRef.current) window.clearInterval(animTimerRef.current);
    let cur = sliderVal;
    animTimerRef.current = window.setInterval(() => {
      cur -= 4;
      if (cur <= 0) {
        window.clearInterval(animTimerRef.current);
        animTimerRef.current = null;
        setSliderVal(0);
        setZoomedOutFinale(true);
        logChoice({
          section: "E28 Tiny World",
          action: "Micro-Universe Completed",
          detail: `Reached 1000x KHUSHI Galaxy & zoomed out • Notes: ${discoveredNotes.length}/2`,
        });
        onComplete?.("Explored 1x -> 1000x Tiny World inside Yellow Rose!");
      } else {
        setSliderVal(cur);
      }
    }, 28);
  };

  const layerOpacity = (minZ, maxZ) => {
    if (zoomDepth < minZ) return 0;
    if (zoomDepth > maxZ) return Math.max(0, 1 - (zoomDepth - maxZ) / maxZ);
    return 1;
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="glass-plum rounded-3xl p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 text-[#7dd3fc]">
            <ZoomIn className="h-4 w-4" /> Depth: {zoomDepth}x
          </span>
          <div className="flex flex-wrap gap-1">
            {E37_DATA.milestones.map((ms) => (
              <button
                key={ms.depth}
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  setSliderVal(zoomToSlider(ms.depth));
                }}
                className={`cursor-pointer rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                  Math.abs(zoomDepth - ms.depth) <= ms.depth * 0.35
                    ? "border-[#fde047] bg-[#fde047]/20 text-[#fde047]"
                    : "border-white/15 bg-white/8 text-white/75"
                }`}
              >
                {ms.label}
              </button>
            ))}
          </div>
        </div>

        {/* Continuous Nested Zoom Viewport */}
        <div
          ref={viewportRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative flex h-80 w-full touch-none select-none items-center justify-center overflow-hidden rounded-2xl border border-[#fde047]/35 bg-[radial-gradient(circle,#1e0b2e_0%,#060916_85%)]"
        >
          {/* Layer 1: 1x Single Radiant Yellow Rose */}
          <div
            style={{
              opacity: zoomDepth <= 15 ? 1 : Math.max(0, 1 - (zoomDepth - 15) / 18),
              transform: `scale(${Math.min(6, 1 + sliderVal * 0.08)})`,
            }}
            className="pointer-events-none absolute flex flex-col items-center"
          >
            <span className="text-7xl drop-shadow-[0_0_28px_rgba(253,224,71,0.7)]">
              🌹
            </span>
            <span className="mt-1 text-xs font-bold text-[#fde047]">
              💛 Yellow Rose (1x)
            </span>
          </div>

          {/* Layer 2: 10x Miniature Fantasy Meadow + Butterflies */}
          <div
            style={{
              opacity: zoomDepth >= 6 && zoomDepth <= 80 ? layerOpacity(6, 40) : 0,
              transform: `scale(${0.8 + Math.min(2, zoomDepth / 25)})`,
            }}
            className="pointer-events-none absolute flex flex-col items-center text-center"
          >
            <div className="text-3xl">🦋 🌸 🦋</div>
            <p className="mt-1 text-xs font-bold text-[#a5ffd0]">
              10x Petal Fantasy Meadow
            </p>
            <p className="text-[10px] text-[#fde047]">Keep zooming into the dewdrop! 💧</p>
          </div>

          {/* Layer 3: 50x Dewdrop with Coffee, KitKat Bench & Micro Notes */}
          <div
            style={{
              opacity: zoomDepth >= 32 && zoomDepth <= 220 ? 1 : 0,
              pointerEvents: zoomDepth >= 32 && zoomDepth <= 220 ? "auto" : "none",
            }}
            className="absolute flex flex-col items-center rounded-full border border-[#38bdf8]/55 bg-[#0c1d33]/80 p-6 text-center shadow-[0_0_32px_rgba(56,189,248,0.4)]"
          >
            <p className="text-xs font-bold text-[#7dd3fc]">
              💧 50x Inside Dewdrop Cafe
            </p>
            <div className="mt-2 flex gap-3 text-2xl">
              <button
                type="button"
                onClick={() => handleMicroNoteTap(0)}
                className="cursor-pointer rounded-full bg-white/10 p-2 hover:scale-110"
              >
                🍫
              </button>
              <button
                type="button"
                onClick={() => handleMicroNoteTap(1)}
                className="cursor-pointer rounded-full bg-white/10 p-2 hover:scale-110"
              >
                ☕
              </button>
            </div>
            <p className="mt-1 text-[10px] text-[#ffe066]">
              Tap KitKat &amp; Coffee for micro-notes!
            </p>
          </div>

          {/* Layer 4: 250x Shimmering Gol Chashma & Mirror Star Nebula */}
          <div
            style={{
              opacity: zoomDepth >= 160 && zoomDepth <= 680 ? 1 : 0,
            }}
            className="pointer-events-none absolute flex flex-col items-center text-center"
          >
            <div className="text-5xl drop-shadow-[0_0_24px_#c084fc]">
              👓✨✨
            </div>
            <p className="mt-2 text-xs font-bold text-[#e9d5ff]">
              250x Gol Chashma Micro-Nebula
            </p>
          </div>

          {/* Layer 5: 1000x Pink-Gold Galaxy spelling KHUSHI */}
          <div
            style={{
              opacity: zoomDepth >= 620 ? 1 : 0,
              pointerEvents: zoomDepth >= 620 ? "auto" : "none",
            }}
            className="absolute flex flex-col items-center text-center"
          >
            <p className="text-xs font-bold uppercase tracking-widest text-[#ff7eb3]">
              ✨ 1000x Deepest Core ✨
            </p>
            <p className="mt-1 font-cursive text-5xl text-[#fde047] text-glow-gold sm:text-6xl">
              ★ K H U S H I ★
            </p>
            <p className="mt-1 text-[11px] text-[#bae6fd]">
              Pink-Gold Galaxy Inside One Rose
            </p>
            <button
              type="button"
              onClick={handleZoomAllWayOut}
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c084fc] to-[#fde047] px-4 py-2 text-xs font-bold text-[#17061b] shadow-lg"
            >
              <ZoomOut className="h-3.5 w-3.5" /> 🔭 Zoom All the Way Out (1000x → 1x)
            </button>
          </div>
        </div>

        {/* Bottom Zoom Depth Slider */}
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-[11px] font-semibold text-[#c084fc]">
            <span>Pinch, Scroll, or Slide Zoom Depth:</span>
            <span>{zoomDepth}x / 1000x</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliderVal}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            className="w-full accent-[#fde047]"
          />
        </div>

        {zoomedOutFinale && (
          <m.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-2xl border border-[#fde047]/55 bg-black/35 p-4 text-center"
          >
            <p className="text-xs font-bold leading-relaxed text-[#fde047] sm:text-sm">
              <Sparkles className="mr-1 inline h-4 w-4" />
              {E37_DATA.winMessage}
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#7ef7b8]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Tiny World Completed!
            </p>
          </m.div>
        )}
      </div>
    </div>
  );
}
