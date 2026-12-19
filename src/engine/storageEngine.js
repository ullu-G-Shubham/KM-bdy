import LZString from "lz-string";
import {
  getDiaryEntries,
  restoreDiaryEntries,
} from "./choiceLogger";
import { TOTAL_MAIN_SECTIONS } from "../config/globalConfig";
import {
  EXPLORE_ITEMS,
  TOTAL_EXPLORE_SECTIONS,
} from "../sections/explore/khushiNagriData";

const VALID_EXPLORE_IDS = new Set(EXPLORE_ITEMS.map((it) => it.id));

export const STORAGE_KEY = "khushi_bday_v1";

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createInitialState() {
  return {
    unlockedMainUpTo: 1,
    completedMain: [],
    foundKeys: [],
    mainPuzzlePieces: [],
    explorePuzzlePieces: [],
    mainPuzzleOrder: shuffleArray(Array.from({ length: 10 }, (_, i) => i)),
    explorePuzzleOrder: shuffleArray(
      Array.from({ length: TOTAL_EXPLORE_SECTIONS }, (_, i) => i)
    ),
    exploreUnlocked: false,
    visitedTownSpots: [],
    completedExplore: [],
    magicWandUnlocked: false,
    magicWandEnabled: false,
    royalCrownUnlocked: false,
    signedContractName: "",
    contractSigned: false,
    creatorMode: false,
    lastVisitedSection: 1,
  };
}

function sanitizeState(raw) {
  const base = createInitialState();
  if (!raw || typeof raw !== "object") return base;

  const unlockedMainUpTo =
    typeof raw.unlockedMainUpTo === "number" &&
    raw.unlockedMainUpTo >= 1 &&
    raw.unlockedMainUpTo <= TOTAL_MAIN_SECTIONS
      ? Math.floor(raw.unlockedMainUpTo)
      : 1;

  const completedMain = Array.isArray(raw.completedMain)
    ? Array.from(
        new Set(
          raw.completedMain.filter(
            (n) => typeof n === "number" && n >= 1 && n <= TOTAL_MAIN_SECTIONS
          )
        )
      ).sort((a, b) => a - b)
    : [];

  const foundKeys = Array.isArray(raw.foundKeys)
    ? Array.from(new Set(raw.foundKeys.filter((k) => typeof k === "string")))
    : [];

  const mainPuzzleOrder =
    Array.isArray(raw.mainPuzzleOrder) && raw.mainPuzzleOrder.length === 10
      ? raw.mainPuzzleOrder
      : base.mainPuzzleOrder;

  const explorePuzzleOrder =
    Array.isArray(raw.explorePuzzleOrder) &&
    raw.explorePuzzleOrder.length === TOTAL_EXPLORE_SECTIONS
      ? raw.explorePuzzleOrder
      : base.explorePuzzleOrder;

  const mainPuzzlePieces = Array.isArray(raw.mainPuzzlePieces)
    ? Array.from(
        new Set(
          raw.mainPuzzlePieces.filter(
            (n) => typeof n === "number" && n >= 0 && n < 10
          )
        )
      )
    : [];

  const completedExplore = Array.isArray(raw.completedExplore)
    ? Array.from(
        new Set(
          raw.completedExplore.filter(
            (s) => typeof s === "string" && VALID_EXPLORE_IDS.has(s)
          )
        )
      )
    : [];

  const rawExplorePieces = Array.isArray(raw.explorePuzzlePieces)
    ? Array.from(
        new Set(
          raw.explorePuzzlePieces.filter(
            (n) =>
              typeof n === "number" && n >= 0 && n < TOTAL_EXPLORE_SECTIONS
          )
        )
      )
    : [];

  const explorePuzzlePieces = rawExplorePieces.slice(
    0,
    Math.min(rawExplorePieces.length, Math.max(completedExplore.length, 0))
  );

  const visitedTownSpots = Array.isArray(raw.visitedTownSpots)
    ? Array.from(
        new Set(raw.visitedTownSpots.filter((s) => typeof s === "string"))
      )
    : [];

  const exploreUnlocked =
    Boolean(raw.exploreUnlocked) ||
    completedMain.includes(TOTAL_MAIN_SECTIONS);
  const magicWandUnlocked = Boolean(raw.magicWandUnlocked);
  const magicWandEnabled = Boolean(raw.magicWandEnabled) && magicWandUnlocked;
  const royalCrownUnlocked = Boolean(raw.royalCrownUnlocked);
  const signedContractName =
    typeof raw.signedContractName === "string" ? raw.signedContractName : "";
  const contractSigned = Boolean(raw.contractSigned);

  const creatorMode = Boolean(raw.creatorMode);
  const lastVisitedSection =
    raw.lastVisitedSection === "explore"
      ? "explore"
      : typeof raw.lastVisitedSection === "number" &&
          raw.lastVisitedSection >= 1 &&
          raw.lastVisitedSection <= TOTAL_MAIN_SECTIONS
        ? Math.floor(raw.lastVisitedSection)
        : 1;

  return {
    unlockedMainUpTo,
    completedMain,
    foundKeys,
    mainPuzzlePieces,
    explorePuzzlePieces,
    mainPuzzleOrder,
    explorePuzzleOrder,
    exploreUnlocked,
    visitedTownSpots,
    completedExplore,
    magicWandUnlocked,
    magicWandEnabled,
    royalCrownUnlocked,
    signedContractName,
    contractSigned,
    creatorMode,
    lastVisitedSection,
  };
}

