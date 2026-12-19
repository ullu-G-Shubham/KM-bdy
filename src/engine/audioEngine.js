import { BG_PLAYLIST_FILES } from "virtual:bg-playlist";
import { GLOBAL_CONFIG } from "../config/globalConfig";
import { checkOptionalMediaExists, getMediaUrl } from "../utils/mediaHelper";

const QUEUE_STORAGE_KEY = "khushi_bg_playlist_queue";
const INDEX_STORAGE_KEY = "khushi_bg_playlist_idx";

function fisherYatesShuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function sameTrackSet(candidateQueue, expectedTracks) {
  if (!Array.isArray(candidateQueue)) return false;
  if (candidateQueue.length !== expectedTracks.length) return false;
  const expectedSet = new Set(expectedTracks);
  const seen = new Set();
  for (const item of candidateQueue) {
    if (typeof item !== "string" || !expectedSet.has(item) || seen.has(item)) {
      return false;
    }
    seen.add(item);
  }
  return seen.size === expectedSet.size;
}

class PersistentAudioEngine {
  constructor() {
    this.welcomeAudio = null;
    this.globalAudio = null;

    this.audioCtx = null;
    this.analyser = null;
    this.welcomeSource = null;
    this.globalSource = null;
    this.freqData = null;

    this.isPlaying = false;
    this.activeSceneTrack = "none"; // "none" | "welcome" | "global"

    // Independent manual mute preferences per zone (both default unmuted)
    this.welcomeMuted = false;
    this.globalMuted = false;

    this.voicePauseCount = 0;
    this.isPausedForVoice = false;
    this.wasPlayingBeforeVoice = false;

    this._welcomeChecked = false;
    this._welcomeAvailable = false;
    this._trackSwapSeq = 0;
    this._globalStarting = false;
    this._welcomeStarting = false;

    this._availableTracks = Array.isArray(BG_PLAYLIST_FILES)
      ? BG_PLAYLIST_FILES.filter(
          (f) => typeof f === "string" && f.trim().length > 0
        )
      : [];
    this.playlistQueue = [];
    this.currentTrackIndex = 0;
    this._loadedGlobalFile = null;
    this._consecutiveGlobalErrors = 0;

    this.hasError = false;
    this.baseVolume = 0.45;
    this.listeners = new Set();
    this.energyListeners = new Set();
    this.energyTimer = null;
    this.fadeInterval = null;

    this._initPlaylistQueue();
  }

  _persistPlaylistQueue() {
    try {
      window.localStorage.setItem(
        QUEUE_STORAGE_KEY,
        JSON.stringify(this.playlistQueue)
      );
      window.localStorage.setItem(
        INDEX_STORAGE_KEY,
        String(this.currentTrackIndex)
      );
    } catch {
      // Ignore storage write failures
    }
  }

  _persistPlaylistIndex() {
    try {
      window.localStorage.setItem(
        INDEX_STORAGE_KEY,
        String(this.currentTrackIndex)
      );
    } catch {
      // Ignore storage write failures
    }
  }

  _initPlaylistQueue() {
    if (this._availableTracks.length === 0) {
      this.playlistQueue = [];
      this.currentTrackIndex = 0;
      this._persistPlaylistQueue();
      return;
    }

    let restoredQueue = null;
    let restoredIdx = 0;

    try {
      const rawQueue = window.localStorage.getItem(QUEUE_STORAGE_KEY);
      if (rawQueue) {
        const parsed = JSON.parse(rawQueue);
        if (sameTrackSet(parsed, this._availableTracks)) {
          restoredQueue = parsed;
        }
      }
      const rawIdx = window.localStorage.getItem(INDEX_STORAGE_KEY);
      if (rawIdx !== null) {
        const num = parseInt(rawIdx, 10);
        if (
          restoredQueue &&
          Number.isInteger(num) &&
          num >= 0 &&
          num < restoredQueue.length
        ) {
          restoredIdx = num;
        }
      }
    } catch {
      restoredQueue = null;
    }

    if (restoredQueue) {
      this.playlistQueue = restoredQueue;
      this.currentTrackIndex = restoredIdx;
      return;
    }

    this.playlistQueue = fisherYatesShuffle(this._availableTracks);
    this.currentTrackIndex = 0;
    this._persistPlaylistQueue();
  }

