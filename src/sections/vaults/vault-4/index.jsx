import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { Play, Pause, FileText, Sparkles } from "lucide-react";
import { VAULT_4_DATA } from "./data";
import {
  checkOptionalMediaExists,
  getExpectedPublicPath,
  getMediaUrl,
} from "../../../utils/mediaHelper";
import { audioEngine } from "../../../engine/audioEngine";
import { triggerHaptic } from "../../../engine/hapticsEngine";
import { logChoice } from "../../../engine/choiceLogger";

export default function Vault4Voice({ onShowToast }) {
  const [audioExists, setAudioExists] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [showNote, setShowNote] = useState(false);
  const [reactions, setReactions] = useState([]);

  const audioRef = useRef(null);
  const simTimerRef = useRef(null);
  const bgPausedRef = useRef(false);

  const audioUrl = getMediaUrl(VAULT_4_DATA.audioPath);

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
    checkOptionalMediaExists(VAULT_4_DATA.audioPath).then((exists) => {
      if (active) setAudioExists(exists);
    });
    return () => {
      active = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (simTimerRef.current) {
        window.clearInterval(simTimerRef.current);
      }
      resumeBgIfPaused();
    };
  }, []);

  const handleTogglePlay = () => {
    if (!audioExists) {
      handleToggleSimulate();
      return;
    }

    if (!audioRef.current) {
      const audio = new Audio(audioUrl);
      audio.onloadedmetadata = () => {
        if (audio.duration && !Number.isNaN(audio.duration)) {
          setDuration(audio.duration);
        }
      };
      audio.ontimeupdate = () => {
        setCurrentTime(audio.currentTime);
      };
      audio.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
        resumeBgIfPaused();
      };
      audio.onerror = () => {
        setAudioExists(false);
        setIsPlaying(false);
        resumeBgIfPaused();
      };
      audioRef.current = audio;
    }

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      resumeBgIfPaused();
    } else {
      pauseBgOnce();
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setAudioExists(false);
          setIsPlaying(false);
          resumeBgIfPaused();
        });
    }
  };

  const handleToggleSimulate = () => {
    if (simulating) {
      if (simTimerRef.current) window.clearInterval(simTimerRef.current);
      simTimerRef.current = null;
      setSimulating(false);
      setIsPlaying(false);
      resumeBgIfPaused();
      return;
    }

    pauseBgOnce();
    setDuration(18);
    setSimulating(true);
    setIsPlaying(true);
    onShowToast?.("🌙 2 AM Preview Active (Transcript bhi padh sakti ho)", "info");

    simTimerRef.current = window.setInterval(() => {
      setCurrentTime((t) => {
        if (t + 0.25 >= 18) {
          window.clearInterval(simTimerRef.current);
          simTimerRef.current = null;
          setSimulating(false);
          setIsPlaying(false);
          resumeBgIfPaused();
          return 0;
        }
        return t + 0.25;
      });
    }, 250);
  };

  const handleScrub = (e) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  const handleHeartReaction = (emoji) => {
    triggerHaptic(14);
    setReactions((prev) => [...prev, emoji]);
    logChoice({
      section: "Vault 4 Voice",
      action: "Voice Reaction",
      detail: emoji,
    });
    onShowToast?.(`${emoji} Reaction saved to Diary!`, "gold");
  };

  const formatSec = (s) => {
    const mPart = Math.floor(s / 60);
    const sPart = Math.floor(s % 60);
    return `${mPart}:${String(sPart).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h3 className="font-cursive text-4xl text-[#ffe066] text-glow-gold">
          {VAULT_4_DATA.title}
        </h3>
        <p className="mt-1 text-xs text-[#ffb6d5]">{VAULT_4_DATA.subtitle}</p>
      </div>

      {/* Starry Midnight Vinyl / Cassette Player */}
      <div className="rounded-3xl border border-[#ffd700]/40 bg-gradient-to-br from-[#12071b] via-[#1c0c29] to-[#0a0411] p-5 text-center shadow-inner">
        {/* Spinning Vinyl Disc */}
        <div className="relative mx-auto flex h-32 w-32 items-center justify-center">
          <m.div
            animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
            transition={
              isPlaying
                ? { duration: 4.5, repeat: Infinity, ease: "linear" }
                : { duration: 0.3 }
            }
            className="flex h-32 w-32 items-center justify-center rounded-full border-2 border-[#ffd700]/55 bg-[radial-gradient(circle,#38153d_18%,#110617_20%,#1d0b24_52%,#0c0412_72%,#26112b_100%)] shadow-[0_0_28px_rgba(255,126,179,0.3)]"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#ffd700] bg-gradient-to-br from-[#ff7eb3] to-[#ffd700] text-lg text-[#17061b]">
              🌙
            </div>
          </m.div>
        </div>

        {/* Animated Rose-Gold Wave Bars */}
        <div className="mt-4 flex h-8 items-end justify-center gap-1.5">
          {Array.from({ length: 12 }, (_, i) => (
            <m.span
              key={i}
              animate={
                isPlaying
                  ? { height: ["6px", `${12 + ((i * 7) % 18)}px`, "6px"] }
                  : { height: "6px" }
              }
              transition={{
                duration: 0.55 + (i % 4) * 0.12,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="w-1.5 rounded-full bg-gradient-to-t from-[#ff7eb3] to-[#ffe066]"
            />
          ))}
        </div>

        {/* Scrubber */}
        <div className="mx-auto mt-3 max-w-sm">
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={currentTime}
            onChange={handleScrub}
            className="w-full accent-[#ff7eb3]"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-[#ffb6d5]/80">
            <span>{formatSec(currentTime)}</span>
            <span>{formatSec(duration)}</span>
          </div>
        </div>

        {/* Play / Simulate Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          {audioExists === false ? (
            <button
              type="button"
              onClick={handleToggleSimulate}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-5 py-2.5 text-xs font-bold text-[#17061b] shadow-lg"
            >
              {simulating ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Pause Preview
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" /> Simulate 2 AM Preview ✨
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-5 py-2.5 text-xs font-bold text-[#17061b] shadow-lg"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Pause Voice
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Play 2 AM Voice
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowNote((n) => !n)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{showNote ? "Hide Note" : VAULT_4_DATA.transcriptHeading}</span>
          </button>
        </div>

        {audioExists === false && (
          <p className="mt-3 font-mono text-[10px] text-[#ffd7e8]/75 break-all">
            Optional voice file slot: {getExpectedPublicPath(VAULT_4_DATA.audioPath)}
          </p>
        )}
      </div>

      {/* Collapsible Transcript Note */}
      <AnimatePresence>
        {showNote && (
          <m.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden rounded-2xl border border-[#ffd700]/30 bg-black/35 p-4 text-xs leading-relaxed text-[#ffe9f4]"
          >
            {VAULT_4_DATA.transcriptText}
          </m.div>
        )}
      </AnimatePresence>

      {/* Heart Reaction Chips */}
      <div className="flex items-center justify-center gap-2.5">
        {VAULT_4_DATA.reactionChips.map((emoji) => (
          <m.button
            key={emoji}
            type="button"
            whileTap={{ scale: 1.3 }}
            onClick={() => handleHeartReaction(emoji)}
            className="cursor-pointer rounded-full border border-[#ff7eb3]/35 bg-white/8 px-3.5 py-1.5 text-lg hover:border-[#ffd700]"
          >
            {emoji}
          </m.button>
        ))}
        {reactions.length > 0 && (
          <span className="text-[11px] text-[#ffe066]">
            ({reactions.length} sent)
          </span>
        )}
      </div>
    </div>
  );
}
