import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { triggerHaptic } from "../engine/hapticsEngine";

const MODES = [
  { id: "fireworks", label: "Golden Fireworks 🎆" },
  { id: "roses", label: "Yellow Rose Rain 💛🌹" },
  { id: "butterflies", label: "Glowing Butterflies 🦋✨" },
];

function MagicWandSvg() {
  return (
    <svg
      viewBox="0 0 36 36"
      className="h-7 w-7 drop-shadow-[0_0_8px_rgba(255,224,102,0.85)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wandStick" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#9d174d" />
          <stop offset="60%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#ffe066" />
        </linearGradient>
      </defs>
      <line
        x1="7"
        y1="29"
        x2="21"
        y2="15"
        stroke="url(#wandStick)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M24 5.5 L25.9 10.1 L30.8 10.6 L27 13.9 L28.2 18.8 L24 16.1 L19.8 18.8 L21 13.9 L17.2 10.6 L22.1 10.1 Z"
        fill="#ffe066"
        stroke="#fff7cc"
        strokeWidth="1"
      />
      <circle cx="13" cy="11" r="1.4" fill="#ff9ec7" />
      <circle cx="29" cy="22" r="1.3" fill="#ffe066" />
      <circle cx="17" cy="6" r="1.1" fill="#ffffff" />
    </svg>
  );
}

export function MagicWandOverlay({ enabled, onShowToast }) {
  const [modeIndex, setModeIndex] = useState(0);
  const [particles, setParticles] = useState([]);

  if (!enabled) return null;

  const triggerMagic = () => {
    const mode = MODES[modeIndex];
    const nextIndex = (modeIndex + 1) % MODES.length;
    setModeIndex(nextIndex);
    triggerHaptic([16, 28, 16]);

    onShowToast?.(`✨ Magic Wand: ${mode.label}`, "gold");

    if (mode.id === "fireworks") {
      try {
        confetti({
          particleCount: 95,
          spread: 95,
          origin: { y: 0.72 },
          colors: ["#ffd700", "#ffe066", "#ff7eb3", "#ffffff"],
        });
      } catch {
        // Ignore
      }
      return;
    }

    const icons =
      mode.id === "roses" ? ["💛", "🌹", "✨"] : ["🦋", "✨", "💖"];
    const batch = Array.from({ length: 18 }, (_, idx) => ({
      id: `${Date.now()}-${idx}`,
      type: mode.id,
      icon: icons[idx % icons.length],
      left: `${6 + ((idx * 17) % 88)}%`,
      delay: (idx % 5) * 0.12,
      drift: (idx % 2 === 0 ? 1 : -1) * (25 + (idx % 4) * 14),
    }));

    setParticles((prev) => [...prev.slice(-18), ...batch]);
    window.setTimeout(() => {
      setParticles((prev) =>
        prev.filter((p) => !batch.some((b) => b.id === p.id))
      );
    }, 2600);
  };

  return (
    <>
      {/* Particle Rain / Butterfly Burst Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
      >
        <AnimatePresence>
          {particles.map((p) => (
            <m.span
              key={p.id}
              style={{ left: p.left }}
              initial={
                p.type === "roses"
                  ? { top: "-8%", opacity: 1, scale: 0.9 }
                  : { bottom: "12%", opacity: 1, scale: 0.75 }
              }
              animate={
                p.type === "roses"
                  ? {
                      top: "105%",
                      x: p.drift,
                      rotate: 220,
                      opacity: [0.95, 1, 0],
                    }
                  : {
                      bottom: "95%",
                      x: p.drift,
                      rotate: [-15, 18, -12],
                      scale: 1.35,
                      opacity: [0.95, 1, 0],
                    }
              }
              exit={{ opacity: 0 }}
              transition={{ duration: 2.2, delay: p.delay, ease: "easeOut" }}
              className="absolute text-2xl sm:text-3xl"
            >
              {p.icon}
            </m.span>
          ))}
        </AnimatePresence>
      </div>

      {/* Floating Bottom-Right Magic Wand Button (Custom Vector SVG) */}
      <m.button
        type="button"
        onClick={triggerMagic}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.9 }}
        animate={{
          boxShadow: [
            "0 0 16px rgba(255,215,0,0.45)",
            "0 0 30px rgba(255,126,179,0.8)",
            "0 0 16px rgba(255,215,0,0.45)",
          ],
        }}
        transition={{ duration: 2.2, repeat: Infinity }}
        aria-label="Magic Wand Mode"
        title={`Magic Wand Mode (${MODES[modeIndex].label})`}
        className="fixed bottom-5 right-4 z-40 flex h-13 w-13 cursor-pointer items-center justify-center rounded-full border border-[#ffd700]/75 bg-gradient-to-br from-[#351133] to-[#231410] shadow-2xl"
      >
        <MagicWandSvg />
      </m.button>
    </>
  );
}
