import { useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { RotateCcw, Sparkles } from "lucide-react";
import { E36_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

function playPaperCreaseSfx() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800;
    const gain = ctx.createGain();
    gain.gain.value = 0.15;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    window.setTimeout(() => ctx.close().catch(() => {}), 260);
  } catch {
    // Ignore
  }
}

export default function E36OrigamiMagic({ onComplete, onShowToast }) {
  const [foldStep, setFoldStep] = useState(0); // 0..5
  const [paperTheme, setPaperTheme] = useState("rose"); // "rose" | "gold"
  const [bloomed, setBloomed] = useState(false);

  const curFold = E36_DATA.folds[foldStep];

  const handlePerformFold = () => {
    if (bloomed) return;
    triggerHaptic(16);
    playPaperCreaseSfx();
    const next = foldStep + 1;
    setFoldStep(next);

    if (next >= E36_DATA.folds.length) {
      setBloomed(true);
      triggerHaptic([20, 35, 25]);
      try {
        confetti({ particleCount: 85, spread: 80, origin: { y: 0.6 } });
      } catch {
        // Ignore
      }
      logChoice({
        section: "E27 Origami Magic",
        action: "Butterfly Folded",
        detail: `Folded ${paperTheme} Origami Butterfly in 5 steps`,
      });
      onShowToast?.("🦋 Origami Butterfly Bloomed! ✨", "gold");
      onComplete?.(`Folded ${paperTheme} Origami Butterfly`);
    }
  };

  const handleReplayColor = (color) => {
    setPaperTheme(color);
    setFoldStep(0);
    setBloomed(false);
  };

  const primaryColor = paperTheme === "rose" ? "#ff7eb3" : "#fde047";
  const secondaryColor = paperTheme === "rose" ? "#fde047" : "#c084fc";

  return (
    <div className="mx-auto max-w-xl">
      <div className="glass-plum rounded-3xl p-5 text-center sm:p-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="text-[#fde047]">
            🦋 Fold {Math.min(5, foldStep)} / 5
          </span>
          <span className="text-[#ffb6d5]">
            {bloomed ? "Bloomed! ✨" : curFold?.name}
          </span>
        </div>

        {/* Velvet Craft Mat Stage */}
        <div className="relative flex h-72 flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#fde047]/35 bg-[radial-gradient(circle,#24102c_0%,#0c0514_85%)] p-4">
          {!bloomed ? (
            <div className="relative flex flex-col items-center">
              <svg viewBox="0 0 220 220" className="h-48 w-48">
                {/* Step 0: Square */}
                {foldStep === 0 && (
                  <>
                    <rect
                      x="30"
                      y="30"
                      width="160"
                      height="160"
                      rx="8"
                      fill={primaryColor}
                      fillOpacity="0.28"
                      stroke={secondaryColor}
                      strokeWidth="3"
                    />
                    <line
                      x1="30"
                      y1="190"
                      x2="190"
                      y2="30"
                      stroke="#fff"
                      strokeDasharray="6 6"
                      strokeWidth="2"
                    />
                  </>
                )}
                {/* Step 1: Triangle */}
                {foldStep === 1 && (
                  <>
                    <polygon
                      points="30,180 190,180 110,45"
                      fill={primaryColor}
                      fillOpacity="0.38"
                      stroke={secondaryColor}
                      strokeWidth="3"
                    />
                    <line
                      x1="110"
                      y1="45"
                      x2="110"
                      y2="180"
                      stroke="#fff"
                      strokeDasharray="6 6"
                      strokeWidth="2"
                    />
                  </>
                )}
                {/* Step 2: Diamond */}
                {foldStep === 2 && (
                  <>
                    <polygon
                      points="110,30 175,110 110,190 45,110"
                      fill={primaryColor}
                      fillOpacity="0.48"
                      stroke={secondaryColor}
                      strokeWidth="3"
                    />
                    <line
                      x1="45"
                      y1="110"
                      x2="110"
                      y2="190"
                      stroke="#fff"
                      strokeDasharray="6 6"
                      strokeWidth="2"
                    />
                  </>
                )}
                {/* Step 3: Left Wing Sculpted */}
                {foldStep === 3 && (
                  <polygon
                    points="110,60 28,45 48,145 110,175 165,110"
                    fill={primaryColor}
                    fillOpacity="0.58"
                    stroke={secondaryColor}
                    strokeWidth="3"
                  />
                )}
                {/* Step 4: Both Wings Sculpted */}
                {foldStep === 4 && (
                  <polygon
                    points="110,70 25,45 45,155 110,170 175,155 195,45"
                    fill={primaryColor}
                    fillOpacity="0.68"
                    stroke={secondaryColor}
                    strokeWidth="3"
                  />
                )}
              </svg>

              {/* Pulsing Fold Handle */}
              <m.button
                type="button"
                onClick={handlePerformFold}
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                whileTap={{ scale: 0.9 }}
                className="mt-1 cursor-pointer rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#fde047] px-5 py-2 text-xs font-bold text-[#17061b] shadow-lg"
              >
                ✨ Fold Step {foldStep + 1}: {curFold?.name}
              </m.button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              {/* Flapping Origami Butterfly gliding onto a Yellow Rose */}
              <m.div
                initial={{ x: -110, y: -50, scale: 0.7 }}
                animate={{
                  x: [0, 8, -6, 0],
                  y: [-16, -24, -14, -18],
                  scale: [1, 1.08, 1],
                }}
                transition={{ duration: 2.6, repeat: Infinity }}
                className="relative z-10"
              >
                <svg viewBox="0 0 120 90" className="h-24 w-32 drop-shadow-[0_0_20px_rgba(253,224,71,0.75)]">
                  <polygon
                    points="60,45 12,12 24,68"
                    fill={primaryColor}
                    stroke={secondaryColor}
                    strokeWidth="2.5"
                  />
                  <polygon
                    points="60,45 108,12 96,68"
                    fill={primaryColor}
                    stroke={secondaryColor}
                    strokeWidth="2.5"
                  />
                  <polygon
                    points="60,48 28,62 42,84"
                    fill={secondaryColor}
                    fillOpacity="0.8"
                  />
                  <polygon
                    points="60,48 92,62 78,84"
                    fill={secondaryColor}
                    fillOpacity="0.8"
                  />
                  <line x1="60" y1="26" x2="60" y2="74" stroke="#fff" strokeWidth="3" />
                </svg>
              </m.div>
              <div className="-mt-4 text-4xl drop-shadow-[0_0_16px_#fde047]">
                🌹💛
              </div>
            </div>
          )}
        </div>

        {!bloomed ? (
          <p className="mt-3 text-xs text-[#ffb6d5]">{curFold?.hint}</p>
        ) : (
          <m.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 space-y-4"
          >
            <p className="rounded-2xl border border-[#fde047]/45 bg-black/35 p-4 text-xs font-bold leading-relaxed text-[#fde047] sm:text-sm">
              <Sparkles className="mr-1 inline h-4 w-4" />
              {E36_DATA.winMessage}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => handleReplayColor("rose")}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#ff7eb3]/50 bg-[#ff7eb3]/15 px-4 py-2 text-xs font-bold text-[#ffd1e6]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Fold Rose Paper
              </button>
              <button
                type="button"
                onClick={() => handleReplayColor("gold")}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#fde047]/50 bg-[#fde047]/15 px-4 py-2 text-xs font-bold text-[#fde047]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Fold Gold Paper
              </button>
            </div>
          </m.div>
        )}
      </div>
    </div>
  );
}
