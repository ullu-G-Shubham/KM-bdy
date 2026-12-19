import { useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Play, Pause, Heart, CheckCircle2 } from "lucide-react";
import { E41_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E41LabFun({ onComplete, onUnlockKey, onShowToast }) {
  const [tab, setTab] = useState("podcast"); // "podcast" | "scale" | "volcano"
  const [testedTabs, setTestedTabs] = useState(["podcast"]);

  const [playingEpId, setPlayingEpId] = useState("ep1");
  const [isPlayingEp, setIsPlayingEp] = useState(true);
  const [handCm, setHandCm] = useState(18);
  const [volcanoVal, setVolcanoVal] = useState(40);
  const [completedSent, setCompletedSent] = useState(false);

  const handleSwitchTab = (nextTab) => {
    triggerHaptic(12);
    setTab(nextTab);
    const nextTested = testedTabs.includes(nextTab)
      ? testedTabs
      : [...testedTabs, nextTab];
    setTestedTabs(nextTested);

    if (nextTested.length >= 3 && !completedSent) {
      setCompletedSent(true);
      logChoice({
        section: "E31 Lab Fun",
        action: "All 3 Lab Gadgets Tested",
        detail: "Mirror Podcast + Haath Scale + Volcano Meter",
      });
      onComplete?.("Tested all 3 Quirky Science Lab Gadgets!");
    }
  };

  const scaleMatch =
    E41_DATA.scaleComparisons.find((s) => handCm <= s.maxCm) ||
    E41_DATA.scaleComparisons[3];

  const activeEp =
    E41_DATA.episodes.find((ep) => ep.id === playingEpId) || E41_DATA.episodes[0];

  return (
    <div className="mx-auto max-w-2xl">
      <div className="glass-plum rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "podcast", label: "✨ Mirror Podcast" },
              { id: "scale", label: "📏 Haath Scale" },
              { id: "volcano", label: "🌋 Volcano Meter" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSwitchTab(t.id)}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold ${
                  tab === t.id
                    ? "border-[#fde047] bg-[#fde047]/20 text-[#fde047]"
                    : testedTabs.includes(t.id)
                      ? "border-[#7ef7b8]/45 bg-[#123325] text-[#a5ffd0]"
                      : "border-white/15 bg-white/8 text-white/80"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-bold text-[#7dd3fc]">
            {testedTabs.length}/3 Experiments Tested
          </span>
        </div>

        {/* TAB 1: MIRROR PODCAST */}
        {tab === "podcast" && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-[#c084fc]/40 bg-black/35 p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold text-[#c084fc]">
                    NOW PLAYING • MIRROR DAILY PODCAST
                  </p>
                  <h4 className="text-sm font-bold text-[#fde047]">
                    {activeEp.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPlayingEp((p) => !p)}
                  className="cursor-pointer rounded-full bg-[#ff7eb3] p-2.5 text-[#17061b]"
                >
                  {isPlayingEp ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
              </div>

              {/* Waveform */}
              <div className="mt-3 flex h-7 items-end gap-1">
                {Array.from({ length: 16 }, (_, i) => (
                  <m.span
                    key={i}
                    animate={
                      isPlayingEp
                        ? { height: ["5px", `${10 + ((i * 5) % 16)}px`, "5px"] }
                        : { height: "5px" }
                    }
                    transition={{ duration: 0.5 + (i % 4) * 0.1, repeat: Infinity }}
                    className="w-1.5 rounded-full bg-[#fde047]"
                  />
                ))}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#ffe9f4]">
                {activeEp.transcript}
              </p>
              <button
                type="button"
                onClick={() => onShowToast?.("💖 Heart sent to Mirror Podcast!", "gold")}
                className="mt-2.5 inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#ff9ec7]"
              >
                <Heart className="h-3 w-3 fill-current" /> Love This Episode
              </button>
            </div>

            <div className="space-y-1.5">
              {E41_DATA.episodes.map((ep) => (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => {
                    setPlayingEpId(ep.id);
                    setIsPlayingEp(true);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs ${
                    playingEpId === ep.id
                      ? "border-[#fde047] bg-[#24102b] text-[#fde047]"
                      : "border-white/10 bg-black/25 text-white/80"
                  }`}
                >
                  <span className="font-semibold">{ep.title}</span>
                  <span className="font-mono text-[10px] opacity-70">
                    {ep.duration}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: HAATH SCALE COMPARATOR */}
        {tab === "scale" && (
          <div className="space-y-4 text-center">
            <div className="rounded-2xl border border-[#38bdf8]/40 bg-black/35 p-5">
              <p className="text-4xl">🖐️📏</p>
              <p className="mt-2 text-lg font-extrabold text-[#fde047]">
                {handCm} cm — {scaleMatch.label}
              </p>
              <p className="mt-1 text-xs text-[#bae6fd]">{scaleMatch.note}</p>

              {/* Neon Ruler visual */}
              <div className="mt-4 h-6 w-full overflow-hidden rounded-lg border border-[#38bdf8]/50 bg-[#0b1628]">
                <div
                  style={{ width: `${Math.min(100, (handCm / 35) * 100)}%` }}
                  className="h-full bg-gradient-to-r from-[#38bdf8] to-[#fde047]"
                />
              </div>
            </div>

            <input
              type="range"
              min={12}
              max={35}
              value={handCm}
              onChange={(e) => setHandCm(Number(e.target.value))}
              className="w-full accent-[#38bdf8]"
            />
          </div>
        )}

        {/* TAB 3: VOLCANO MOOD METER */}
        {tab === "volcano" && (
          <div className="space-y-4 text-center">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/15 bg-black/35 p-4">
                <p className="text-[11px] font-bold text-[#7ef7b8]">
                  Bahar ka Dialogue:
                </p>
                <p className="mt-1 text-sm font-bold text-white">
                  &ldquo;Kuch nahi hua ji 🙂&rdquo;
                </p>
              </div>
              <div
                className={`rounded-2xl border p-4 ${
                  volcanoVal >= 85
                    ? "border-red-400 bg-red-950/60"
                    : "border-orange-400/40 bg-black/35"
                }`}
              >
                <p className="text-[11px] font-bold text-orange-300">
                  Andar ka Temperature:
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#fde047]">
                  {volcanoVal * 95}°C {volcanoVal >= 85 ? "Magma 🔥" : "Warm"}
                </p>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={volcanoVal}
              onChange={(e) => setVolcanoVal(Number(e.target.value))}
              className="w-full accent-[#fb7185]"
            />

            {volcanoVal >= 95 && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic([20, 35, 20]);
                  try {
                    confetti({ particleCount: 75, spread: 75, origin: { y: 0.6 } });
                  } catch {
                    // Ignore
                  }
                  setVolcanoVal(10);
                  onShowToast?.("🍫 Emergency KitKat delivered! Volcano cooled 💛", "gold");
                }}
                className="cursor-pointer rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#fde047] px-5 py-2.5 text-xs font-bold text-[#17061b] shadow-lg"
              >
                🍫 Feed Emergency KitKat
              </button>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic([16, 30, 16]);
                  try {
                    confetti({ particleCount: 70, spread: 70, origin: { y: 0.65 } });
                  } catch {
                    // Ignore
                  }
                  onShowToast?.(
                    "🍯 Lab Rasgulla Jar ke bilkul neeche chhupi Chabi #19 mil gayi! 🗝️",
                    "gold"
                  );
                  onUnlockKey?.("key-19");
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#fde047]/45 bg-[#fde047]/12 px-4 py-1.5 text-xs font-bold text-[#fde047] hover:bg-[#fde047]/22"
              >
                <span>🍯 Peek at Bottom of Rasgulla Jar</span>
              </button>
            </div>
          </div>
        )}

        {completedSent && (
          <p className="mt-4 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> All 3 Lab Gadgets Tested!
          </p>
        )}
      </div>
    </div>
  );
}