  reshufflePlaylist() {
    if (this._availableTracks.length === 0) {
      this.playlistQueue = [];
      this.currentTrackIndex = 0;
    } else {
      this.playlistQueue = fisherYatesShuffle(this._availableTracks);
      this.currentTrackIndex = 0;
    }
    this._loadedGlobalFile = null;
    this._consecutiveGlobalErrors = 0;
    this._persistPlaylistQueue();
    this._notify();
    return [...this.playlistQueue];
  }

  _getCurrentGlobalTrackUrl() {
    const file = this.playlistQueue[this.currentTrackIndex];
    if (!file) return "";
    return getMediaUrl(`00-global/${file}`);
  }

  _configureAudioSession() {
    try {
      if (typeof navigator !== "undefined" && "audioSession" in navigator) {
        navigator.audioSession.type = "playback";
      }
    } catch {
      // Ignore if browser does not permit setting audioSession
    }
  }

  _clearFade() {
    if (this.fadeInterval) {
      window.clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }
  }

  async _isWelcomeSongAvailable() {
    if (this._welcomeChecked) return this._welcomeAvailable;
    const rel =
      GLOBAL_CONFIG.media.welcomeSong || "main/02-welcome/welcome-song-1.mp3";
    const exists = await checkOptionalMediaExists(rel);
    this._welcomeChecked = true;
    this._welcomeAvailable = Boolean(exists);
    return this._welcomeAvailable;
  }

  _ensureWelcomeAudioElement() {
    if (this.welcomeAudio) return this.welcomeAudio;
    this._configureAudioSession();
    const rel =
      GLOBAL_CONFIG.media.welcomeSong || "main/02-welcome/welcome-song-1.mp3";
    const audio = new Audio();
    audio.crossOrigin = "anonymous";
    audio.src = getMediaUrl(rel);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = this.baseVolume;

    audio.addEventListener("play", () => {
      if (this.activeSceneTrack !== "welcome") {
        audio.pause();
        return;
      }
      this.isPlaying = true;
      this.hasError = false;
      this._startEnergyLoop();
      this._notify();
    });

    audio.addEventListener("pause", () => {
      if (this.activeSceneTrack === "welcome") {
        this.isPlaying = false;
        this._stopEnergyLoop();
        this._notify();
      }
    });

    // Strict isolation: NEVER fall back to bg-song playlist if welcome-song-1.mp3 fails
    audio.addEventListener("error", () => {
      this._welcomeChecked = true;
      this._welcomeAvailable = false;
      if (this.activeSceneTrack === "welcome") {
        this.isPlaying = false;
        this.hasError = false;
        this._stopEnergyLoop();
        this._notify();
      }
    });

    this.welcomeAudio = audio;
    return audio;
  }

  _ensureGlobalAudioElement() {
    if (this.globalAudio) return this.globalAudio;
    this._configureAudioSession();
    const audio = new Audio();
    audio.crossOrigin = "anonymous";
    audio.loop = this.playlistQueue.length === 1;
    audio.preload = "auto";
    audio.volume = this.baseVolume;

    audio.addEventListener("playing", () => {
      this._consecutiveGlobalErrors = 0;
    });

    audio.addEventListener("play", () => {
      if (this.activeSceneTrack !== "global") {
        audio.pause();
        return;
      }
      this.isPlaying = true;
      this.hasError = false;
      this._startEnergyLoop();
      this._notify();
    });

    audio.addEventListener("pause", () => {
      if (this.activeSceneTrack === "global") {
        this.isPlaying = false;
        this._stopEnergyLoop();
        this._notify();
      }
    });

    audio.addEventListener("ended", () => {
      if (this.activeSceneTrack !== "global" || this.playlistQueue.length <= 1) {
        return;
      }
      const nextIdx = (this.currentTrackIndex + 1) % this.playlistQueue.length;
      this._switchToGlobalIndex(nextIdx, {
        autoplayIfInZone3: !this.globalMuted && this.voicePauseCount === 0,
        unmute: false,
      });
    });

    audio.addEventListener("error", () => {
      if (this.activeSceneTrack !== "global") return;
      this._consecutiveGlobalErrors += 1;

      if (
        this.playlistQueue.length > 1 &&
        this._consecutiveGlobalErrors < this.playlistQueue.length &&
        !this.globalMuted &&
        this.voicePauseCount === 0
      ) {
        const nextIdx =
          (this.currentTrackIndex + 1) % this.playlistQueue.length;
        this._switchToGlobalIndex(nextIdx, {
          autoplayIfInZone3: true,
          unmute: false,
        });
        return;
      }

      this.hasError = true;
      this.isPlaying = false;
      this._stopEnergyLoop();
      this._notify();
    });

    this.globalAudio = audio;
    return audio;
  }

