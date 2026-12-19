import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { Lock, CheckCircle2, Sparkles } from "lucide-react";
import { E13_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E13Khushipedia({ onComplete, onShowToast }) {
  const [tab, setTab] = useState("article"); // "article" | "edit" | "history" | "talk"
  const [verifiedCitations, setVerifiedCitations] = useState([]);
  const [activeCitationKey, setActiveCitationKey] = useState(null);

  const [articleBio, setArticleBio] = useState(E13_DATA.initialArticleBio);
  const [draftBio, setDraftBio] = useState(E13_DATA.initialArticleBio);
  const [editRound, setEditRound] = useState(0); // 0..3
  const [historyLog, setHistoryLog] = useState([
    "Initial revision created by @UlluJi (Verified Truth ✨)",
  ]);
  const [talkVisited, setTalkVisited] = useState(false);
  const [completedSent, setCompletedSent] = useState(false);

  const editWarWon = editRound >= 3;

  const checkCompletion = (cits, won, talked) => {
    if (cits.length >= 3 && won && talked && !completedSent) {
      setCompletedSent(true);
      onShowToast?.("📖 KhushiPedia Masterpiece Completed! ✨", "gold");
      onComplete?.(
        `Verified ${cits.length}/5 citations & won 3-round Edit War`
      );
    }
  };

  const handleCitationClick = (key) => {
    triggerHaptic(12);
    setActiveCitationKey((prev) => (prev === key ? null : key));
    if (!verifiedCitations.includes(key)) {
      const next = [...verifiedCitations, key];
      setVerifiedCitations(next);
      logChoice({
        section: "E13 KhushiPedia",
        action: "Citation Verified",
        detail: key,
      });
      checkCompletion(next, editWarWon, talkVisited);
    }
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (editWarWon) return;
    triggerHaptic(16);
    const nextRound = editRound + 1;
    setEditRound(nextRound);
    const msg = E13_DATA.editWarResponses[nextRound - 1];
    setHistoryLog((prev) => [
      `Round ${nextRound}: ${msg} (Edit: "${draftBio.slice(0, 48)}...")`,
      ...prev,
    ]);

    if (nextRound < 3) {
      onShowToast?.(msg, "warn");
    } else {
      setArticleBio(draftBio.trim() || E13_DATA.initialArticleBio);
      onShowToast?.(msg, "gold");
      logChoice({
        section: "E13 KhushiPedia",
        action: "Edit War Won",
        detail: draftBio.trim(),
      });
      setTab("article");
      checkCompletion(verifiedCitations, true, talkVisited);
    }
  };

  const handleTabSwitch = (nextTab) => {
    if (nextTab === "talk" && !editWarWon) {
      onShowToast?.(
        "Pehle Edit ✏️ tab me 3-round Edit War jeet kar dikhao! 😜🔒",
        "warn"
      );
      return;
    }
    setTab(nextTab);
    if (nextTab === "talk") {
      setTalkVisited(true);
      checkCompletion(verifiedCitations, editWarWon, true);
    }
  };

  const CitationBadge = ({ cKey }) => {
    const done = verifiedCitations.includes(cKey);
    return (
      <button
        type="button"
        onClick={() => handleCitationClick(cKey)}
        className={`mx-1 inline-block cursor-pointer rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
          done
            ? "bg-[#7ef7b8]/20 text-[#7ef7b8]"
            : "bg-[#38bdf8]/20 text-[#7dd3fc] hover:bg-[#38bdf8]/35"
        }`}
      >
        [citation needed]
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="glass-plum overflow-hidden rounded-3xl">
        {/* Top Wikipedia Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-black/30 px-4 py-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "article", label: "Article" },
              { id: "edit", label: `Edit ✏️ (${editRound}/3)` },
              { id: "history", label: `History (${historyLog.length})` },
              { id: "talk", label: "Talk 💬", locked: !editWarWon },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleTabSwitch(t.id)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  tab === t.id
                    ? "bg-[#38bdf8] text-[#08101c]"
                    : "bg-white/8 text-white/80 hover:bg-white/15"
                }`}
              >
                {t.locked && <Lock className="h-3 w-3 text-[#ffe066]" />}
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          <span className="text-[11px] font-bold text-[#ffe066]">
            Citations: {verifiedCitations.length}/5 Verified
          </span>
        </div>

        <div className="p-5 sm:p-7">
          {tab === "article" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Article Text */}
              <div className="space-y-4 lg:col-span-7">
                <div className="border-b border-white/15 pb-2">
                  <h2 className="font-serif text-3xl font-bold text-white">
                    {E13_DATA.title}
                  </h2>
                  <p className="text-[11px] italic text-white/60">
                    {E13_DATA.tagline}
                  </p>
                </div>

                {editWarWon && (
                  <div className="rounded-xl border border-[#ffd700]/45 bg-[#ffd700]/12 px-3 py-2 text-xs font-semibold text-[#ffe066]">
                    👑 Page locked in Khushi Ji&apos;s favor — Talk 💬 tab unlocked!
                  </div>
                )}

                <p className="text-xs leading-relaxed text-[#ffe9f4] sm:text-sm">
                  {articleBio}
                </p>

                <AnimatePresence>
                  {activeCitationKey && (
                    <m.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="rounded-2xl border border-[#ffd700]/45 bg-black/45 p-3.5 text-xs text-[#ffe066]"
                    >
                      {E13_DATA.citations[activeCitationKey]}
                    </m.div>
                  )}
                </AnimatePresence>

                <div className="space-y-2.5 text-xs leading-relaxed text-white/85 sm:text-sm">
                  <h3 className="border-b border-white/10 pb-1 text-sm font-bold text-[#ff9ec7]">
                    Legendary Life Moments
                  </h3>
                  <p>
                    1. Bachpan me iron rod haath par lagne ke baad bhi bina roye
                    khadi rahi
                    <CitationBadge cKey="c1" /> aur ped se khelte waqt Royal
                    Free Spa Pond discovery bhi ki
                    <CitationBadge cKey="c2" />.
                  </p>
                  <p>
                    2. Unka scale se naapa hua bada haath aur madad karne ka
                    golden dil famous hai
                    <CitationBadge cKey="c3" />, saath hi phone ke 99.9%
                    important meme archives
                    <CitationBadge cKey="c4" /> aur Bandar Sena ke hilarious
                    tuition kisse
                    <CitationBadge cKey="c5" />.
                  </p>
                </div>
              </div>

              {/* Right/Top Wikipedia Infobox */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#38bdf8]/35 bg-[#0c081a] p-4">
                  <div className="mb-3 rounded-xl bg-[#38bdf8]/15 py-2 text-center text-sm font-bold text-[#bae6fd]">
                    Khushi Ji (Infobox)
                  </div>
                  <div className="space-y-2 text-xs">
                    {E13_DATA.infobox.map((row) => (
                      <div
                        key={row.label}
                        className="border-b border-white/10 pb-2 last:border-b-0 last:pb-0"
                      >
                        <p className="font-bold text-[#ffe066]">{row.label}</p>
                        <p className="text-white/85">{row.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "edit" && (
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <p className="text-xs text-[#ffb6d5]">
                Article ko apni marzi se edit karo aur &ldquo;Save
                Changes&rdquo; dabao (3-round Edit War against @UlluJi!):
              </p>
              <textarea
                rows={5}
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                disabled={editWarWon}
                className="w-full rounded-2xl border border-[#38bdf8]/40 bg-[#0b0616] p-4 text-sm text-white focus:border-[#ff7eb3] focus:outline-none"
              />
              {!editWarWon ? (
                <button
                  type="submit"
                  className="cursor-pointer rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-5 py-2.5 text-xs font-bold text-[#17061b]"
                >
                  Save Changes (Round {editRound + 1}/3)
                </button>
              ) : (
                <p className="text-xs font-bold text-[#7ef7b8]">
                  👑 Aap jeet gayi! Aapka edit Article par live hai aur Talk 💬
                  tab khul chuka hai!
                </p>
              )}
            </form>
          )}

          {tab === "history" && (
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[#ffe066]">
                Revision History Log:
              </p>
              {historyLog.map((entry, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/10 bg-black/35 p-3 font-mono text-[11px] text-[#ffe9f4]"
                >
                  {entry}
                </div>
              ))}
            </div>
          )}

          {tab === "talk" && (
            <div className="rounded-2xl border border-[#ffd700]/45 bg-gradient-to-br from-[#281129] to-[#1a130c] p-5">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ffe066]">
                <Sparkles className="h-4 w-4" /> Hidden Talk Note from @UlluJi
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#fff5fb]">
                {E13_DATA.talkNote}
              </p>
            </div>
          )}

          {completedSent && (
            <p className="mt-5 flex items-center justify-center gap-1.5 text-xs font-bold text-[#7ef7b8]">
              <CheckCircle2 className="h-4 w-4" /> KhushiPedia Completed!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
