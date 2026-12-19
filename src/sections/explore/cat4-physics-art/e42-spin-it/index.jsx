import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { E42_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

function playPegTick() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(920, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.04);
    window.setTimeout(() => ctx.close().catch(() => {}), 140);
  } catch {
    // Ignore
  }
}

export default function E42SpinIt({ onComplete, onShowToast }) {
  const [spinning, setSpinning] = useState(false);
  const [landedVoucher, setLandedVoucher] = useState(null);
  const [claimedPerks, setClaimedPerks] = useState([]);
  const [completedSent, setCompletedSent] = useState(false);

  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const wheelRef = useRef({
    angle: 0,
    vel: 0,
    lastSliceIdx: -1,
    spinning: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const slices = E42_DATA.slices;
    const sliceRad = (Math.PI * 2) / slices.length;

    const drawAndStep = () => {
      const dpr = window.devicePixelRatio || 1;
      const size = canvas.clientWidth || 320;
      if (canvas.width !== Math.floor(size * dpr)) {
        canvas.width = Math.floor(size * dpr);
        canvas.height = Math.floor(size * dpr);
      }

      const st = wheelRef.current;
      if (st.spinning) {
        st.angle += st.vel;
        st.vel *= 0.985;

        // Top pointer is at -PI/2
        const pointerRel = ((-Math.PI / 2 - st.angle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const curSlice = Math.floor(pointerRel / sliceRad) % slices.length;
        if (curSlice !== st.lastSliceIdx) {
          st.lastSliceIdx = curSlice;
          playPegTick();
          triggerHaptic(8);
        }

        if (st.vel < 0.0025) {
          st.vel = 0;
          st.spinning = false;
          setSpinning(false);
          const wonSlice = slices[curSlice];
          setLandedVoucher(wonSlice);
          try {
            confetti({ particleCount: 75, spread: 75, origin: { y: 0.6 } });
          } catch {
            // Ignore
          }
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const cx = size / 2;
      const cy = size / 2;
      const r = size * 0.46;

      ctx.clearRect(0, 0, size, size);

      slices.forEach((sl, idx) => {
        const start = st.angle + idx * sliceRad;
        const end = start + sliceRad;
        ctx.fillStyle = sl.color;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, start, end);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#17061b";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Slice Label
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(start + sliceRad / 2);
        ctx.fillStyle = "#120618";
        ctx.font = `bold ${Math.max(10, Math.round(size * 0.033))}px Poppins, sans-serif`;
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(sl.label, r - 12, 0);
        ctx.restore();
      });

      // Outer Gold Ring
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Center Hub
      ctx.fillStyle = "#1a0922";
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.font = "16px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✨", cx, cy);

      ctx.restore();
      rafRef.current = requestAnimationFrame(drawAndStep);
    };

    rafRef.current = requestAnimationFrame(drawAndStep);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const triggerSpin = (customVel = null) => {
    if (wheelRef.current.spinning) return;
    triggerHaptic(18);
    setLandedVoucher(null);
    wheelRef.current.vel = customVel ?? 0.34 + Math.random() * 0.18;
    wheelRef.current.spinning = true;
    setSpinning(true);
  };

  const handleClaimPerk = () => {
    if (!landedVoucher) return;
    triggerHaptic(16);
    const next = [...claimedPerks, landedVoucher.full];
    setClaimedPerks(next);
    logChoice({
      section: "E32 Spin It",
      action: "Perk Claimed",
      detail: landedVoucher.full,
    });
    onShowToast?.(`🎟️ Claimed: ${landedVoucher.full}`, "gold");
    setLandedVoucher(null);

    if (next.length >= 2 && !completedSent) {
      setCompletedSent(true);
      onComplete?.(`Claimed Roulette Perks: ${next.join(", ")}`);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="glass-plum rounded-3xl p-5 text-center sm:p-6">
        <div className="relative mx-auto aspect-square w-full max-w-[330px]">
          {/* Top Golden Pointer Flapper */}
          <div className="pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1 text-2xl drop-shadow-[0_0_12px_#fde047]">
            🔻
          </div>

          <canvas
            ref={canvasRef}
            onPointerDown={() => triggerSpin()}
            className="h-full w-full touch-none cursor-pointer rounded-full"
          />
        </div>

        <button
          type="button"
          disabled={spinning}
          onClick={() => triggerSpin()}
          className={`mt-4 rounded-2xl px-7 py-3 text-sm font-bold shadow-lg ${
            spinning
              ? "cursor-not-allowed bg-white/15 text-white/50"
              : "cursor-pointer bg-gradient-to-r from-[#fb7185] via-[#c084fc] to-[#fde047] text-[#17061b]"
          }`}
        >
          {spinning ? "Spinning... ✨" : "🎡 SPIN THE WHEEL!"}
        </button>

        {/* Celebratory Voucher Card */}
        <AnimatePresence>
          {landedVoucher && (
            <m.div
              initial={{ opacity: 0, scale: 0.92, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 rounded-2xl border-2 border-[#fde047] bg-gradient-to-r from-[#2c122e] to-[#23190f] p-4"
            >
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#ffb6d5]">
                🎉 Perk Voucher Unlocked!
              </p>
              <p className="mt-1 text-base font-extrabold text-[#fde047]">
                {landedVoucher.full}
              </p>
              <button
                type="button"
                onClick={handleClaimPerk}
                className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#fde047] px-5 py-1.5 text-xs font-bold text-[#17061b]"
              >
                <Sparkles className="h-3.5 w-3.5" /> Claim Perk ✨
              </button>
            </m.div>
          )}
        </AnimatePresence>

        {/* Claimed List */}
        {claimedPerks.length > 0 && (
          <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-3 text-left text-xs">
            <p className="font-bold text-[#fde047]">
              Claimed Perks ({claimedPerks.length}/2 min):
            </p>
            <ul className="mt-1.5 space-y-1 text-[#ffe9f4]">
              {claimedPerks.map((p, i) => (
                <li key={i}>• {p}</li>
              ))}
            </ul>
          </div>
        )}

        {completedSent && (
          <p className="mt-3 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> Roulette Perks Completed!
          </p>
        )}
      </div>
    </div>
  );
}
