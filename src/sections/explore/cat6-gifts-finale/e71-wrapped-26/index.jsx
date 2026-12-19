import { useEffect, useMemo, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Share2,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";
import { E71_DATA } from "./data";
import { TOTAL_EXPLORE_SECTIONS } from "../../../explore/khushiNagriData";
import {
  GLOBAL_CONFIG,
  TOTAL_MAIN_SECTIONS,
} from "../../../../config/globalConfig";
import { SECRET_VAULTS } from "../../../../config/keysConfig";
import { getDiaryEntries, logChoice } from "../../../../engine/choiceLogger";
import { triggerHaptic } from "../../../../engine/hapticsEngine";

function buildWrappedCanvas(stats) {
  const out = document.createElement("canvas");
  out.width = 1080;
  out.height = 1920;
  const ctx = out.getContext("2d");

  const bg = ctx.createRadialGradient(540, 620, 80, 540, 960, 1250);
  bg.addColorStop(0, "#3d1236");
  bg.addColorStop(0.55, "#19081b");
  bg.addColorStop(1, "#09040c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Decorative stars
  ctx.fillStyle = "rgba(255, 224, 102, 0.5)";
  for (let i = 0; i < 80; i += 1) {
    const sx = ((i * 193) % 1000) + 40;
    const sy = ((i * 271) % 1840) + 40;
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 3) + 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Border
  ctx.strokeStyle = "#ffe066";
  ctx.lineWidth = 8;
  ctx.strokeRect(48, 48, 984, 1824);

  ctx.textAlign = "center";
  ctx.font = "92px sans-serif";
  ctx.fillText("👑🌹🎂", 540, 220);

  ctx.fillStyle = "#ffe066";
  ctx.font = "bold 56px sans-serif";
  ctx.fillText("KHUSHI WRAPPED 2026", 540, 325);

  ctx.fillStyle = "#ff9ec7";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("Official Rasgulla Universe Highlights", 540, 385);

  const blocks = [
    {
      k: "SECTIONS EXPLORED",
      v: `Main ${stats.mainCount}/${TOTAL_MAIN_SECTIONS} • Explore ${stats.exploreCount}/${TOTAL_EXPLORE_SECTIONS}`,
    },
    {
      k: "HIDDEN KEYS & VAULTS",
      v: `${stats.keysCount}/28 Keys • ${stats.vaultsCount}/5 Secret Vaults`,
    },
    {
      k: "BLUSH & GLOW RATING",
      v: stats.blushLine,
    },
    {
      k: "RUNAWAY QUIZ CHASES",
      v: stats.chaseLine,
    },
    {
      k: "SIGNATURE VIBES LOGGED",
      v: stats.highlightLine,
    },
  ];

  let y = 510;
  blocks.forEach((b) => {
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fillRect(100, y, 880, 195);
    ctx.strokeStyle = "rgba(255, 224, 102, 0.45)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(100, y, 880, 195);

    ctx.fillStyle = "#ff9ec7";
    ctx.font = "bold 26px monospace";
    ctx.fillText(b.k, 540, y + 66);

    ctx.fillStyle = "#ffe066";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText(b.v.slice(0, 42), 540, y + 132);

    y += 235;
  });

  ctx.fillStyle = "#7ef7b8";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("Made with ♡ by Ullu Ji • Khushi Nagri 2026", 540, 1785);

  return out;
}

export default function E71Wrapped26({ progressState, onComplete, onShowToast }) {
  const previewCanvasRef = useRef(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [completedSent, setCompletedSent] = useState(false);

  const stats = useMemo(() => {
    const entries = getDiaryEntries();
    const blushEntry = entries.find((e) =>
      String(e.section || "").toLowerCase().includes("sundarta") ||
      String(e.detail || "").toLowerCase().includes("blush")
    );
    const chaseEntry = entries.find((e) =>
      String(e.section || "").toLowerCase().includes("brahm") ||
      String(e.action || "").toLowerCase().includes("dodge")
    );
    const menuOrMood = entries.find(
      (e) =>
        String(e.section || "").includes("Menu") ||
        String(e.section || "").includes("Mood")
    );

    const foundKeysCount = progressState?.foundKeys?.length || 0;
    const vaultsCount = SECRET_VAULTS.filter(
      (v) => foundKeysCount >= v.requiredKeys
    ).length;

    return {
      mainCount: progressState?.completedMain?.length || 0,
      exploreCount: progressState?.completedExplore?.length || 0,
      keysCount: foundKeysCount,
      vaultsCount,
      diaryTotal: entries.length,
      blushLine: blushEntry?.detail || E71_DATA.fallbacks.blush,
      chaseLine: chaseEntry?.detail || E71_DATA.fallbacks.runawayChase,
      highlightLine: menuOrMood?.detail || E71_DATA.fallbacks.favMoment,
    };
  }, [progressState]);

  useEffect(() => {
    if (slideIdx === 2) {
      const target = previewCanvasRef.current;
      if (target) {
        const rendered = buildWrappedCanvas(stats);
        target.width = 540;
        target.height = 960;
        const ctx = target.getContext("2d");
        ctx.drawImage(rendered, 0, 0, 540, 960);
      }

      if (!completedSent) {
        setCompletedSent(true);
        logChoice({
          section: "E54 Wrapped 26",
          action: "Wrapped Story Viewed",
          detail: `Explored ${stats.mainCount}/${TOTAL_MAIN_SECTIONS} Main + ${stats.exploreCount}/${TOTAL_EXPLORE_SECTIONS} Explore`,
        });
        onComplete?.("Viewed & exported Khushi Wrapped 2026 Story Card!");
      }
    }
  }, [slideIdx, stats, completedSent, onComplete]);

  const handleSavePng = () => {
    triggerHaptic([16, 30, 16]);
    const canvas = buildWrappedCanvas(stats);
    const link = document.createElement("a");
    link.download = "Khushi_Wrapped_2026.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    onShowToast?.("📥 Saved Khushi_Wrapped_2026.png!", "gold");
  };

  const handleNativeShare = async () => {
    triggerHaptic(14);
    const summaryText = `🎂 KHUSHI WRAPPED 2026 ✨\nMain: ${stats.mainCount}/${TOTAL_MAIN_SECTIONS} • Explore: ${stats.exploreCount}/${TOTAL_EXPLORE_SECTIONS}\nKeys: ${stats.keysCount}/28 • Vaults: ${stats.vaultsCount}/5`;
    try {
      if (navigator.share) {
        const canvas = buildWrappedCanvas(stats);
        const blob = await new Promise((resolve) =>
          canvas.toBlob(resolve, "image/png")
        );
        const file =
          blob && typeof File !== "undefined"
            ? new File([blob], "Khushi_Wrapped_2026.png", { type: "image/png" })
            : null;
        if (file && navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            title: "Khushi Wrapped 2026",
            text: summaryText,
            files: [file],
          });
        } else {
          await navigator.share({
            title: "Khushi Wrapped 2026",
            text: summaryText,
          });
        }
        onShowToast?.("📲 Wrapped Highlights Shared!", "gold");
      } else {
        onShowToast?.("Share unavailable here — Save Story Card PNG use karo!", "info");
      }
    } catch {
      onShowToast?.("Share cancelled — Save Story Card PNG ready hai!", "info");
    }
  };

  const handleWhatsAppShare = () => {
    triggerHaptic(14);
    const digits = String(GLOBAL_CONFIG.whatsappDigitsOnly || "").replace(
      /\D/g,
      ""
    );
    const shortMsg = `🎉 KHUSHI WRAPPED 2026 ✨\n• Main: ${stats.mainCount}/10 | Explore: ${stats.exploreCount}/${TOTAL_EXPLORE_SECTIONS}\n• Keys: ${stats.keysCount}/28 | Vaults: ${stats.vaultsCount}/5\n• Vibe: ${stats.highlightLine}\nThank you Ullu Ji! 💛🌹`.slice(
      0,
      780
    );
    const url =
      digits && !digits.includes("X") && digits.length >= 8
        ? `https://wa.me/${digits}?text=${encodeURIComponent(shortMsg)}`
        : `https://wa.me/?text=${encodeURIComponent(shortMsg)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-7">
        <h2 className="font-cursive text-3xl text-[#ffe066] sm:text-4xl">
          {E71_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E71_DATA.subtitle}
        </p>

        {/* Slide Progress Dots */}
        <div className="mt-4 flex justify-center gap-2">
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSlideIdx(idx)}
              className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-bold ${
                slideIdx === idx
                  ? "bg-[#ffe066] text-[#17061b]"
                  : "bg-white/10 text-white/75"
              }`}
            >
              Slide {idx + 1}
            </button>
          ))}
        </div>

        {/* Slide Stage */}
        <div className="mt-5 min-h-[300px]">
          <AnimatePresence mode="wait">
            {slideIdx === 0 && (
              <m.div
                key="slide0"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                className="space-y-3 rounded-3xl border border-[#ffe066]/45 bg-gradient-to-br from-[#2b1025] to-[#120714] p-6"
              >
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#ff9ec7]">
                  Slide 1 • Universe Mastery Stats
                </p>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="rounded-2xl border border-white/10 bg-black/45 p-4">
                    <div className="font-mono text-2xl font-extrabold text-[#ffe066]">
                      {stats.mainCount}/{TOTAL_MAIN_SECTIONS}
                    </div>
                    <p className="text-[11px] text-[#ffd7eb]">Main Story</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/45 p-4">
                    <div className="font-mono text-2xl font-extrabold text-[#ff7eb3]">
                      {stats.exploreCount}/{TOTAL_EXPLORE_SECTIONS}
                    </div>
                    <p className="text-[11px] text-[#ffd7eb]">Khushi Nagri</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/45 p-4">
                    <div className="font-mono text-2xl font-extrabold text-[#7ef7b8]">
                      {stats.keysCount}/28
                    </div>
                    <p className="text-[11px] text-[#ffd7eb]">Hidden Keys</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/45 p-4">
                    <div className="font-mono text-2xl font-extrabold text-[#ffe066]">
                      {stats.vaultsCount}/5
                    </div>
                    <p className="text-[11px] text-[#ffd7eb]">Secret Vaults</p>
                  </div>
                </div>
              </m.div>
            )}

            {slideIdx === 1 && (
              <m.div
                key="slide1"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                className="space-y-3 rounded-3xl border border-[#ff7eb3]/45 bg-gradient-to-br from-[#2d122d] to-[#150819] p-6 text-left"
              >
                <p className="text-center text-xs font-extrabold uppercase tracking-widest text-[#ffe066]">
                  Slide 2 • Personalized Choice Highlights ({stats.diaryTotal} Logs)
                </p>
                <div className="rounded-2xl border border-white/10 bg-black/40 p-3.5">
                  <span className="text-[10px] font-bold text-[#ff9ec7]">
                    🍅 BLUSH & GLOW CHECK
                  </span>
                  <p className="mt-0.5 text-xs font-semibold text-white">
                    {stats.blushLine}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/40 p-3.5">
                  <span className="text-[10px] font-bold text-[#ffe066]">
                    😜 RUNAWAY NO-BUTTON CHASES
                  </span>
                  <p className="mt-0.5 text-xs font-semibold text-white">
                    {stats.chaseLine}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/40 p-3.5">
                  <span className="text-[10px] font-bold text-[#7ef7b8]">
                    ✨ TOP VIBE & MENU PICK
                  </span>
                  <p className="mt-0.5 text-xs font-semibold text-white">
                    {stats.highlightLine}
                  </p>
                </div>
              </m.div>
            )}

            {slideIdx === 2 && (
              <m.div
                key="slide2"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className="mx-auto w-full max-w-[230px] overflow-hidden rounded-2xl border-2 border-[#ffe066] shadow-2xl">
                  <canvas
                    ref={previewCanvasRef}
                    className="block aspect-[9/16] w-full"
                  />
                </div>

                <div className="flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleSavePng}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#ffe066] to-[#ff7eb3] px-4 py-2 text-xs font-extrabold text-[#17061b]"
                  >
                    <Download className="h-3.5 w-3.5" /> 📥 Save Story Card (PNG)
                  </button>
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#ffe066]/55 bg-[#ffe066]/15 px-4 py-2 text-xs font-bold text-[#ffe066]"
                  >
                    <Share2 className="h-3.5 w-3.5" /> 📲 Share Story
                  </button>
                  <button
                    type="button"
                    onClick={handleWhatsAppShare}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#7ef7b8]/55 bg-[#123325] px-4 py-2 text-xs font-bold text-[#a5ffd0]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> 💬 Share
                    Highlights on WhatsApp
                  </button>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>

        {/* Slide Prev / Next */}
        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            disabled={slideIdx === 0}
            onClick={() => setSlideIdx((s) => Math.max(0, s - 1))}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" /> Prev
          </button>
          <button
            type="button"
            disabled={slideIdx === 2}
            onClick={() => setSlideIdx((s) => Math.min(2, s + 1))}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#ffe066] px-5 py-2 text-xs font-extrabold text-[#17061b] disabled:opacity-40"
          >
            Next Slide <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {completedSent && (
          <p className="mt-3 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> Birthday Wrapped 2026
            Completed!
          </p>
        )}
      </div>
    </div>
  );
}
