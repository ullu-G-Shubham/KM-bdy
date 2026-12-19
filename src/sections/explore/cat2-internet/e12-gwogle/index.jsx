import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Search, Sparkles, ChevronDown, X, CheckCircle2 } from "lucide-react";
import { E12_DATA, buildGwogleResults } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E12Gwogle({ onComplete, onShowToast }) {
  const [queryInput, setQueryInput] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeQuery, setActiveQuery] = useState("");
  const [searchedQueries, setSearchedQueries] = useState([]);
  const [openedPaaIds, setOpenedPaaIds] = useState([]);

  const [didYouMeanOpen, setDidYouMeanOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [cuteCardText, setCuteCardText] = useState("");
  const [completedDone, setCompletedDone] = useState(false);

  const runSearch = (q) => {
    const clean = (q || queryInput).trim() || E12_DATA.suggestions[0];
    triggerHaptic(14);
    setQueryInput(clean);
    setActiveQuery(clean);
    setShowDropdown(false);
    setDidYouMeanOpen(false);
    if (!searchedQueries.includes(clean)) {
      setSearchedQueries((prev) => [...prev, clean]);
    }
    logChoice({
      section: "E12 Gwogle",
      action: "Search Query",
      detail: clean,
    });
  };

  const handleTogglePaa = (id) => {
    triggerHaptic(10);
    setOpenedPaaIds((prev) =>
      prev.includes(id) ? prev : [...prev, id]
    );
  };

  const handleFeelingCute = () => {
    triggerHaptic([18, 30, 18]);
    try {
      confetti({
        particleCount: 70,
        spread: 75,
        origin: { y: 0.6 },
        colors: ["#ff7eb3", "#ffd700", "#38bdf8"],
      });
    } catch {
      // Ignore
    }
    const randomLine =
      E12_DATA.cuteCompliments[
        Math.floor(Math.random() * E12_DATA.cuteCompliments.length)
      ];
    setCuteCardText(randomLine);
    logChoice({
      section: "E12 Gwogle",
      action: "Feeling Cute",
      detail: randomLine,
    });
  };

  const canComplete =
    searchedQueries.length >= 2 && openedPaaIds.length >= 2;

  const handleFinishSession = () => {
    triggerHaptic([18, 30, 18]);
    setCompletedDone(true);
    onShowToast?.("🔍 Gwogle Session Saved to Choice Diary! ✨", "gold");
    onComplete?.(`Searched ${searchedQueries.length} queries on Gwogle`);
  };

  const results = activeQuery ? buildGwogleResults(activeQuery) : [];
  const filteredSuggestions = E12_DATA.suggestions.filter((s) =>
    s.toLowerCase().includes(queryInput.trim().toLowerCase())
  );
  const visibleSuggestions =
    filteredSuggestions.length > 0 ? filteredSuggestions : E12_DATA.suggestions;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Gwogle Search Box Header */}
      <div className="glass-plum relative z-20 rounded-3xl p-5 sm:p-7">
        <div className="text-center">
          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            <span className="text-[#38bdf8]">G</span>
            <span className="text-[#ff7eb3]">w</span>
            <span className="text-[#ffe066]">o</span>
            <span className="text-[#38bdf8]">g</span>
            <span className="text-[#7ef7b8]">l</span>
            <span className="text-[#ff7eb3]">e</span>
          </h2>
          <p className="mt-1 text-[11px] text-[#bae6fd]/80">
            Universe&apos;s #1 Khushi-Powered Search Engine ✨
          </p>
        </div>

        {/* Search Input + Autocomplete */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(queryInput);
          }}
          className="relative mx-auto mt-5 max-w-xl"
        >
          <div className="flex items-center gap-2 rounded-full border border-[#38bdf8]/45 bg-[#0c0617] px-4 py-2.5 shadow-inner focus-within:border-[#ff7eb3]">
            <Search className="h-4 w-4 shrink-0 text-[#7dd3fc]" />
            <input
              type="text"
              value={queryInput}
              onFocus={() => setShowDropdown(true)}
              onChange={(e) => {
                setQueryInput(e.target.value);
                setShowDropdown(true);
              }}
              placeholder="Kuch bhi search karo (ya suggestion chuno)..."
              className="w-full bg-transparent text-xs text-white placeholder:text-white/40 focus:outline-none sm:text-sm"
            />
            {queryInput && (
              <button
                type="button"
                onClick={() => {
                  setQueryInput("");
                  setShowDropdown(true);
                }}
                className="cursor-pointer text-white/50 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {showDropdown && (
            <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-[#38bdf8]/35 bg-[#120820]/98 shadow-2xl backdrop-blur-xl">
              {visibleSuggestions.map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => runSearch(sug)}
                  className="flex w-full cursor-pointer items-center gap-2.5 border-b border-white/5 px-4 py-2.5 text-left text-xs text-[#ffe9f4] hover:bg-white/10"
                >
                  <Search className="h-3.5 w-3.5 shrink-0 text-[#ff7eb3]" />
                  <span>{sug}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowDropdown(false)}
                className="w-full cursor-pointer bg-black/30 py-1.5 text-center text-[10px] text-white/55"
              >
                Close suggestions ▲
              </button>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="submit"
              className="cursor-pointer rounded-full border border-[#38bdf8]/50 bg-[#38bdf8]/15 px-5 py-2 text-xs font-bold text-[#bae6fd] hover:bg-[#38bdf8]/25"
            >
              Gwogle Search
            </button>
            <button
              type="button"
              onClick={handleFeelingCute}
              className="cursor-pointer rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-5 py-2 text-xs font-bold text-[#17061b] shadow-md"
            >
              I&apos;m Feeling Cute ✨
            </button>
          </div>
        </form>

        {/* Tareefon Ki Machine Card */}
        <AnimatePresence>
          {cuteCardText && (
            <m.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mx-auto mt-4 max-w-lg rounded-2xl border border-[#ffd700]/55 bg-gradient-to-r from-[#2c1229] to-[#231a12] p-3.5 text-center text-xs font-semibold text-[#ffe066]"
            >
              💖 {cuteCardText}
            </m.div>
          )}
        </AnimatePresence>

        {/* Progress strip */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-[11px] text-[#ffb6d5]">
          <span>Searches: {searchedQueries.length}/2 min</span>
          <span>•</span>
          <span>People Also Ask opened: {openedPaaIds.length}/2 min</span>
        </div>
      </div>

      {/* Results View */}
      {activeQuery && (
        <div className="space-y-4">
          <div className="px-2 text-xs text-white/65">
            <p>{E12_DATA.statsText}</p>
            <p className="mt-1">
              Did you mean:{" "}
              <button
                type="button"
                onClick={() => setDidYouMeanOpen((o) => !o)}
                className="cursor-pointer font-bold italic text-[#ff7eb3] underline"
              >
                {E12_DATA.didYouMeanText}
              </button>
            </p>
          </div>

          {didYouMeanOpen && (
            <m.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-plum rounded-2xl border-[#ffd700]/50 p-4 text-center text-xs font-bold text-[#ffe066]"
            >
              {E12_DATA.didYouMeanCard}
            </m.div>
          )}

          {/* 4 Result Cards */}
          <div className="space-y-3">
            {results.map((res) => (
              <button
                key={res.id}
                type="button"
                onClick={() => setSelectedArticle(res)}
                className="glass-plum block w-full cursor-pointer rounded-2xl p-4 text-left hover:border-[#38bdf8]/60"
              >
                <p className="truncate font-mono text-[10px] text-[#7dd3fc]">
                  {res.url}
                </p>
                <h3 className="mt-1 text-sm font-bold text-[#ff9ec7] hover:underline sm:text-base">
                  {res.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#ffe9f4]/80">
                  {res.snippet}
                </p>
              </button>
            ))}
          </div>

          {/* People Also Ask Accordion */}
          <div className="glass-plum rounded-3xl p-4 sm:p-5">
            <h3 className="mb-3 text-sm font-bold text-[#ffe066]">
              People Also Ask
            </h3>
            <div className="space-y-2">
              {E12_DATA.peopleAlsoAsk.map((paa) => {
                const isOpen = openedPaaIds.includes(paa.id);
                return (
                  <div
                    key={paa.id}
                    className="rounded-2xl border border-white/10 bg-black/30"
                  >
                    <button
                      type="button"
                      onClick={() => handleTogglePaa(paa.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-3 text-left text-xs font-semibold text-white"
                    >
                      <span>{paa.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 ${
                          isOpen ? "rotate-180 text-[#ff7eb3]" : "text-white/50"
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-white/10 px-4 py-3 text-xs leading-relaxed text-[#ffe066]">
                        {paa.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Featured Card */}
          <div className="rounded-3xl border border-[#ffd700]/55 bg-gradient-to-r from-[#281129] to-[#231910] p-5 text-center">
            <p className="text-sm font-bold text-[#ffe066] sm:text-base">
              {E12_DATA.bottomCard}
            </p>

            {canComplete && !completedDone && (
              <button
                type="button"
                onClick={handleFinishSession}
                className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-6 py-2.5 text-xs font-bold text-[#17061b] shadow-lg"
              >
                <Sparkles className="h-3.5 w-3.5" /> Complete Gwogle Session ✨
              </button>
            )}
            {completedDone && (
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#7ef7b8]">
                <CheckCircle2 className="h-4 w-4" /> Completed!
              </p>
            )}
          </div>
        </div>
      )}

      {/* Mini Article Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedArticle(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <m.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="glass-plum relative z-10 max-w-md rounded-3xl p-6"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-bold text-[#ffe066]">
                  {selectedArticle.title}
                </h4>
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  className="cursor-pointer rounded-full p-1 text-white/70 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-[#ffe9f4]">
                {selectedArticle.modalBody}
              </p>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