  _ensureAnalyserFor(zone) {
    const audio =
      zone === "welcome"
        ? this.welcomeAudio
        : zone === "global"
          ? this.globalAudio
          : null;
    if (!audio) return;

    try {
      if (!this.audioCtx) {
        const AudioContextClass =
          window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        this.audioCtx = new AudioContextClass();
      }
      if (!this.analyser) {
        const analyser = this.audioCtx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.82;
        analyser.connect(this.audioCtx.destination);
        this.analyser = analyser;
        this.freqData = new Uint8Array(analyser.frequencyBinCount);
      }
      if (zone === "welcome" && !this.welcomeSource) {
        const src = this.audioCtx.createMediaElementSource(audio);
        src.connect(this.analyser);
        this.welcomeSource = src;
      } else if (zone === "global" && !this.globalSource) {
        const src = this.audioCtx.createMediaElementSource(audio);
        src.connect(this.analyser);
        this.globalSource = src;
      }
    } catch {
      // Graceful fallback if Web Audio API fails
    }
  }

  _getActiveAudioElement() {
    if (this.activeSceneTrack === "welcome") return this.welcomeAudio;
    if (this.activeSceneTrack === "global") return this.globalAudio;
    return null;
  }

  _isActiveZoneMuted() {
    if (this.activeSceneTrack === "welcome") return this.welcomeMuted;
    if (this.activeSceneTrack === "global") return this.globalMuted;
    return true;
  }

  _startEnergyLoop() {
    if (this.energyTimer) return;
    this.energyTimer = window.setInterval(() => {
      let energy = 0.25;
      if (this.analyser && this.freqData && this.isPlaying) {
        try {
          this.analyser.getByteFrequencyData(this.freqData);
          const bassBins = 5;
          let sum = 0;
          for (let i = 0; i < bassBins; i += 1) {
            sum += this.freqData[i] || 0;
          }
          energy = Math.min(1, sum / (bassBins * 255));
        } catch {
          energy = 0.25;
        }
      } else if (this.isPlaying) {
        energy = 0.25 + 0.2 * Math.abs(Math.sin(Date.now() / 420));
      }
      this.energyListeners.forEach((cb) => cb(energy));
    }, 65);
  }

  _stopEnergyLoop() {
    if (this.energyTimer) {
      window.clearInterval(this.energyTimer);
      this.energyTimer = null;
    }
    this.energyListeners.forEach((cb) => cb(0));
  }

  _fadeVolumeTo(audio, targetVol, durationMs = 350, onDone) {
    if (!audio) {
      onDone?.();
      return;
    }
    this._clearFade();
    const startVol = audio.volume;
    const steps = 10;
    const stepMs = Math.max(16, Math.floor(durationMs / steps));
    let currentStep = 0;

    this.fadeInterval = window.setInterval(() => {
      currentStep += 1;
      const ratio = currentStep / steps;
      const nextVol = startVol + (targetVol - startVol) * ratio;
      audio.volume = Math.max(0, Math.min(1, nextVol));
      if (currentStep >= steps) {
        this._clearFade();
        onDone?.();
      }
    }, stepMs);
  }

  _stopWelcomeTrack({ resetTime = false } = {}) {
    if (!this.welcomeAudio) return;
    if (!this.welcomeAudio.paused) {
      this.welcomeAudio.pause();
    }
    if (resetTime) {
      try {
        this.welcomeAudio.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata is loaded
      }
    }
  }

  _stopGlobalTrack() {
    if (!this.globalAudio) return;
    if (!this.globalAudio.paused) {
      this.globalAudio.pause();
    }
  }

