import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Sliders, Sparkles, CheckCircle2, MessageSquare } from "lucide-react";
import { E14_DATA } from "./data";
import { HapticTapWrapper, triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E14MoodPanel({
  activeMoodAura,
  onSetMoodAura,
  onComplete,
  onShowToast,
}) {
  const [volcanoOn, setVolcanoOn] = useState(false);
  const [seenIdx, setSeenIdx] = useState(0);
  const [scissorsOn, setScissorsOn] = useState(false);
  const [naturalGlowOn, setNaturalGlowOn] = useState(false);
  const [gussaMeter, setGussaMeter] = useState(15);

  const [interactedControls, setInteractedControls] = useState([]);
  const [replyStatus, setReplyStatus] = useState("Ready to test reply 💬");
  const [isReplying, setIsReplying] = useState(false);
  const [localSparks, setLocalSparks] = useState([]);
  const [keepGlobalAura, setKeepGlobalAura] = useState(Boolean(activeMoodAura));
  const [lockedMoodDone, setLockedMoodDone] = useState(false);

  const markInteracted = (controlId) => {
    setInteractedControls((prev) =>
      prev.includes(controlId) ? prev : [...prev, controlId]
    );
  };

  const syncGlobalAuraIfEnabled = (nextVolcano, nextGlow, nextScissors) => {
    if (!keepGlobalAura) return;
    if (nextVolcano) onSetMoodAura?.("volcano");
    else if (nextScissors) onSetMoodAura?.("scissors");
    else if (nextGlow) onSetMoodAura?.("natural-glow");
    else onSetMoodAura?.(null);
  };

  const handleToggleVolcano = () => {
    triggerHaptic(16);
    markInteracted("volcano");
    const next = !volcanoOn;
    setVolcanoOn(next);
    syncGlobalAuraIfEnabled(next, naturalGlowOn, scissorsOn);
  };

  const handleToggleScissors = () => {
    triggerHaptic(16);
    markInteracted("scissors");
    const next = !scissorsOn;
    setScissorsOn(next);
    syncGlobalAuraIfEnabled(volcanoOn, naturalGlowOn, next);
  };

  const handleToggleGlow = () => {
    triggerHaptic(16);
    markInteracted("glow");
    const next = !naturalGlowOn;
    setNaturalGlowOn(next);
    syncGlobalAuraIfEnabled(volcanoOn, next, scissorsOn);
  };

  const handleSeenChange = (idx) => {
    markInteracted("seen");
    setSeenIdx(idx);
  };

  const handleGussaChange = (val) => {
    markInteracted("gussa");
    setGussaMeter(val);
  };

  const handleTestReply = () => {
    if (isReplying) return;
    triggerHaptic(12);
    markInteracted("seen");
    const step = E14_DATA.seenSteps[seenIdx];
    if (step.delayMs === 0) {
      const msg =
        E14_DATA.testReplies[
          Math.floor(Math.random() * E14_DATA.testReplies.length)
        ];
      setReplyStatus(`Khushi Ji: "${msg}" (Instant ⚡)`);
      return;
    }

    setIsReplying(true);
    setReplyStatus(`Seen ✓✓ (${step.label})... typing ...`);
    window.setTimeout(() => {
      const msg =
        E14_DATA.testReplies[
          Math.floor(Math.random() * E14_DATA.testReplies.length)
        ];
      setReplyStatus(`Khushi Ji: "${msg}"`);
      setIsReplying(false);
    }, step.delayMs);
  };

  const handleEmergencyKitKat = () => {
    triggerHaptic([20, 40, 20]);
    try {
      confetti({
        particleCount: 80,
        spread: 75,
        origin: { y: 0.6 },
        colors: ["#ffd700", "#ff7eb3", "#ffe066"],
      });
    } catch {
      // Ignore
    }
    setGussaMeter(0);
    onShowToast?.("🍫 KitKat delivered! Gussa Meter dropped to 0% Sweet Smile 💛", "gold");
  };

  const handlePanelTap = (e) => {
    if (!scissorsOn) return;
    triggerHaptic(10);
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setLocalSparks((prev) => [...prev.slice(-5), { id, x: e.clientX, y: e.clientY }]);
    window.setTimeout(() => {
      setLocalSparks((prev) => prev.filter((s) => s.id !== id));
    }, 650);
  };

  const handleToggleGlobalAura = () => {
    const nextKeep = !keepGlobalAura;
    setKeepGlobalAura(nextKeep);
    if (!nextKeep) {
      onSetMoodAura?.(null);
      onShowToast?.("Global Mood Aura turned OFF", "info");
    } else {
      const chosen = volcanoOn
        ? "volcano"
        : scissorsOn
          ? "scissors"
          : "natural-glow";
      if (!volcanoOn && !scissorsOn && !naturalGlowOn) {
        setNaturalGlowOn(true);
      }
      onSetMoodAura?.(chosen);
      onShowToast?.("✨ Mood Aura active across the whole site!", "gold");
    }
  };

  const handleLockMood = () => {
    triggerHaptic([18, 35, 18]);
    setLockedMoodDone(true);
    const summary = `Volcano:${volcanoOn} | Seen:${E14_DATA.seenSteps[seenIdx].label} | Scissors:${scissorsOn} | Glow:${naturalGlowOn} | Gussa:${gussaMeter}%`;
    logChoice({
      section: "E14 Mood Panel",
      action: "Mood Locked",
      detail: summary,
    });
    onComplete?.(`Locked Mood: ${summary}`);
  };

  const isGrumpyHigh = gussaMeter >= 90;
  const canLock = interactedControls.length >= 4;

  const scissorsCursorStyle = scissorsOn
    ? {
        cursor:
          'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'28\' height=\'28\' viewBox=\'0 0 28 28\'><text y=\'22\' font-size=\'20\'>✂️</text></svg>") 4 4, auto',
      }
    : undefined;

  return (
    <div
      style={scissorsCursorStyle}
      onClick={handlePanelTap}
      className="mx-auto max-w-3xl"
    >
      {localSparks.map((sp) => (
        <m.span
          key={sp.id}
          style={{ left: sp.x, top: sp.y }}
          initial={{ opacity: 1, y: 0, scale: 0.9 }}
          animate={{ opacity: 0, y: -22, scale: 1.3 }}
          transition={{ duration: 0.55 }}
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 text-sm font-bold text-[#ffe066]"
        >
          ✂️ Snip!
        </m.span>
      ))}

      <m.div
        animate={
          isGrumpyHigh
            ? { x: [0, -4, 4, -3, 3, 0] }
            : { x: 0 }
        }
        transition={isGrumpyHigh ? { duration: 0.45, repeat: Infinity, repeatDelay: 1.2 } : undefined}
        className={`glass-plum relative overflow-hidden rounded-3xl p-5 sm:p-7 ${
          volcanoOn || isGrumpyHigh
            ? "border-2 border-orange-500/80 shadow-[0_0_45px_rgba(249,115,22,0.45)]"
            : naturalGlowOn
              ? "border-2 border-[#ff7eb3]/80 shadow-[0_0_55px_rgba(255,126,179,0.48)]"
              : ""
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-[#ff7eb3]" />
            <h3 className="text-base font-bold text-[#ffe066]">
              KhushiOS Mood Control Center
            </h3>
          </div>
          <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#bae6fd]">
            Controls Tried: {interactedControls.length}/5
          </span>
        </div>

        {/* Live Preview Playground Box */}
        <div
          className={`mt-4 rounded-2xl border p-4 ${
            isGrumpyHigh
              ? "border-red-400/60 bg-red-950/50"
              : naturalGlowOn
                ? "border-[#ff7eb3]/55 bg-[#2d102a]/70"
                : "border-white/15 bg-black/35"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#ffe066]">
              Live Mood Playground ✨
            </span>
            {naturalGlowOn && (
              <span className="rounded-full bg-[#ff7eb3]/25 px-2.5 py-0.5 text-[10px] font-bold text-[#ffd1e6]">
                Glow: 1000/10 | Makeup: 0%
              </span>
            )}
          </div>

          {volcanoOn && (
            <p className="mt-2 rounded-xl border border-orange-400/45 bg-orange-950/45 px-3 py-2 text-xs font-semibold text-orange-200">
              🌋 Baahar: &ldquo;Kuch nahi hua ji&rdquo; | Andar: 9000°C Volcano
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleTestReply}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#38bdf8]/45 bg-[#38bdf8]/15 px-3.5 py-2 text-xs font-bold text-[#bae6fd]"
            >
              <MessageSquare className="h-3.5 w-3.5" /> Test Reply Button 💬
            </button>
            <p className="text-xs font-medium text-[#ffe9f4]">{replyStatus}</p>
          </div>
        </div>

        {/* 5 Interactive 4th-Wall Controls */}
        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {/* 1. Volcano Toggle */}
          <button
            type="button"
            onClick={handleToggleVolcano}
            className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 text-left ${
              volcanoOn
                ? "border-orange-400 bg-orange-950/50 text-orange-100"
                : "border-white/12 bg-black/30 text-white/85"
            }`}
          >
            <div>
              <p className="text-xs font-bold">🌋 Silence Mode (Andar Volcano)</p>
              <p className="text-[10px] opacity-75">
                {volcanoOn ? "ON — 9000°C active" : "OFF — Calm mode"}
              </p>
            </div>
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold">
              {volcanoOn ? "ON" : "OFF"}
            </span>
          </button>

          {/* 3. Katt Dungi Call Scissors */}
          <button
            type="button"
            onClick={handleToggleScissors}
            className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 text-left ${
              scissorsOn
                ? "border-[#ffe066] bg-[#2a1f10] text-[#ffe066]"
                : "border-white/12 bg-black/30 text-white/85"
            }`}
          >
            <div>
              <p className="text-xs font-bold">✂️ Katt Dungi Call</p>
              <p className="text-[10px] opacity-75">
                {scissorsOn ? "Scissors Cursor & Snip ON!" : "Tap to arm ✂️"}
              </p>
            </div>
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold">
              {scissorsOn ? "ON" : "OFF"}
            </span>
          </button>

          {/* 4. Natural Zero-Makeup Glow */}
          <button
            type="button"
            onClick={handleToggleGlow}
            className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 text-left sm:col-span-2 ${
              naturalGlowOn
                ? "border-[#ff7eb3] bg-[#2d102a] text-[#ffd1e6]"
                : "border-white/12 bg-black/30 text-white/85"
            }`}
          >
            <div>
              <p className="text-xs font-bold">✨ Natural Zero-Makeup Glow</p>
              <p className="text-[10px] opacity-75">
                Rose-pink aura + sparkles boost
              </p>
            </div>
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold">
              {naturalGlowOn ? "ON ✨" : "OFF"}
            </span>
          </button>

          {/* 2. Seen-Karke-Late-Reply Slider */}
          <div className="rounded-2xl border border-white/12 bg-black/30 p-3.5">
            <div className="flex justify-between text-xs font-bold text-[#7dd3fc]">
              <span>👀 Seen-Karke-Late-Reply</span>
              <span>{E14_DATA.seenSteps[seenIdx].label}</span>
            </div>
            <input
              type="range"
              min={0}
              max={3}
              step={1}
              value={seenIdx}
              onChange={(e) => handleSeenChange(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#38bdf8]"
            />
          </div>

          {/* 5. Gussa Meter Slider */}
          <div className="rounded-2xl border border-white/12 bg-black/30 p-3.5">
            <div className="flex justify-between text-xs font-bold text-[#ff9ec7]">
              <span>😡 Gussa Meter</span>
              <span>
                {gussaMeter}%{" "}
                {gussaMeter < 35
                  ? "Sweet Rasgulla"
                  : gussaMeter < 90
                    ? "Thoda Nakhra"
                    : "Full Tamatar!"}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={gussaMeter}
              onChange={(e) => handleGussaChange(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#ff4d6d]"
            />
            {isGrumpyHigh && (
              <button
                type="button"
                onClick={handleEmergencyKitKat}
                className="mt-2.5 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] py-1.5 text-xs font-bold text-[#17061b]"
              >
                🍫 Emergency KitKat Do!
              </button>
            )}
          </div>
        </div>

        {/* Keep This Aura Across Site + Lock Mood */}
        <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-4 sm:flex-row">
          <button
            type="button"
            onClick={handleToggleGlobalAura}
            className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold ${
              keepGlobalAura
                ? "border-[#ffd700] bg-[#ffd700]/20 text-[#ffe066]"
                : "border-white/20 bg-white/8 text-white/80"
            }`}
          >
            {keepGlobalAura
              ? "✓ Keeping This Aura Across Site"
              : "Keep This Aura Across Site"}
          </button>

          <HapticTapWrapper disabled={!canLock} onTap={handleLockMood}>
            <button
              type="button"
              disabled={!canLock}
              className={`inline-flex items-center gap-1.5 rounded-2xl px-5 py-2.5 text-xs font-bold ${
                canLock
                  ? "cursor-pointer bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] text-[#17061b] shadow-lg"
                  : "cursor-not-allowed bg-white/10 text-white/40"
              }`}
            >
              {lockedMoodDone ? (
                <>
                  <CheckCircle2 className="h-4 w-4" /> Mood Locked ✓
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" /> Lock Today&apos;s Mood ✨
                </>
              )}
            </button>
          </HapticTapWrapper>
        </div>
      </m.div>
    </div>
  );
}
