import { useState } from "react";
import { Copy, Check, Sparkles, CheckCircle2 } from "lucide-react";
import { E07_DATA, expandToRamayana } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E07Translator({ onComplete, onShowToast }) {
  const [inputText, setInputText] = useState(E07_DATA.presets[0]);
  const [intensity, setIntensity] = useState(6);
  const [triedCount, setTriedCount] = useState(1);
  const [triedSet, setTriedSet] = useState([E07_DATA.presets[0]]);
  const [copied, setCopied] = useState(false);
  const [completedSent, setCompletedSent] = useState(false);

  const outputText = expandToRamayana(inputText, intensity);

  const markTried = (phrase) => {
    const clean = phrase.trim();
    if (!clean) return;
    if (!triedSet.includes(clean)) {
      const next = [...triedSet, clean];
      setTriedSet(next);
      setTriedCount(next.length);
      logChoice({
        section: "E07 Translator",
        action: "Translated Phrase",
        detail: `"${clean}" (${intensity}x)`,
      });
      if (next.length >= 3 && !completedSent) {
        setCompletedSent(true);
        onShowToast?.("📜 2-Din Ki Ramayana Mastered! ✨", "gold");
        onComplete?.(`Tried ${next.length} Ramayana translations`);
      }
    }
  };

  const handlePresetClick = (preset) => {
    triggerHaptic(12);
    setInputText(preset);
    markTried(preset);
  };

  const handleCustomTranslate = (e) => {
    e.preventDefault();
    triggerHaptic(15);
    markTried(inputText);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
      onShowToast?.("📋 Ramayana copied!", "success");
    } catch {
      onShowToast?.("Copy blocked on this browser", "warn");
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="glass-plum rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[#ffe066]">
            🔄 &ldquo;2-Din Ki Ramayana&rdquo; Story Expander
          </h3>
          <span className="rounded-full border border-[#ff7eb3]/40 bg-[#ff7eb3]/15 px-3 py-1 text-xs font-bold text-[#ffd1e6]">
            Tried: {triedCount}/3 min
          </span>
        </div>

        {/* Preset Chips */}
        <div className="mt-3 flex flex-wrap gap-2">
          {E07_DATA.presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handlePresetClick(p)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium ${
                inputText === p
                  ? "border-[#ffd700] bg-[#ffd700]/20 text-[#ffe066]"
                  : "border-white/15 bg-white/8 text-white/80 hover:bg-white/15"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Drama Intensity Slider */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-3.5">
          <div className="flex justify-between text-xs font-bold text-[#ffe066]">
            <span>⚡ Drama Intensity</span>
            <span>
              {intensity}x{" "}
              {intensity <= 3
                ? "(Normal)"
                : intensity <= 7
                  ? "(Filmy ✨)"
                  : "(Full 2-Din Ramayana 📜)"}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={intensity}
            onChange={(e) => setIntensity(Number(e.target.value))}
            className="mt-2 w-full accent-[#ff7eb3]"
          />
        </div>

        {/* Split Translator Panels */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <form
            onSubmit={handleCustomTranslate}
            className="flex flex-col rounded-2xl border border-white/15 bg-[#120618] p-4"
          >
            <label className="text-xs font-bold text-[#ffb6d5]">
              Normal Insaan (3 Words):
            </label>
            <textarea
              rows={4}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Apna koi short phrase likho..."
              className="mt-2 flex-1 rounded-xl border border-white/10 bg-black/40 p-3 text-sm text-white focus:border-[#ffd700] focus:outline-none"
            />
            <button
              type="submit"
              className="mt-3 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-4 py-2 text-xs font-bold text-[#17061b]"
            >
              <Sparkles className="h-3.5 w-3.5" /> Expand into Ramayana 📜
            </button>
          </form>

          <div className="flex flex-col rounded-2xl border border-[#ffd700]/40 bg-[#1a0b21] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#ffe066]">
                Khushi Ji Mode (2-Din Ki Ramayana 📜):
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white"
              >
                {copied ? (
                  <Check className="h-3 w-3 text-[#7ef7b8]" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                <span>📋 Copy Ramayana</span>
              </button>
            </div>
            <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-[#fff5fb] sm:text-sm">
              {outputText}
            </p>
          </div>
        </div>

        {completedSent && (
          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> Explore Mystery Piece Unlocked!
          </p>
        )}
      </div>
    </div>
  );
}