  async _playWelcomeOnly(expectedSeq) {
    if (this._welcomeStarting) return false;
    this._welcomeStarting = true;
    try {
      const ok = await this._isWelcomeSongAvailable();
      if (
        expectedSeq !== this._trackSwapSeq ||
        this.activeSceneTrack !== "welcome"
      ) {
        return false;
      }
      if (!ok) {
        // Remain silently paused when welcome-song-1.mp3 is absent (never play global playlist)
        this.isPlaying = false;
        this.hasError = false;
        this._notify();
        return false;
      }

      this._stopGlobalTrack();
      this._configureAudioSession();
      const audio = this._ensureWelcomeAudioElement();
      this._ensureAnalyserFor("welcome");

      if (this.audioCtx && this.audioCtx.state === "suspended") {
        this.audioCtx.resume().catch(() => {});
      }

      if (
        expectedSeq !== this._trackSwapSeq ||
        this.activeSceneTrack !== "welcome" ||
        this.welcomeMuted ||
        this.voicePauseCount > 0
      ) {
        return false;
      }

      if (!audio.paused) {
        this.isPlaying = true;
        this._notify();
        return true;
      }

      try {
        audio.volume = 0.04;
        await audio.play();
        if (
          expectedSeq !== this._trackSwapSeq ||
          this.activeSceneTrack !== "welcome"
        ) {
          audio.pause();
          return false;
        }
        this.isPlaying = true;
        this.hasError = false;
        this._fadeVolumeTo(audio, this.baseVolume, 350);
        this._notify();
        return true;
      } catch {
        this.isPlaying = false;
        this._notify();
        return false;
      }
    } finally {
      this._welcomeStarting = false;
    }
  }

  async _playGlobalOnly(expectedSeq, { forceReload = false } = {}) {
    if (this._globalStarting && !forceReload) return false;
    if (
      expectedSeq !== this._trackSwapSeq ||
      this.activeSceneTrack !== "global"
    ) {
      return false;
    }

    if (this.playlistQueue.length === 0) {
      this.hasError = true;
      this.isPlaying = false;
      this._notify();
      return false;
    }

    this._stopWelcomeTrack({ resetTime: true });
    this._configureAudioSession();
    const audio = this._ensureGlobalAudioElement();
    this._ensureAnalyserFor("global");

    const targetFile = this.playlistQueue[this.currentTrackIndex];
    const targetUrl = this._getCurrentGlobalTrackUrl();
    audio.loop = this.playlistQueue.length === 1;

    if (forceReload || this._loadedGlobalFile !== targetFile) {
      if (!audio.paused) {
        audio.pause();
      }
      audio.src = targetUrl;
      audio.load();
      this._loadedGlobalFile = targetFile;
    }

    if (this.audioCtx && this.audioCtx.state === "suspended") {
      this.audioCtx.resume().catch(() => {});
    }

    if (
      expectedSeq !== this._trackSwapSeq ||
      this.activeSceneTrack !== "global" ||
      this.globalMuted ||
      this.voicePauseCount > 0
    ) {
      return false;
    }

    if (!audio.paused && !forceReload) {
      this.isPlaying = true;
      this._notify();
      return true;
    }

    this._globalStarting = true;
    try {
      audio.volume = 0.04;
      await audio.play();
      if (
        expectedSeq !== this._trackSwapSeq ||
        this.activeSceneTrack !== "global"
      ) {
        audio.pause();
        return false;
      }
      this.isPlaying = true;
      this.hasError = false;
      this._fadeVolumeTo(audio, this.baseVolume, 350);
      this._notify();
      return true;
    } catch {
      this.isPlaying = false;
      this._notify();
      return false;
    } finally {
      this._globalStarting = false;
    }
  }

  async _switchToGlobalIndex(
    targetIdx,
    { autoplayIfInZone3 = true, unmute = true } = {}
  ) {
    if (this.playlistQueue.length === 0) return false;
    const bounded =
      ((targetIdx % this.playlistQueue.length) + this.playlistQueue.length) %
      this.playlistQueue.length;
    this.currentTrackIndex = bounded;
    this._loadedGlobalFile = null;
    this._persistPlaylistIndex();

    if (this.activeSceneTrack === "global" && autoplayIfInZone3) {
      if (unmute) {
        this.globalMuted = false;
      }
      this.voicePauseCount = 0;
      this.isPausedForVoice = false;
      this.wasPlayingBeforeVoice = false;
      this._trackSwapSeq += 1;
      const mySeq = this._trackSwapSeq;
      this._clearFade();
      return this._playGlobalOnly(mySeq, { forceReload: true });
    }

    this._notify();
    return false;
  }

