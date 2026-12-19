import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { RotateCw, CheckCircle2 } from "lucide-react";
import { E56_DATA } from "./data";
import { checkOptionalMediaExists, getMediaUrl } from "../../../../utils/mediaHelper";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

const FACE_TRANSFORMS = [
  "translateZ(95px)",
  "rotateY(90deg) translateZ(95px)",
  "rotateY(180deg) translateZ(95px)",
  "rotateY(-90deg) translateZ(95px)",
  "rotateX(90deg) translateZ(95px)",
  "rotateX(-90deg) translateZ(95px)",
];

export default function E56Cube({ onComplete, onShowToast }) {
  const [rot, setRot] = useState({ x: -18, y: 28 });
  const [autoSpin, setAutoSpin] = useState(true);
  const [inspectedIds, setInspectedIds] = useState([]);
  const [spotlightFaceId, setSpotlightFaceId] = useState(E56_DATA.faces[0].id);
  const [existsMap, setExistsMap] = useState({});
  const [completedSent, setCompletedSent] = useState(false);

  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    originX: -18,
    originY: 28,
    moved: false,
  });

  useEffect(() => {
    let mounted = true;
    E56_DATA.faces.forEach((face) => {
      checkOptionalMediaExists(face.photoPath).then((exists) => {
        if (mounted) {
          setExistsMap((prev) => ({ ...prev, [face.id]: exists }));
        }
      });
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!autoSpin) return undefined;
    let rafId = 0;
    const step = () => {
      setRot((prev) => ({ x: prev.x, y: (prev.y + 0.45) % 360 }));
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [autoSpin]);

  const inspectFace = (face, snapRotation = false) => {
    triggerHaptic(12);
    setSpotlightFaceId(face.id);
    if (snapRotation) {
      setAutoSpin(false);
      setRot(face.rotateTarget);
    }
    setInspectedIds((prev) => {
      const next = prev.includes(face.id) ? prev : [...prev, face.id];
      if (next.length >= 4 && !completedSent) {
        setCompletedSent(true);
        logChoice({
          section: "E43 3D Cube",
          action: "Memory Prism Explored",
          detail: `Inspected ${next.length}/6 shades | Latest: ${face.label}`,
        });
        onShowToast?.("🎲 3D Memory Prism Explored!", "gold");
        onComplete?.(`Explored ${next.length} Shades of Khushi Ji on 3D Cube`);
      }
      return next;
    });
  };

  const handlePointerDown = (e) => {
    setAutoSpin(false);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: rot.x,
      originY: rot.y,
      moved: false,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) + Math.abs(dy) > 6) {
      dragRef.current.moved = true;
    }
    setRot({
      x: Math.max(-85, Math.min(85, dragRef.current.originX - dy * 0.48)),
      y: dragRef.current.originY + dx * 0.55,
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const activeFace =
    E56_DATA.faces.find((f) => f.id === spotlightFaceId) || E56_DATA.faces[0];

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-6">
        <h2 className="font-cursive text-3xl text-[#fde047] sm:text-4xl">
          {E56_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E56_DATA.subtitle}
        </p>

        {/* Auto-Spin & Progress Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setAutoSpin((s) => !s)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold ${
              autoSpin
                ? "border-[#fde047] bg-[#fde047]/20 text-[#fde047]"
                : "border-white/20 bg-white/10 text-white"
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" />
            {autoSpin ? "Auto-Spin: ON" : "Auto-Spin: OFF"}
          </button>

          <span className="rounded-full border border-[#f472b6]/40 bg-[#f472b6]/15 px-3 py-1.5 text-xs font-bold text-[#ffd7eb]">
            Inspected: {inspectedIds.length} / 6
          </span>
        </div>

        {/* 3D CSS Cube Stage */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ perspective: "900px" }}
          className="mx-auto my-6 flex h-[250px] w-full max-w-[300px] cursor-grab touch-none select-none items-center justify-center active:cursor-grabbing"
        >
          <div
            style={{
              width: "190px",
              height: "190px",
              transformStyle: "preserve-3d",
              transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
            }}
            className="relative"
          >
            {E56_DATA.faces.map((face, idx) => (
              <button
                key={face.id}
                type="button"
                onClick={() => {
                  if (!dragRef.current.moved) {
                    inspectFace(face, false);
                  }
                }}
                style={{ transform: FACE_TRANSFORMS[idx] }}
                className={`absolute inset-0 flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-[#fde047]/70 bg-gradient-to-br ${face.grad} p-3 shadow-[inset_0_0_24px_rgba(253,224,71,0.18)]`}
              >
                {existsMap[face.id] ? (
                  <img
                    src={getMediaUrl(face.photoPath)}
                    alt={face.label}
                    onError={() =>
                      setExistsMap((prev) => ({ ...prev, [face.id]: false }))
                    }
                    className="h-full w-full rounded-xl object-cover"
                  />
                ) : (
                  <>
                    <span className="text-4xl">{face.icon}</span>
                    <span className="mt-2 text-xs font-extrabold text-[#fde047]">
                      {face.label}
                    </span>
                  </>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 6 Face Quick Pills */}
        <div className="flex flex-wrap justify-center gap-2">
          {E56_DATA.faces.map((face) => {
            const inspected = inspectedIds.includes(face.id);
            const active = face.id === spotlightFaceId;
            return (
              <button
                key={face.id}
                type="button"
                onClick={() => inspectFace(face, true)}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold ${
                  active
                    ? "border-[#fde047] bg-[#fde047] text-[#17061b]"
                    : inspected
                      ? "border-[#7ef7b8]/45 bg-[#123325] text-[#a5ffd0]"
                      : "border-white/15 bg-white/8 text-white hover:bg-white/15"
                }`}
              >
                {face.icon} {face.label}
              </button>
            );
          })}
        </div>

        {/* Spotlight Note Card */}
        <AnimatePresence mode="wait">
          <m.div
            key={activeFace.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-5 rounded-2xl border border-[#fde047]/45 bg-[#12061c]/90 p-4"
          >
            <p className="text-sm font-extrabold text-[#fde047]">
              {activeFace.icon} {activeFace.label}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#fff2f9] sm:text-sm">
              {activeFace.note}
            </p>
          </m.div>
        </AnimatePresence>

        {completedSent && (
          <p className="mt-3 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> 3D Memory Prism Completed!
          </p>
        )}
      </div>
    </div>
  );
}
