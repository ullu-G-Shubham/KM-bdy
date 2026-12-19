import { useEffect, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { RotateCw, CheckCircle2 } from "lucide-react";
import { E45_DATA } from "./data";
import { checkOptionalMediaExists, getMediaUrl } from "../../../../utils/mediaHelper";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E45HoloCard({ onComplete, onUnlockKey, onShowToast }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [flipped, setFlipped] = useState(false);
  const [hasTilted, setHasTilted] = useState(false);
  const [hasFlipped, setHasFlipped] = useState(false);
  const [hasPhoto, setHasPhoto] = useState(false);
  const [completedSent, setCompletedSent] = useState(false);

  const photoUrl = getMediaUrl(E45_DATA.optionalPhotoPath);

  useEffect(() => {
    let active = true;
    checkOptionalMediaExists(E45_DATA.optionalPhotoPath).then((exists) => {
      if (active) setHasPhoto(exists);
    });
    return () => {
      active = false;
    };
  }, []);

  const checkDone = (tiltedFlag, flippedFlag) => {
    if (tiltedFlag && flippedFlag && !completedSent) {
      setCompletedSent(true);
      logChoice({
        section: "E34 Holo Card",
        action: "Mythic Card Inspected",
        detail: "Tilted 3D foil & inspected collector backside",
      });
      onComplete?.("Inspected 1-of-1 Mythic Holo Card!");
    }
  };

  const handleCardPointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 26;
    const rx = (0.5 - py) * 26;
    setTilt({ rx, ry, gx: Math.round(px * 100), gy: Math.round(py * 100) });
    if (!hasTilted) {
      setHasTilted(true);
      checkDone(true, hasFlipped);
    }
  };

  const handleFlip = () => {
    triggerHaptic(16);
    const nextFlipped = !flipped;
    setFlipped(nextFlipped);
    if (nextFlipped && !hasFlipped) {
      setHasFlipped(true);
      checkDone(hasTilted, true);
    }
  };

  const handleUnlockHoloKey = (e) => {
    e.stopPropagation();
    triggerHaptic([20, 40, 20]);
    try {
      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#fde047", "#ff7eb3", "#38bdf8"],
      });
    } catch {
      // Ignore
    }
    onShowToast?.("Collector backside secret mil gaya! 🗝️✨", "gold");
    onUnlockKey?.("key-20");
  };

  return (
    <div className="mx-auto max-w-md text-center">
      <div className="mb-3 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleFlip}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#fde047]/60 bg-[#fde047]/15 px-4 py-1.5 text-xs font-bold text-[#fde047]"
        >
          <RotateCw className="h-3.5 w-3.5" /> 🔄 Flip Card (Backside)
        </button>
      </div>

      {/* 3D Holo Trading Card Container */}
      <div
        onPointerMove={handleCardPointerMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
        style={{ perspective: "1100px" }}
        className="mx-auto h-[440px] w-full max-w-[315px] touch-none select-none"
      >
        <m.div
          animate={{
            rotateY: flipped ? 180 + tilt.ry : tilt.ry,
            rotateX: tilt.rx,
          }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="preserve-3d relative h-full w-full"
        >
          {/* FRONT FACE */}
          <div className="backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border-4 border-[#fde047] bg-gradient-to-br from-[#2a1030] via-[#170922] to-[#2c1f0f] p-4 text-left shadow-[0_20px_50px_rgba(0,0,0,0.75)]">
            {/* Dynamic Rainbow Iridescent Foil Glare */}
            <div
              aria-hidden="true"
              style={{
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.34), rgba(255,126,179,0.2) 30%, rgba(56,189,248,0.18) 55%, transparent 80%)`,
              }}
              className="pointer-events-none absolute inset-0 z-20 mix-blend-screen"
            />

            <div>
              <div className="flex items-center justify-between text-[10px] font-extrabold text-[#fde047]">
                <span>{E45_DATA.serial}</span>
                <span className="rounded-full bg-[#ff7eb3]/25 px-2 py-0.5 text-[#ffd1e6]">
                  HP {E45_DATA.hp}
                </span>
              </div>

              {/* Portrait Frame */}
              <div className="mt-2.5 aspect-[4/3] w-full overflow-hidden rounded-2xl border-2 border-[#fde047]/65 bg-[#0e0516]">
                {hasPhoto ? (
                  <img
                    src={photoUrl}
                    alt="Mythic Rasgulla Card"
                    onError={() => setHasPhoto(false)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle,#3d143b_0%,#12061c_80%)] text-center">
                    <div className="text-4xl">👑</div>
                    <div className="mt-1 text-3xl">👓💛🦋</div>
                    <p className="mt-1 font-cursive text-2xl text-[#fde047]">
                      Khushi Ji
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-white/15 bg-black/40 p-3 text-xs">
              <p className="font-bold text-[#ff9ec7]">
                ⚡ Attack:{" "}
                <span className="text-white">{E45_DATA.attack}</span>
              </p>
              <p className="font-bold text-[#7dd3fc]">
                ⚠️ Weakness:{" "}
                <span className="text-white/90">{E45_DATA.weakness}</span>
              </p>
              <p className="text-[10px] font-bold text-[#fde047]">
                ★ HOLOGRAPHIC FOIL STAMP • 1 OF 1 ★
              </p>
            </div>
          </div>

          {/* BACK FACE */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border-4 border-[#fde047] bg-gradient-to-b from-[#1a0a24] via-[#120618] to-[#24190c] p-5 text-center shadow-2xl">
            <div>
              <p className="text-3xl">👑</p>
              <h3 className="mt-1 font-cursive text-3xl text-[#fde047] text-glow-gold">
                Official Collector Back
              </h3>
              <p className="font-mono text-[10px] text-[#ffb6d5]">
                SERIAL: {E45_DATA.backSerial}
              </p>
            </div>

            <p className="rounded-2xl border border-[#fde047]/35 bg-black/40 p-4 text-xs leading-relaxed text-[#ffe9f4]">
              {E45_DATA.collectorLore}
            </p>

            {/* Bottom Authenticity Seal + Barcode + Hidden Key #20 */}
            <div className="flex items-center justify-between border-t border-white/15 pt-3 text-[10px] text-white/60">
              <span className="font-mono">|||| || |||| ||| VERIFIED</span>
              <m.button
                type="button"
                onClick={handleUnlockHoloKey}
                whileTap={{ scale: 1.35 }}
                className="cursor-pointer rounded-full border border-[#fde047]/65 bg-[#fde047]/20 px-2.5 py-1 text-base shadow-[0_0_16px_#fde047]"
                title="Secret Backside Key"
              >
                🗝️
              </m.button>
            </div>
          </div>
        </m.div>
      </div>

      <p className="mt-3 text-[11px] text-[#ffb6d5]">
        Move finger/mouse across card to tilt holographic foil, then flip to inspect
        backside!
      </p>

      {completedSent && (
        <p className="mt-2 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
          <CheckCircle2 className="h-4 w-4" /> Holo Card Completed!
        </p>
      )}
    </div>
  );
}