  async nextGlobalTrack() {
    if (this.playlistQueue.length === 0) return false;
    this._consecutiveGlobalErrors = 0;
    return this._switchToGlobalIndex(this.currentTrackIndex + 1, {
      autoplayIfInZone3: true,
      unmute: true,
    });
  }

  async prevGlobalTrack() {
    if (this.playlistQueue.length === 0) return false;
    this._consecutiveGlobalErrors = 0;
    return this._switchToGlobalIndex(this.currentTrackIndex - 1, {
      autoplayIfInZone3: true,
      unmute: true,
    });
  }

  async setSceneTrack(zoneName = "global", { forcePlay = false } = {}) {
    const normalized =
      zoneName === "none"
        ? "none"
        : zoneName === "welcome"
          ? "welcome"
          : "global";

    // Coalesce redundant calls for the same already-active zone so back-to-back calls
    // (e.g. handleCompleteSection + useEffect) never abort an in-flight play()
    if (this.activeSceneTrack === normalized && !forcePlay) {
      if (normalized === "none") {
        this._stopWelcomeTrack();
        this._stopGlobalTrack();
        return false;
      }
      if (
        normalized === "welcome" &&
        (this._welcomeStarting ||
          (this.welcomeAudio && !this.welcomeAudio.paused) ||
          this.welcomeMuted)
      ) {
        return Boolean(this.welcomeAudio && !this.welcomeAudio.paused);
      }
      if (
        normalized === "global" &&
        (this._globalStarting ||
          (this.globalAudio && !this.globalAudio.paused) ||
          this.globalMuted)
      ) {
        return Boolean(this.globalAudio && !this.globalAudio.paused);
      }
    }

    this.activeSceneTrack = normalized;
    this._trackSwapSeq += 1;
    const mySeq = this._trackSwapSeq;
    this._clearFade();

    // Zone 1: main-01 (no music allowed)
    if (normalized === "none") {
      this._stopWelcomeTrack();
      this._stopGlobalTrack();
      this.voicePauseCount = 0;
      this.isPausedForVoice = false;
      this.wasPlayingBeforeVoice = false;
      this.isPlaying = false;
      this.hasError = false;
      this._stopEnergyLoop();
      this._notify();
      return false;
    }

    // Zone 2: main-02 (welcome-song-1.mp3 ONLY, zero fallback to global playlist)
    if (normalized === "welcome") {
      this._stopGlobalTrack();
      if (forcePlay) {
        this.welcomeMuted = false;
      }
      if (this.welcomeMuted || this.voicePauseCount > 0) {
        this._stopWelcomeTrack();
        this.isPlaying = false;
        this._stopEnergyLoop();
        this._notify();
        return false;
      }
      return this._playWelcomeOnly(mySeq);
    }

    // Zone 3: main-03+ & Explore (pre-shuffled global playlist; stop & reset welcome song)
    this._stopWelcomeTrack({ resetTime: true });
    if (forcePlay) {
      this.globalMuted = false;
    }
    if (this.globalMuted || this.voicePauseCount > 0) {
      this._stopGlobalTrack();
      this.isPlaying = false;
      this._stopEnergyLoop();
      this._notify();
      return false;
    }
    return this._playGlobalOnly(mySeq);
  }

  async playBgMusic() {
    if (this.activeSceneTrack === "none") {
      return false;
    }
    this.voicePauseCount = 0;
    this.isPausedForVoice = false;
    this.wasPlayingBeforeVoice = false;

    if (this.activeSceneTrack === "welcome") {
      this.welcomeMuted = false;
      return this._playWelcomeOnly(this._trackSwapSeq);
    }

    this.globalMuted = false;
    return this._playGlobalOnly(this._trackSwapSeq);
  }

