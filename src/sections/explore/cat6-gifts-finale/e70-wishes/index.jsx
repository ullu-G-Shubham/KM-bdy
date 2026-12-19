import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Send, Sparkles, CheckCircle2 } from "lucide-react";
import { E70_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

const LANTERN_STORAGE_KEY = "khushi_e70_lanterns_v1";

function loadCustomLanterns() {
  try {
    const raw = window.localStorage.getItem(LANTERN_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function E70Wishes({ onComplete, onUnlockKey, onShowToast }) {
  const canvasRef = useRef(null);
  const lanternsRef = useRef([]);

  const [customLanterns, setCustomLanterns] = useState(() =>
    loadCustomLanterns()
  );
  const [wishInput, setWishInput] = useState("");
  const [selectedLantern, setSelectedLantern] = useState(
    E70_DATA.presetLanterns[0]
  );
  const [moonTapped, setMoonTapped] = useState(false);
  const [completedSent, setCompletedSent] = useState(false);

  const allLanterns = [...E70_DATA.presetLanterns, ...customLanterns];

  // Sync physics lantern bodies when list changes
  useEffect(() => {
    const existingById = new Map(lanternsRef.current.map((l) => [l.id, l]));
    lanternsRef.current = allLanterns.map((item, idx) => {
      const prev = existingById.get(item.id);
      if (prev) return prev;
      return {
        ...item,
        x: 55 + ((idx * 89) % 330),
        y: 260 - ((idx * 55) % 190),
        speed: 0.25 + (idx % 3) * 0.12,
        swayOffset: idx * 1.4,
        scale: item.author === "Khushi Ji" ? 1.15 : 0.96,
      };
    });
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const W = 440;
    const H = 300;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    let rafId = 0;
    let tick = 0;

    const render = () => {
      tick += 0.03;
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#090412");
      sky.addColorStop(0.55, "#19091e");
      sky.addColorStop(1, "#291213");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Night stars
      for (let i = 0; i < 40; i += 1) {
        const sx = (i * 83) % W;
        const sy = (i * 47) % (H - 60);
        ctx.fillStyle = `rgba(255, 240, 180, ${0.25 + 0.3 * Math.sin(tick + i)})`;
        ctx.fillRect(sx, sy, 1.8, 1.8);
      }

      // Lake silhouette shimmer at bottom
      ctx.fillStyle = "rgba(12, 6, 18, 0.85)";
      ctx.fillRect(0, H - 36, W, 36);

      // Drifting lanterns
      lanternsRef.current.forEach((l) => {
        l.y -= l.speed;
        if (l.y < -36) {
          l.y = H - 20;
        }
        const dx = Math.sin(tick + l.swayOffset) * 10;
        const lx = l.x + dx;
        const ly = l.y;

        // Glow halo
        const halo = ctx.createRadialGradient(lx, ly, 4, lx, ly, 30 * l.scale);
        halo.addColorStop(0, "rgba(255, 224, 102, 0.65)");
        halo.addColorStop(0.5, "rgba(249, 115, 22, 0.25)");
        halo.addColorStop(1, "rgba(249, 115, 22, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(lx, ly, 30 * l.scale, 0, Math.PI * 2);
        ctx.fill();

        // Lantern body
        const lw = 18 * l.scale;
        const lh = 24 * l.scale;
        const lx0 = lx - lw / 2;
        const ly0 = ly - lh / 2;
        const r = 5;
        const bodyGrad = ctx.createLinearGradient(lx, ly0, lx, ly0 + lh);
        bodyGrad.addColorStop(0, "#fb923c");
        bodyGrad.addColorStop(1, "#fef08a");
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.moveTo(lx0 + r, ly0);
        ctx.arcTo(lx0 + lw, ly0, lx0 + lw, ly0 + lh, r);
        ctx.arcTo(lx0 + lw, ly0 + lh, lx0, ly0 + lh, r);
        ctx.arcTo(lx0, ly0 + lh, lx0, ly0, r);
        ctx.arcTo(lx0, ly0, lx0 + lw, ly0, r);
        ctx.closePath();
        ctx.fill();
      });

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleLaunchLantern = (e) => {
    e.preventDefault();
    const text = wishInput.trim();
    if (!text) {
      onShowToast?.("Pehle apni chhoti si wish likho ji! 🏮", "warn");
      return;
    }

    triggerHaptic([18, 30, 18]);
    const entry = {
      id: `custom-${Date.now()}`,
      author: "Khushi Ji",
      wish: text,
    };
    const next = [...customLanterns, entry];
    setCustomLanterns(next);
    setSelectedLantern(entry);
    setWishInput("");

    try {
      window.localStorage.setItem(LANTERN_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }

    try {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.7 },
        colors: ["#ffe066", "#fb923c", "#ff7eb3"],
      });
    } catch {
      // Ignore
    }

    logChoice({
      section: "E53 Wishes",
      action: "Sky Lantern Launched",
      detail: text,
    });
    onShowToast?.("🏮 Lantern Aasmaan Me Ud Gayi! ✨", "gold");

    if (!completedSent) {
      setCompletedSent(true);
      onComplete?.(`Launched Sky Lantern Wish: "${text}"`);
    }
  };

  const handleTapMoon = () => {
    triggerHaptic([20, 40, 20]);
    setMoonTapped(true);
    try {
      confetti({
        particleCount: 75,
        spread: 80,
        origin: { x: 0.85, y: 0.25 },
        colors: ["#fef08a", "#fde047", "#ffffff"],
      });
    } catch {
      // Ignore
    }
    onShowToast?.("Sharmate chaand ko pakad liya! 🌝🗝️", "gold");
    onUnlockKey?.("key-24");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-6">
        <h2 className="font-cursive text-3xl text-[#ffe066] sm:text-4xl">
          {E70_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E70_DATA.subtitle}
        </p>

        {/* Midnight Sky Stage + Shy Night Moon Key #24 */}
        <div className="relative mx-auto mt-4 overflow-hidden rounded-3xl border-2 border-[#ffe066]/45 bg-[#090412] shadow-2xl">
          <canvas ref={canvasRef} className="block aspect-[44/30] w-full" />

          {/* Hidden Key #24 Shy Night Moon in Top-Right Sky Corner */}
          <m.button
            type="button"
            onClick={handleTapMoon}
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            title="Shy Night Moon"
            className={`absolute right-4 top-3 cursor-pointer rounded-full p-1.5 text-3xl ${
              moonTapped
                ? "shadow-[0_0_28px_#fde047]"
                : "opacity-85 hover:opacity-100"
            }`}
          >
            🌝
          </m.button>
        </div>

        {/* Tappable Floating Wishes Chips */}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {allLanterns.map((l, idx) => (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                triggerHaptic(8);
                setSelectedLantern(l);
              }}
              className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-bold ${
                selectedLantern?.id === l.id
                  ? "border-[#ffe066] bg-[#ffe066] text-[#17061b]"
                  : "border-white/15 bg-white/8 text-[#ffe7f3]"
              }`}
            >
              🏮 {l.author === "Khushi Ji" ? "My Wish" : `Ullu #${idx + 1}`}
            </button>
          ))}
        </div>

        {/* Inspected Wish Card */}
        <AnimatePresence mode="wait">
          {selectedLantern && (
            <m.div
              key={selectedLantern.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 rounded-2xl border border-[#ffe066]/35 bg-black/45 p-3.5"
            >
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#ff9ec7]">
                From: {selectedLantern.author}
              </p>
              <p className="mt-1 text-xs font-medium text-[#fff5fb] sm:text-sm">
                "{selectedLantern.wish}"
              </p>
            </m.div>
          )}
        </AnimatePresence>

        {/* Launch New Wish Form */}
        <form
          onSubmit={handleLaunchLantern}
          className="mt-4 flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            value={wishInput}
            onChange={(e) => setWishInput(e.target.value)}
            placeholder={E70_DATA.inputPlaceholder}
            className="flex-1 rounded-2xl border border-[#ffe066]/45 bg-black/50 px-4 py-2.5 text-xs text-white placeholder:text-white/40 focus:border-[#ffe066] focus:outline-none sm:text-sm"
          />
          <m.button
            type="submit"
            whileTap={{ scale: 0.96 }}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#ffe066] to-[#ff7eb3] px-5 py-2.5 text-xs font-extrabold text-[#17061b] shadow-lg"
          >
            <Send className="h-3.5 w-3.5" /> 🏮 Launch Lantern
          </m.button>
        </form>

        {completedSent && (
          <p className="mt-3 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> Sky Lantern Launched!
          </p>
        )}
      </div>
    </div>
  );
}
