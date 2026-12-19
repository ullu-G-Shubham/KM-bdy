import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import { Play, Square, AlertTriangle, CheckCircle2 } from "lucide-react";
import { E40_DATA } from "./data";
import { audioEngine } from "../../../../engine/audioEngine";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E40NapMixer({ onComplete, onShowToast }) {
  const [playing, setPlaying] = useState(false);
  const [vols, setVols] = useState({ fan: 45, rain: 55, lofi: 50, coffee: 30 });
  const [activePreset, setActivePreset] = useState("");
  const [bandarChaos, setBandarChaos] = useState(false);
  const [testedChannelsOrPresets, setTestedChannelsOrPresets] = useState(0);
  const [testedBandar, setTestedBandar] = useState(false);
  const [completedSent, setCompletedSent] = useState(false);

  const ctxRef = useRef(null);
  const gainsRef = useRef({});
  const chordTimerRef = useRef(null);
  const bandarTimerRef = useRef(null);
  const bgPausedRef = useRef(false);

  const stopSynth = () => {
    if (chordTimerRef.current) {
      window.clearInterval(chordTimerRef.current);
      chordTimerRef.current = null;
    }
    if (bandarTimerRef.current) {
      window.clearInterval(bandarTimerRef.current);
      bandarTimerRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    gainsRef.current = {};
    if (bgPausedRef.current) {
      bgPausedRef.current = false;
      audioEngine.resumeAfterVoice();
    }
  };

  useEffect(() => {
    return () => stopSynth();
  }, []);

  useEffect(() => {
    if (!ctxRef.current) return;
    const g = gainsRef.current;
    if (g.fan) g.fan.gain.value = (vols.fan / 100) * 0.18;
    if (g.rain) g.rain.gain.value = (vols.rain / 100) * 0.14;
    if (g.lofi) g.lofi.gain.value = (vols.lofi / 100) * 0.11;
    if (g.coffee) g.coffee.gain.value = (vols.coffee / 100) * 0.08;
  }, [vols]);

  const checkDone = (nextInteractions, nextBandar) => {
    if (nextInteractions >= 2 && nextBandar && !completedSent) {
      setCompletedSent(true);
      logChoice({
        section: "E30 Nap Mixer",
        action: "Nap Soundscape Mixed",
        detail: `Preset/Mix: ${activePreset || "Custom"} | Survived Bandar Sena!`,
      });
      onComplete?.(`Nap Mixer (${activePreset || "Custom Mix"})`);
    }
  };

  const startSynth = () => {
    if (!bgPausedRef.current) {
      bgPausedRef.current = true;
      audioEngine.pauseForVoice();
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    ctxRef.current = ctx;

    // Noise buffer for fan, rain, coffee crackle
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    // 1. Fan (lowpass hum)
    const fanSrc = ctx.createBufferSource();
    fanSrc.buffer = buf;
    fanSrc.loop = true;
    const fanFilter = ctx.createBiquadFilter();
    fanFilter.type = "lowpass";
    fanFilter.frequency.value = 180;
    const fanGain = ctx.createGain();
    fanGain.gain.value = (vols.fan / 100) * 0.18;
    fanSrc.connect(fanFilter);
    fanFilter.connect(fanGain);
    fanGain.connect(ctx.destination);
    fanSrc.start();

    // 2. Soft Baarish (bandpass patter)
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = buf;
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = 1200;
    const rainGain = ctx.createGain();
    rainGain.gain.value = (vols.rain / 100) * 0.14;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(ctx.destination);
    rainSrc.start();

    // 3. Lofi Chord Loop
    const lofiGain = ctx.createGain();
    lofiGain.gain.value = (vols.lofi / 100) * 0.11;
    lofiGain.connect(ctx.destination);

    const chords = [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ];
    let chordStep = 0;
    const triggerChord = () => {
      if (!ctxRef.current) return;
      const notes = chords[chordStep % chords.length];
      chordStep += 1;
      notes.forEach((f) => {
        const osc = ctx.createOscillator();
        const cg = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        cg.gain.setValueAtTime(0.001, ctx.currentTime);
        cg.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + 0.18);
        cg.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.9);
        osc.connect(cg);
        cg.connect(lofiGain);
        osc.start();
        osc.stop(ctx.currentTime + 1.95);
      });
    };
    triggerChord();
    chordTimerRef.current = window.setInterval(triggerChord, 2000);

    // 4. Coffee warm ambiance
    const coffeeSrc = ctx.createBufferSource();
    coffeeSrc.buffer = buf;
    coffeeSrc.loop = true;
    const coffeeFilter = ctx.createBiquadFilter();
    coffeeFilter.type = "highpass";
    coffeeFilter.frequency.value = 2600;
    const coffeeGain = ctx.createGain();
    coffeeGain.gain.value = (vols.coffee / 100) * 0.08;
    coffeeSrc.connect(coffeeFilter);
    coffeeFilter.connect(coffeeGain);
    coffeeGain.connect(ctx.destination);
    coffeeSrc.start();

    gainsRef.current = {
      fan: fanGain,
      rain: rainGain,
      lofi: lofiGain,
      coffee: coffeeGain,
    };
    setPlaying(true);
  };

  const handleTogglePlay = () => {
    triggerHaptic(15);
    if (playing) {
      stopSynth();
      setPlaying(false);
    } else {
      startSynth();
    }
  };

  const handleVolumeChange = (id, val) => {
    setVols((prev) => ({ ...prev, [id]: val }));
    const nextCount = testedChannelsOrPresets + 1;
    setTestedChannelsOrPresets(nextCount);
    checkDone(nextCount, testedBandar);
  };

  const handlePreset = (pr) => {
    triggerHaptic(14);
    setActivePreset(pr.label);
    setVols(pr.vols);
    if (!playing) startSynth();
    const nextCount = testedChannelsOrPresets + 1;
    setTestedChannelsOrPresets(nextCount);
    checkDone(nextCount, testedBandar);
  };

  const handleBandarSenaTrap = () => {
    triggerHaptic([35, 30, 35]);
    if (!playing) startSynth();
    setBandarChaos(true);
    setTestedBandar(true);
    onShowToast?.(
      "🚨 BANDAR SENA ENTERED! Ma'am aaj chhutti do! (VIP Nap Ruined 😂)",
      "warn"
    );

    if (bandarTimerRef.current) window.clearInterval(bandarTimerRef.current);
    bandarTimerRef.current = window.setInterval(() => {
      if (!ctxRef.current) return;
      const ctx = ctxRef.current;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(300 + Math.random() * 650, ctx.currentTime);
      g.gain.setValueAtTime(0.08, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    }, 260);

    checkDone(testedChannelsOrPresets, true);
  };

  const handleShantKaro = () => {
    triggerHaptic(16);
    if (bandarTimerRef.current) {
      window.clearInterval(bandarTimerRef.current);
      bandarTimerRef.current = null;
    }
    setBandarChaos(false);
    onShowToast?.("🤫 Peace restored! Enjoy your VIP Nap ✨", "gold");
  };

  return (
    <div className="mx-auto max-w-2xl">
      <m.div
        animate={bandarChaos ? { x: [0, -6, 6, -5, 5, 0] } : { x: 0 }}
        transition={bandarChaos ? { duration: 0.4, repeat: Infinity } : undefined}
        className={`glass-plum rounded-3xl p-5 sm:p-6 ${
          bandarChaos ? "border-2 border-red-400 shadow-[0_0_40px_rgba(248,113,113,0.45)]" : ""
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[#fde047]">
            🎧 VIP Afternoon Nap Mixer
          </h3>
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#c084fc] to-[#fde047] px-4 py-2 text-xs font-bold text-[#17061b] shadow-md"
          >
            {playing ? (
              <>
                <Square className="h-3.5 w-3.5" /> Stop Soundscape
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" /> Start Lofi Nap
              </>
            )}
          </button>
        </div>

        {/* 3 Presets */}
        <div className="mt-4 flex flex-wrap gap-2">
          {E40_DATA.presets.map((pr) => (
            <button
              key={pr.id}
              type="button"
              onClick={() => handlePreset(pr)}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold ${
                activePreset === pr.label
                  ? "border-[#fde047] bg-[#fde047]/20 text-[#fde047]"
                  : "border-white/15 bg-white/8 text-white/80"
              }`}
            >
              {pr.label}
            </button>
          ))}
        </div>

        {/* 4 Independent Mixable Channels */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {E40_DATA.channels.map((ch) => (
            <div
              key={ch.id}
              className="rounded-2xl border border-white/12 bg-black/35 p-3.5"
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-white">{ch.label}</span>
                <span className="font-mono text-[#7dd3fc]">{vols[ch.id]}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={vols[ch.id]}
                onChange={(e) => handleVolumeChange(ch.id, Number(e.target.value))}
                className="mt-2.5 w-full accent-[#c084fc]"
              />
            </div>
          ))}
        </div>

        {/* Bandar Sena Trap */}
        <div className="mt-5 text-center">
          {!bandarChaos ? (
            <m.button
              type="button"
              onClick={handleBandarSenaTrap}
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-red-400/60 bg-red-950/55 px-5 py-2.5 text-xs font-bold text-red-200"
            >
              <AlertTriangle className="h-4 w-4 text-amber-300" /> 🐒 Bandar Sena
              Mode (Do Not Press!)
            </m.button>
          ) : (
            <div className="rounded-2xl border border-red-400 bg-red-950/60 p-4">
              <p className="text-xs font-bold text-red-200">
                🚨 BANDAR SENA ENTERED! Ma&apos;am aaj chhutti do! (VIP Nap
                Ruined 😂)
              </p>
              <button
                type="button"
                onClick={handleShantKaro}
                className="mt-2.5 cursor-pointer rounded-full bg-[#fde047] px-4 py-1.5 text-xs font-bold text-[#17061b]"
              >
                🤫 Shant Karo
              </button>
            </div>
          )}
        </div>

        {completedSent && (
          <p className="mt-3 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
            <CheckCircle2 className="h-4 w-4" /> Nap Mixer Completed!
          </p>
        )}
      </m.div>
    </div>
  );
}
