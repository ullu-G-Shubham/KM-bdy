import { useState } from "react";
import { m } from "motion/react";
import { Check, Sparkles } from "lucide-react";
import { VAULT_1_DATA } from "./data";
import { triggerHaptic } from "../../../engine/hapticsEngine";
import { logChoice } from "../../../engine/choiceLogger";

export default function Vault1Bloopers({ onShowToast }) {
  const [flippedIds, setFlippedIds] = useState([]);
  const [selectedChip, setSelectedChip] = useState(null);

  const toggleFlip = (id) => {
    triggerHaptic(14);
    setFlippedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleChipClick = (chip) => {
    triggerHaptic(16);
    setSelectedChip(chip);
    logChoice({
      section: "Vault 1 Bloopers",
      action: "Vault Reaction",
      detail: chip,
    });
    onShowToast?.(`✨ Reaction saved: ${chip}`, "gold");
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="font-cursive text-4xl text-[#ffe066] text-glow-gold">
          {VAULT_1_DATA.title}
        </h3>
        <p className="mt-1 text-xs text-[#ffb6d5]">{VAULT_1_DATA.subtitle}</p>
      </div>

      {/* Funny Animated Stats Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {VAULT_1_DATA.stats.map((st, idx) => (
          <m.div
            key={st.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06 }}
            className="rounded-2xl border border-[#ffd700]/30 bg-black/35 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xl">{st.icon}</span>
              <span className="text-xs font-bold text-[#ffe066]">
                {st.value}
              </span>
            </div>
            <p className="mt-2 text-xs text-[#ffe9f4]/90">{st.label}</p>
          </m.div>
        ))}
      </div>

      {/* 4 Interactive 3D Flip Cards */}
      <div>
        <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#ff9ec7]">
          <Sparkles className="h-3.5 w-3.5" /> {VAULT_1_DATA.deletedHeading}
        </h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {VAULT_1_DATA.deletedScenes.map((scene) => {
            const isFlipped = flippedIds.includes(scene.id);
            return (
              <div
                key={scene.id}
                onClick={() => toggleFlip(scene.id)}
                className="perspective-1000 h-32 cursor-pointer"
              >
                <m.div
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.5 }}
                  className="preserve-3d relative h-full w-full"
                >
                  <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-[#ff7eb3]/35 bg-gradient-to-br from-[#27102c] to-[#16081a] p-4 text-center">
                    <span className="text-2xl">{scene.emoji}</span>
                    <p className="mt-1.5 text-xs font-bold text-white">
                      {scene.title}
                    </p>
                    <span className="mt-1 text-[10px] text-[#ffb6d5]/75">
                      Tap to see why rejected ↻
                    </span>
                  </div>

                  <div className="backface-hidden rotate-y-180 absolute inset-0 flex items-center justify-center rounded-2xl border border-[#ffd700]/55 bg-gradient-to-br from-[#2d1720] to-[#1a0d19] p-4 text-center">
                    <p className="text-xs font-medium leading-relaxed text-[#ffe066]">
                      {scene.reason}
                    </p>
                  </div>
                </m.div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Reaction Chips */}
      <div className="flex flex-wrap justify-center gap-2.5 pt-2">
        {VAULT_1_DATA.reactionChips.map((chip) => {
          const active = selectedChip === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => handleChipClick(chip)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold ${
                active
                  ? "border-[#7ef7b8] bg-[#143528] text-[#a5ffd0]"
                  : "border-[#ff7eb3]/40 bg-white/8 text-[#ffe6f2] hover:bg-white/15"
              }`}
            >
              {active && <Check className="h-3.5 w-3.5" />}
              <span>{chip}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
