import { useEffect, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { X, Lock, Sparkles, ImageOff, Download } from "lucide-react";
import { GLOBAL_CONFIG } from "../config/globalConfig";
import { TOTAL_EXPLORE_SECTIONS } from "../sections/explore/khushiNagriData";
import { getExpectedPublicPath, getMediaUrl } from "../utils/mediaHelper";
import { triggerHaptic } from "../engine/hapticsEngine";

function getExploreGridDimensions(total, isMobile) {
  if (total === 55) {
    return isMobile ? { cols: 5, rows: 11 } : { cols: 11, rows: 5 };
  }
  if (total === 56) {
    return isMobile ? { cols: 7, rows: 8 } : { cols: 8, rows: 7 };
  }
  const cols = isMobile ? 5 : 8;
  const rows = Math.max(1, Math.ceil(total / cols));
  return { cols, rows };
}

export function PuzzleBoardDrawer({
  isOpen,
  onClose,
  mainPuzzlePieces = [],
  explorePuzzlePieces = [],
  exploreUnlocked = false,
  creatorMode = false,
}) {
  const [activeTab, setActiveTab] = useState("main");
  const [mainImgValid, setMainImgValid] = useState(true);
  const [exploreImgValid, setExploreImgValid] = useState(true);
  const [previewExploreHd, setPreviewExploreHd] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const mainUrl = getMediaUrl(GLOBAL_CONFIG.media.mainPuzzleImage);
  const exploreUrl = getMediaUrl(GLOBAL_CONFIG.media.explorePuzzleImage);

  useEffect(() => {
    setMainImgValid(true);
    setExploreImgValid(true);
  }, [mainUrl, exploreUrl]);

  const { cols, rows } = getExploreGridDimensions(
    TOTAL_EXPLORE_SECTIONS,
    isMobile
  );

  const canViewExplore = creatorMode || exploreUnlocked;
  const isExploreMastered =
    explorePuzzlePieces.length >= TOTAL_EXPLORE_SECTIONS ||
    (creatorMode && previewExploreHd);

  useEffect(() => {
    if (isOpen && activeTab === "explore" && isExploreMastered) {
      try {
        confetti({
          particleCount: 65,
          spread: 75,
          origin: { y: 0.55 },
          colors: ["#ffe066", "#ff7eb3", "#7ef7b8"],
        });
      } catch {
        // Ignore
      }
    }
  }, [isOpen, activeTab, isExploreMastered]);

  const handleDownloadBonusPhoto = () => {
    triggerHaptic([16, 30, 16]);
    if (exploreImgValid) {
      const link = document.createElement("a");
      link.download = `Khushi_Explore_Bonus_Photo_${TOTAL_EXPLORE_SECTIONS}.jpg`;
      link.href = exploreUrl;
      link.click();
      return;
    }

    // High-res Canvas 2D fallback commemorative keepsake when optional JPG isn't placed yet
    const out = document.createElement("canvas");
    out.width = 1080;
    out.height = 1215;
    const ctx = out.getContext("2d");

    const bg = ctx.createRadialGradient(540, 520, 60, 540, 600, 820);
    bg.addColorStop(0, "#431347");
    bg.addColorStop(0.6, "#1f0824");
    bg.addColorStop(1, "#0b0411");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1215);

    ctx.strokeStyle = "#ffe066";
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 48, 984, 1119);

    ctx.textAlign = "center";
    ctx.font = "96px sans-serif";
    ctx.fillText("👑🌹🎂✨", 540, 440);

    ctx.fillStyle = "#ffe066";
    ctx.font = "bold 54px sans-serif";
    ctx.fillText(
      `${TOTAL_EXPLORE_SECTIONS} / ${TOTAL_EXPLORE_SECTIONS} KHUSHI NAGRI MASTERED!`,
      540,
      595
    );

    ctx.fillStyle = "#ff9ec7";
    ctx.font = "34px sans-serif";
    ctx.fillText("Khushi Ji Birthday Universe • Complete Explore Reward", 540, 680);

    ctx.fillStyle = "#fff5fb";
    ctx.font = "28px sans-serif";
    ctx.fillText("Always keep shining & smiling, Rasgulla Ji 💛", 540, 775);

    const link = document.createElement("a");
    link.download = `Khushi_Nagri_${TOTAL_EXPLORE_SECTIONS}_Mastered.png`;
    link.href = out.toDataURL("image/png");
    link.click();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <m.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#ff7eb3]/25 bg-[#120718] shadow-2xl"
          >
            {/* Header */}
            <div className="border-b border-[#ff7eb3]/20 bg-[#1a0a21] px-4 py-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#ff7eb3]">
                    🧩 Mystery Puzzle Board
                  </h2>
                  <p className="text-xs text-[#ffe066]">
                    Har section complete karne par 1 piece khulega ✨
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Puzzle Board"
                  className="cursor-pointer rounded-full p-2 text-white/75 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("main")}
                  className={`flex-1 cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold ${
                    activeTab === "main"
                      ? "bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] text-[#150618]"
                      : "bg-white/10 text-white/80 hover:bg-white/15"
                  }`}
                >
                  Main Photo ({mainPuzzlePieces.length}/10)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("explore")}
                  className={`flex-1 cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold ${
                    activeTab === "explore"
                      ? "bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] text-[#150618]"
                      : "bg-white/10 text-white/80 hover:bg-white/15"
                  }`}
                >
                  Explore Bonus ({explorePuzzlePieces.length}/
                  {TOTAL_EXPLORE_SECTIONS})
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4">
              {/* Hidden image probes to verify file existence cleanly */}
              <img
                src={mainUrl}
                alt=""
                className="hidden"
                onLoad={() => setMainImgValid(true)}
                onError={() => setMainImgValid(false)}
              />
              <img
                src={exploreUrl}
                alt=""
                className="hidden"
                onLoad={() => setExploreImgValid(true)}
                onError={() => setExploreImgValid(false)}
              />

              {activeTab === "main" ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#f6d5e7]">
                    <span>Main Birthday Photo (2 × 5 = 10 Pieces)</span>
                    <span className="font-bold text-[#ffe066]">
                      {mainPuzzlePieces.length} / 10 Unlocked
                    </span>
                  </div>

                  {/* 2 columns x 5 rows Grid */}
                  <div className="relative mx-auto aspect-[2/3] w-full max-w-[320px] overflow-hidden rounded-2xl border-2 border-[#ffd700]/40 bg-[#1c0c24] shadow-[0_0_32px_rgba(255,126,179,0.2)]">
                    <div className="grid h-full w-full grid-cols-2 grid-rows-5 gap-[2px] bg-[#0b0510]">
                      {Array.from({ length: 10 }, (_, idx) => {
                        const col = idx % 2;
                        const row = Math.floor(idx / 2);
                        const unlocked = mainPuzzlePieces.includes(idx);

                        return (
                          <div
                            key={idx}
                            className="relative overflow-hidden bg-[#190a21]"
                          >
                            {unlocked && mainImgValid ? (
                              <div
                                style={{
                                  backgroundImage: `url("${mainUrl}")`,
                                  backgroundSize: "200% 500%",
                                  backgroundPosition: `${col * 100}% ${row * 25}%`,
                                }}
                                className="h-full w-full"
                              />
                            ) : unlocked && !mainImgValid ? (
                              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2d1333] to-[#231a12] p-1 text-center">
                                <Sparkles className="h-4 w-4 text-[#ffe066]" />
                                <span className="mt-1 text-[10px] font-bold text-[#ffe066]">
                                  Piece #{idx + 1} Ready
                                </span>
                              </div>
                            ) : (
                              <div className="flex h-full w-full flex-col items-center justify-center bg-[#15081d] text-white/35">
                                <Lock className="h-3.5 w-3.5 text-[#ff7eb3]/55" />
                                <span className="mt-0.5 text-[10px]">
                                  #{idx + 1}
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {!mainImgValid && (
                    <div className="rounded-xl border border-[#ffd700]/35 bg-[#1b0c23] p-3 text-center">
                      <p className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#ffe066]">
                        <ImageOff className="h-4 w-4" /> Puzzle Photo Missing
                      </p>
                      <p className="mt-1 break-all font-mono text-[11px] text-[#ffd7e8]">
                        Add file:{" "}
                        {getExpectedPublicPath(
                          GLOBAL_CONFIG.media.mainPuzzleImage
                        )}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#f6d5e7]">
                    <span>
                      Explore Bonus Photo ({cols} × {rows} ={" "}
                      {TOTAL_EXPLORE_SECTIONS} Pieces)
                    </span>
                    <span className="font-bold text-[#ffe066]">
                      {explorePuzzlePieces.length} / {TOTAL_EXPLORE_SECTIONS}
                    </span>
                  </div>

                  {creatorMode && (
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={() => setPreviewExploreHd((p) => !p)}
                        className="cursor-pointer rounded-full border border-[#ffe066]/45 bg-[#ffe066]/15 px-3 py-1 text-[11px] font-bold text-[#ffe066]"
                      >
                        {previewExploreHd
                          ? `Exit ${TOTAL_EXPLORE_SECTIONS}/${TOTAL_EXPLORE_SECTIONS} HD Preview`
                          : `✨ Preview ${TOTAL_EXPLORE_SECTIONS}/${TOTAL_EXPLORE_SECTIONS} HD Reveal`}
                      </button>
                    </div>
                  )}

                  {!canViewExplore ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#ff7eb3]/25 bg-[#1a0b21] px-5 py-12 text-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#ffd700]/40 bg-[#ffd700]/15 text-[#ffe066]">
                        <Lock className="h-6 w-6" />
                      </div>
                      <h3 className="text-sm font-bold text-white">
                        Explore World Locked Hai 🔒
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#f7d8e8]/80">
                        Main story ke 10 sections complete hone ke baad Explore
                        World (aur yeh {TOTAL_EXPLORE_SECTIONS}-piece bonus
                        mystery photo) unlock hoga!
                      </p>
                    </div>
                  ) : isExploreMastered ? (
                    /* Grand Finale Full Crisp HD Reveal */
                    <m.div
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-3 text-center"
                    >
                      <div className="rounded-xl border border-[#ffe066]/65 bg-gradient-to-r from-[#ff7eb3]/25 to-[#ffe066]/25 px-3 py-2 text-xs font-extrabold tracking-wide text-[#ffe066]">
                        🎉 {TOTAL_EXPLORE_SECTIONS}/{TOTAL_EXPLORE_SECTIONS}{" "}
                        KHUSHI NAGRI MASTERED!
                      </div>

                      <div
                        className={`relative mx-auto w-full overflow-hidden rounded-2xl border-2 border-[#ffe066] bg-[#1c0c24] shadow-[0_0_40px_rgba(255,224,102,0.4)] ${
                          cols === 11
                            ? "aspect-[11/5] max-w-[400px]"
                            : cols === 8
                              ? "aspect-[8/7] max-w-[340px]"
                              : "aspect-[5/8] max-w-[320px]"
                        }`}
                      >
                        {exploreImgValid ? (
                          <img
                            src={exploreUrl}
                            alt={`Explore Bonus ${TOTAL_EXPLORE_SECTIONS}/${TOTAL_EXPLORE_SECTIONS} HD Reveal`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#351138] via-[#1c0922] to-[#32200a] p-5 text-center">
                            <div className="text-5xl">👑🌹🎂✨</div>
                            <p className="mt-3 font-cursive text-3xl text-[#ffe066] text-glow-gold">
                              Khushi Nagri Queen
                            </p>
                            <p className="mt-1 text-xs font-bold text-[#ffd7eb]">
                              {TOTAL_EXPLORE_SECTIONS}/{TOTAL_EXPLORE_SECTIONS}{" "}
                              Explore Surprises Mastered!
                            </p>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={handleDownloadBonusPhoto}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#ffe066] px-5 py-2.5 text-xs font-extrabold text-[#17061b] shadow-lg"
                      >
                        <Download className="h-4 w-4" /> 📥 Download Bonus Photo
                      </button>
                    </m.div>
                  ) : (
                    <>
                      <div
                        className={`relative mx-auto w-full overflow-hidden rounded-2xl border-2 border-[#ffd700]/40 bg-[#1c0c24] ${
                          cols === 11
                            ? "aspect-[11/5] max-w-[400px]"
                            : cols === 8
                              ? "aspect-[8/7] max-w-[340px]"
                              : "aspect-[5/8] max-w-[320px]"
                        }`}
                      >
                        <div
                          style={{
                            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                          }}
                          className="grid h-full w-full gap-[1px] bg-[#0b0510]"
                        >
                          {Array.from(
                            { length: TOTAL_EXPLORE_SECTIONS },
                            (_, idx) => {
                              const col = idx % cols;
                              const row = Math.floor(idx / cols);
                              const unlocked =
                                explorePuzzlePieces.includes(idx);
                              return (
                                <div
                                  key={idx}
                                  className="relative overflow-hidden bg-[#170920]"
                                >
                                  {unlocked && exploreImgValid ? (
                                    <div
                                      style={{
                                        backgroundImage: `url("${exploreUrl}")`,
                                        backgroundSize: `${cols * 100}% ${rows * 100}%`,
                                        backgroundPosition: `${(col / Math.max(1, cols - 1)) * 100}% ${(row / Math.max(1, rows - 1)) * 100}%`,
                                      }}
                                      className="h-full w-full"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center bg-[#15081d] text-[8px] text-white/25">
                                      {unlocked ? "✨" : "•"}
                                    </div>
                                  )}
                                </div>
                              );
                            }
                          )}
                        </div>
                      </div>
                      {!exploreImgValid && (
                        <div className="rounded-xl border border-[#ffd700]/35 bg-[#1b0c23] p-3 text-center">
                          <p className="break-all font-mono text-[11px] text-[#ffd7e8]">
                            Add file:{" "}
                            {getExpectedPublicPath(
                              GLOBAL_CONFIG.media.explorePuzzleImage
                            )}
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
