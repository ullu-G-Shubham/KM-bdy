import { useMemo, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Receipt, CheckCircle2 } from "lucide-react";
import { E50_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E50Menu({ onComplete, onUnlockKey, onShowToast }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [angoorTaps, setAngoorTaps] = useState(0);
  const [angoorShake, setAngoorShake] = useState(0);
  const [printedReceipt, setPrintedReceipt] = useState(false);

  const allItems = useMemo(
    () => E50_DATA.categories.flatMap((c) => c.items),
    []
  );

  const selectedItems = allItems.filter((it) => selectedIds.includes(it.id));

  const handleToggleItem = (item) => {
    if (item.forbidden) {
      const nextTaps = angoorTaps + 1;
      setAngoorTaps(nextTaps);
      setAngoorShake((s) => s + 1);
      triggerHaptic([25, 35]);

      if (nextTaps === 1) {
        onShowToast?.(E50_DATA.angoorReplies[0], "warn");
      } else if (nextTaps === 2) {
        onShowToast?.(E50_DATA.angoorReplies[1], "warn");
      } else if (nextTaps === 3) {
        try {
          confetti({
            particleCount: 75,
            spread: 75,
            origin: { y: 0.65 },
            colors: ["#fde047", "#c084fc", "#f472b6"],
          });
        } catch {
          // Ignore
        }
        onShowToast?.(E50_DATA.angoorReplies[2], "gold");
        onUnlockKey?.("key-23");
      } else {
        onShowToast?.("Angoor bilkul receipt pe nahi chadhega madam! 🍇❌", "info");
      }
      return;
    }

    triggerHaptic(12);
    setPrintedReceipt(false);
    setSelectedIds((prev) =>
      prev.includes(item.id)
        ? prev.filter((id) => id !== item.id)
        : [...prev, item.id]
    );
  };

  const handlePrintReceipt = () => {
    if (selectedItems.length < 4) {
      onShowToast?.("Kam se kam 4 comfort items select karo ji! 🍽️", "warn");
      return;
    }
    triggerHaptic([16, 30, 16]);
    setPrintedReceipt(true);
    try {
      confetti({
        particleCount: 65,
        spread: 65,
        origin: { y: 0.7 },
        colors: ["#fde047", "#f472b6", "#fff"],
      });
    } catch {
      // Ignore
    }
    const orderList = selectedItems.map((it) => it.name).join(", ");
    logChoice({
      section: "E39 Menu",
      action: "Sunday Receipt Printed",
      detail: orderList,
    });
    onShowToast?.("🧾 VIP Sunday Receipt Printed!", "gold");
    onComplete?.(`Ordered Sunday Menu: ${orderList}`);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="glass-plum rounded-3xl p-4 text-center sm:p-6">
        <h2 className="font-cursive text-3xl text-[#fde047] sm:text-4xl">
          {E50_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E50_DATA.subtitle}
        </p>

        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          {/* Left: Menu Board */}
          <div className="space-y-4 text-left lg:col-span-7">
            {E50_DATA.categories.map((cat) => (
              <div
                key={cat.title}
                className="rounded-2xl border border-white/10 bg-[#12061c]/80 p-3.5"
              >
                <p className="mb-2.5 text-xs font-extrabold tracking-wide text-[#fde047]">
                  {cat.title}
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {cat.items.map((item) => {
                    const isSelected = selectedIds.includes(item.id);
                    return (
                      <m.button
                        key={item.id}
                        type="button"
                        animate={
                          item.forbidden && angoorShake > 0
                            ? { x: [0, -8, 8, -5, 5, 0] }
                            : { x: 0 }
                        }
                        transition={{ duration: 0.3 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => handleToggleItem(item)}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-semibold ${
                          item.forbidden
                            ? "border-rose-500/45 bg-rose-950/35 text-rose-200 hover:bg-rose-900/40"
                            : isSelected
                              ? "border-[#fde047] bg-[#fde047]/20 text-[#fde047]"
                              : "border-white/15 bg-white/8 text-white hover:bg-white/15"
                        }`}
                      >
                        <span>
                          {item.icon} {item.name}
                        </span>
                        <span className="text-[11px]">
                          {item.forbidden
                            ? "🚫"
                            : isSelected
                              ? "✓ Added"
                              : "+ Add"}
                        </span>
                      </m.button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Right: Live Thermal Sunday Comfort Receipt */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <m.div
              animate={printedReceipt ? { y: [18, 0], scale: [0.97, 1] } : {}}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="rounded-2xl border-2 border-dashed border-[#d6c5a3] bg-[#fffdf7] p-5 text-left font-mono text-[#231428] shadow-2xl"
            >
              <div className="border-b-2 border-dashed border-[#c9b796] pb-3 text-center">
                <p className="text-base font-extrabold tracking-widest">
                  {E50_DATA.receiptHeader}
                </p>
                <p className="text-[10px] text-[#6d4c73]">
                  SUNDAY COMFORT EDITION • TABLE #1
                </p>
              </div>

              <div className="my-4 min-h-[160px] space-y-2 text-xs">
                {selectedItems.length === 0 ? (
                  <p className="py-10 text-center text-[11px] text-[#7c5d82]">
                    Select items on the left to build your order...
                  </p>
                ) : (
                  selectedItems.map((it, idx) => (
                    <div
                      key={it.id}
                      className="flex items-center justify-between border-b border-dotted border-[#e4d7be] pb-1"
                    >
                      <span>
                        {idx + 1}. {it.icon} {it.name}
                      </span>
                      <span className="font-bold">₹0</span>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t-2 border-dashed border-[#c9b796] pt-3 text-center">
                <p className="text-xs font-extrabold text-[#17061b]">
                  {E50_DATA.receiptTotalLine}
                </p>
                <p className="mt-1 text-[10px] text-[#6d4c73]">
                  Selected: {selectedItems.length} items (Min 4 required)
                </p>
                {printedReceipt && (
                  <p className="mt-2 rounded-lg bg-[#184e35] px-2 py-1 text-[11px] font-bold text-[#b8ffd9]">
                    ★ RECEIPT ISSUED ★
                  </p>
                )}
              </div>
            </m.div>

            <div className="mt-4 space-y-2">
              <m.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handlePrintReceipt}
                disabled={selectedItems.length < 4}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f472b6] to-[#fde047] px-5 py-3 text-xs font-extrabold text-[#17061b] shadow-lg disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Receipt className="h-4 w-4" /> 🧾 Print My Sunday Receipt
              </m.button>
              {printedReceipt && (
                <p className="flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
                  <CheckCircle2 className="h-4 w-4" /> Sunday Menu Completed!
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
