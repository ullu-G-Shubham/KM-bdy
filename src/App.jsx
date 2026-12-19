import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  LazyMotion,
  MotionConfig,
  domAnimation,
  m,
  AnimatePresence,
} from "motion/react";
import confetti from "canvas-confetti";
import { Sparkles, Lock } from "lucide-react";
import {
  MAIN_SECTIONS,
  EXPLORE_ITEMS,
  TOTAL_MAIN_SECTIONS,
  TOTAL_EXPLORE_SECTIONS,
} from "./config/sectionsRegistry";
import { KEYS_CONFIG } from "./config/keysConfig";
import { getSectionTheme, getThemeCssVariables } from "./config/themeConfig";
import {
  loadProgressState,
  saveProgressState,
  resetAllProgress,
  parseSectionFromHash,
  pushSectionHash,
  unlockNextMainPuzzlePiece,
  unlockNextExplorePuzzlePiece,
  importMagicProgress,
} from "./engine/storageEngine";
import { logChoice, clearDiaryEntries } from "./engine/choiceLogger";
import { triggerHaptic } from "./engine/hapticsEngine";
import { audioEngine } from "./engine/audioEngine";
import { InAppBrowserBanner } from "./components/InAppBrowserBanner";
import { BackgroundFX } from "./components/BackgroundFX";
import { TopNavBar } from "./components/TopNavBar";
import { KeysHubDrawer } from "./components/KeysHubDrawer";
import { PuzzleBoardDrawer } from "./components/PuzzleBoardDrawer";
import { ChoiceDiaryModal } from "./components/ChoiceDiaryModal";
import { VaultModal } from "./components/VaultModal";
import { MagicWandOverlay } from "./components/MagicWandOverlay";
import { LivingButterflies } from "./components/LivingButterflies";

const KhushiNagriHub = lazy(() => import("./components/KhushiNagriHub"));
const ExploreSectionPlayer = lazy(
  () => import("./components/ExploreSectionPlayer")
);

