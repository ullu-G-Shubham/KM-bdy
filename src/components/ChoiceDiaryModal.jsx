import { useEffect, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import {
  X,
  Download,
  Copy,
  MessageCircle,
  Link2,
  RotateCcw,
  Check,
} from "lucide-react";
import {
  formatFullDiaryText,
  getDiaryEntries,
  getWhatsAppReportUrl,
} from "../engine/choiceLogger";
import {
  createMagicProgressLink,
  importMagicProgress,
} from "../engine/storageEngine";

export function ChoiceDiaryModal({
  isOpen,
  onClose,
  progressState,
  onImportProgressState,
  onResetProgress,
  onShowToast,
}) {
  const [activeTab, setActiveTab] = useState("diary");
  const [entries, setEntries] = useState([]);
  const [importInput, setImportInput] = useState("");
  const [copiedType, setCopiedType] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setEntries(getDiaryEntries());
    const handler = () => setEntries(getDiaryEntries());
    window.addEventListener("khushi-diary-updated", handler);
    return () => window.removeEventListener("khushi-diary-updated", handler);
  }, [isOpen]);

  const handleDownloadTxt = () => {
    const text = formatFullDiaryText(progressState);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Khushi_Birthday_Diary.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onShowToast?.("📥 Khushi_Birthday_Diary.txt downloaded!", "success");
  };

  const handleCopyFullDiary = async () => {
    const text = formatFullDiaryText(progressState);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType("diary");
      window.setTimeout(() => setCopiedType(""), 2000);
      onShowToast?.("📋 Full Diary Text copied to clipboard!", "success");
    } catch {
      onShowToast?.("Clipboard permission blocked — .txt download try karo!", "warn");
    }
  };

  const handleSendWhatsApp = () => {
    const waUrl = getWhatsAppReportUrl(progressState);
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const handleCopyMagicLink = async () => {
    const link = createMagicProgressLink(progressState);
    try {
      await navigator.clipboard.writeText(link);
      setCopiedType("magic");
      window.setTimeout(() => setCopiedType(""), 2200);
      onShowToast?.("🔗 Magic Progress Link copied! Kahin bhi save kar lo ✨", "success");
    } catch {
      setImportInput(link);
      onShowToast?.("Link box mein paste ho gaya — manual copy kar lo!", "info");
    }
  };

  const handleImportSubmit = (e) => {
    e.preventDefault();
    const res = importMagicProgress(importInput);
    if (!res.ok) {
      onShowToast?.(res.error || "Invalid link!", "warn");
      return;
    }
    onImportProgressState?.(res.state);
    setEntries(getDiaryEntries());
    setImportInput("");
    onShowToast?.("✨ Progress restored from Magic Link!", "success");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <m.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 18 }}
            className="glass-plum relative z-10 flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#ff7eb3]/20 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-[#ffe066]">
                  📓 Khushi&apos;s Choice Diary
                </h2>
                <p className="text-xs text-[#ffb6d5]">
                  Har cute reaction &amp; secret decision yahan save hota hai
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Diary"
                className="cursor-pointer rounded-full p-2 text-white/75 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Sub-tabs */}
            <div className="flex gap-2 border-b border-white/10 px-5 py-2.5">
              <button
                type="button"
                onClick={() => setActiveTab("diary")}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  activeTab === "diary"
                    ? "bg-[#ff7eb3] text-[#14061a]"
                    : "bg-white/10 text-white/80 hover:bg-white/15"
                }`}
              >
                📓 Diary ({entries.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("backup")}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  activeTab === "backup"
                    ? "bg-[#ffd700] text-[#14061a]"
                    : "bg-white/10 text-white/80 hover:bg-white/15"
                }`}
              >
                🔗 Magic Backup
              </button>
            </div>

            {activeTab === "diary" ? (
              <>
                {/* 3 One-Tap Actions */}
                <div className="grid grid-cols-1 gap-2 border-b border-white/10 bg-black/25 p-4 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={handleDownloadTxt}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#ffd700]/45 bg-[#ffd700]/15 px-3 py-2.5 text-xs font-semibold text-[#ffe066] hover:bg-[#ffd700]/25"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" />
                    <span>📥 Save My Birthday Diary (.txt)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyFullDiary}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#ff7eb3]/45 bg-[#ff7eb3]/15 px-3 py-2.5 text-xs font-semibold text-[#ffc2dd] hover:bg-[#ff7eb3]/25"
                  >
                    {copiedType === "diary" ? (
                      <Check className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>📋 Copy Full Diary Text</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendWhatsApp}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#7ef7b8]/45 bg-[#7ef7b8]/15 px-3 py-2.5 text-xs font-semibold text-[#a5ffd0] hover:bg-[#7ef7b8]/25"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>💬 Send Short Report to Ullu Ji</span>
                  </button>
                </div>

                {/* Timeline */}
                <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
                  {entries.length === 0 ? (
                    <p className="py-10 text-center text-xs text-white/55">
                      Abhi journey shuru hui hai — jaise-jaise choices logi,
                      yahan diary bhar jayegi ✨
                    </p>
                  ) : (
                    [...entries].reverse().map((entry) => (
                      <div
                        key={entry.id}
                        className="rounded-2xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#ffe066]">
                          <span className="font-semibold">
                            {entry.section} • {entry.action}
                          </span>
                          <span className="font-mono text-white/45">
                            {entry.timeLabel}
                          </span>
                        </div>
                        <p className="mt-1 text-[#ffeef6]/90">{entry.detail}</p>
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
                <div className="rounded-2xl border border-[#ffd700]/30 bg-[#1e0d25]/80 p-4">
                  <h3 className="text-sm font-bold text-[#ffe066]">
                    ✨ Magic Progress Link (Cross-Device / Reset Safe)
                  </h3>
                  <p className="mt-1 leading-relaxed text-[#f7d8e8]/85">
                    Agar phone change karo ya browser history clear ho jaye, toh
                    apna compressed{" "}
                    <code className="rounded bg-black/40 px-1 py-0.5 text-[#ff9ec7]">
                      #save=...
                    </code>{" "}
                    link copy karke kahin bhi paste kar sakti ho!
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyMagicLink}
                    className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-4 py-2 text-xs font-bold text-[#14061a] shadow-md"
                  >
                    {copiedType === "magic" ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Link2 className="h-4 w-4" />
                    )}
                    Copy Magic Progress Link
                  </button>
                </div>

                <form
                  onSubmit={handleImportSubmit}
                  className="rounded-2xl border border-white/15 bg-black/30 p-4"
                >
                  <label className="block text-xs font-semibold text-[#ffb6d5]">
                    Restore from Saved Magic Link:
                  </label>
                  <textarea
                    rows={3}
                    value={importInput}
                    onChange={(e) => setImportInput(e.target.value)}
                    placeholder="Paste full URL or #save=... code here"
                    className="mt-2 w-full rounded-xl border border-white/15 bg-[#0f0614] p-2.5 font-mono text-[11px] text-white placeholder:text-white/35 focus:border-[#ff7eb3] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="mt-2.5 cursor-pointer rounded-xl border border-[#ff7eb3]/45 bg-[#ff7eb3]/20 px-4 py-2 text-xs font-semibold text-[#ffd1e6] hover:bg-[#ff7eb3]/30"
                  >
                    Restore Progress
                  </button>
                </form>

                {progressState.creatorMode && (
                  <div className="rounded-2xl border border-red-400/35 bg-red-950/30 p-4">
                    <p className="font-bold text-red-200">
                      🛠️ Creator Mode Reset Tool
                    </p>
                    <p className="mt-1 text-red-200/80">
                      Testing khatam hone par saari progress aur diary clean
                      reset karne ke liye:
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress?.();
                        setEntries([]);
                      }}
                      className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-red-500/80 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-500"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Reset All Progress
                    </button>
                  </div>
                )}
              </div>
            )}
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}
