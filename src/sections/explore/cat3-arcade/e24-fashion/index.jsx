import { useState } from "react";
import { m, useMotionValue, useTransform } from "motion/react";
import { Check, X, RotateCcw, Sparkles } from "lucide-react";
import { E24_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E24Fashion({ onComplete, onShowToast }) {
  const [idx, setIdx] = useState(0);
  const [approved, setApproved] = useState([]);
  const [rejected, setRejected] = useState([]);

  const dragX = useMotionValue(0);
  const rotate = useTransform(dragX, [-160, 160], [-14, 14]);
  const approveOpacity = useTransform(dragX, [20, 110], [0, 1]);
  const rejectOpacity = useTransform(dragX, [-110, -20], [1, 0]);

  const cur = E24_DATA.items[idx];
  const finished = idx >= E24_DATA.items.length;

  const handleDecision = (decision) => {
    if (!cur) return;
    triggerHaptic(15);
    const nextApproved =
      decision === "approve" ? [...approved, cur.title] : approved;
    const nextRejected =
      decision === "reject" ? [...rejected, cur.title] : rejected;

    setApproved(nextApproved);
    setRejected(nextRejected);

    onShowToast?.(
      decision === "approve" ? cur.approveRoast : cur.rejectRoast,
      decision === "approve" ? "gold" : "info"
    );

    logChoice({
      section: "E20 Fashion",
      action: decision === "approve" ? "Approved" : "Rejected",
      detail: cur.title,
    });

    dragX.set(0);
    const nextIdx = idx + 1;
    setIdx(nextIdx);

    if (nextIdx >= E24_DATA.items.length) {
      onComplete?.(
        `Fashion Stylist: Approved ${nextApproved.length}, Rejected ${nextRejected.length}`
      );
    }
  };

  const handleRestart = () => {
    setIdx(0);
    setApproved([]);
    setRejected([]);
    dragX.set(0);
  };

  if (finished) {
    return (
      <div className="glass-plum mx-auto max-w-lg rounded-3xl p-6 text-center sm:p-8">
        <Sparkles className="mx-auto h-12 w-12 text-[#fde047]" />
        <h3 className="mt-3 text-xl font-bold text-[#fde047]">
          Certified Personal Stylist Report 🛍️✨
        </h3>
        <div className="mt-4 grid grid-cols-2 gap-3 text-left text-xs">
          <div className="rounded-2xl border border-[#7ef7b8]/35 bg-[#123325]/60 p-3">
            <p className="font-bold text-[#7ef7b8]">
              ✅ Approved ({approved.length})
            </p>
            <ul className="mt-1.5 space-y-1 text-white/85">
              {approved.map((a) => (
                <li key={a}>• {a}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-[#fb7185]/35 bg-[#2d1020]/60 p-3">
            <p className="font-bold text-[#fda4af]">
              ❌ Rejected ({rejected.length})
            </p>
            <ul className="mt-1.5 space-y-1 text-white/85">
              {rejected.map((r) => (
                <li key={r}>• {r}</li>
              ))}
            </ul>
          </div>
        </div>
        <button
          type="button"
          onClick={handleRestart}
          className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Swipe Again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-sm text-center">
      <p className="mb-3 text-xs font-bold text-[#fde047]">
        Swipe Left (Reject) or Right (Approve) • {idx + 1}/
        {E24_DATA.items.length}
      </p>

      {/* Draggable Card */}
      <m.div
        key={cur.id}
        style={{ x: dragX, rotate }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.85}
        onDragEnd={(_, info) => {
          if (info.offset.x > 85) handleDecision("approve");
          else if (info.offset.x < -85) handleDecision("reject");
        }}
        className="glass-plum relative flex h-72 cursor-grab flex-col items-center justify-center rounded-3xl border-[#fde047]/45 p-6 active:cursor-grabbing"
      >
        <m.span
          style={{ opacity: approveOpacity }}
          className="absolute left-4 top-4 -rotate-12 rounded-lg border-2 border-[#7ef7b8] px-2.5 py-1 text-xs font-extrabold text-[#7ef7b8]"
        >
          ✅ APPROVED!
        </m.span>
        <m.span
          style={{ opacity: rejectOpacity }}
          className="absolute right-4 top-4 rotate-12 rounded-lg border-2 border-[#fb7185] px-2.5 py-1 text-xs font-extrabold text-[#fb7185]"
        >
          ❌ REJECT JI
        </m.span>

        <span className="text-6xl">{cur.emoji}</span>
        <h3 className="mt-4 text-lg font-bold text-white">{cur.title}</h3>
        <p className="mt-1 text-[11px] text-[#ffb6d5]">
          Drag card or tap buttons below
        </p>
      </m.div>

      <div className="mt-5 flex justify-center gap-6">
        <button
          type="button"
          onClick={() => handleDecision("reject")}
          aria-label="Reject item"
          className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-2 border-[#fb7185] bg-[#2a101b] text-[#fb7185] shadow-lg hover:bg-[#3a1525]"
        >
          <X className="h-6 w-6" />
        </button>
        <button
          type="button"
          onClick={() => handleDecision("approve")}
          aria-label="Approve item"
          className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-2 border-[#7ef7b8] bg-[#123325] text-[#7ef7b8] shadow-lg hover:bg-[#194734]"
        >
          <Check className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}
