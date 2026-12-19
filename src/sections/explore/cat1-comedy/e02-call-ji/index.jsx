import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { Phone, PhoneOff, Sparkles, CheckCircle2 } from "lucide-react";
import { E02_DATA } from "./data";
import { checkOptionalMediaExists, getMediaUrl } from "../../../../utils/mediaHelper";
import { audioEngine } from "../../../../engine/audioEngine";
import { HapticTapWrapper, triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E02CallJi({ onComplete, onUnlockKey, onShowToast }) {
  const [stage, setStage] = useState("ringing"); // "ringing" | "live" | "sleep" | "done"
  const [hasAvatar, setHasAvatar] = useState(false);
  const [cutCount, setCutCount] = useState(0);
  const [momentIdx, setMomentIdx] = useState(0);
  const [callReplies, setCallReplies] = useState([]);

  const ringIntervalRef = useRef(null);
  const bgPausedRef = useRef(false);

  const stopRingtone = () => {
    if (ringIntervalRef.current) {
      window.clearInterval(ringIntervalRef.current);
      ringIntervalRef.current = null;
    }
  };

  const pauseBgOnce = () => {
    if (!bgPausedRef.current) {
      bgPausedRef.current = true;
      audioEngine.pauseForVoice();
    }
  };

  const resumeBgIfPaused = () => {
    if (bgPausedRef.current) {
      bgPausedRef.current = false;
      audioEngine.resumeAfterVoice();
    }
  };

  useEffect(() => {
    let active = true;
    checkOptionalMediaExists(E02_DATA.callerAvatar).then((ok) => {
      if (active) setHasAvatar(ok);
    });
    return () => {
      active = false;
      stopRingtone();
      resumeBgIfPaused();
    };
  }, []);

  // Subtle synthesized ringtone while in ringing stage
  useEffect(() => {
    if (stage !== "ringing") {
      stopRingtone();
      return;
    }
    pauseBgOnce();

    const playChime = () => {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        [523.25, 659.25].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.14);
          gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.14);
          gain.gain.exponentialRampToValueAtTime(
            0.09,
            ctx.currentTime + idx * 0.14 + 0.04
          );
          gain.gain.exponentialRampToValueAtTime(
            0.001,
            ctx.currentTime + idx * 0.14 + 0.35
          );
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + idx * 0.14);
          osc.stop(ctx.currentTime + idx * 0.14 + 0.38);
        });
        window.setTimeout(() => ctx.close().catch(() => {}), 900);
      } catch {
        // Ignore Web Audio blocks before gesture
      }
      triggerHaptic([20, 40, 20]);
    };

    playChime();
    ringIntervalRef.current = window.setInterval(playChime, 2400);
    return () => stopRingtone();
  }, [stage]);

  const handleCutCall = () => {
    const next = cutCount + 1;
    setCutCount(next);
    triggerHaptic([35, 30, 35]);

    const roastIdx = Math.min(next - 1, E02_DATA.cutCallRoasts.length - 1);
    onShowToast?.(E02_DATA.cutCallRoasts[roastIdx], next >= 3 ? "gold" : "warn");

    if (next >= 3) {
      onUnlockKey?.("key-13");
    }
  };

  const handleAcceptCall = () => {
    stopRingtone();
    triggerHaptic(18);
    setStage("live");
  };

  const handleReplyPick = (reply) => {
    triggerHaptic(14);
    const cur = E02_DATA.moments[momentIdx];
    const nextReplies = [...callReplies, `${cur.tag}: "${reply}"`];
    setCallReplies(nextReplies);
    logChoice({
      section: "E02 Call Ji",
      action: "Call Reply",
      detail: `${cur.tag} -> ${reply}`,
    });

    if (momentIdx + 1 < E02_DATA.moments.length) {
      setMomentIdx((i) => i + 1);
    } else {
      setStage("sleep");
    }
  };

  const handleWakeUpEnd = () => {
    triggerHaptic([18, 30, 18]);
    resumeBgIfPaused();
    setStage("done");
    onComplete?.(
      `Video Call finished (${cutCount} call cuts, ${callReplies.length} replies)`
    );
  };

  const currentMoment = E02_DATA.moments[momentIdx];

  return (
    <div className="mx-auto max-w-md">
      <AnimatePresence mode="wait">
        {stage === "ringing" && (
          <m.div
            key="ringing"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="glass-plum relative overflow-hidden rounded-3xl border-[#7ef7b8]/30 bg-gradient-to-b from-[#0b1f1a]/95 via-[#14091b]/95 to-[#09030b]/95 p-7 text-center"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-[#7ef7b8]">
              Incoming Video Call...
            </p>

            {/* Pulsing Avatar */}
            <div className="relative mx-auto mt-7 flex h-28 w-28 items-center justify-center">
              <m.span
                animate={{ scale: [1, 1.45, 1], opacity: [0.55, 0, 0.55] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="absolute inset-0 rounded-full border-2 border-[#7ef7b8]"
              />
              {hasAvatar ? (
                <img
                  src={getMediaUrl(E02_DATA.callerAvatar)}
                  alt="Ullu Ji"
                  onError={() => setHasAvatar(false)}
                  className="h-24 w-24 rounded-full border-2 border-[#ffd700] object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#ffd700] bg-[#251029] text-5xl">
                  🦉
                </div>
              )}
            </div>

            <h3 className="mt-4 text-xl font-bold text-white">
              {E02_DATA.callerName}
            </h3>
            <p className="mt-1 text-xs text-[#ffb6d5]">
              {cutCount > 0
                ? `Cut attempts: ${cutCount} (Fir se ring ho raha hai! 😜)`
                : "Urgent Birthday Inspection Call ✨"}
            </p>

            <div className="mt-10 flex items-center justify-around gap-4">
              <button
                type="button"
                onClick={handleCutCall}
                className="flex cursor-pointer flex-col items-center gap-1.5"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500 text-white shadow-[0_0_24px_rgba(239,68,68,0.65)]">
                  <PhoneOff className="h-6 w-6" />
                </span>
                <span className="text-xs font-semibold text-red-300">
                  🔴 Cut Call
                </span>
              </button>

              <HapticTapWrapper onTap={handleAcceptCall}>
                <m.button
                  type="button"
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ duration: 1.1, repeat: Infinity }}
                  className="flex cursor-pointer flex-col items-center gap-1.5"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_0_24px_rgba(16,185,129,0.65)]">
                    <Phone className="h-6 w-6" />
                  </span>
                  <span className="text-xs font-semibold text-emerald-300">
                    🟢 Accept Call
                  </span>
                </m.button>
              </HapticTapWrapper>
            </div>
          </m.div>
        )}

        {stage === "live" && currentMoment && (
          <m.div
            key={currentMoment.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass-plum relative overflow-hidden rounded-3xl p-5"
          >
            {/* Live Video Call Top Bar */}
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#7ef7b8]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#7ef7b8]" />
                Connected • {currentMoment.tag}
              </span>
              <span className="font-mono text-[11px] text-white/60">
                {momentIdx + 1}/4
              </span>
            </div>

            {/* Dual Frame Video Call UI */}
            <div className="relative mt-4 min-h-[240px] rounded-2xl border border-white/15 bg-gradient-to-br from-[#1b0b22] to-[#0f0514] p-4">
              {/* Corner Mini Self-View Box */}
              <div className="ml-auto mb-3 w-36 rounded-xl border border-[#ffd700]/45 bg-[#2a122e]/90 p-2 text-center shadow-lg">
                <span className="text-lg">✨👧🏻</span>
                <p className="mt-0.5 text-[10px] leading-tight text-[#ffe066]">
                  Selfie Mode ON: Khud ko dekh rahi ho na?
                </p>
              </div>

              {/* Ullu Ji Speech Bubble */}
              <div className="rounded-2xl border border-[#ff7eb3]/35 bg-black/45 p-4">
                <p className="text-[11px] font-bold text-[#ff9ec7]">
                  🦉 Ullu Ji:
                </p>
                <p className="mt-1 text-sm leading-relaxed text-white">
                  {currentMoment.ulluText}
                </p>
              </div>
            </div>

            {/* Reply Chips */}
            <div className="mt-4 flex flex-col gap-2">
              {currentMoment.replies.map((rep) => (
                <button
                  key={rep}
                  type="button"
                  onClick={() => handleReplyPick(rep)}
                  className="cursor-pointer rounded-2xl border border-[#ffd700]/40 bg-[#251128] px-4 py-2.5 text-xs font-semibold text-[#ffe066] hover:bg-[#351738]"
                >
                  {rep}
                </button>
              ))}
            </div>
          </m.div>
        )}

        {stage === "sleep" && (
          <m.div
            key="sleep"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-plum relative overflow-hidden rounded-3xl bg-[#07030a]/95 p-8 text-center"
          >
            {/* Closing Eyelids Feel + Floating Zzz */}
            <m.div
              animate={{ y: [0, -14, 0], opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 2.2, repeat: Infinity }}
              className="text-5xl"
            >
              😴💤
            </m.div>
            <h3 className="mt-4 text-lg font-bold leading-relaxed text-[#ffe066]">
              {E02_DATA.sleepText}
            </h3>
            <p className="mt-2 text-xs text-[#ffb6d5]/80">
              Ullu Ji abhi bhi phone pakad ke kharrate sun rahe hain 😂
            </p>
            <div className="mt-6">
              <HapticTapWrapper onTap={handleWakeUpEnd}>
                <button
                  type="button"
                  className="cursor-pointer rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-6 py-3 text-sm font-bold text-[#17061b] shadow-lg"
                >
                  Wake Up &amp; End Call ⏰
                </button>
              </HapticTapWrapper>
            </div>
          </m.div>
        )}

        {stage === "done" && (
          <m.div
            key="done"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-plum rounded-3xl p-7 text-center"
          >
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#7ef7b8]" />
            <h3 className="mt-3 text-lg font-bold text-[#ffe066]">
              Call Ended — Sweet Dreams Logged! ✨
            </h3>
            <p className="mt-1 text-xs text-[#ffe9f4]/80">
              <Sparkles className="mr-1 inline h-3.5 w-3.5 text-[#ff7eb3]" />
              Explore Mystery Puzzle piece unlocked!
            </p>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