  pauseBgMusic() {
    this._clearFade();
    this.voicePauseCount = 0;
    this.isPausedForVoice = false;
    this.wasPlayingBeforeVoice = false;

    if (this.activeSceneTrack === "welcome") {
      this.welcomeMuted = true;
      this._stopWelcomeTrack();
    } else if (this.activeSceneTrack === "global") {
      this.globalMuted = true;
      this._stopGlobalTrack();
    } else {
      this._stopWelcomeTrack();
      this._stopGlobalTrack();
    }

    this.isPlaying = false;
    this._stopEnergyLoop();
    this._notify();
  }

  async toggleBgMusic() {
    if (this.activeSceneTrack === "none") {
      return false;
    }
    const activeAudio = this._getActiveAudioElement();
    const currentlyPlaying = Boolean(activeAudio && !activeAudio.paused);
    if (currentlyPlaying) {
      this.pauseBgMusic();
      return false;
    }
    return this.playBgMusic();
  }

  pauseForVoice() {
    if (this.activeSceneTrack === "none") return;

    const activeAudio = this._getActiveAudioElement();
    if (this.voicePauseCount === 0) {
      this.wasPlayingBeforeVoice =
        Boolean(activeAudio && !activeAudio.paused) ||
        !this._isActiveZoneMuted();
    }
    this.voicePauseCount += 1;
    this.isPausedForVoice = true;

    if (!activeAudio || activeAudio.paused) {
      this._notify();
      return;
    }

    this._fadeVolumeTo(activeAudio, 0.02, 240, () => {
      if (this.voicePauseCount > 0 && !activeAudio.paused) {
        activeAudio.pause();
      }
      this._notify();
    });
  }

  resumeAfterVoice() {
    this.voicePauseCount = Math.max(0, this.voicePauseCount - 1);
    if (this.voicePauseCount > 0) return;

    const shouldResume =
      this.wasPlayingBeforeVoice &&
      !this._isActiveZoneMuted() &&
      this.activeSceneTrack !== "none";
    this.isPausedForVoice = false;
    this.wasPlayingBeforeVoice = false;

    if (shouldResume) {
      if (this.activeSceneTrack === "welcome") {
        this._playWelcomeOnly(this._trackSwapSeq);
      } else if (this.activeSceneTrack === "global") {
        this._playGlobalOnly(this._trackSwapSeq);
      }
    }
    this._notify();
  }

  resetVoicePause() {
    this.voicePauseCount = 0;
    this.isPausedForVoice = false;
    this.wasPlayingBeforeVoice = false;

    if (this.activeSceneTrack === "none" || this._isActiveZoneMuted()) {
      this._notify();
      return;
    }

    const activeAudio = this._getActiveAudioElement();
    if (!activeAudio || activeAudio.paused) {
      if (this.activeSceneTrack === "welcome") {
        this._playWelcomeOnly(this._trackSwapSeq);
      } else if (this.activeSceneTrack === "global") {
        this._playGlobalOnly(this._trackSwapSeq);
      }
    }
    this._notify();
  }

  resetMuteStates() {
    this.welcomeMuted = false;
    this.globalMuted = false;
    this.voicePauseCount = 0;
    this.isPausedForVoice = false;
    this.wasPlayingBeforeVoice = false;
    this._consecutiveGlobalErrors = 0;
  }

  getPlaylistState() {
    return {
      currentIndex: this.currentTrackIndex,
      totalTracks: this.playlistQueue.length,
      currentFile: this.playlistQueue[this.currentTrackIndex] || null,
      mode: this.activeSceneTrack,
    };
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      isPausedForVoice: this.isPausedForVoice,
      hasError: this.hasError,
      activeSceneTrack: this.activeSceneTrack,
      welcomeMuted: this.welcomeMuted,
      globalMuted: this.globalMuted,
      playlist: this.getPlaylistState(),
    };
  }

  subscribe(cb) {
    this.listeners.add(cb);
    cb(this.getState());
    return () => this.listeners.delete(cb);
  }

  subscribeEnergy(cb) {
    this.energyListeners.add(cb);
    return () => this.energyListeners.delete(cb);
  }

  _notify() {
    const snapshot = this.getState();
    this.listeners.forEach((cb) => cb(snapshot));
  }
}

export const audioEngine = new PersistentAudioEngine();