export function loadProgressState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialState();
      saveProgressState(fresh);
      return fresh;
    }
    return sanitizeState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

export function saveProgressState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function resetAllProgress() {
  try {
    window.localStorage.removeItem("khushi_wish_stars_v1");
  } catch {
    // Ignore
  }
  const fresh = createInitialState();
  saveProgressState(fresh);
  return fresh;
}

export async function hardResetAllDataAndCache() {
  try {
    window.localStorage.clear();
  } catch {
    // Ignore
  }
  try {
    window.sessionStorage.clear();
  } catch {
    // Ignore
  }
  try {
    if (typeof window !== "undefined" && "caches" in window) {
      const keys = await window.caches.keys();
      await Promise.all(keys.map((k) => window.caches.delete(k)));
    }
  } catch {
    // Ignore
  }
  try {
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
  } catch {
    // Ignore
  }
  window.location.replace(window.location.pathname + window.location.search);
}

export function formatSectionHash(sectionTarget) {
  if (sectionTarget === "explore") return "#explore";
  if (typeof sectionTarget === "string" && /^E\d{2}$/i.test(sectionTarget)) {
    return `#explore-${sectionTarget.toLowerCase()}`;
  }
  const padded = String(sectionTarget).padStart(2, "0");
  return `#main-${padded}`;
}

export function parseSectionFromHash(hashStr) {
  if (!hashStr) return null;
  const trimmed = String(hashStr).trim();
  if (/^#?explore$/i.test(trimmed)) {
    return "explore";
  }
  const exploreItemMatch = trimmed.match(/^#?explore-(e\d{2})$/i);
  if (exploreItemMatch) {
    return exploreItemMatch[1].toUpperCase();
  }
  const match = trimmed.match(/^#?main-(\d{1,2})$/i);
  if (!match) return null;
  const num = parseInt(match[1], 10);
  if (num >= 1 && num <= TOTAL_MAIN_SECTIONS) return num;
  return null;
}

export function pushSectionHash(sectionTarget, { replace = false } = {}) {
  const targetHash = formatSectionHash(sectionTarget);
  if (typeof window === "undefined") return;
  if (window.location.hash === targetHash) return;
  try {
    if (replace) {
      window.history.replaceState({ section: sectionTarget }, "", targetHash);
    } else {
      window.history.pushState({ section: sectionTarget }, "", targetHash);
    }
  } catch {
    window.location.hash = targetHash;
  }
}

export function unlockNextMainPuzzlePiece(state) {
  if (state.mainPuzzlePieces.length >= 10) return { state, pieceIndex: null };
  const nextPiece = state.mainPuzzleOrder.find(
    (idx) => !state.mainPuzzlePieces.includes(idx)
  );
  if (nextPiece === undefined) return { state, pieceIndex: null };
  const nextState = {
    ...state,
    mainPuzzlePieces: [...state.mainPuzzlePieces, nextPiece],
  };
  return { state: nextState, pieceIndex: nextPiece };
}

export function unlockNextExplorePuzzlePiece(state) {
  if (state.explorePuzzlePieces.length >= TOTAL_EXPLORE_SECTIONS) {
    return { state, pieceIndex: null };
  }
  const nextPiece = state.explorePuzzleOrder.find(
    (idx) => !state.explorePuzzlePieces.includes(idx)
  );
  if (nextPiece === undefined) return { state, pieceIndex: null };
  const nextState = {
    ...state,
    explorePuzzlePieces: [...state.explorePuzzlePieces, nextPiece],
  };
  return { state: nextState, pieceIndex: nextPiece };
}

export function createMagicProgressLink(state) {
  const payload = {
    v: 1,
    s: sanitizeState(state),
    d: getDiaryEntries(),
  };
  const compressed = LZString.compressToEncodedURIComponent(
    JSON.stringify(payload)
  );
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return `${baseUrl}#save=${compressed}`;
}

export function importMagicProgress(rawInput) {
  try {
    const trimmed = String(rawInput || "").trim();
    if (!trimmed) return { ok: false, error: "Empty progress link." };

    let encoded = trimmed;
    const hashIdx = trimmed.indexOf("#save=");
    if (hashIdx !== -1) {
      encoded = trimmed.slice(hashIdx + 6);
    } else if (trimmed.startsWith("save=")) {
      encoded = trimmed.slice(5);
    }

    const decompressed = LZString.decompressFromEncodedURIComponent(encoded);
    if (!decompressed) {
      return { ok: false, error: "Invalid or corrupted magic link." };
    }

    const parsed = JSON.parse(decompressed);
    if (!parsed || typeof parsed !== "object" || !parsed.s) {
      return { ok: false, error: "Unrecognized backup format." };
    }

    const restoredState = sanitizeState(parsed.s);
    saveProgressState(restoredState);
    if (Array.isArray(parsed.d)) {
      restoreDiaryEntries(parsed.d);
    }
    return { ok: true, state: restoredState };
  } catch {
    return { ok: false, error: "Could not decode magic backup link." };
  }
}
