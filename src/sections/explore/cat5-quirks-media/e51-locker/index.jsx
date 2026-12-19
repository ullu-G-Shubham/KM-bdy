import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Lock, Unlock, Lightbulb, CheckCircle2 } from "lucide-react";
import { E51_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

const KEYPAD_LETTERS = "AEGIKLMORSTUVY".split("");

export default function E51Locker({ onComplete, onShowToast }) {
  const [activeId, setActiveId] = useState(E51_DATA.compartments[0].id);
  const [inputs, setInputs] = useState({ c1: "", c2: "", c3: "" });
  const [unlockedIds, setUnlockedIds] = useState([]);
  const [showHint, setShowHint] = useState(false);
  const [wrongShake, setWrongShake] = useState(0);
  const [completedSent, setCompletedSent] = useState(false);

  const activeComp =
    E51_DATA.compartments.find((c) => c.id === activeId) ||
    E51_DATA.compartments[0];
  const currentInput = inputs[activeId] || "";
  const isUnlocked = unlockedIds.includes(activeId);

  const updateInput = (val) => {
    setInputs((prev) => ({
      ...prev,
      [activeId]: val.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 12),
    }));
  };

  const handleTryUnlock = (e) => {
    e?.preventDefault();
    if (isUnlocked) return;
    const guess = currentInput.trim().toUpperCase();

    if (guess === activeComp.code) {
      triggerHaptic([20, 35, 20]);
      const nextUnlocked = [...unlockedIds, activeComp.id];
      setUnlockedIds(nextUnlocked);
      setShowHint(false);

      try {
        confetti({
          particleCount: 55,
          spread: 65,
          origin: { y: 0.65 },
          colors: ["#fde047", "#f472b6", "#7ef7b8"],
        });
      } catch {
        // Ignore
      }
      onShowToast?.(`🔓 ${activeComp.label} Unlocked!`, "gold");

      if (nextUnlocked.length === E51_DATA.compartments.length && !completedSent) {
        setCompletedSent(true);
        logChoice({
          section: "E40 Locker",
          action: "All 3 Safe Compartments Unlocked",
          detail: "Cracked KITKAT, EVILKM, and RASGULLA",
        });
        onShowToast?.("🏆 Master Safe Cracked! 3/3 Unlocked!", "gold");
        onComplete?.("Unlocked all 3 inside-joke locker compartments!");
      }
    } else {
      triggerHaptic([35, 35]);
      setWrongShake((s) => s + 1);
      onShowToast?.("Galat passcode ji! Hint check karo ya dobara try karo 🔐", "warn");
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-7">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#fde047]/45 bg-[#fde047]/15 text-[#fde047]">
          {unlockedIds.length === 3 ? (
            <Unlock className="h-6 w-6" />
          ) : (
            <Lock className="h-6 w-6" />
          )}
        </div>
        <h2 className="font-cursive text-3xl text-[#fde047] sm:text-4xl">
          {E51_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E51_DATA.subtitle}
        </p>

        {/* Compartment Selector Tabs */}
        <div className="mt-5 grid grid-cols-3 gap-2">
          {E51_DATA.compartments.map((comp, idx) => {
            const unlocked = unlockedIds.includes(comp.id);
            const active = comp.id === activeId;
            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  setActiveId(comp.id);
                  setShowHint(false);
                }}
                className={`cursor-pointer rounded-2xl border px-2.5 py-2.5 text-xs font-bold ${
                  active
                    ? "border-[#fde047] bg-[#fde047]/20 text-[#fde047]"
                    : unlocked
                      ? "border-[#7ef7b8]/45 bg-[#123325] text-[#a5ffd0]"
                      : "border-white/15 bg-white/8 text-white/80"
                }`}
              >
                {unlocked ? "🔓" : "🔐"} Vault #{idx + 1}
              </button>
            );
          })}
        </div>

        {/* Active Compartment Panel */}
        <AnimatePresence mode="wait">
          <m.div
            key={activeComp.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`mt-5 rounded-2xl border p-5 ${
              isUnlocked
                ? "border-[#7ef7b8]/50 bg-[#0e261c]/90"
                : "border-[#f472b6]/40 bg-[#12061c]/90"
            }`}
          >
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#f9a8d4]">
              {activeComp.label}
            </p>

            {isUnlocked ? (
              <div className="mt-3 space-y-2">
                <p className="text-base font-extrabold text-[#fde047]">
                  {activeComp.rewardTitle}
                </p>
                <p className="text-xs leading-relaxed text-[#e8fff3] sm:text-sm">
                  {activeComp.rewardText}
                </p>
              </div>
            ) : (
              <form onSubmit={handleTryUnlock} className="mt-3 space-y-4">
                <p className="text-sm font-medium text-white">
                  {activeComp.clue}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#fde047]/45 bg-[#fde047]/15 px-3 py-1 text-[11px] font-bold text-[#fde047]"
                  >
                    <Lightbulb className="h-3.5 w-3.5" /> 💡 Hint
                  </button>
                  {showHint && (
                    <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] text-[#ffd7eb]">
                      {activeComp.hint}
                    </span>
                  )}
                </div>

                {/* Digital Passcode Input */}
                <m.div
                  animate={
                    wrongShake > 0 ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }
                  }
                  transition={{ duration: 0.28 }}
                  className="mx-auto flex max-w-xs items-center gap-2"
                >
                  <input
                    type="text"
                    value={currentInput}
                    onChange={(e) => updateInput(e.target.value)}
                    placeholder="ENTER CODE..."
                    className="w-full rounded-xl border border-[#fde047]/50 bg-black/60 px-3 py-2.5 text-center font-mono text-base font-extrabold tracking-[0.25em] text-[#fde047] outline-none placeholder:tracking-normal placeholder:text-white/30"
                  />
                  <button
                    type="button"
                    onClick={() => updateInput(currentInput.slice(0, -1))}
                    className="cursor-pointer rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs font-bold text-white"
                  >
                    ⌫
                  </button>
                </m.div>

                {/* Quick Tap Letter Keypad */}
                <div className="mx-auto flex max-w-sm flex-wrap justify-center gap-1.5">
                  {KEYPAD_LETTERS.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => {
                        triggerHaptic(8);
                        updateInput(`${currentInput}${ch}`);
                      }}
                      className="h-8 w-8 cursor-pointer rounded-lg border border-white/15 bg-white/10 font-mono text-xs font-bold text-white hover:border-[#fde047] hover:bg-[#fde047]/20"
                    >
                      {ch}
                    </button>
                  ))}
                </div>

                <m.button
                  type="submit"
                  whileTap={{ scale: 0.96 }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#f472b6] to-[#fde047] px-6 py-2.5 text-xs font-extrabold text-[#17061b] shadow-lg"
                >
                  🔓 Unlock Compartment
                </m.button>
              </form>
            )}
          </m.div>
        </AnimatePresence>

        {completedSent && (
          <p className="mt-4 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> All 3 Locker Vaults Unlocked!
          </p>
        )}
      </div>
    </div>
  );
}
