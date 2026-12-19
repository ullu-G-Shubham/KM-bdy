import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { PackageOpen, CheckCircle2 } from "lucide-react";
import { E49_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E49KitUnbox({ onComplete, onShowToast }) {
  const [crateOpened, setCrateOpened] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState(E49_DATA.items[0].id);
  const [ratings, setRatings] = useState({});
  const [completedSent, setCompletedSent] = useState(false);

  const handleOpenCrate = () => {
    triggerHaptic([20, 35, 20]);
    setCrateOpened(true);
    try {
      confetti({
        particleCount: 70,
        spread: 75,
        origin: { y: 0.65 },
        colors: ["#fde047", "#f472b6", "#fb923c"],
      });
    } catch {
      // Ignore
    }
    onShowToast?.("Crate opened! Har item tap karke rate karo 📦✨", "gold");
  };

  const handleRateItem = (item, ratingOpt) => {
    triggerHaptic(14);
    const nextRatings = { ...ratings, [item.id]: ratingOpt.label };
    setRatings(nextRatings);

    const ratedCount = Object.keys(nextRatings).length;
    if (ratedCount === E49_DATA.items.length && !completedSent) {
      setCompletedSent(true);
      const summary = E49_DATA.items
        .map((it) => `${it.name}: ${nextRatings[it.id]}`)
        .join(" | ");
      logChoice({
        section: "E38 Kit Unbox",
        action: "Survival Kit Rated",
        detail: summary,
      });
      onShowToast?.("2027 Survival Crate Packed & Verified! 🩹✨", "gold");
      onComplete?.("Unboxed & rated all 5 survival kit items");
    }
  };

  const activeItem =
    E49_DATA.items.find((it) => it.id === selectedItemId) || E49_DATA.items[0];
  const ratedCount = Object.keys(ratings).length;

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-7">
        <h2 className="font-cursive text-3xl text-[#fde047] sm:text-4xl">
          {E49_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E49_DATA.subtitle}
        </p>

        {!crateOpened ? (
          <m.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleOpenCrate}
            className="mx-auto mt-6 flex w-full max-w-md cursor-pointer flex-col items-center rounded-3xl border-2 border-dashed border-[#fde047]/65 bg-gradient-to-br from-[#2a1510] via-[#1c0c1f] to-[#2e1b0e] p-8 shadow-2xl"
          >
            <div className="text-5xl">📦✂️</div>
            <span className="mt-3 rounded-md border border-[#fde047]/45 bg-[#fde047]/15 px-3 py-1 font-mono text-[11px] font-extrabold tracking-widest text-[#fde047]">
              {E49_DATA.crateLabel}
            </span>
            <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f472b6] to-[#fde047] px-6 py-2.5 text-xs font-extrabold text-[#17061b] shadow-lg">
              <PackageOpen className="h-4 w-4" /> Slice Tape & Open Crate!
            </span>
          </m.button>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-[#fde047]">
              <span>Rated: {ratedCount} / 5 items</span>
              <span>Tap any item to inspect & rate</span>
            </div>

            {/* 5 Survival Items Selector Grid */}
            <div className="grid grid-cols-5 gap-2">
              {E49_DATA.items.map((item) => {
                const isSelected = item.id === activeItem.id;
                const isRated = Boolean(ratings[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      setSelectedItemId(item.id);
                    }}
                    className={`relative cursor-pointer rounded-2xl border p-2.5 text-center ${
                      isSelected
                        ? "border-[#fde047] bg-[#fde047]/20 shadow-[0_0_16px_rgba(253,224,71,0.3)]"
                        : "border-white/15 bg-white/8 hover:bg-white/15"
                    }`}
                  >
                    <div className="text-2xl sm:text-3xl">{item.icon}</div>
                    {isRated && (
                      <span className="absolute -right-1 -top-1 rounded-full bg-[#7ef7b8] px-1 text-[9px] font-extrabold text-[#102418]">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Inspected Item Card */}
            <AnimatePresence mode="wait">
              <m.div
                key={activeItem.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="rounded-2xl border border-[#f472b6]/40 bg-[#12061c]/90 p-5"
              >
                <div className="text-4xl">{activeItem.icon}</div>
                <h3 className="mt-2 text-base font-extrabold text-[#fde047] sm:text-lg">
                  {activeItem.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#ffd7eb] sm:text-sm">
                  {activeItem.desc}
                </p>

                <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                  {E49_DATA.ratings.map((opt) => {
                    const chosen = ratings[activeItem.id] === opt.label;
                    return (
                      <m.button
                        key={opt.id}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleRateItem(activeItem, opt)}
                        className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-bold ${
                          chosen
                            ? "border-[#fde047] bg-[#fde047] text-[#17061b]"
                            : "border-white/20 bg-white/10 text-white hover:bg-white/20"
                        }`}
                      >
                        {opt.label}
                      </m.button>
                    );
                  })}
                </div>
              </m.div>
            </AnimatePresence>

            {completedSent && (
              <p className="flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
                <CheckCircle2 className="h-4 w-4" /> Kit Unboxing Completed!
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
