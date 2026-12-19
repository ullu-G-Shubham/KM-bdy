import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { Heart, X, CheckCircle2 } from "lucide-react";
import { E64_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E64OpenWhen({ onComplete, onShowToast }) {
  const [openedIds, setOpenedIds] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [favouriteId, setFavouriteId] = useState(null);
  const [completedSent, setCompletedSent] = useState(false);

  const handleOpenScroll = (note) => {
    triggerHaptic(14);
    setActiveNote(note);
    if (!openedIds.includes(note.id)) {
      const next = [...openedIds, note.id];
      setOpenedIds(next);

      if (next.length >= 3 && !completedSent) {
        setCompletedSent(true);
        logChoice({
          section: "E49 Open When",
          action: "Open When Notes Read",
          detail: `Opened ${next.length}/5 notes | Latest: ${note.label}`,
        });
        onShowToast?.("🍯 Open When Jar Completed!", "gold");
        onComplete?.(`Read ${next.length} Open When secret scrolls`);
      }
    }
  };

  const handleMarkFavourite = (note) => {
    triggerHaptic([14, 24]);
    setFavouriteId(note.id);
    logChoice({
      section: "E49 Open When",
      action: "Favourite Scroll Marked",
      detail: note.label,
    });
    onShowToast?.(`💛 Favourite marked: ${note.label}`, "gold");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="glass-plum rounded-3xl p-5 sm:p-7">
        <h2 className="font-cursive text-3xl text-[#ffe066] sm:text-4xl">
          {E64_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E64_DATA.subtitle}
        </p>

        {/* Glass Apothecary Jar Frame */}
        <div className="mx-auto mt-5 max-w-md rounded-t-[70px] rounded-b-[42px] border-2 border-[#ffe066]/50 bg-gradient-to-b from-[#2b1514]/80 via-[#1b0c12]/90 to-[#12070b] p-5 shadow-[inset_0_0_40px_rgba(255,224,102,0.12)]">
          {/* Jar Cork Lid */}
          <div className="mx-auto mb-5 h-5 w-32 rounded-t-xl border border-amber-200/40 bg-gradient-to-b from-[#9a6328] to-[#5e3811]" />

          <p className="mb-3 text-[11px] font-bold text-[#ffe066]">
            Scrolls Opened: {openedIds.length} / 5 (Min 3)
          </p>

          <div className="space-y-2.5">
            {E64_DATA.notes.map((note, idx) => {
              const opened = openedIds.includes(note.id);
              const isFav = favouriteId === note.id;
              return (
                <m.button
                  key={note.id}
                  type="button"
                  animate={{ y: [0, idx % 2 === 0 ? -3 : 3, 0] }}
                  transition={{
                    duration: 2.6 + idx * 0.25,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleOpenScroll(note)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-left text-xs font-bold ${note.color}`}
                >
                  <span>
                    {note.emoji} {note.label}
                  </span>
                  <span className="text-[11px]">
                    {isFav ? "💛 Fav" : opened ? "✓ Read" : "📜 Open"}
                  </span>
                </m.button>
              );
            })}
          </div>
        </div>

        {completedSent && (
          <p className="mt-4 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> Open When Jar Completed!
          </p>
        )}
      </div>

      {/* Unrolled Letter Modal */}
      <AnimatePresence>
        {activeNote && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <m.div
              initial={{ scale: 0.92, y: 12, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="relative w-full max-w-md rounded-3xl border-2 border-[#ffe066] bg-[#fffaf0] p-6 text-center text-[#2c1522] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveNote(null)}
                className="absolute right-4 top-4 cursor-pointer rounded-full bg-black/10 p-1.5 text-[#2c1522]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="text-4xl">{activeNote.emoji}</div>
              <h3 className="mt-2 text-sm font-extrabold uppercase tracking-wide text-[#8c2d56]">
                {activeNote.label}
              </h3>
              <p className="mt-3 text-sm font-medium leading-relaxed text-[#2c1522]">
                "{activeNote.message}"
              </p>

              <div className="mt-5 flex justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleMarkFavourite(activeNote)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${
                    favouriteId === activeNote.id
                      ? "bg-[#b91c5c] text-white"
                      : "bg-[#f3e5cc] text-[#4c1d32]"
                  }`}
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      favouriteId === activeNote.id ? "fill-white" : ""
                    }`}
                  />
                  {favouriteId === activeNote.id
                    ? "💛 Marked Favourite"
                    : "💛 Mark Favourite"}
                </button>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
