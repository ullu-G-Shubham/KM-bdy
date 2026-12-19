import { useState } from "react";
import { m } from "motion/react";
import { Sparkles, LockOpen } from "lucide-react";
import { VAULT_3_DATA } from "./data";
import { triggerHaptic } from "../../../engine/hapticsEngine";
import { logChoice } from "../../../engine/choiceLogger";

export default function Vault3Confessions() {
  const [unsealedIds, setUnsealedIds] = useState([]);

  const handleUnseal = (conf) => {
    if (unsealedIds.includes(conf.id)) return;
    triggerHaptic([16, 40, 16]);
    const next = [...unsealedIds, conf.id];
    setUnsealedIds(next);
    logChoice({
      section: "Vault 3 Confessions",
      action: "Confession Unsealed",
      detail: `${conf.sealLabel} (${next.length}/${VAULT_3_DATA.confessions.length})`,
    });
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h3 className="font-cursive text-4xl text-[#ffe066] text-glow-gold">
          {VAULT_3_DATA.title}
        </h3>
        <p className="mt-1 text-xs text-[#ffb6d5]">{VAULT_3_DATA.subtitle}</p>
        <span className="mt-2 inline-block rounded-full border border-[#ffd700]/35 bg-[#ffd700]/10 px-3 py-0.5 text-[11px] font-bold text-[#ffe066]">
          {unsealedIds.length} / {VAULT_3_DATA.confessions.length} Unsealed ✨
        </span>
      </div>

      <div className="space-y-3">
        {VAULT_3_DATA.confessions.map((conf, idx) => {
          const isOpen = unsealedIds.includes(conf.id);
          return (
            <m.button
              key={conf.id}
              type="button"
              onClick={() => handleUnseal(conf)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileTap={{ scale: 0.985 }}
              className={`w-full cursor-pointer rounded-2xl border p-4 text-left ${
                isOpen
                  ? "border-[#ffd700]/60 bg-gradient-to-br from-[#2c1229] to-[#231911] shadow-[0_0_24px_rgba(255,215,0,0.2)]"
                  : "border-white/15 bg-[#180a1f]/90 hover:border-[#ff7eb3]/50"
              }`}
            >
              {isOpen ? (
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#ffe066]">
                    <LockOpen className="h-3.5 w-3.5" />
                    <span>{conf.sealLabel}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#fff5fb] sm:text-sm">
                    &ldquo;{conf.text}&rdquo;
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ffd700]/50 bg-gradient-to-br from-[#ffd700]/30 to-[#ff7eb3]/20 text-lg">
                      💛
                    </span>
                    <div>
                      <p className="text-xs font-bold text-white">
                        {conf.sealLabel}
                      </p>
                      <p className="text-[11px] text-[#ffb6d5]/80">
                        Wax-sealed — tap to unseal ✨
                      </p>
                    </div>
                  </div>
                  <Sparkles className="h-4 w-4 text-[#ffe066]/70" />
                </div>
              )}
            </m.button>
          );
        })}
      </div>
    </div>
  );
}
