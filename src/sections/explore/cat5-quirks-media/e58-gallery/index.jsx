import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { Heart, Play, X, CheckCircle2, Sparkles } from "lucide-react";
import { E58_DATA } from "./data";
import {
  checkOptionalMediaExists,
  getExpectedPublicPath,
  getMediaUrl,
} from "../../../../utils/mediaHelper";
import { audioEngine } from "../../../../engine/audioEngine";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

const LIKES_STORAGE_KEY = "khushi_e58_gallery_likes_v1";

function loadSavedLikes() {
  try {
    const raw = window.localStorage.getItem(LIKES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function E58Gallery({ onComplete, onShowToast }) {
  const [activeTab, setActiveTab] = useState(E58_DATA.tabs[0].id);
  const [visitedTabs, setVisitedTabs] = useState([E58_DATA.tabs[0].id]);
  const [viewedIds, setViewedIds] = useState([]);
  const [likedIds, setLikedIds] = useState(() => loadSavedLikes());
  const [lightboxItem, setLightboxItem] = useState(null);
  const [existsMap, setExistsMap] = useState({});
  const [simulatingVideo, setSimulatingVideo] = useState(false);
  const [vaultClosedDone, setVaultClosedDone] = useState(false);

  const isVideoPausedRef = useRef(false);

  const pauseBgForVideo = () => {
    if (!isVideoPausedRef.current) {
      isVideoPausedRef.current = true;
      audioEngine.pauseForVoice();
    }
  };

  const resumeBgAfterVideo = () => {
    if (isVideoPausedRef.current) {
      isVideoPausedRef.current = false;
      audioEngine.resumeAfterVoice();
    }
  };

  useEffect(() => {
    let mounted = true;
    E58_DATA.items.forEach((item) => {
      checkOptionalMediaExists(item.mediaPath).then((ok) => {
        if (mounted) {
          setExistsMap((prev) => ({ ...prev, [item.id]: ok }));
        }
      });
    });
    return () => {
      mounted = false;
      if (isVideoPausedRef.current) {
        isVideoPausedRef.current = false;
        audioEngine.resumeAfterVoice();
      }
    };
  }, []);

  const toggleLike = (item) => {
    triggerHaptic(14);
    const exists = likedIds.includes(item.id);
    const next = exists
      ? likedIds.filter((id) => id !== item.id)
      : [...likedIds, item.id];
    setLikedIds(next);
    try {
      window.localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
    if (!exists) {
      logChoice({
        section: "E45 Gallery",
        action: "Vault Item Liked",
        detail: item.title,
      });
      onShowToast?.(`❤️ Liked: ${item.title}`, "gold");
    }
  };

  const handleOpenItem = (item) => {
    triggerHaptic(12);
    setSimulatingVideo(false);
    setLightboxItem(item);
    setViewedIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
  };

  const handleCloseLightbox = () => {
    setLightboxItem(null);
    setSimulatingVideo(false);
    resumeBgAfterVideo();
  };

  const engagedCount = Array.from(new Set([...viewedIds, ...likedIds])).length;
  const readyToFinish = visitedTabs.length >= 2 && engagedCount >= 2;

  const handleCloseMediaVault = () => {
    triggerHaptic([16, 30, 16]);
    setVaultClosedDone(true);
    const likedTitles = E58_DATA.items
      .filter((it) => likedIds.includes(it.id))
      .map((it) => it.title);
    const summary = likedTitles.length
      ? `Liked: ${likedTitles.join(", ")}`
      : `Explored ${visitedTabs.length} tabs & viewed ${viewedIds.length} highlights`;
    logChoice({
      section: "E45 Gallery",
      action: "Media Vault Completed",
      detail: summary,
    });
    onShowToast?.("🎞️ Media Vault Archived!", "gold");
    onComplete?.(summary);
  };

  const tabItems = E58_DATA.items.filter((it) => it.tab === activeTab);

  return (
    <div className="mx-auto max-w-3xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-6">
        <h2 className="font-cursive text-3xl text-[#fde047] sm:text-4xl">
          {E58_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E58_DATA.subtitle}
        </p>

        {/* 4 Filter Tabs */}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {E58_DATA.tabs.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  setActiveTab(tab.id);
                  setVisitedTabs((prev) =>
                    prev.includes(tab.id) ? prev : [...prev, tab.id]
                  );
                }}
                className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-bold ${
                  active
                    ? "border-[#fde047] bg-[#fde047] text-[#17061b]"
                    : "border-white/15 bg-white/8 text-white hover:bg-white/15"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Media Grid */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {tabItems.map((item) => {
            const liked = likedIds.includes(item.id);
            const hasMedia = existsMap[item.id];
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-[#fde047]/30 bg-[#12061c]/90 text-left shadow-xl"
              >
                <div
                  onClick={() => handleOpenItem(item)}
                  className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden bg-gradient-to-br from-[#281031] via-[#15071f] to-[#2e1e0f]"
                >
                  {hasMedia ? (
                    item.type === "video" ? (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-black/50 text-[#fde047]">
                        <Play className="h-10 w-10" />
                        <span className="mt-1 text-xs font-bold">
                          Tap to Play Video
                        </span>
                      </div>
                    ) : (
                      <img
                        src={getMediaUrl(item.mediaPath)}
                        alt={item.title}
                        loading="lazy"
                        onError={() =>
                          setExistsMap((prev) => ({ ...prev, [item.id]: false }))
                        }
                        className="h-full w-full object-cover"
                      />
                    )
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
                      <span className="text-3xl">
                        {item.type === "video" ? "🎬" : "✨"}
                      </span>
                      <p className="mt-1.5 text-xs font-bold text-[#fde047]">
                        {item.type === "video"
                          ? "Video Slot Ready (Tap Preview)"
                          : "Photo Slot Ready"}
                      </p>
                      <p className="mt-1 max-w-[230px] break-all rounded bg-black/45 px-2 py-0.5 font-mono text-[10px] text-[#ffd7eb]/80">
                        {getExpectedPublicPath(item.mediaPath)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 p-3.5">
                  <div>
                    <p className="text-xs font-extrabold text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#ffd7eb]/75 line-clamp-1">
                      {item.caption}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleLike(item)}
                    className={`cursor-pointer rounded-full border p-2 ${
                      liked
                        ? "border-rose-400 bg-rose-500/25 text-rose-300"
                        : "border-white/15 bg-white/8 text-white/70"
                    }`}
                    aria-label="Like item"
                  >
                    <Heart className={`h-4 w-4 ${liked ? "fill-rose-400" : ""}`} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Vault Completion Controls */}
        <div className="mt-5 space-y-2">
          <p className="text-[11px] text-[#ffd7eb]/80">
            Tabs Explored: {visitedTabs.length}/2 • Liked/Viewed Highlights:{" "}
            {engagedCount}/2
          </p>
          {readyToFinish && (
            <m.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleCloseMediaVault}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#f472b6] to-[#fde047] px-6 py-2.5 text-xs font-extrabold text-[#17061b] shadow-lg"
            >
              <Sparkles className="h-4 w-4" /> Close Media Vault ✨
            </m.button>
          )}
          {vaultClosedDone && (
            <p className="flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
              <CheckCircle2 className="h-4 w-4" /> Media Vault Completed!
            </p>
          )}
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <m.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="glass-plum relative w-full max-w-lg rounded-3xl p-5 text-center"
            >
              <button
                type="button"
                onClick={handleCloseLightbox}
                className="absolute right-4 top-4 cursor-pointer rounded-full border border-white/20 bg-white/10 p-1.5 text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <h3 className="pr-8 text-base font-extrabold text-[#fde047]">
                {lightboxItem.title}
              </h3>

              <div className="mt-4 overflow-hidden rounded-2xl border border-[#fde047]/35 bg-[#0e0516]">
                {lightboxItem.type === "video" ? (
                  existsMap[lightboxItem.id] ? (
                    <video
                      src={getMediaUrl(lightboxItem.mediaPath)}
                      controls
                      onPlay={pauseBgForVideo}
                      onPause={resumeBgAfterVideo}
                      onEnded={resumeBgAfterVideo}
                      className="max-h-[320px] w-full"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6">
                      <span className="text-4xl">🎬</span>
                      <p className="mt-2 text-xs text-[#ffd7eb]">
                        Expected path:{" "}
                        <span className="font-mono text-[#fde047]">
                          {getExpectedPublicPath(lightboxItem.mediaPath)}
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSimulatingVideo(true);
                          pauseBgForVideo();
                          onShowToast?.(
                            "🎬 Simulating reel preview (BG song paused smoothly)!",
                            "gold"
                          );
                        }}
                        className="mt-4 cursor-pointer rounded-full bg-gradient-to-r from-[#f472b6] to-[#fde047] px-4 py-2 text-xs font-extrabold text-[#17061b]"
                      >
                        {simulatingVideo
                          ? "✨ Playing Reel Preview..."
                          : "Simulate Preview ✨"}
                      </button>
                    </div>
                  )
                ) : existsMap[lightboxItem.id] ? (
                  <img
                    src={getMediaUrl(lightboxItem.mediaPath)}
                    alt={lightboxItem.title}
                    className="max-h-[340px] w-full object-contain"
                  />
                ) : (
                  <div className="p-8">
                    <span className="text-5xl">🖼️</span>
                    <p className="mt-2 text-xs font-bold text-[#fde047]">
                      Photo Slot Ready
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#ffd7eb]/80">
                      {getExpectedPublicPath(lightboxItem.mediaPath)}
                    </p>
                  </div>
                )}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#fff2f9]">
                {lightboxItem.caption}
              </p>

              <div className="mt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleLike(lightboxItem)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold ${
                    likedIds.includes(lightboxItem.id)
                      ? "border-rose-400 bg-rose-500/25 text-rose-200"
                      : "border-white/20 bg-white/10 text-white"
                  }`}
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      likedIds.includes(lightboxItem.id) ? "fill-rose-400" : ""
                    }`}
                  />
                  {likedIds.includes(lightboxItem.id) ? "Liked ❤️" : "Like ❤️"}
                </button>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
