import { Suspense } from "react";
import { m, AnimatePresence } from "motion/react";
import { X, Lock } from "lucide-react";
import { SECRET_VAULTS } from "../config/keysConfig";
import { VAULT_REGISTRY } from "../config/sectionsRegistry";

export function VaultModal({
  activeVaultId,
  onClose,
  progressState,
  onUnlockRoyalRewards,
  onToggleMagicWand,
  onShowToast,
}) {
  const vaultMeta = SECRET_VAULTS.find((v) => v.id === activeVaultId);
  const VaultComponent = activeVaultId ? VAULT_REGISTRY[activeVaultId] : null;
  const isUnlocked =
    vaultMeta &&
    (progressState.creatorMode ||
      progressState.foundKeys.length >= vaultMeta.requiredKeys);

  return (
    <AnimatePresence>
      {activeVaultId && vaultMeta && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5">
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/82 backdrop-blur-md"
          />

          <m.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            className="glass-plum relative z-10 flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-[#ffd700]/45"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-black/25 px-5 py-3.5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#ffe066]">
                  {vaultMeta.title}
                </p>
                <p className="text-[11px] text-[#ffb6d5]/80">
                  Required: {vaultMeta.requiredKeys} Hidden Keys
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Vault"
                className="cursor-pointer rounded-full p-2 text-white/75 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {!isUnlocked ? (
                <div className="py-12 text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#ffd700]/40 bg-[#ffd700]/15 text-[#ffe066]">
                    <Lock className="h-7 w-7" />
                  </div>
                  <h3 className="text-base font-bold text-white">
                    Yeh Vault Abhi Locked Hai 🔒
                  </h3>
                  <p className="mt-2 text-xs text-[#f7d8e8]/80">
                    Is vault ko kholne ke liye{" "}
                    <span className="font-bold text-[#ffe066]">
                      {vaultMeta.requiredKeys} Hidden Keys
                    </span>{" "}
                    chahiye (Abhi {progressState.foundKeys.length}/28 mili hain).
                  </p>
                </div>
              ) : VaultComponent ? (
                <Suspense
                  fallback={
                    <div className="py-12 text-center text-xs font-semibold text-[#ffe066]">
                      ✨ Opening Secret Vault...
                    </div>
                  }
                >
                  <VaultComponent
                    progressState={progressState}
                    onUnlockRoyalRewards={onUnlockRoyalRewards}
                    onToggleMagicWand={onToggleMagicWand}
                    onShowToast={onShowToast}
                  />
                </Suspense>
              ) : null}
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}
