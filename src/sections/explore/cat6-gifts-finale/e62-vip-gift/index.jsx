import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Ticket, Sparkles, CheckCircle2 } from "lucide-react";
import { E62_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

const FOIL_W = 340;
const FOIL_H = 190;

export default function E62VipGift({ onComplete, onShowToast }) {
  const canvasRef = useRef(null);
  const gridRef = useRef(new Uint8Array(17 * 10));
  const scratchAudioRef = useRef(0);

  const [activeIdx, setActiveIdx] = useState(0);
  const [scratchedPct, setScratchedPct] = useState(0);
  const [revealedMap, setRevealedMap] = useState({});
  const [redeemedIds, setRedeemedIds] = useState([]);
  const [completedSent, setCompletedSent] = useState(false);

  const activeCoupon = E62_DATA.coupons[activeIdx];
  const isRevealed = Boolean(revealedMap[activeCoupon.id]);
  const isRedeemed = redeemedIds.includes(activeCoupon.id);

  // Paint metallic gold foil whenever switching to an unrevealed coupon
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = FOIL_W;
    canvas.height = FOIL_H;
    const ctx = canvas.getContext("2d");

    gridRef.current = new Uint8Array(17 * 10);
    setScratchedPct(0);

    if (revealedMap[activeCoupon.id]) {
      ctx.clearRect(0, 0, FOIL_W, FOIL_H);
      return;
    }

    const grad = ctx.createLinearGradient(0, 0, FOIL_W, FOIL_H);
    grad.addColorStop(0, "#d4af37");
    grad.addColorStop(0.35, "#fef08a");
    grad.addColorStop(0.7, "#eab308");
    grad.addColorStop(1, "#b45309");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FOIL_W, FOIL_H);

    // Metallic foil grain texture
    for (let i = 0; i < 240; i += 1) {
      const gx = (i * 47) % FOIL_W;
      const gy = (i * 83) % FOIL_H;
      ctx.fillStyle =
        i % 2 === 0 ? "rgba(255,255,255,0.22)" : "rgba(120,53,15,0.16)";
      ctx.fillRect(gx, gy, 3, 2);
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "#3b1d06";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("✨ SCRATCH GOLD FOIL HERE ✨", FOIL_W / 2, FOIL_H / 2 - 4);
    ctx.font = "13px monospace";
    ctx.fillText("Swipe across to reveal VIP Pass", FOIL_W / 2, FOIL_H / 2 + 22);
  }, [activeIdx, activeCoupon.id, revealedMap]);

  const scratchAt = (e) => {
    if (isRevealed) return;
    if (e.buttons === 0 && e.pointerType === "mouse") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * FOIL_W;
    const y = ((e.clientY - rect.top) / rect.height) * FOIL_H;

    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const now = Date.now();
    if (now - scratchAudioRef.current > 120) {
      scratchAudioRef.current = now;
      triggerHaptic(6);
    }

    // Track coverage on 17x10 grid cells
    const col = Math.min(16, Math.max(0, Math.floor((x / FOIL_W) * 17)));
    const row = Math.min(9, Math.max(0, Math.floor((y / FOIL_H) * 10)));
    for (let dc = -1; dc <= 1; dc += 1) {
      for (let dr = -1; dr <= 1; dr += 1) {
        const c = col + dc;
        const r = row + dr;
        if (c >= 0 && c < 17 && r >= 0 && r < 10) {
          gridRef.current[r * 17 + c] = 1;
        }
      }
    }

    let covered = 0;
    for (let i = 0; i < gridRef.current.length; i += 1) {
      covered += gridRef.current[i];
    }
    const pct = Math.round((covered / gridRef.current.length) * 100);
    setScratchedPct(pct);

    if (pct >= 65) {
      setRevealedMap((prev) => ({ ...prev, [activeCoupon.id]: true }));
      ctx.clearRect(0, 0, FOIL_W, FOIL_H);
      triggerHaptic([18, 35, 18]);
      try {
        confetti({
          particleCount: 65,
          spread: 70,
          origin: { y: 0.65 },
          colors: ["#ffe066", "#ff7eb3", "#fff"],
        });
      } catch {
        // Ignore
      }
      onShowToast?.(`🎟️ Revealed: ${activeCoupon.title}`, "gold");
    }
  };

  const handleRedeem = () => {
    if (isRedeemed) return;
    triggerHaptic(16);
    const next = [...redeemedIds, activeCoupon.id];
    setRedeemedIds(next);
    logChoice({
      section: "E48 VIP Gift",
      action: "VIP Coupon Redeemed",
      detail: `${activeCoupon.title} (${activeCoupon.code})`,
    });
    onShowToast?.(`✨ ${activeCoupon.code} Saved to Choice Diary!`, "gold");

    if (next.length >= 2 && !completedSent) {
      setCompletedSent(true);
      onComplete?.(`Redeemed ${next.length} VIP Scratch Coupons!`);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-7">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ffe066]/45 bg-[#ffe066]/15 text-[#ffe066]">
          <Ticket className="h-6 w-6" />
        </div>
        <h2 className="font-cursive text-3xl text-[#ffe066] sm:text-4xl">
          {E62_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E62_DATA.subtitle}
        </p>

        {/* Coupon Switcher */}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {E62_DATA.coupons.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-bold ${
                idx === activeIdx
                  ? "border-[#ffe066] bg-[#ffe066] text-[#17061b]"
                  : redeemedIds.includes(c.id)
                    ? "border-[#7ef7b8]/50 bg-[#123325] text-[#a5ffd0]"
                    : "border-white/15 bg-white/8 text-white"
              }`}
            >
              {c.tab} {redeemedIds.includes(c.id) ? "✓" : ""}
            </button>
          ))}
        </div>

        {/* Scratch Card Stage */}
        <div className="relative mx-auto mt-5 h-[190px] w-full max-w-[340px] overflow-hidden rounded-2xl border-2 border-[#ffe066] bg-gradient-to-br from-[#2d1228] via-[#1c0a18] to-[#2e1e0c] p-4 shadow-2xl">
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="text-3xl">{activeCoupon.icon}</div>
            <p className="mt-1.5 text-sm font-extrabold text-[#ffe066]">
              {activeCoupon.title}
            </p>
            <p className="mt-1 text-[11px] text-[#ffd7eb]">
              {activeCoupon.terms}
            </p>
            <span className="mt-2 rounded bg-black/50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#7ef7b8]">
              {activeCoupon.code}
            </span>
          </div>

          {/* Interactive Gold Foil Overlay */}
          <canvas
            ref={canvasRef}
            onPointerDown={scratchAt}
            onPointerMove={scratchAt}
            className={`absolute inset-0 h-full w-full touch-none ${
              isRevealed ? "pointer-events-none opacity-0" : "cursor-crosshair"
            }`}
          />
        </div>

        <p className="mt-2 text-[11px] text-[#ffd7eb]/80">
          {isRevealed
            ? "Foil Cleared (100%) ✨"
            : `Scratched: ${scratchedPct}% / 65% needed`}
        </p>

        {isRevealed && (
          <div className="mt-4">
            <m.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleRedeem}
              disabled={isRedeemed}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold shadow-lg ${
                isRedeemed
                  ? "border border-[#7ef7b8]/50 bg-[#123325] text-[#a5ffd0]"
                  : "bg-gradient-to-r from-[#ff7eb3] to-[#ffe066] text-[#17061b]"
              }`}
            >
              <Sparkles className="h-4 w-4" />
              {isRedeemed
                ? "✓ Redeemed & Saved to Diary"
                : "Redeem & Save to Diary ✨"}
            </m.button>
          </div>
        )}

        <p className="mt-3 text-xs font-bold text-[#ffe066]">
          Redeemed: {redeemedIds.length} / 2 needed
        </p>

        {completedSent && (
          <p className="mt-2 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> VIP Coupons Completed!
          </p>
        )}
      </div>
    </div>
  );
}
