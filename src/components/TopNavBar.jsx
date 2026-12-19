import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import {
  Lock,
  CheckCircle2,
  Wrench,
  RotateCcw,
  MoreVertical,
  X,
} from "lucide-react";
import { GLOBAL_CONFIG } from "../config/globalConfig";
import {
  MAIN_SECTIONS,
  EXPLORE_WORLD_META,
  TOTAL_MAIN_SECTIONS,
} from "../config/sectionsRegistry";
import { audioEngine } from "../engine/audioEngine";
import { triggerHaptic } from "../engine/hapticsEngine";
import { hardResetAllDataAndCache } from "../engine/storageEngine";
import { FloatingMusicButton } from "./FloatingMusicButton";

export function TopNavBar({
  progressState,
  activeSection,
  activeExploreMeta,
  onSelectSection,
  onToggleCreatorMode,
  onOpenKeysHub,
  onOpenPuzzleBoard,
  onOpenDiary,
  onUnlockKey,
  onShowToast,
}) {
  const [audioState, setAudioState] = useState(audioEngine.getState());
  const [shakingTab, setShakingTab] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const creatorTapRef = useRef({ count: 0, timer: null });
  const lockedTapRef = useRef({ count: 0, timer: null });
  const musicTapRef = useRef({ count: 0, timer: null });
  const roastIdxRef = useRef(0);

  useEffect(() => {
    return audioEngine.subscribe(setAudioState);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleBrandTap = () => {
    const ref = creatorTapRef.current;
    ref.count += 1;
    if (ref.timer) window.clearTimeout(ref.timer);
    ref.timer = window.setTimeout(() => {
      ref.count = 0;
    }, 2200);

    if (ref.count >= GLOBAL_CONFIG.creatorTapCount) {
      ref.count = 0;
      triggerHaptic([20, 35, 20]);
      onToggleCreatorMode?.();
    }
  };

  const triggerLockedRoast = (tabId) => {
    triggerHaptic([25, 30, 25]);
    setShakingTab(tabId);
    window.setTimeout(() => setShakingTab(null), 500);

    const roast =
      GLOBAL_CONFIG.lockedSectionRoasts[
        roastIdxRef.current % GLOBAL_CONFIG.lockedSectionRoasts.length
      ];
    roastIdxRef.current += 1;
    onShowToast?.(roast, "warn");

    const ref = lockedTapRef.current;
    ref.count += 1;
    if (ref.timer) window.clearTimeout(ref.timer);
    ref.timer = window.setTimeout(() => {
      ref.count = 0;
    }, 4500);

    if (ref.count >= 5) {
      ref.count = 0;
      onUnlockKey?.("key-04");
    }
  };

  const handleSectionSelect = (sec) => {
    const isUnlocked =
      progressState.creatorMode || sec.number <= progressState.unlockedMainUpTo;

    if (!isUnlocked) {
      triggerLockedRoast(sec.number);
      return;
    }

    triggerHaptic(12);
    setMenuOpen(false);
    onSelectSection?.(sec.number);
  };

  const handleExploreClick = ({ closeOnLocked = false } = {}) => {
    const isExploreUnlocked =
      progressState.creatorMode ||
      progressState.exploreUnlocked ||
      progressState.completedMain.includes(TOTAL_MAIN_SECTIONS);

    if (!isExploreUnlocked) {
      triggerLockedRoast("explore");
      if (closeOnLocked) {
        setMenuOpen(false);
      }
      return;
    }

    triggerHaptic(14);
    setMenuOpen(false);
    onSelectSection?.("explore");
  };

  const handleMusicButtonClick = async () => {
    triggerHaptic(15);
    const ref = musicTapRef.current;
    ref.count += 1;
    if (ref.timer) window.clearTimeout(ref.timer);
    ref.timer = window.setTimeout(() => {
      ref.count = 0;
    }, 2000);

    if (ref.count >= 5) {
      ref.count = 0;
      onUnlockKey?.("key-05");
    }

    const ok = await audioEngine.toggleBgMusic();
    if (
      !ok &&
      audioEngine.hasError &&
      audioEngine.activeSceneTrack === "global"
    ) {
      onShowToast?.(
        "Music file ready hone par play hoga: public/media/00-global/bg-song-1.mp3 🎵",
        "info"
      );
    }
  };

  const isExploreUnlocked =
    progressState.creatorMode ||
    progressState.exploreUnlocked ||
    progressState.completedMain.includes(TOTAL_MAIN_SECTIONS);

  const activeMainMeta = MAIN_SECTIONS.find((s) => s.number === activeSection);
  const activePillLabel =
    activeSection === "explore"
      ? activeExploreMeta
        ? `${activeExploreMeta.id} ${activeExploreMeta.icon} ${activeExploreMeta.title}`
        : EXPLORE_WORLD_META.navLabel
      : activeMainMeta?.navLabel || MAIN_SECTIONS[0].navLabel;

  const playlistState = audioState.playlist || audioEngine.getPlaylistState();
  const totalTracks = playlistState?.totalTracks || 0;
  const currentTrackNum = (playlistState?.currentIndex || 0) + 1;
  const isZone3 = activeSection !== 1 && activeSection !== 2;

  return (
    <>
      <header className="pointer-events-none sticky top-0 z-30 -mb-16 w-full max-w-full bg-transparent sm:-mb-[72px]">
        <div className="mx-auto grid h-16 w-full max-w-[1440px] grid-cols-[44px_1fr_44px] items-center px-3 sm:h-[72px] sm:px-5">
          {/* Left 44px Spacer — keeps brand mathematically dead-center */}
          <div aria-hidden="true" />

          {/* Center — Prominent Dead-Center Brand Title */}
          <div className="pointer-events-auto flex min-w-0 items-center justify-center gap-1.5 justify-self-center">
            <button
              type="button"
              onClick={handleBrandTap}
              className="inline-flex shrink-0 cursor-pointer select-none items-center gap-1.5 whitespace-nowrap sm:gap-2"
            >
              <span className="text-xl leading-none text-[#ff7eb3] sm:text-2xl md:text-[26px]">
                ♡
              </span>
              <span className="font-cursive whitespace-nowrap bg-gradient-to-r from-[#ff9ec7] via-[#ffe4f2] to-[#ffe066] bg-clip-text text-[28px] leading-tight font-bold tracking-wide text-transparent sm:text-[40px] md:text-[44px]">
                For Rasgulla Ji
              </span>
              <span className="text-xl leading-none text-[#ff7eb3] sm:text-2xl md:text-[26px]">
                ♡
              </span>
            </button>

            {progressState.royalCrownUnlocked && (
              <m.span
                initial={{ scale: 0 }}
                animate={{ scale: 1, rotate: [-6, 6, -6] }}
                transition={{ rotate: { duration: 2.5, repeat: Infinity } }}
                title="Royal Bestie Crown Unlocked!"
                className="shrink-0 text-sm drop-shadow-[0_0_12px_rgba(255,215,0,0.85)] sm:text-lg"
              >
                👑
              </m.span>
            )}

            {progressState.creatorMode && (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[#ffd700]/60 bg-[#ffd700]/15 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-[#ffe066] sm:gap-1 sm:px-2 sm:text-[10px]">
                <Wrench className="h-2.5 w-2.5" /> DEV
              </span>
            )}
          </div>

          {/* Right — 3-Dot Menu Button Only */}
          <div className="pointer-events-auto flex items-center justify-self-end">
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              onClick={() => {
                triggerHaptic(10);
                setMenuOpen((prev) => !prev);
              }}
              className={`relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border bg-white/[0.06] text-[#ffe066] shadow-[0_0_14px_rgba(255,126,179,0.18)] hover:border-[#ff7eb3]/65 ${
                menuOpen
                  ? "border-[#ffd700]/70 bg-white/[0.14]"
                  : "border-white/15"
              }`}
            >
              <MoreVertical className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Draggable Floating Music Button (hidden on Section 01) */}
      {activeSection !== 1 && (
        <FloatingMusicButton
          isPlaying={audioState.isPlaying}
          onToggleMusic={handleMusicButtonClick}
        />
      )}

      {/* 3-Dot Floating Dropdown Menu */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <div
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-40 bg-black/35"
              aria-hidden="true"
            />
            <m.div
              role="menu"
              aria-label="Navigation & Tools Menu"
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.18 }}
              className="glass-plum fixed left-3 right-3 top-16 z-50 max-h-[80dvh] w-auto overflow-y-auto rounded-2xl border border-[#ff7eb3]/35 bg-[#150719]/95 p-3.5 shadow-[0_18px_48px_rgba(0,0,0,0.78)] backdrop-blur-2xl sm:left-auto sm:right-5 sm:top-[72px] sm:w-[340px]"
            >
              {/* Menu Top Bar */}
              <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffe066]">
                  ✨ Quick Tools
                </span>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-[#ffd9ec] hover:border-[#ff7eb3]/60"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Subtle Current Section Status Line */}
              <p className="mb-2.5 truncate rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] text-[#ffe3f1]/85">
                <span className="text-[#ffb6d5]/70">Now Viewing: </span>
                <span className="font-semibold text-[#ffe066]">
                  {activePillLabel}
                </span>
              </p>

              {/* Zone-Aware Playlist Controls (Zone 3: Prev/Next; Zone 2: Tag; Zone 1: Hidden) */}
              {isZone3 && totalTracks > 0 && (
                <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#ff7eb3]/25 bg-white/[0.04] px-2.5 py-2">
                  <button
                    type="button"
                    disabled={totalTracks <= 1}
                    aria-label="Previous song"
                    onClick={() => {
                      triggerHaptic(10);
                      audioEngine.prevGlobalTrack();
                    }}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                      totalTracks <= 1
                        ? "cursor-not-allowed border-white/10 bg-white/[0.03] text-white/35"
                        : "cursor-pointer border-[#ff7eb3]/35 bg-[#2a0e22]/80 text-[#ffd9ec] hover:border-[#ffd700]/65"
                    }`}
                  >
                    <span>⏮️ Prev</span>
                  </button>

                  <span className="whitespace-nowrap text-[11px] font-semibold text-[#ffe066]">
                    🎵 Song {currentTrackNum} / {totalTracks}
                  </span>

                  <button
                    type="button"
                    disabled={totalTracks <= 1}
                    aria-label="Next song"
                    onClick={() => {
                      triggerHaptic(10);
                      audioEngine.nextGlobalTrack();
                    }}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                      totalTracks <= 1
                        ? "cursor-not-allowed border-white/10 bg-white/[0.03] text-white/35"
                        : "cursor-pointer border-[#ff7eb3]/35 bg-[#2a0e22]/80 text-[#ffd9ec] hover:border-[#ffd700]/65"
                    }`}
                  >
                    <span>Next ⏭️</span>
                  </button>
                </div>
              )}

              {activeSection === 2 && (
                <p className="mb-2.5 rounded-xl border border-[#ffd700]/25 bg-[#ffd700]/10 px-2.5 py-1.5 text-center text-[11px] font-medium text-[#ffe066]">
                  🎂 Birthday Song Active
                </p>
              )}

              {/* Section A — Quick Tools Grid */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(12);
                    setMenuOpen(false);
                    onOpenKeysHub?.();
                  }}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#ffd700]/25 bg-white/[0.05] px-3 py-2 text-left text-xs font-semibold text-[#ffe066] hover:border-[#ffd700]/60 hover:bg-white/[0.1]"
                >
                  <span>🔑</span>
                  <span className="truncate">
                    Keys ({progressState.foundKeys.length}/28)
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(12);
                    setMenuOpen(false);
                    onOpenPuzzleBoard?.();
                  }}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#ff7eb3]/25 bg-white/[0.05] px-3 py-2 text-left text-xs font-semibold text-[#ffb6d5] hover:border-[#ff7eb3]/60 hover:bg-white/[0.1]"
                >
                  <span>🧩</span>
                  <span className="truncate">
                    Puzzle ({progressState.mainPuzzlePieces.length}/10)
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(12);
                    setMenuOpen(false);
                    onOpenDiary?.();
                  }}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-left text-xs font-semibold text-[#fff0f7] hover:border-white/35 hover:bg-white/[0.1]"
                >
                  <span>📖</span>
                  <span className="truncate">Choice Diary</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleExploreClick({ closeOnLocked: true })}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                    isExploreUnlocked
                      ? "border-[#ffd700]/35 bg-[#ffd700]/10 text-[#ffe066] hover:border-[#ffd700]/65"
                      : "border-white/10 bg-white/[0.03] text-white/55 hover:border-white/25"
                  }`}
                >
                  <span>🌍</span>
                  <span className="truncate">Theme / Globe</span>
                </button>

                {GLOBAL_CONFIG.showDevResetButton && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(14);
                      setMenuOpen(false);
                      setResetConfirmOpen(true);
                    }}
                    className="col-span-2 flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-950/55 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-900/65"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>🔄 Reset Progress</span>
                  </button>
                )}
              </div>

              {/* Section B — Jump to Section */}
              <div className="mt-4 border-t border-white/10 pt-3">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#ffb6d5]/80">
                  Jump to Section
                </p>

                <div className="flex flex-col gap-1.5">
                  {MAIN_SECTIONS.map((sec) => {
                    const isCompleted = progressState.completedMain.includes(
                      sec.number
                    );
                    const isUnlocked =
                      progressState.creatorMode ||
                      sec.number <= progressState.unlockedMainUpTo;
                    const isActive = activeSection === sec.number;
                    const isShaking = shakingTab === sec.number;

                    return (
                      <m.button
                        key={sec.id}
                        type="button"
                        onClick={() => handleSectionSelect(sec)}
                        animate={
                          isShaking
                            ? { x: [0, -6, 6, -5, 5, 0] }
                            : { x: 0 }
                        }
                        transition={{ duration: 0.35 }}
                        style={
                          isActive
                            ? {
                                borderColor: "var(--theme-accent)",
                                boxShadow:
                                  "0 2px 14px color-mix(in srgb, var(--theme-accent) 32%, transparent)",
                              }
                            : undefined
                        }
                        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium ${
                          isActive
                            ? "bg-white/12 text-white"
                            : isUnlocked
                              ? "border-white/12 bg-white/[0.04] text-[#ffe3f1]/90 hover:border-white/30 hover:bg-white/[0.08]"
                              : "border-white/8 bg-white/[0.02] text-white/40"
                        }`}
                      >
                        <span className="truncate">{sec.navLabel}</span>
                        <span className="flex shrink-0 items-center gap-1">
                          {isCompleted && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#7ef7b8]" />
                          )}
                          {!isUnlocked && (
                            <Lock className="h-3 w-3 text-[#ffe066]/65" />
                          )}
                          {isActive && (
                            <span className="rounded-full bg-[#ff7eb3]/25 px-1.5 py-0.5 text-[10px] font-semibold text-[#ff9ec7]">
                              Now
                            </span>
                          )}
                        </span>
                      </m.button>
                    );
                  })}

                  {/* Explore (Khushi Nagri) */}
                  <m.button
                    type="button"
                    onClick={() => handleExploreClick()}
                    animate={
                      shakingTab === "explore"
                        ? { x: [0, -6, 6, -5, 5, 0] }
                        : { x: 0 }
                    }
                    transition={{ duration: 0.35 }}
                    style={
                      activeSection === "explore"
                        ? { borderColor: "var(--theme-secondary)" }
                        : undefined
                    }
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                      activeSection === "explore"
                        ? "bg-white/12 text-[#ffe066]"
                        : isExploreUnlocked
                          ? "border-[#ffd700]/40 bg-[#ffd700]/10 text-[#ffe066] hover:border-[#ffd700]/70"
                          : "border-white/8 bg-white/[0.02] text-white/40"
                    }`}
                  >
                    <span className="truncate">
                      🗺️ Explore (Khushi Nagri)
                    </span>
                    <span className="flex shrink-0 items-center gap-1">
                      {!isExploreUnlocked && (
                        <Lock className="h-3 w-3 text-[#ffe066]/65" />
                      )}
                      {activeSection === "explore" && (
                        <span className="rounded-full bg-[#ffd700]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#ffe066]">
                          Now
                        </span>
                      )}
                    </span>
                  </m.button>
                </div>
              </div>
            </m.div>
          </>
        )}
      </AnimatePresence>

      {/* Full Reset Confirmation Modal */}
      <AnimatePresence>
        {resetConfirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setResetConfirmOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />
            <m.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              className="glass-plum relative z-10 w-full max-w-sm rounded-3xl border-red-400/40 p-5 text-center"
            >
              <p className="text-base font-bold text-[#ffe066]">
                🔄 Fresh Start Reset?
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#ffe9f4]/90">
                Saara progress aur cache delete karke Section 01 se fresh start
                karein?
              </p>
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(false)}
                  className="flex-1 cursor-pointer rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResetConfirmOpen(false);
                    hardResetAllDataAndCache();
                  }}
                  className="flex-1 cursor-pointer rounded-xl bg-gradient-to-r from-red-500 to-rose-400 px-3 py-2 text-xs font-bold text-white shadow-lg"
                >
                  Yes, Reset All
                </button>
              </div>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
