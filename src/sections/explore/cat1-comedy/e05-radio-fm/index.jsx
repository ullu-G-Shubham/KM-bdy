import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import { Radio, Volume2, VolumeX, CheckCircle2 } from "lucide-react";
import { E05_DATA } from "./data";
import { audioEngine } from "../../../../engine/audioEngine";
import { checkOptionalMediaExists, getMediaUrl } from "../../../../utils/mediaHelper";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

// Distinct Web Audio musical loops for the 4 FM stations
const STATION_SYNTH_PATTERNS = {
  "st-88": {
    type: "square",
    stepMs: 240,
    vol: 0.045,
    notes: [330, 0, 392, 440, 392, 330, 293.66, 330],
    dur: 0.16,
  },
  "st-94": {
    type: "sawtooth",
    stepMs: 210,
    vol: 0.04,
    // Bouncy comedic off-key retro jingle
    notes: [392, 415, 349, 466, 392, 311, 523, 0],
    dur: 0.15,
  },
  "st-100": {
    type: "triangle",
    stepMs: 320,
    vol: 0.085,
    // Warm dreamy music-box / soft Rhodes arpeggio
    notes: [349.23, 440, 523.25, 659.25, 587.33, 523.25, 440, 392],
    dur: 0.42,
  },
  "st-108": {
    type: "sine",
    stepMs: 420,
    vol: 0.075,
    // Ethereal starry midnight ambient chime pad
    notes: [523.25, 659.25, 783.99, 987.77, 783.99, 659.25],
    dur: 0.72,
  },
};

