import { useCallback, useEffect, useRef, useState } from "react";
import { m } from "motion/react";

const STORAGE_KEY = "khushi_music_btn_pos";
const DRAG_THRESHOLD_PX = 6;

function getViewportBounds() {
  if (typeof window === "undefined") {
    return { vw: 360, vh: 800 };
  }
  const docW = document.documentElement?.clientWidth || window.innerWidth;
  const vw = Math.min(window.innerWidth, docW);
  const vh = window.innerHeight;
  return { vw, vh };
}

function clampPos(x, y) {
  const { vw, vh } = getViewportBounds();
  const minX = 8;
  const maxX = Math.max(minX, vw - 56);
  const minY = 78;
  const maxY = Math.max(minY, vh - 60);
  return {
    x: Math.round(Math.min(maxX, Math.max(minX, x))),
    y: Math.round(Math.min(maxY, Math.max(minY, y))),
  };
}

function loadInitialPosition() {
  const { vw } = getViewportBounds();
  const fallback = clampPos(vw - 64, 80);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.x === "number" &&
      typeof parsed.y === "number" &&
      Number.isFinite(parsed.x) &&
      Number.isFinite(parsed.y)
    ) {
      return clampPos(parsed.x, parsed.y);
    }
  } catch {
    // Ignore storage read issues and fall back to default position
  }
  return fallback;
}

function savePosition(pos) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pos));
  } catch {
    // Ignore storage write issues
  }
}

export function FloatingMusicButton({ isPlaying, onToggleMusic }) {
  const [pos, setPos] = useState(loadInitialPosition);
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });
  const handledPointerRef = useRef(false);

  const syncClampOnResize = useCallback(() => {
    setPos((prev) => clampPos(prev.x, prev.y));
  }, []);

  useEffect(() => {
    window.addEventListener("resize", syncClampOnResize);
    return () => window.removeEventListener("resize", syncClampOnResize);
  }, [syncClampOnResize]);

  const handlePointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    handledPointerRef.current = false;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pos.x,
      originY: pos.y,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    const state = dragRef.current;
    if (!state.active || state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;

    if (!state.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD_PX) {
      state.moved = true;
      setIsDragging(true);
    }

    if (state.moved) {
      setPos(clampPos(state.originX + dx, state.originY + dy));
    }
  };

  const finishPointerInteraction = (e, { allowTap }) => {
    const state = dragRef.current;
    if (!state.active || state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    const wasDrag = state.moved;

    state.active = false;
    state.pointerId = null;
    setIsDragging(false);
    handledPointerRef.current = true;

    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // Capture may already be released
    }

    if (wasDrag) {
      const finalPos = clampPos(state.originX + dx, state.originY + dy);
      setPos(finalPos);
      savePosition(finalPos);
      return;
    }

    if (allowTap) {
      onToggleMusic?.();
    }
  };

  const handleClick = () => {
    if (handledPointerRef.current) {
      handledPointerRef.current = false;
      return;
    }
    onToggleMusic?.();
  };

  return (
    <button
      type="button"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointerInteraction(e, { allowTap: true })}
      onPointerCancel={(e) => finishPointerInteraction(e, { allowTap: false })}
      onClick={handleClick}
      aria-label={isPlaying ? "Mute music" : "Play music"}
      aria-pressed={isPlaying}
      title="Tap to Play/Mute • Drag to move"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }}
      className={`fixed left-0 top-0 z-40 flex h-12 w-12 touch-none select-none items-center justify-center rounded-full border backdrop-blur-md ${
        isDragging ? "cursor-grabbing scale-105" : "cursor-grab"
      } ${
        isPlaying
          ? "border-[#ff7eb3]/80 bg-[#2a0e22]/85 shadow-[0_0_20px_rgba(255,126,179,0.5),0_0_8px_rgba(255,215,0,0.28)]"
          : "border-white/25 bg-[#16081a]/80 shadow-[0_6px_18px_rgba(0,0,0,0.48)] hover:border-[#ff7eb3]/55"
      }`}
    >
      {isPlaying && (
        <m.span
          aria-hidden="true"
          animate={{ scale: [1, 1.32, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute inset-0 rounded-full border border-[#ffd700]/65"
        />
      )}
      <span className="relative z-10 text-xl leading-none" aria-hidden="true">
        {isPlaying ? "🎵" : "🔇"}
      </span>
    </button>
  );
}
