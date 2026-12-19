import { useState } from "react";
import { m } from "motion/react";
import { Gavel, CheckCircle2 } from "lucide-react";
import { E09_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

function playGavelKnock() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(160, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.09);
    gain.gain.setValueAtTime(0.28, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
    window.setTimeout(() => ctx.close().catch(() => {}), 300);
  } catch {
    // Ignore
  }
}

export default function E09Adalat({ onComplete }) {
  const [chargeIdx, setChargeIdx] = useState(0);
  const [gavelKey, setGavelKey] = useState(0);
  const [stage, setStage] = useState("trial"); // "trial" | "verdict" | "done"
  const [chosenPunishment, setChosenPunishment] = useState("");

  const cur = E09_DATA.charges[chargeIdx];

  const handleDefensePick = (defense) => {
    triggerHaptic([22, 18]);
    playGavelKnock();
    setGavelKey((k) => k + 1);
    logChoice({
      section: "E09 Adalat",
      action: `Charge ${chargeIdx + 1} Defense`,
      detail: defense,
    });

    if (chargeIdx + 1 < E09_DATA.charges.length) {
      setChargeIdx((i) => i + 1);
    } else {
      window.setTimeout(() => playGavelKnock(), 180);
      window.setTimeout(() => playGavelKnock(), 360);
      setStage("verdict");
    }
  };

  const handlePickPunishment = (saza) => {
    triggerHaptic([20, 35, 20]);
    setChosenPunishment(saza);
    logChoice({
      section: "E09 Adalat",
      action: "Official Saza",
      detail: saza,
    });
    setStage("done");
    onComplete?.(`Adalat Verdict: Guilty -> Saza: ${saza}`);
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="glass-plum rounded-3xl border-[#d97706]/45 bg-gradient-to-b from-[#210f14]/95 to-[#120714]/95 p-6 text-center sm:p-8">
        {/* Animated Judge Gavel */}
        <m.div
          key={gavelKey}
          initial={{ rotate: -35 }}
          animate={{ rotate: [0, -28, 12, 0] }}
          transition={{ duration: 0.35 }}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#ffd700]/45 bg-[#ffd700]/15 text-3xl"
        >
          🔨
        </m.div>

        <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#fbbf24]">
          <Gavel className="h-3.5 w-3.5" /> Order! Order! • Khushi Ji Adalat
        </p>

        {stage === "trial" && cur && (
          <div className="mt-4">
            <span className="rounded-full bg-red-500/20 px-3 py-0.5 text-[11px] font-bold text-red-200">
              Ilzaam #{chargeIdx + 1} of {E09_DATA.charges.length}
            </span>
            <h3 className="mt-3 text-base font-bold leading-relaxed text-white sm:text-lg">
              &ldquo;{cur.charge}&rdquo;
            </h3>

            <p className="mt-4 text-xs text-[#ffb6d5]">
              Apni safai me ek bahaana chuno:
            </p>
            <div className="mt-3 flex flex-col gap-2.5">
              {cur.defenses.map((def) => (
                <button
                  key={def}
                  type="button"
                  onClick={() => handleDefensePick(def)}
                  className="cursor-pointer rounded-2xl border border-[#fbbf24]/35 bg-[#23121b] px-4 py-3 text-xs font-semibold text-[#ffe9f4] hover:border-[#ffd700] hover:bg-[#311826]"
                >
                  {def}
                </button>
              ))}
            </div>
          </div>
        )}

        {stage === "verdict" && (
          <m.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-5"
          >
            <h3 className="text-xl font-extrabold text-[#ffe066]">
              GUILTY OF BEING THE BEST HUMAN! ⚖️💛
            </h3>
            <p className="mt-2 text-xs text-[#ffe9f4]/85">
              Adalat ne faisla suna diya hai — ab apni official Saza khud chuno:
            </p>
            <div className="mt-4 flex flex-col gap-2.5">
              {E09_DATA.punishments.map((saza) => (
                <button
                  key={saza}
                  type="button"
                  onClick={() => handlePickPunishment(saza)}
                  className="cursor-pointer rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-5 py-3 text-xs font-bold text-[#17061b] shadow-lg"
                >
                  {saza}
                </button>
              ))}
            </div>
          </m.div>
        )}

        {stage === "done" && (
          <div className="mt-5 space-y-2">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#7ef7b8]" />
            <p className="text-sm font-bold text-[#ffe066]">
              Case Closed! Saza Confirmed: {chosenPunishment}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