export default function App() {
  const [progressState, setProgressState] = useState(() => loadProgressState());
  const [activeSection, setActiveSection] = useState(1);
  const [activeExploreItemId, setActiveExploreItemId] = useState(null);
  const [activeMoodAura, setActiveMoodAura] = useState(null);
  const [scissorSparks, setScissorSparks] = useState([]);
  const [keysDrawerOpen, setKeysDrawerOpen] = useState(false);
  const [puzzleDrawerOpen, setPuzzleDrawerOpen] = useState(false);
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [activeVaultId, setActiveVaultId] = useState(null);
  const [toasts, setToasts] = useState([]);

  const progressRef = useRef(progressState);
  progressRef.current = progressState;

  // Strict 3-zone audio isolation: none (01) | welcome (02) | global (03+ & explore)
  useEffect(() => {
    const zone =
      activeSection === 1
        ? "none"
        : activeSection === 2
          ? "welcome"
          : "global";
    audioEngine.setSceneTrack(zone);
  }, [activeSection]);

  const showToast = useCallback((message, tone = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const isTargetAllowed = useCallback((target, state) => {
    const exploreReady =
      state.creatorMode ||
      state.exploreUnlocked ||
      state.completedMain.includes(TOTAL_MAIN_SECTIONS);

    if (target === "explore") {
      return exploreReady;
    }
    if (typeof target === "string" && /^E\d{2}$/i.test(target)) {
      const meta = EXPLORE_ITEMS.find((it) => it.id === target.toUpperCase());
      return Boolean(exploreReady && meta?.implemented);
    }
    if (
      typeof target === "number" &&
      target >= 1 &&
      target <= TOTAL_MAIN_SECTIONS
    ) {
      return state.creatorMode || target <= state.unlockedMainUpTo;
    }
    return false;
  }, []);

  // Auto-unlock Key #25 (Midnight Owl) if local time is 11 PM - 4 AM
  useEffect(() => {
    const hour = new Date().getHours();
    if (
      (hour >= 23 || hour <= 3) &&
      !progressRef.current.foundKeys.includes("key-25")
    ) {
      setProgressState((prev) => {
        if (prev.foundKeys.includes("key-25")) return prev;
        const next = {
          ...prev,
          foundKeys: [...prev.foundKeys, "key-25"],
        };
        saveProgressState(next);
        return next;
      });
      logChoice({
        section: "Hidden Keys",
        action: "Key Unlocked",
        detail: "#25 Midnight Owl (Late Night Auto-Unlock 🦉🌙)",
      });
      showToast(
        "🦉 Key #25 Unlocked: Midnight Owl (Late-night visit!)",
        "gold"
      );
    }
  }, [showToast]);

  // Initial load: handle #save= magic link or #main-XX / #explore / #explore-eXX hash sync
  useEffect(() => {
    const currentHash = window.location.hash || "";
    if (currentHash.startsWith("#save=")) {
      const res = importMagicProgress(currentHash);
      if (res.ok) {
        setProgressState(res.state);
        const savedTarget = res.state.lastVisitedSection || 1;
        const target = isTargetAllowed(savedTarget, res.state)
          ? savedTarget
          : 1;
        setActiveSection(target);
        setActiveExploreItemId(null);
        pushSectionHash(target, { replace: true });
        showToast("✨ Magic Progress Link restored!", "gold");
        return;
      }
    }

    const fromHash = parseSectionFromHash(currentHash);
    const saved = progressRef.current;

    if (typeof fromHash === "string" && /^E\d{2}$/i.test(fromHash)) {
      if (isTargetAllowed(fromHash, saved)) {
        setActiveSection("explore");
        setActiveExploreItemId(fromHash);
        pushSectionHash(fromHash, { replace: true });
        return;
      }
      if (isTargetAllowed("explore", saved)) {
        setActiveSection("explore");
        setActiveExploreItemId(null);
        pushSectionHash("explore", { replace: true });
        return;
      }
    }

    let initial = 1;
    if (fromHash && isTargetAllowed(fromHash, saved)) {
      initial = fromHash;
    } else if (
      saved.lastVisitedSection &&
      isTargetAllowed(saved.lastVisitedSection, saved)
    ) {
      initial = saved.lastVisitedSection;
    }

    setActiveSection(initial);
    setActiveExploreItemId(null);
    pushSectionHash(initial, { replace: true });
  }, [isTargetAllowed, showToast]);

  // Listen to mobile Back button (popstate / hashchange)
  useEffect(() => {
    const syncFromUrl = () => {
      const parsed = parseSectionFromHash(window.location.hash);
      if (!parsed) return;
      const current = progressRef.current;

      if (typeof parsed === "string" && /^E\d{2}$/i.test(parsed)) {
        if (isTargetAllowed(parsed, current)) {
          setActiveSection("explore");
          setActiveExploreItemId(parsed);
        } else if (isTargetAllowed("explore", current)) {
          setActiveSection("explore");
          setActiveExploreItemId(null);
          pushSectionHash("explore", { replace: true });
        } else {
          pushSectionHash(activeSection, { replace: true });
        }
        return;
      }

      if (isTargetAllowed(parsed, current)) {
        setActiveSection(parsed);
        setActiveExploreItemId(null);
        const updated = { ...current, lastVisitedSection: parsed };
        setProgressState(updated);
        saveProgressState(updated);
      } else {
        pushSectionHash(activeSection, { replace: true });
      }
    };

    window.addEventListener("hashchange", syncFromUrl);
    window.addEventListener("popstate", syncFromUrl);
    return () => {
      window.removeEventListener("hashchange", syncFromUrl);
      window.removeEventListener("popstate", syncFromUrl);
    };
  }, [activeSection, isTargetAllowed]);

  const navigateToSection = useCallback((sectionTarget) => {
    setActiveSection(sectionTarget);
    setActiveExploreItemId(null);
    pushSectionHash(sectionTarget);
    setProgressState((prev) => {
      const next = { ...prev, lastVisitedSection: sectionTarget };
      saveProgressState(next);
      return next;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleOpenExploreItem = useCallback((itemId) => {
    setActiveSection("explore");
    setActiveExploreItemId(itemId);
    pushSectionHash(itemId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleBackToKhushiNagri = useCallback(() => {
    setActiveSection("explore");
    setActiveExploreItemId(null);
    pushSectionHash("explore");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleUnlockKey = useCallback(
    (keyId) => {
      const keyMeta = KEYS_CONFIG.find((k) => k.id === keyId);
      if (!keyMeta) return;

      const alreadyFound = progressRef.current.foundKeys.includes(keyId);
      if (alreadyFound) {
        showToast(
          `🗝️ Key #${keyMeta.number} (${keyMeta.name}) already found!`,
          "info"
        );
        return;
      }

      triggerHaptic([18, 30, 18]);
      try {
        confetti({
          particleCount: 45,
          spread: 58,
          origin: { y: 0.72 },
          colors: ["#ffd700", "#ffe066", "#ff7eb3"],
        });
      } catch {
        // Ignore confetti errors
      }

      setProgressState((prev) => {
        if (prev.foundKeys.includes(keyId)) return prev;
        const next = {
          ...prev,
          foundKeys: [...prev.foundKeys, keyId],
        };
        saveProgressState(next);
        return next;
      });

      logChoice({
        section: "Hidden Keys",
        action: "Key Unlocked",
        detail: `#${keyMeta.number} ${keyMeta.name}`,
      });

      showToast(
        `🗝️ Key #${keyMeta.number} Unlocked: ${keyMeta.name}!`,
        "gold"
      );
    },
    [showToast]
  );

  const handleCompleteSection = useCallback(
    (sectionNum, { advanceTo = null, exploreUnlocked = false } = {}) => {
      let unlockedPieceCount = null;

      setProgressState((prev) => {
        const alreadyCompleted = prev.completedMain.includes(sectionNum);
        const completedMain = alreadyCompleted
          ? prev.completedMain
          : [...prev.completedMain, sectionNum].sort((a, b) => a - b);

        const nextUnlockedUpTo = Math.max(
          prev.unlockedMainUpTo,
          Math.min(TOTAL_MAIN_SECTIONS, sectionNum + 1)
        );

        let next = {
          ...prev,
          completedMain,
          unlockedMainUpTo: nextUnlockedUpTo,
          exploreUnlocked:
            prev.exploreUnlocked ||
            exploreUnlocked ||
            sectionNum === TOTAL_MAIN_SECTIONS,
        };

        const puzzleLimit = sectionNum === TOTAL_MAIN_SECTIONS ? 10 : 9;
        if (!alreadyCompleted && next.mainPuzzlePieces.length < puzzleLimit) {
          const pieceRes = unlockNextMainPuzzlePiece(next);
          next = pieceRes.state;
          if (pieceRes.pieceIndex !== null) {
            unlockedPieceCount = next.mainPuzzlePieces.length;
          }
        }

        if (advanceTo) {
          next = { ...next, lastVisitedSection: advanceTo };
        }

        saveProgressState(next);
        return next;
      });

      if (unlockedPieceCount !== null) {
        showToast(
          `🧩 Mystery Piece Unlocked! (${unlockedPieceCount}/10)`,
          "gold"
        );
      }

      if (advanceTo) {
        const nextZone =
          advanceTo === 1 ? "none" : advanceTo === 2 ? "welcome" : "global";
        audioEngine.setSceneTrack(nextZone);
        setActiveSection(advanceTo);
        setActiveExploreItemId(null);
        pushSectionHash(advanceTo);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [showToast]
  );

  const handleCompleteExploreItem = useCallback(
    (itemId, summaryText) => {
      let unlockedExplorePieceCount = null;

      setProgressState((prev) => {
        const alreadyDone = prev.completedExplore.includes(itemId);
        const completedExplore = alreadyDone
          ? prev.completedExplore
          : [...prev.completedExplore, itemId];

        let next = {
          ...prev,
          completedExplore,
        };

        if (
          !alreadyDone &&
          next.explorePuzzlePieces.length < TOTAL_EXPLORE_SECTIONS
        ) {
          const pieceRes = unlockNextExplorePuzzlePiece(next);
          next = pieceRes.state;
          if (pieceRes.pieceIndex !== null) {
            unlockedExplorePieceCount = next.explorePuzzlePieces.length;
          }
        }

        saveProgressState(next);
        return next;
      });

      logChoice({
        section: `Explore ${itemId}`,
        action: "Explore Completed",
        detail: summaryText || `${itemId} completed`,
      });

      if (unlockedExplorePieceCount !== null) {
        showToast(
          `🧩 Explore Bonus Piece Unlocked! (${unlockedExplorePieceCount}/${TOTAL_EXPLORE_SECTIONS})`,
          "gold"
        );
      }
    },
    [showToast]
  );

  const handleVisitTownSpot = useCallback((spotId) => {
    setProgressState((prev) => {
      if (prev.visitedTownSpots.includes(spotId)) return prev;
      const next = {
        ...prev,
        visitedTownSpots: [...prev.visitedTownSpots, spotId],
      };
      saveProgressState(next);
      return next;
    });
  }, []);

  const handleUnlockRoyalRewards = useCallback((patch) => {
    setProgressState((prev) => {
      const next = { ...prev, ...patch };
      saveProgressState(next);
      return next;
    });
  }, []);

  const handleToggleMagicWand = useCallback(() => {
    setProgressState((prev) => {
      if (!prev.magicWandUnlocked) return prev;
      const nextEnabled = !prev.magicWandEnabled;
      const next = { ...prev, magicWandEnabled: nextEnabled };
      saveProgressState(next);
      showToast(
        nextEnabled ? "✨ Magic Wand Mode ON ✨" : "Magic Wand Mode OFF",
        "gold"
      );
      return next;
    });
  }, [showToast]);

  const handleToggleCreatorMode = useCallback(() => {
    setProgressState((prev) => {
      const nextMode = !prev.creatorMode;
      const next = { ...prev, creatorMode: nextMode };
      saveProgressState(next);
      showToast(
        nextMode
          ? "🛠️ Creator Mode ON — All sections & vaults testable!"
          : "Creator Mode OFF",
        "gold"
      );
      return next;
    });
  }, [showToast]);

  const handleResetProgress = useCallback(() => {
    clearDiaryEntries();
    audioEngine.resetMuteStates();
    audioEngine.reshufflePlaylist();
    audioEngine.setSceneTrack("none");
    const fresh = resetAllProgress();
    setProgressState(fresh);
    setActiveSection(1);
    setActiveExploreItemId(null);
    pushSectionHash(1, { replace: true });
    setDiaryModalOpen(false);
    showToast("🔄 Progress & Diary reset!", "info");
  }, [showToast]);

  const activeMeta =
    activeSection === "explore"
      ? null
      : MAIN_SECTIONS.find((s) => s.number === activeSection) || MAIN_SECTIONS[0];
  const ActiveSectionComponent = activeMeta?.component || null;

  const activeExploreMeta = activeExploreItemId
    ? EXPLORE_ITEMS.find((it) => it.id === activeExploreItemId)
    : null;

  const activeThemeId =
    activeSection === "explore"
      ? activeExploreMeta?.catId === "cat-1"
        ? "explore-cat1"
        : activeExploreMeta?.catId === "cat-2"
          ? "explore-cat2"
          : activeExploreMeta?.catId === "cat-3"
            ? "explore-cat3"
            : activeExploreMeta?.catId === "cat-4"
              ? "explore-cat4"
              : activeExploreMeta?.catId === "cat-5"
                ? "explore-cat5"
                : activeExploreMeta?.catId === "cat-6"
                  ? "explore-cat6"
                  : "explore"
      : activeMeta.id;
  const activeTheme = getSectionTheme(activeThemeId);
  const themeStyleVars = getThemeCssVariables(activeTheme);

  const stageKey =
    activeSection === "explore"
      ? activeExploreItemId || "explore-hub"
      : activeMeta.id;

  const scissorsCursorStyle =
    activeMoodAura === "scissors"
      ? {
          cursor:
            'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'28\' height=\'28\' viewBox=\'0 0 28 28\'><text y=\'22\' font-size=\'20\'>✂️</text></svg>") 4 4, auto',
        }
      : {};

  const handleGlobalTapForAura = (e) => {
    if (activeMoodAura !== "scissors") return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setScissorSparks((prev) => [
      ...prev.slice(-6),
      { id, x: e.clientX, y: e.clientY },
    ]);
    window.setTimeout(() => {
      setScissorSparks((prev) => prev.filter((s) => s.id !== id));
    }, 650);
  };

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <div
          style={{ ...themeStyleVars, ...scissorsCursorStyle }}
          onClick={handleGlobalTapForAura}
          className="bg-universe-radial relative flex min-h-[100dvh] w-full max-w-full flex-col overflow-x-hidden text-[#fff5fb]"
        >
          {/* Persistent Root-Mounted Living Butterflies (never resets across sections) */}
          <LivingButterflies />

          <InAppBrowserBanner />

          <TopNavBar
            progressState={progressState}
            activeSection={activeSection}
            activeExploreMeta={activeExploreMeta}
            onSelectSection={navigateToSection}
            onToggleCreatorMode={handleToggleCreatorMode}
            onOpenKeysHub={() => setKeysDrawerOpen(true)}
            onOpenPuzzleBoard={() => setPuzzleDrawerOpen(true)}
            onOpenDiary={() => setDiaryModalOpen(true)}
            onUnlockKey={handleUnlockKey}
            onShowToast={showToast}
          />

          {/* Main Active Section Stage (no outer z-10 trap so butterflies weave behind & in front of cards/text) */}
          <main
            className={
              activeSection === 2
                ? "relative flex flex-1 flex-col pt-0"
                : "relative flex-1 pb-6 pt-16 sm:pt-[76px]"
            }
          >
            <AnimatePresence mode="wait">
              <m.div
                key={stageKey}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28 }}
                className={
                  activeSection === 2 ? "flex flex-1 flex-col" : undefined
                }
              >
                {activeSection === "explore" ? (
                  activeExploreItemId ? (
                    <Suspense
                      fallback={
                        <div className="flex min-h-[55dvh] items-center justify-center">
                          <div className="glass-plum rounded-2xl px-6 py-4 text-sm font-medium text-[#ffe066]">
                            ✨ Opening {activeExploreItemId}...
                          </div>
                        </div>
                      }
                    >
                      <ExploreSectionPlayer
                        itemId={activeExploreItemId}
                        progressState={progressState}
                        activeMoodAura={activeMoodAura}
                        onSetMoodAura={setActiveMoodAura}
                        onBackToTown={handleBackToKhushiNagri}
                        onSelectExploreItem={handleOpenExploreItem}
                        onCompleteExploreItem={handleCompleteExploreItem}
                        onUnlockKey={handleUnlockKey}
                        onShowToast={showToast}
                      />
                    </Suspense>
                  ) : (
                    <Suspense
                      fallback={
                        <div className="flex min-h-[55dvh] items-center justify-center">
                          <div className="glass-plum rounded-2xl px-6 py-4 text-sm font-medium text-[#ffe066]">
                            🗺️ Entering Khushi Nagri...
                          </div>
                        </div>
                      }
                    >
                      <KhushiNagriHub
                        progressState={progressState}
                        onVisitTownSpot={handleVisitTownSpot}
                        onUnlockKey={handleUnlockKey}
                        onOpenVault={(vaultId) => setActiveVaultId(vaultId)}
                        onOpenKeysHub={() => setKeysDrawerOpen(true)}
                        onOpenPuzzleBoard={() => setPuzzleDrawerOpen(true)}
                        onOpenExploreItem={handleOpenExploreItem}
                        onBackToMain={() => navigateToSection(10)}
                        onShowToast={showToast}
                      />
                    </Suspense>
                  )
                ) : ActiveSectionComponent ? (
                  <Suspense
                    fallback={
                      <div className="flex min-h-[55dvh] items-center justify-center">
                        <div className="glass-plum rounded-2xl px-6 py-4 text-sm font-medium text-[#ffe066]">
                          ✨ Loading {activeMeta.title}...
                        </div>
                      </div>
                    }
                  >
                    <ActiveSectionComponent
                      progressState={progressState}
                      onUnlockKey={handleUnlockKey}
                      onCompleteSection={handleCompleteSection}
                      onEnterExplore={() => navigateToSection("explore")}
                      onShowToast={showToast}
                      isCompleted={progressState.completedMain.includes(
                        activeMeta.number
                      )}
                    />
                  </Suspense>
                ) : (
                  <UpcomingBatchPlaceholder
                    sectionMeta={activeMeta}
                    onOpenKeysHub={() => setKeysDrawerOpen(true)}
                    onOpenPuzzleBoard={() => setPuzzleDrawerOpen(true)}
                    onOpenDiary={() => setDiaryModalOpen(true)}
                  />
                )}
              </m.div>
            </AnimatePresence>
          </main>

          {/* Ambient FX + Hanging Star Fairy Lights + Golden Butterfly + Footer */}
          <BackgroundFX
            onUnlockKey={handleUnlockKey}
            onShowToast={showToast}
            foundKeys={progressState.foundKeys}
            theme={activeTheme}
            overlayFooter={activeSection === 2}
          />

          {/* Global Magic Wand Mode Floating Button */}
          <MagicWandOverlay
            enabled={
              progressState.magicWandUnlocked && progressState.magicWandEnabled
            }
            onShowToast={showToast}
          />

          {/* Safe Global Mood Aura Visual Overlays (from E14) */}
          {activeMoodAura === "volcano" && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-30 border-4 border-orange-500/45 shadow-[inset_0_0_80px_rgba(249,115,22,0.38)]"
            />
          )}
          {activeMoodAura === "natural-glow" && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-30 border-2 border-[#ff7eb3]/40 shadow-[inset_0_0_95px_rgba(255,126,179,0.42)]"
            />
          )}
          {scissorSparks.map((sp) => (
            <m.span
              key={sp.id}
              style={{ left: sp.x, top: sp.y }}
              initial={{ opacity: 1, scale: 0.8, y: 0 }}
              animate={{ opacity: 0, scale: 1.3, y: -22 }}
              transition={{ duration: 0.55 }}
              className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 text-sm font-bold text-[#ffe066]"
            >
              ✂️ Snip!
            </m.span>
          ))}
          {activeMoodAura && activeExploreItemId !== "E14" && (
            <button
              type="button"
              onClick={() => {
                setActiveMoodAura(null);
                showToast("Mood Aura reset! ✨", "info");
              }}
              className="fixed bottom-5 left-4 z-40 cursor-pointer rounded-full border border-[#ff7eb3]/55 bg-[#1b0a22]/90 px-3 py-1.5 text-[11px] font-bold text-[#ffe066] shadow-xl backdrop-blur-md hover:border-[#ffd700]"
            >
              Reset Mood Aura ✕
            </button>
          )}

          {/* Global Toast Notifications */}
          <div className="pointer-events-none fixed bottom-16 left-1/2 z-[9999] flex w-[92%] max-w-md -translate-x-1/2 flex-col items-center gap-2">
            <AnimatePresence>
              {toasts.map((toast) => (
                <m.div
                  key={toast.id}
                  initial={{ opacity: 0, y: 16, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.94 }}
                  className={`pointer-events-auto rounded-2xl border px-4 py-2.5 text-center text-xs font-semibold shadow-2xl backdrop-blur-xl ${
                    toast.tone === "gold"
                      ? "border-[#ffd700]/70 bg-[#29151e]/95 text-[#ffe066]"
                      : toast.tone === "warn"
                        ? "border-[#ff7eb3]/65 bg-[#2d0f22]/95 text-[#ffd1e6]"
                        : toast.tone === "success"
                          ? "border-[#7ef7b8]/60 bg-[#112c20]/95 text-[#a5ffd0]"
                          : "border-white/20 bg-[#1c0c24]/95 text-[#fff0f7]"
                  }`}
                >
                  {toast.message}
                </m.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Drawers & Modals */}
          <KeysHubDrawer
            isOpen={keysDrawerOpen}
            onClose={() => setKeysDrawerOpen(false)}
            foundKeys={progressState.foundKeys}
            creatorMode={progressState.creatorMode}
            onUnlockKey={handleUnlockKey}
            onOpenVault={(vaultId) => setActiveVaultId(vaultId)}
          />

          <VaultModal
            activeVaultId={activeVaultId}
            onClose={() => setActiveVaultId(null)}
            progressState={progressState}
            onUnlockRoyalRewards={handleUnlockRoyalRewards}
            onToggleMagicWand={handleToggleMagicWand}
            onShowToast={showToast}
          />

          <PuzzleBoardDrawer
            isOpen={puzzleDrawerOpen}
            onClose={() => setPuzzleDrawerOpen(false)}
            mainPuzzlePieces={progressState.mainPuzzlePieces}
            explorePuzzlePieces={progressState.explorePuzzlePieces}
            exploreUnlocked={
              progressState.exploreUnlocked ||
              progressState.completedMain.includes(TOTAL_MAIN_SECTIONS)
            }
            creatorMode={progressState.creatorMode}
          />

          <ChoiceDiaryModal
            isOpen={diaryModalOpen}
            onClose={() => setDiaryModalOpen(false)}
            progressState={progressState}
            onImportProgressState={(restored) => {
              setProgressState(restored);
              const savedTarget = restored.lastVisitedSection || 1;
              const target = isTargetAllowed(savedTarget, restored)
                ? savedTarget
                : 1;
              setActiveSection(target);
              setActiveExploreItemId(null);
              pushSectionHash(target, { replace: true });
            }}
            onResetProgress={handleResetProgress}
            onShowToast={showToast}
          />
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}

function UpcomingBatchPlaceholder({
  sectionMeta,
  onOpenKeysHub,
  onOpenPuzzleBoard,
  onOpenDiary,
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <div className="glass-plum rounded-3xl p-6 text-center sm:p-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#ffd700]/40 bg-[#ffd700]/15 text-[#ffe066]">
          <Sparkles className="h-7 w-7" />
        </div>
        <span className="rounded-full bg-[#ff7eb3]/20 px-3 py-1 text-xs font-bold text-[#ffb6d5]">
          {sectionMeta.navLabel}
        </span>
        <h2 className="mt-3 text-xl font-bold text-white sm:text-2xl">
          {sectionMeta.title}
        </h2>
        <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-black/25 p-3 text-xs text-white/75">
          <Lock className="h-4 w-4 text-[#ffe066]" />
          <span>Upcoming content placeholder ✨</span>
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={onOpenKeysHub}
            className="cursor-pointer rounded-xl border border-[#ffd700]/45 bg-[#ffd700]/15 px-4 py-2 text-xs font-semibold text-[#ffe066]"
          >
            🗝️ Keys Hub
          </button>
          <button
            type="button"
            onClick={onOpenPuzzleBoard}
            className="cursor-pointer rounded-xl border border-[#ff7eb3]/45 bg-[#ff7eb3]/15 px-4 py-2 text-xs font-semibold text-[#ffd1e6]"
          >
            🧩 Puzzle Board
          </button>
          <button
            type="button"
            onClick={onOpenDiary}
            className="cursor-pointer rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white"
          >
            📓 Choice Diary
          </button>
        </div>
      </div>
    </div>
  );
}
