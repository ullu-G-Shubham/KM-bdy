import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { Newspaper, CheckCircle2 } from "lucide-react";
import { E10_DATA } from "./data";
import { SmartMediaImage } from "../../../../utils/mediaHelper";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E10News({ onComplete, onUnlockKey, onShowToast }) {
  const [readIds, setReadIds] = useState([]);
  const [activeStory, setActiveStory] = useState(E10_DATA.stories[0]);
  const [reaction, setReaction] = useState("");
  const [hasPhoto, setHasPhoto] = useState(true);

  const handleSelectStory = (story) => {
    triggerHaptic(12);
    setActiveStory(story);
    if (!readIds.includes(story.id)) {
      setReadIds((prev) => [...prev, story.id]);
    }
  };

  const allRead = readIds.length === E10_DATA.stories.length;

  const handleReaction = (rx) => {
    triggerHaptic(16);
    setReaction(rx);
    logChoice({
      section: "E10 News",
      action: "Newspaper Reaction",
      detail: rx,
    });
    onComplete?.(`Read all 4 Khushi Times stories • Reaction: ${rx}`);
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="rounded-3xl border-2 border-[#d6b370]/55 bg-[#1b140e] p-5 text-[#f7ecd5] shadow-2xl sm:p-7">
        {/* Masthead */}
        <div className="border-b-2 border-[#d6b370]/45 pb-3 text-center">
          <p className="font-serif text-3xl font-extrabold tracking-widest text-[#f6d992] sm:text-5xl">
            {E10_DATA.masthead}
          </p>
          <p className="mt-1 text-[11px] font-medium tracking-wide text-[#e5c98e]/85">
            {E10_DATA.subhead}
          </p>
        </div>

        {/* Read Progress */}
        <div className="mt-3 flex items-center justify-between text-xs text-[#f6d992]">
          <span>
            <Newspaper className="mr-1 inline h-3.5 w-3.5" /> Read All 4 Stories:{" "}
            {readIds.length}/4
          </span>
          <span className="font-mono text-[10px] opacity-75">
            EDITION #2026
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Headlines Column */}
          <div className="space-y-2.5 lg:col-span-6">
            {E10_DATA.stories.map((st) => {
              const isRead = readIds.includes(st.id);
              const isSelected = activeStory?.id === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSelectStory(st)}
                  className={`w-full cursor-pointer rounded-2xl border p-3.5 text-left ${
                    isSelected
                      ? "border-[#f6d992] bg-[#2c2116]"
                      : "border-[#d6b370]/25 bg-[#140f0a] hover:border-[#f6d992]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#f6d992]/20 px-2 py-0.5 font-mono text-[10px] font-bold text-[#f6d992]">
                      {st.tag}
                    </span>
                    {isRead && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#7ef7b8]" />
                    )}
                  </div>
                  <p className="mt-1.5 text-xs font-bold leading-snug text-[#fff6e3] sm:text-sm">
                    {st.headline}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Clipping + Optional Vintage Photo */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#d6b370]/35 bg-[#120d09] p-4 lg:col-span-6">
            <div>
              {hasPhoto && (
                <div className="mb-3 overflow-hidden rounded-xl border border-[#d6b370]/30">
                  <SmartMediaImage
                    relativePath={E10_DATA.photoPath}
                    alt="The Khushi Times Vintage Archive"
                    required={false}
                    onLoadError={() => setHasPhoto(false)}
                    className="max-h-44 w-full object-cover sepia-[0.35]"
                  />
                </div>
              )}

              {activeStory && (
                <AnimatePresence mode="wait">
                  <m.div
                    key={activeStory.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <span className="font-mono text-[10px] font-bold text-[#ff9ec7]">
                      {activeStory.tag} ARCHIVE
                    </span>
                    <h4 className="mt-1 text-sm font-bold leading-snug text-[#f6d992] sm:text-base">
                      {activeStory.headline}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-[#f7ecd5]/90 sm:text-sm">
                      {activeStory.body}
                    </p>
                  </m.div>
                </AnimatePresence>
              )}
            </div>

            {/* Bottom Barcode Stamp + Hidden Key #16 (Gol Chashma 👓) */}
            <div className="mt-5 flex items-center justify-between border-t border-[#d6b370]/25 pt-3 text-[10px] text-[#e5c98e]/70">
              <span>|||| || |||| ||| KHUSHI-PRESS</span>
              <m.button
                type="button"
                whileTap={{ scale: 1.3 }}
                onClick={() => {
                  onShowToast?.(
                    "Akhbaar ke kone me bada gol chashma mil gaya! 👓🗝️",
                    "gold"
                  );
                  onUnlockKey?.("key-16");
                }}
                className="cursor-pointer rounded-full border border-[#f6d992]/35 bg-[#f6d992]/10 px-2 py-0.5 text-sm shadow-[0_0_12px_rgba(246,217,146,0.3)]"
                title="Inspect Edition Stamp"
              >
                👓
              </m.button>
            </div>
          </div>
        </div>

        {/* Reporter Reaction once all 4 stories read */}
        {allRead && (
          <div className="mt-5 rounded-2xl border border-[#f6d992]/40 bg-[#251b12] p-4 text-center">
            <p className="text-xs font-bold text-[#f6d992]">
              All 4 Headlines Read! Choose Reporter Reaction:
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {E10_DATA.reporterReactions.map((rx) => (
                <button
                  key={rx}
                  type="button"
                  onClick={() => handleReaction(rx)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                    reaction === rx
                      ? "border-[#7ef7b8] bg-[#143528] text-[#a5ffd0]"
                      : "border-[#f6d992]/45 bg-black/30 text-[#fff6e3] hover:bg-black/50"
                  }`}
                >
                  {rx}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
