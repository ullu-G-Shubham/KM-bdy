import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { X, Lightbulb, Lock, CheckCircle2, Sparkles } from "lucide-react";
import { KEYS_CONFIG, SECRET_VAULTS } from "../config/keysConfig";

export function KeysHubDrawer({
  isOpen,
  onClose,
  foundKeys = [],
  creatorMode = false,
  onUnlockKey,
  onOpenVault,
}) {
  const [revealedHints, setRevealedHints] = useState({});
  const [groupFilter, setGroupFilter] = useState("all");

  const togglePakkaHint = (keyId) => {
    setRevealedHints((prev) => ({ ...prev, [keyId]: !prev[keyId] }));
  };

  const filteredKeys =
    groupFilter === "all"
      ? KEYS_CONFIG
      : KEYS_CONFIG.filter((k) => k.group === groupFilter);

  const progressPct = Math.round((foundKeys.length / KEYS_CONFIG.length) * 100);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <m.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#ffd700]/25 bg-[#120718] shadow-2xl"
          >
            {/* Header */}
            <div className="border-b border-[#ff7eb3]/20 bg-[#1a0a21] px-4 py-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <m.button
                    type="button"
                    aria-label="Inception Key Icon"
                    whileTap={{ scale: 1.35, rotate: 20 }}
                    onClick={() => onUnlockKey?.("key-01")}
                    className="cursor-pointer rounded-xl border border-[#ffd700]/40 bg-[#ffd700]/15 px-2.5 py-1.5 text-xl shadow-[0_0_14px_rgba(255,215,0,0.3)]"
                  >
                    🗝️
                  </m.button>
                  <div>
                    <h2 className="text-base font-bold text-[#ffe066]">
                      28 Hidden Keys Hub
                    </h2>
                    <p className="text-xs text-[#ffb6d5]">
                      {foundKeys.length} / {KEYS_CONFIG.length} Keys Found
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Keys Hub"
                  className="cursor-pointer rounded-full p-2 text-white/75 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <m.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.45 }}
                  className="h-full rounded-full bg-gradient-to-r from-[#ff7eb3] via-[#ffd700] to-[#ffe066]"
                />
              </div>

              {/* Group Filters */}
              <div className="mt-3 flex gap-1.5">
                {[
                  { id: "all", label: "All (28)" },
                  { id: "global", label: "Global (7)" },
                  { id: "main", label: "Main (13)" },
                  { id: "explore", label: "Explore (8)" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGroupFilter(tab.id)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      groupFilter === tab.id
                        ? "bg-[#ff7eb3] text-[#14061a]"
                        : "bg-white/8 text-white/70 hover:bg-white/15"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Keys + Secret Vaults Scrollable Body */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {filteredKeys.map((keyItem) => {
                const isFound = foundKeys.includes(keyItem.id);
                const showPakka = Boolean(revealedHints[keyItem.id]);

                return (
                  <div
                    key={keyItem.id}
                    className={`rounded-2xl border p-3.5 ${
                      isFound
                        ? "border-[#ffd700]/65 bg-gradient-to-br from-[#2b1724] to-[#1d0e22] shadow-[0_0_20px_rgba(255,215,0,0.18)]"
                        : "border-white/10 bg-[#1a0b21]/85"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#ffe066]">
                            #{keyItem.number}
                          </span>
                          <h3 className="text-sm font-semibold text-white">
                            {keyItem.name}
                          </h3>
                          <span className="rounded-full bg-[#ff7eb3]/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#ff9ec7]">
                            {keyItem.group}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#f7d8e8]/90">
                          {keyItem.funnySideHint}
                        </p>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          isFound
                            ? "bg-[#ffd700]/20 text-[#ffe066]"
                            : "bg-white/8 text-white/55"
                        }`}
                      >
                        {isFound ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Found
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" /> Baaki Hai
                          </>
                        )}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => togglePakkaHint(keyItem.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#ffd700]/30 bg-[#ffd700]/10 px-2.5 py-1 text-[11px] font-medium text-[#ffe066] hover:bg-[#ffd700]/20"
                      >
                        <Lightbulb className="h-3 w-3" />
                        {showPakka ? "Hide Pakka Hint" : "💡 Pakka Hint"}
                      </button>

                      {creatorMode && !isFound && (
                        <button
                          type="button"
                          onClick={() => onUnlockKey?.(keyItem.id)}
                          className="cursor-pointer rounded-full border border-[#7ef7b8]/40 bg-[#7ef7b8]/10 px-2.5 py-1 text-[10px] font-semibold text-[#7ef7b8]"
                        >
                          DEV Unlock
                        </button>
                      )}
                    </div>

                    {showPakka && (
                      <div className="mt-2 rounded-xl border border-[#ffd700]/25 bg-black/35 px-3 py-2 text-xs text-[#ffeaa3]">
                        {keyItem.pakkaHint}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* 5 Secret Vault Cards */}
              <div className="mt-6 border-t border-white/15 pt-4">
                <div className="mb-3 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#ffe066]" />
                  <h3 className="text-sm font-bold text-[#ffe066]">
                    5 Secret Vaults (Tap to Open)
                  </h3>
                </div>
                <div className="space-y-2.5 pb-4">
                  {SECRET_VAULTS.map((vault) => {
                    const unlocked =
                      creatorMode || foundKeys.length >= vault.requiredKeys;
                    return (
                      <button
                        key={vault.id}
                        type="button"
                        onClick={() => {
                          onClose?.();
                          onOpenVault?.(vault.id);
                        }}
                        className={`w-full cursor-pointer rounded-2xl border p-3.5 text-left ${
                          unlocked
                            ? "border-[#ffd700]/55 bg-gradient-to-r from-[#2c1528] to-[#231712] hover:border-[#ffe066]"
                            : "border-white/10 bg-black/30 opacity-80 hover:border-white/25"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-white">
                            {vault.title}
                          </p>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              unlocked
                                ? "bg-[#7ef7b8]/20 text-[#7ef7b8]"
                                : "bg-white/10 text-white/60"
                            }`}
                          >
                            {unlocked
                              ? "Open Vault ✨"
                              : `🔒 ${vault.requiredKeys} Keys`}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#f3cde0]/80">
                          {vault.teaser}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
