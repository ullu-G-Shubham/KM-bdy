import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Play, Pause, Disc, Sparkles, CheckCircle2 } from "lucide-react";
import { E43_DATA } from "./data";
import { audioEngine } from "../../../../engine/audioEngine";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E43DjNight({ onComplete, onShowToast }) {
  const [selectedTrackId, setSelectedTrackId] = useState("rap");
  const [playing, setPlaying] = useState(false);
  const [tempoMult, setTempoMult] = useState(1.0);
  const [playedTracks, setPlayedTracks] = useState([]);
  const [scratchCount, setScratchCount] = useState(0);
  const [completedSent, setCompletedSent] = useState(false);

  const ctxRef = useRef(null);
  const seqTimerRef = useRef(null);
  const stepRef = useRef(0);
  const bgPausedRef = useRef(false);
  const tempoRef = useRef(1.0);
  const trackRef = useRef(E43_DATA.tracks[0]);

  tempoRef.current = tempoMult;
  trackRef.current =
    E43_DATA.tracks.find((t) => t.id === selectedTrackId) || E43_DATA.tracks[0];

  const stopSequencer = () => {
    if (seqTimerRef.current) {
      window.clearInterval(seqTimerRef.current);
      seqTimerRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    if (bgPausedRef.current) {
      bgPausedRef.current = false;
      audioEngine.resumeAfterVoice();
    }
    setPlaying(false);
  };

  useEffect(() => {
    return () => stopSequencer();
  }, []);

  const checkDone = (nextTracks, nextScratches) => {
    if ((nextTracks.length >= 2 || (nextTracks.length >= 1 && nextScratches >= 1)) && !completedSent) {
      setCompletedSent(true);
      logChoice({
        section: "E33 DJ Night",
        action: "DJ Set Played",
        detail: `Tracks: ${nextTracks.join(", ")} | Scratches: ${nextScratches}`,
      });
      onComplete?.(`DJ Night Set (${nextTracks.length} tracks)`);
    }
  };

  const startTrackSequencer = (track) => {
    if (!bgPausedRef.current) {
      bgPausedRef.current = true;
      audioEngine.pauseForVoice();
    }
    if (seqTimerRef.current) {
      window.clearInterval(seqTimerRef.current);
      seqTimerRef.current = null;
    }

    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      ctxRef.current = new AudioCtx();
    }

    const nextPlayed = playedTracks.includes(track.id)
      ? playedTracks
      : [...playedTracks, track.id];
    setPlayedTracks(nextPlayed);

    if (track.isGobar) {
      onShowToast?.("🚨 Warning: Kaan band kar lijiye! 😂", "warn");
    }

    checkDone(nextPlayed, scratchCount);
    setPlaying(true);

    const stepMs = Math.round(280 / tempoRef.current);
    seqTimerRef.current = window.setInterval(() => {
      const ctx = ctxRef.current;
      const curTrack = trackRef.current;
      if (!ctx) return;

      const idx = stepRef.current % curTrack.notes.length;
      stepRef.current += 1;
      const freq = curTrack.notes[idx];

      if (freq > 0) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = curTrack.waveType;
        osc.frequency.setValueAtTime(
          freq * (curTrack.isGobar ? 0.9 + Math.random() * 0.25 : 1),
          ctx.currentTime
        );
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.21);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.22);
      }

      if (curTrack.hasKick && idx % 2 === 0) {
        const kick = ctx.createOscillator();
        const kg = ctx.createGain();
        kick.type = "sine";
        kick.frequency.setValueAtTime(140, ctx.currentTime);
        kick.frequency.exponentialRampToValueAtTime(42, ctx.currentTime + 0.09);
        kg.gain.setValueAtTime(0.16, ctx.currentTime);
        kg.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        kick.connect(kg);
        kg.connect(ctx.destination);
        kick.start();
        kick.stop(ctx.currentTime + 0.11);
      }
    }, stepMs);
  };

  const handleTogglePlay = () => {
    triggerHaptic(15);
    if (playing) stopSequencer();
    else startTrackSequencer(trackRef.current);
  };

  const handleSelectTrack = (tr) => {
    triggerHaptic(14);
    setSelectedTrackId(tr.id);
    trackRef.current = tr;
    startTrackSequencer(tr);
  };

  const handleScratch = () => {
    triggerHaptic([15, 20]);
    const nextSc = scratchCount + 1;
    setScratchCount(nextSc);
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(620, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.12);
        g.gain.setValueAtTime(0.1, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
        window.setTimeout(() => ctx.close().catch(() => {}), 260);
      }
    } catch {
      // Ignore
    }
    checkDone(playedTracks, nextSc);
  };

  const handleAirhorn = () => {
    triggerHaptic([20, 35, 20]);
    try {
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
    } catch {
      // Ignore
    }
    onShowToast?.("📣 BWAAAAH! Party On! 🎉", "gold");
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="glass-plum rounded-3xl p-5 text-center sm:p-6">
        {/* Turntable + Tonearm */}
        <div className="relative mx-auto flex h-56 w-56 items-center justify-center rounded-3xl border border-[#fde047]/40 bg-[#0d0514] p-4 shadow-inner">
          <m.div
            animate={playing ? { rotate: 360 } : { rotate: 0 }}
            transition={
              playing
                ? { duration: 2.4 / tempoMult, repeat: Infinity, ease: "linear" }
                : { duration: 0.3 }
            }
            onClick={handleScratch}
            className="flex h-44 w-44 cursor-pointer items-center justify-center rounded-full border-2 border-[#fde047]/65 bg-[radial-gradient(circle,#ff7eb3_14%,#17061b_16%,#28102d_45%,#0b0410_65%,#25102b_100%)] shadow-[0_0_26px_rgba(192,132,252,0.35)]"
            title="Tap to Scratch Disc!"
          >
            <Disc className="h-8 w-8 text-[#17061b]" />
          </m.div>

          {/* Animated Metallic Tonearm */}
          <m.div
            animate={{ rotate: playing ? 22 : -8 }}
            transition={{ duration: 0.4 }}
            className="pointer-events-none absolute right-3 top-4 h-24 w-2 origin-top rounded-full bg-gradient-to-b from-[#fde047] to-[#94a3b8]"
          />
        </div>

        {/* Equalizer Visualizer Bars */}
        <div className="mt-4 flex h-8 items-end justify-center gap-1.5">
          {Array.from({ length: 14 }, (_, i) => (
            <m.span
              key={i}
              animate={
                playing
                  ? { height: ["6px", `${12 + ((i * 7) % 20)}px`, "6px"] }
                  : { height: "6px" }
              }
              transition={{ duration: 0.45 + (i % 4) * 0.08, repeat: Infinity }}
              className="w-1.5 rounded-full bg-gradient-to-t from-[#c084fc] to-[#fde047]"
            />
          ))}
        </div>

        {/* Play / Scratch / Airhorn */}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c084fc] to-[#fde047] px-5 py-2 text-xs font-bold text-[#17061b]"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{playing ? "Pause Deck" : "Spin Turntable"}</span>
          </button>

          <button
            type="button"
            onClick={handleScratch}
            className="cursor-pointer rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white"
          >
            💿 Scratch Disc
          </button>

          <button
            type="button"
            onClick={handleAirhorn}
            className="cursor-pointer rounded-full border border-[#fde047]/45 bg-[#fde047]/15 px-4 py-2 text-xs font-bold text-[#fde047]"
          >
            <Sparkles className="mr-1 inline h-3.5 w-3.5" /> DJ Airhorn 🎉
          </button>
        </div>

        {/* Tempo Pitch Slider */}
        <div className="mx-auto mt-4 max-w-xs">
          <div className="flex justify-between text-[11px] font-bold text-[#7dd3fc]">
            <span>Tempo / BPM Pitch</span>
            <span>{tempoMult.toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min={0.75}
            max={1.35}
            step={0.05}
            value={tempoMult}
            onChange={(e) => setTempoMult(Number(e.target.value))}
            className="mt-1 w-full accent-[#c084fc]"
          />
        </div>

        {/* 4 Track Selector */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {E43_DATA.tracks.map((tr) => (
            <button
              key={tr.id}
              type="button"
              onClick={() => handleSelectTrack(tr)}
              className={`cursor-pointer rounded-2xl border px-3 py-2.5 text-xs font-bold ${
                selectedTrackId === tr.id
                  ? "border-[#fde047] bg-[#2a132c] text-[#fde047]"
                  : "border-white/15 bg-black/30 text-white/85"
              }`}
            >
              {tr.label}
            </button>
          ))}
        </div>

        {trackRef.current.isGobar && playing && (
          <button
            type="button"
            onClick={stopSequencer}
            className="mt-3 cursor-pointer rounded-full bg-red-500 px-4 py-1.5 text-xs font-bold text-white"
          >
            🙈 Band Karo Ji!
          </button>
        )}

        {completedSent && (
          <p className="mt-3 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> DJ Night Complete!
          </p>
        )}
      </div>
    </div>
  );
}
