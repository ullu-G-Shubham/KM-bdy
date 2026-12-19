import { GLOBAL_CONFIG, TOTAL_MAIN_SECTIONS } from "../config/globalConfig";
import { KEYS_CONFIG } from "../config/keysConfig";

export const DIARY_STORAGE_KEY = "khushi_bday_diary_v1";

function formatLocalTime(date = new Date()) {
  try {
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  } catch {
    return date.toTimeString().slice(0, 8);
  }
}

export function getDiaryEntries() {
  try {
    const raw = window.localStorage.getItem(DIARY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveDiaryEntries(entries) {
  try {
    window.localStorage.setItem(DIARY_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage errors
  }
}

export function restoreDiaryEntries(entries) {
  if (!Array.isArray(entries)) return;
  saveDiaryEntries(entries.slice(-300));
}

export function clearDiaryEntries() {
  try {
    window.localStorage.removeItem(DIARY_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Silently log every user interaction, chase count, blush %, slide reaction, or key unlock.
 */
export function logChoice({ section, action, detail, meta = {} }) {
  const now = new Date();
  const entry = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: now.toISOString(),
    timeLabel: formatLocalTime(now),
    section: section || "Global",
    action: action || "Interaction",
    detail: detail || "",
    meta,
  };
  const existing = getDiaryEntries();
  const updated = [...existing, entry].slice(-300);
  saveDiaryEntries(updated);
  window.dispatchEvent(new CustomEvent("khushi-diary-updated", { detail: entry }));
  return entry;
}

export function formatFullDiaryText(progressState) {
  const entries = getDiaryEntries();
  const foundKeyNames = (progressState?.foundKeys || [])
    .map((id) => {
      const k = KEYS_CONFIG.find((item) => item.id === id);
      return k ? `#${k.number} ${k.name}` : id;
    })
    .join(", ");

  const lines = [
    "==========================================",
    "  KHUSHI JI BIRTHDAY UNIVERSE - CHOICE DIARY",
    "==========================================",
    `Generated: ${new Date().toLocaleString()}`,
    `Unlocked Main Sections: ${progressState?.unlockedMainUpTo || 1} / ${TOTAL_MAIN_SECTIONS}`,
    `Completed Main Sections: ${(progressState?.completedMain || []).join(", ") || "None yet"}`,
    `Hidden Keys Found: ${(progressState?.foundKeys || []).length} / 28`,
    `Keys List: ${foundKeyNames || "None yet"}`,
    `Main Puzzle Pieces: ${(progressState?.mainPuzzlePieces || []).length} / 10`,
    "------------------------------------------",
    "TIMELINE LOG:",
    "",
  ];

  if (entries.length === 0) {
    lines.push("Abhi tak koi interaction log nahi hui hai.");
  } else {
    entries.forEach((e, idx) => {
      lines.push(
        `${idx + 1}. [${e.timeLabel}] (${e.section}) ${e.action}: ${e.detail}`
      );
    });
  }

  lines.push("");
  lines.push("Made with ♡ by Ullu Ji");
  return lines.join("\n");
}

/**
 * Builds a concise WhatsApp summary strictly under 800 characters.
 */
export function buildShortWhatsAppReport(progressState) {
  const entries = getDiaryEntries();
  const keysCount = (progressState?.foundKeys || []).length;
  const puzzleCount = (progressState?.mainPuzzlePieces || []).length;
  const completedCount = (progressState?.completedMain || []).length;

  const highlights = entries
    .filter((e) =>
      [
        "Alert Resolved",
        "Wishes Collected",
        "Card Reaction",
        "Blush Meter",
        "Sundarta Reaction",
        "Sundarta Completed",
        "Quiz Completed",
        "Key Unlocked",
      ].includes(e.action)
    )
    .slice(-6)
    .map((e) => `• ${e.section}: ${e.detail}`);

  let summary =
    `🎂 Khushi Ji Diary Report!\n` +
    `✅ Sections: ${completedCount}/${TOTAL_MAIN_SECTIONS} | 🗝️ Keys: ${keysCount}/28 | 🧩 Puzzle: ${puzzleCount}/10\n` +
    (highlights.length ? `✨ Highlights:\n${highlights.join("\n")}\n` : "") +
    `Sent from Birthday Universe ♡`;

  if (summary.length > 790) {
    summary = `${summary.slice(0, 785)}...`;
  }
  return summary;
}

export function getWhatsAppReportUrl(progressState) {
  const digits = String(GLOBAL_CONFIG.whatsappDigitsOnly || "").replace(
    /\D/g,
    ""
  );
  const text = encodeURIComponent(buildShortWhatsAppReport(progressState));
  return `https://wa.me/${digits}?text=${text}`;
}
