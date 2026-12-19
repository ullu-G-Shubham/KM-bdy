import { useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { CheckCircle2 } from "lucide-react";
import { E27_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

function playGobarWarble() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [290, 245, 330, 210].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.13);
      gain.gain.setValueAtTime(0.06, ctx.currentTime + i * 0.13);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + i * 0.13 + 0.12
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.13);
      osc.stop(ctx.currentTime + i * 0.13 + 0.13);
    });
    window.setTimeout(() => ctx.close().catch(() => {}), 800);
  } catch {
    // Ignore
  }
}

export default function E27BabyUllu({ onComplete, onShowToast }) {
  const [xp, setXp] = useState(0);
  const [energy, setEnergy] = useState(55);
  const [attention, setAttention] = useState(40);
  const [drama, setDrama] = useState(30);
  const [mood, setMood] = useState("happy"); // "sleepy" | "happy" | "singing" | "crowned"
  const [speech, setSpeech] = useState(
    "Hoot! Main hoon Baby Ullu — mera khayal rakhogi na? 🦉💛"
  );
  const [flashOn, setFlashOn] = useState(false);
  const [crownedDone, setCrownedDone] = useState(false);

  const bondLevel =
    xp >= 100
      ? "Lv.3 Royal Ullu 👑"
      : xp >= 50
        ? "Lv.2 Bestie 💛"
        : "Lv.1 Stranger 🌱";

  const handleAction = (act) => {
    triggerHaptic(15);
    setMood(crownedDone ? "crowned" : act.mood);
    setSpeech(act.speech);
    setEnergy((v) => Math.max(10, Math.min(100, v + act.energyDelta)));
    setAttention((v) => Math.max(10, Math.min(100, v + act.attnDelta)));
    setDrama((v) => Math.max(10, Math.min(100, v + act.dramaDelta)));

    if (act.id === "selfie") {
      setFlashOn(true);
      window.setTimeout(() => setFlashOn(false), 260);
    }
    if (act.id === "song") {
      playGobarWarble();
    }

    const nextXp = Math.min(100, xp + act.xp);
    setXp(nextXp);
    logChoice({
      section: "E22 Baby Ullu",
      action: act.label,
      detail: `Bond XP: ${nextXp}/100`,
    });

    if (nextXp >= 100 && !crownedDone) {
      setCrownedDone(true);
      setMood("crowned");
      try {
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
      } catch {
        // Ignore
      }
      onShowToast?.("👑 Bond Lv.3 Royal Ullu Unlocked!", "gold");
      onComplete?.(`Baby Ullu raised to Lv.3 Royal Ullu! (Fav: ${act.label})`);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="glass-plum relative overflow-hidden rounded-3xl border-[#fde047]/45 p-5 text-center sm:p-6">
        {flashOn && (
          <div className="pointer-events-none absolute inset-0 z-30 bg-white/80" />
        )}

        <div className="mb-3 flex items-center justify-between text-xs font-bold">
          <span className="text-[#fde047]">{bondLevel}</span>
          <span className="text-[#ffb6d5]">Bond XP: {xp}/100</span>
        </div>

        {/* Tamagotchi Screen */}
        <div className="relative rounded-2xl border-2 border-[#fb7185]/45 bg-[#0c0514] p-5">
          {mood === "crowned" && (
            <m.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              className="text-3xl"
            >
              👑
            </m.div>
          )}

          {/* Animated SVG Baby Ullu */}
          <m.div
            animate={
              mood === "crowned"
                ? { y: [0, -8, 0], rotate: [-4, 4, -4] }
                : mood === "singing"
                  ? { rotate: [-8, 8, -8] }
                  : { y: [0, -4, 0] }
            }
            transition={{ duration: 1.5, repeat: Infinity }}
            className="mx-auto w-28"
          >
            <svg viewBox="0 0 120 120" className="h-28 w-28">
              <ellipse cx="60" cy="68" rx="38" ry="42" fill="#4a2040" stroke="#fde047" strokeWidth="2.5" />
              <ellipse cx="60" cy="78" rx="24" ry="25" fill="#70355d" />
              {/* Eyes */}
              <circle cx="44" cy="52" r="12" fill="#fff5fb" />
              <circle cx="76" cy="52" r="12" fill="#fff5fb" />
              {mood === "sleepy" ? (
                <>
                  <line x1="36" y1="52" x2="52" y2="52" stroke="#17061b" strokeWidth="3" />
                  <line x1="68" y1="52" x2="84" y2="52" stroke="#17061b" strokeWidth="3" />
                </>
              ) : (
                <>
                  <circle cx="45" cy="52" r="5.5" fill="#17061b" />
                  <circle cx="75" cy="52" r="5.5" fill="#17061b" />
                </>
              )}
              {/* Beak */}
              <polygon points="55,60 65,60 60,70" fill="#fde047" />
              {/* Cute Wings */}
              <ellipse cx="22" cy="70" rx="8" ry="18" fill="#5e2a50" />
              <ellipse cx="98" cy="70" rx="8" ry="18" fill="#5e2a50" />
            </svg>
          </m.div>

          {mood === "singing" && (
            <p className="text-xs font-bold text-[#fde047]">🎵 🎶 🎵</p>
          )}

          <p className="mt-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-[#ffe9f4]">
            &ldquo;{speech}&rdquo;
          </p>
        </div>

        {/* 3 Status Bars */}
        <div className="mt-4 space-y-2 text-left text-[11px]">
          {[
            { label: "⚡ Energy", val: energy, color: "#7ef7b8" },
            { label: "💖 Khushi Attention", val: attention, color: "#ff7eb3" },
            { label: "🎭 Drama Level", val: drama, color: "#fde047" },
          ].map((bar) => (
            <div key={bar.label}>
              <div className="flex justify-between font-bold text-white/85">
                <span>{bar.label}</span>
                <span>{bar.val}%</span>
              </div>
              <div className="mt-0.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <m.div
                  animate={{ width: `${bar.val}%` }}
                  style={{ backgroundColor: bar.color }}
                  className="h-full rounded-full"
                />
              </div>
            </div>
          ))}
        </div>

        {/* 4 Interactive Buttons */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          {E27_DATA.actions.map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => handleAction(act)}
              className="cursor-pointer rounded-2xl border border-[#fde047]/35 bg-[#230f29] px-3 py-2.5 text-xs font-bold text-[#ffe9f4] hover:border-[#fde047]"
            >
              {act.label}
            </button>
          ))}
        </div>

        {crownedDone && (
          <p className="mt-3 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> Baby Ullu Crowned!
          </p>
        )}
      </div>
    </div>
  );
}