export default function E05RadioFm({ onComplete, onUnlockKey, onShowToast }) {
  const [freq, setFreq] = useState(88.0);
  const [radioAudioOn, setRadioAudioOn] = useState(true);
  const [needsUnmuteTap, setNeedsUnmuteTap] = useState(false);
  const [visitedIds, setVisitedIds] = useState(["st-88"]);
  const [cardIdx, setCardIdx] = useState(0);
  const [completedSent, setCompletedSent] = useState(false);
  const [mp3ExistsMap, setMp3ExistsMap] = useState({});

  const audioCtxRef = useRef(null);
  const noiseGainRef = useRef(null);
  const synthGainRef = useRef(null);
  const mp3AudioRef = useRef(null);
  const stepIdxRef = useRef(0);
  const pausedBgByRadioRef = useRef(false);

  // Closest station check & continuous signal strength (100% inside +/-0.6 MHz)
  const lockedStation = E05_DATA.stations.find(
    (s) => Math.abs(s.freq - freq) <= 0.6
  );

  let minDistance = Infinity;
  E05_DATA.stations.forEach((s) => {
    const d = Math.abs(s.freq - freq);
    if (d < minDistance) minDistance = d;
  });
  const signalStrength = lockedStation
    ? 100
    : Math.round(Math.max(18, Math.min(82, (1 - minDistance / 2.2) * 85)));

  // Probe optional station MP3 files once cleanly
  useEffect(() => {
    let active = true;
    E05_DATA.stations.forEach((st) => {
      checkOptionalMediaExists(st.mp3Path).then((exists) => {
        if (active) {
          setMp3ExistsMap((prev) => ({ ...prev, [st.id]: exists }));
        }
      });
    });
    return () => {
      active = false;
    };
  }, []);

  // Pause global BG song once cleanly on mount; always resume on unmount
  useEffect(() => {
    if (!pausedBgByRadioRef.current) {
      pausedBgByRadioRef.current = true;
      audioEngine.pauseForVoice();
    }
    return () => {
      if (mp3AudioRef.current) {
        mp3AudioRef.current.pause();
        mp3AudioRef.current.src = "";
        mp3AudioRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      if (pausedBgByRadioRef.current) {
        pausedBgByRadioRef.current = false;
        audioEngine.resumeAfterVoice();
      }
    };
  }, []);

  const ensureRadioAudioGraph = () => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        const ctx = new AudioCtx();

        // Filtered FM white noise generator
        const bufferSize = ctx.sampleRate * 1.5;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i += 1) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1450;

        const noiseGain = ctx.createGain();
        noiseGain.gain.value = 0;

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        noise.start();

        const synthGain = ctx.createGain();
        synthGain.gain.value = 1;
        synthGain.connect(ctx.destination);

        audioCtxRef.current = ctx;
        noiseGainRef.current = noiseGain;
        synthGainRef.current = synthGain;
      }

      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx
          .resume()
          .then(() => setNeedsUnmuteTap(false))
          .catch(() => setNeedsUnmuteTap(true));
        setNeedsUnmuteTap(ctx.state === "suspended");
      } else {
        setNeedsUnmuteTap(false);
      }
      return ctx;
    } catch {
      return null;
    }
  };

  const handleResumeSuspendedCtx = () => {
    const ctx = audioCtxRef.current;
    if (ctx && ctx.state === "suspended") {
      ctx
        .resume()
        .then(() => setNeedsUnmuteTap(false))
        .catch(() => {});
    }
    if (
      radioAudioOn &&
      lockedStation &&
      mp3ExistsMap[lockedStation.id] &&
      mp3AudioRef.current?.paused
    ) {
      mp3AudioRef.current.play().catch(() => {});
    }
  };

  const handleToggleRadioAudio = () => {
    triggerHaptic(14);
    const nextOn = !radioAudioOn;
    setRadioAudioOn(nextOn);

    if (nextOn) {
      if (!pausedBgByRadioRef.current) {
        pausedBgByRadioRef.current = true;
        audioEngine.pauseForVoice();
      }
      ensureRadioAudioGraph();
    } else {
      if (noiseGainRef.current) noiseGainRef.current.gain.value = 0;
      if (mp3AudioRef.current) mp3AudioRef.current.pause();
      if (pausedBgByRadioRef.current) {
        pausedBgByRadioRef.current = false;
        audioEngine.resumeAfterVoice();
      }
    }
  };

  // Manage static crossfade + live station playback (MP3 override or Web Audio synth loop)
  useEffect(() => {
    if (!radioAudioOn) {
      if (noiseGainRef.current) noiseGainRef.current.gain.value = 0;
      if (mp3AudioRef.current) mp3AudioRef.current.pause();
      return undefined;
    }

    const ctx = ensureRadioAudioGraph();
    if (!ctx) return undefined;

    // Crossfade static noise inversely with signalStrength
    if (noiseGainRef.current) {
      const staticVol = lockedStation
        ? 0.0025
        : Math.max(0.008, (1 - signalStrength / 100) * 0.036);
      noiseGainRef.current.gain.setTargetAtTime(staticVol, ctx.currentTime, 0.06);
    }

    // If locked onto a station that has a custom MP3 file
    if (lockedStation && mp3ExistsMap[lockedStation.id]) {
      if (!mp3AudioRef.current) {
        mp3AudioRef.current = new Audio();
        mp3AudioRef.current.loop = true;
      }
      const mp3El = mp3AudioRef.current;
      const targetSrc = getMediaUrl(lockedStation.mp3Path);
      if (mp3El.getAttribute("data-station") !== lockedStation.id) {
        mp3El.setAttribute("data-station", lockedStation.id);
        mp3El.src = targetSrc;
        mp3El.load();
      }
      mp3El.volume = 0.55;
      mp3El.play().catch(() => {});
      return () => {
        mp3El.pause();
      };
    }

    if (mp3AudioRef.current) {
      mp3AudioRef.current.pause();
    }

    // Otherwise run the station's real-time synthesized musical loop when locked
    if (!lockedStation) return undefined;

    const pattern =
      STATION_SYNTH_PATTERNS[lockedStation.id] ||
      STATION_SYNTH_PATTERNS["st-100"];
    stepIdxRef.current = 0;

    const playNote = () => {
      if (!audioCtxRef.current || !synthGainRef.current) return;
      if (audioCtxRef.current.state === "suspended") {
        setNeedsUnmuteTap(true);
        return;
      }
      setNeedsUnmuteTap(false);
      const noteFreq = pattern.notes[stepIdxRef.current % pattern.notes.length];
      stepIdxRef.current += 1;
      if (!noteFreq) return;

      const t0 = audioCtxRef.current.currentTime;
      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      osc.type = pattern.type;
      osc.frequency.setValueAtTime(noteFreq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(pattern.vol, t0 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + pattern.dur);
      osc.connect(gain);
      gain.connect(synthGainRef.current);
      osc.start(t0);
      osc.stop(t0 + pattern.dur + 0.03);
    };

    playNote();
    const timer = window.setInterval(playNote, pattern.stepMs);
    return () => window.clearInterval(timer);
  }, [radioAudioOn, lockedStation, signalStrength, mp3ExistsMap]);

  useEffect(() => {
    if (!lockedStation) return;
    if (!visitedIds.includes(lockedStation.id)) {
      const next = [...visitedIds, lockedStation.id];
      setVisitedIds(next);
      logChoice({
        section: "E05 Radio FM",
        action: "Station Tuned",
        detail: lockedStation.name,
      });

      if (lockedStation.isSecret) {
        onUnlockKey?.("key-15");
      }

      const mainDone = ["st-88", "st-94", "st-100"].every((id) =>
        next.includes(id)
      );
      if (mainDone && !completedSent) {
        setCompletedSent(true);
        onShowToast?.("📻 All 3 Main FM Stations Tuned! ✨", "gold");
        onComplete?.(`Tuned ${next.length}/4 FM Stations`);
      }
    }
  }, [lockedStation, visitedIds, completedSent, onComplete, onUnlockKey, onShowToast]);

  const handleFreqChange = (val) => {
    handleResumeSuspendedCtx();
    const rounded = Math.round(val * 10) / 10;
    setFreq(rounded);
  };

  const needlePct = ((freq - 88) / (108 - 88)) * 100;
  const isActivelyPlaying = radioAudioOn && Boolean(lockedStation) && !needsUnmuteTap;

  return (
    <div className="mx-auto max-w-2xl" onPointerDown={handleResumeSuspendedCtx}>
      <div className="glass-plum rounded-3xl border-[#ffd700]/40 bg-gradient-to-b from-[#21121e]/95 to-[#120715]/95 p-5 sm:p-7">
        {/* Top Radio Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Radio className="h-5 w-5 text-[#ffe066]" />
            <h3 className="text-base font-bold text-[#ffe066]">
              Khushi FM Retro Tuner
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {radioAudioOn && needsUnmuteTap && (
              <m.button
                type="button"
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.1, repeat: Infinity }}
                onClick={handleResumeSuspendedCtx}
                className="cursor-pointer rounded-full border border-[#ffe066]/60 bg-[#ffe066]/20 px-3 py-1 text-[11px] font-bold text-[#ffe066]"
              >
                🔊 Tap tuner to unmute
              </m.button>
            )}

            <button
              type="button"
              onClick={handleToggleRadioAudio}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${
                radioAudioOn
                  ? "border-[#7ef7b8]/50 bg-[#123325] text-[#a5ffd0]"
                  : "border-white/15 bg-white/10 text-white"
              }`}
            >
              {radioAudioOn ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#7ef7b8]" /> 🔊 Radio
                  Audio ON
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-white/65" /> 🔇 Radio
                  Audio OFF
                </>
              )}
            </button>
          </div>
        </div>

        {/* Analog Frequency Dial */}
        <div className="mt-5 rounded-2xl border border-[#ffd700]/35 bg-[#0b040e] p-4">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-3xl font-bold text-[#ff7eb3] text-glow-rose">
              {freq.toFixed(1)}{" "}
              <span className="text-sm text-[#ffe066]">MHz</span>
            </span>
            <span className="text-[11px] font-semibold text-[#7ef7b8]">
              Signal: {signalStrength}%
            </span>
          </div>

          {/* Needle Scale */}
          <div className="relative mt-4 h-7 rounded-lg border border-white/10 bg-black/60 px-2">
            <div className="flex h-full items-center justify-between font-mono text-[9px] text-white/40">
              <span>88.0</span>
              <span>94.5</span>
              <span>100.0</span>
              <span>108.0</span>
            </div>
            <div
              style={{ left: `${needlePct}%` }}
              className="absolute bottom-0 top-0 w-1 -translate-x-1/2 rounded-full bg-[#ffd700] shadow-[0_0_12px_#ffd700]"
            />
          </div>

          {/* Slider + Nudge Buttons */}
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleFreqChange(Math.max(88, freq - 0.5))}
              className="cursor-pointer rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-bold text-white"
            >
              -0.5
            </button>
            <input
              type="range"
              min={88}
              max={108}
              step={0.5}
              value={freq}
              onChange={(e) => handleFreqChange(Number(e.target.value))}
              className="flex-1 accent-[#ff7eb3]"
            />
            <button
              type="button"
              onClick={() => handleFreqChange(Math.min(108, freq + 0.5))}
              className="cursor-pointer rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-bold text-white"
            >
              +0.5
            </button>
          </div>

          {/* Quick Jump Preset Pills */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {E05_DATA.stations.map((st) => {
              const visited = visitedIds.includes(st.id);
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    handleResumeSuspendedCtx();
                    triggerHaptic(12);
                    setFreq(st.freq);
                  }}
                  className={`cursor-pointer rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                    Math.abs(freq - st.freq) <= 0.6
                      ? "border-[#ffd700] bg-[#ffd700]/20 text-[#ffe066]"
                      : visited
                        ? "border-[#7ef7b8]/45 bg-[#123325] text-[#a5ffd0]"
                        : "border-white/15 bg-white/5 text-white/70"
                  }`}
                >
                  {visited ? "✓ " : ""}
                  {st.freq.toFixed(1)} FM
                </button>
              );
            })}
          </div>
        </div>

        {/* Locked Station Content + 5-Bar Live Equalizer */}
        <div className="mt-5 min-h-[155px] rounded-2xl border border-[#ff7eb3]/30 bg-black/35 p-5">
          {lockedStation ? (
            <m.div
              key={lockedStation.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#ff7eb3]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#ffb6d5]">
                  {lockedStation.badge}
                </span>

                {/* Live Animated 5-Bar On-Air Equalizer */}
                {isActivelyPlaying && (
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#7ef7b8]/40 bg-[#123325] px-2.5 py-0.5 text-[10px] font-bold text-[#a5ffd0]">
                    <span className="flex h-3 items-end gap-[2px]">
                      {[0, 1, 2, 3, 4].map((barIdx) => (
                        <m.span
                          key={barIdx}
                          animate={{
                            scaleY: [0.35, 1, 0.45, 0.9, 0.35],
                          }}
                          transition={{
                            duration: 0.75 + barIdx * 0.12,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          style={{ transformOrigin: "bottom" }}
                          className="h-3 w-[2.5px] rounded-full bg-[#7ef7b8]"
                        />
                      ))}
                    </span>
                    <span>On Air</span>
                  </div>
                )}
              </div>

              <h4 className="mt-2 text-sm font-bold text-[#ffe066]">
                {lockedStation.name}
              </h4>

              {lockedStation.cards ? (
                <div className="mt-2.5">
                  <p className="text-xs leading-relaxed text-white sm:text-sm">
                    {lockedStation.cards[cardIdx]}
                  </p>
                  <div className="mt-3 flex gap-2">
                    {lockedStation.cards.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCardIdx(idx)}
                        className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold ${
                          cardIdx === idx
                            ? "bg-[#ffd700] text-[#17061b]"
                            : "bg-white/10 text-white/75"
                        }`}
                      >
                        Card {idx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-[#ffe9f4] sm:text-sm">
                  {lockedStation.text}
                </p>
              )}
            </m.div>
          ) : (
            <div className="py-6 text-center text-xs text-white/55">
              kshhhh... Static noise! Tuner ko 88.0, 94.5, 100.0 ya 108.0 FM par
              slide karein 📻
            </div>
          )}
        </div>

        {completedSent && (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> Radio Tour Complete! (Explore
            piece unlocked)
          </p>
        )}
      </div>
    </div>
  );
}
