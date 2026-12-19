import { useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { CheckCircle2, Sparkles } from "lucide-react";
import { E08_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E08WifuTease({ onComplete, onShowToast }) {
  const [round, setRound] = useState(1); // 1..5
  const [plateText, setPlateText] = useState(E08_DATA.initialTitle);
  const [plateOffset, setPlateOffset] = useState(0);
  const [tugProgress, setTugProgress] = useState(0);
  const [lockedTitle, setLockedTitle] = useState("");

  const handleProtestClick = () => {
    triggerHaptic(18);
    if (round === 1) {
      setPlateText("Rasgulla Ji 🍡");
      onShowToast?.("Naam change ho gaya... wait 1 second! 😜", "info");
      window.setTimeout(() => {
        setPlateText("Wifu Ji 🤭");
        setRound(2);
      }, 1200);
      return;
    }

    if (round === 2) {
      setPlateOffset(plateOffset === 0 ? 48 : -48);
      setPlateText("Future Wifu Ji?");
      onShowToast?.("Stamp lag gaya! Fir try karo 😤", "warn");
      setRound(3);
      return;
    }

    if (round === 3) {
      setPlateOffset(0);
      setPlateText("Accha theek hai... EvilKM Ji 👻");
      window.setTimeout(() => {
        setPlateText("Wifu Ji 😉");
        setRound(4);
      }, 1100);
      return;
    }

    if (round === 4) {
      const nextTug = Math.min(100, tugProgress + 25);
      setTugProgress(nextTug);
      if (nextTug >= 100) {
        triggerHaptic([20, 35, 20]);
        setPlateText("👑 Choose Your Official Title!");
        setRound(5);
      } else {
        onShowToast?.(
          `Error 404: Ullu Ji maan nahi rahe 🦉 (${nextTug}%)`,
          "warn"
        );
      }
    }
  };

  const handleSelectVictoryTitle = (title) => {
    triggerHaptic([20, 40, 20]);
    setLockedTitle(title);
    setPlateText(title);
    try {
      confetti({
        particleCount: 80,
        spread: 75,
        origin: { y: 0.6 },
        colors: ["#ffd700", "#ff7eb3", "#ffe066"],
      });
    } catch {
      // Ignore
    }
    logChoice({
      section: "E08 Wifu Tease",
      action: "Locked Nameplate Title",
      detail: title,
    });
    onComplete?.(`Nameplate locked: ${title}`);
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="glass-plum rounded-3xl p-6 text-center sm:p-8">
        <span className="rounded-full border border-[#ffd700]/40 bg-[#ffd700]/12 px-3 py-1 text-xs font-bold text-[#ffe066]">
          💍 Royal Nameplate Battle • Round {round}/5
        </span>

        {/* Glowing Golden Nameplate */}
        <m.div
          animate={{ x: plateOffset }}
          transition={{ type: "spring", stiffness: 280, damping: 18 }}
          className="mx-auto mt-6 max-w-sm rounded-2xl border-2 border-[#ffd700] bg-gradient-to-br from-[#2d132b] via-[#1c091e] to-[#2e200f] px-6 py-8 shadow-[0_0_36px_rgba(255,215,0,0.35)]"
        >
          <p className="font-cursive text-4xl text-[#ffe066] text-glow-gold sm:text-5xl">
            {plateText}
          </p>
        </m.div>

        {round === 4 && (
          <div className="mx-auto mt-5 max-w-xs">
            <div className="mb-1 flex justify-between text-[11px] font-bold text-[#ffb6d5]">
              <span>Tug-of-War Power</span>
              <span>{tugProgress}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <m.div
                animate={{ width: `${tugProgress}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#ffd700]"
              />
            </div>
          </div>
        )}

        {round < 5 ? (
          <div className="mt-6">
            <button
              type="button"
              onClick={handleProtestClick}
              className="cursor-pointer rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-6 py-3 text-sm font-bold text-[#17061b] shadow-lg"
            >
              {round === 4
                ? "Rapid Tap to Overpower Ullu Ji! 🦉💥"
                : E08_DATA.protestBtn}
            </button>
          </div>
        ) : !lockedTitle ? (
          <div className="mt-6 space-y-2.5">
            <p className="text-xs font-semibold text-[#ffb6d5]">
              <Sparkles className="mr-1 inline h-3.5 w-3.5 text-[#ffe066]" />
              Jeet gayi madam! Ab apna official nameplate lock karo:
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {E08_DATA.victoryTitles.map((title) => (
                <button
                  key={title}
                  type="button"
                  onClick={() => handleSelectVictoryTitle(title)}
                  className="cursor-pointer rounded-2xl border border-[#ffd700]/45 bg-[#26112b] px-4 py-2.5 text-xs font-bold text-[#ffe066] hover:bg-[#35183b]"
                >
                  {title}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-5 flex items-center justify-center gap-2 text-sm font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-5 w-5" /> Locked Forever: {lockedTitle}
          </div>
        )}
      </div>
    </div>
  );
}
