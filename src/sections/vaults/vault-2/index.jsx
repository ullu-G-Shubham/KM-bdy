import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { Download, X, Maximize2 } from "lucide-react";
import { VAULT_2_DATA } from "./data";
import { SmartMediaImage, getMediaUrl } from "../../../utils/mediaHelper";
import { triggerHaptic } from "../../../engine/hapticsEngine";
import { logChoice } from "../../../engine/choiceLogger";

export default function Vault2PhotoDrop({ onShowToast }) {
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const handleOpenPhoto = (photo) => {
    triggerHaptic(14);
    setLightboxPhoto(photo);
    logChoice({
      section: "Vault 2 Photo Drop",
      action: "Photo Viewed",
      detail: photo.caption,
    });
  };

  const handleSavePhoto = async (photo) => {
    const url = getMediaUrl(photo.image);
    try {
      const res = await fetch(url);
      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (!res.ok || ct.includes("text/html")) {
        onShowToast?.(
          `Photo file add hone par download hogi: public/media/${photo.image}`,
          "info"
        );
        return;
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `${photo.id}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
      onShowToast?.("📥 Photo saved!", "success");
    } catch {
      onShowToast?.(
        `Photo download unavailable — check public/media/${photo.image}`,
        "warn"
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h3 className="font-cursive text-4xl text-[#ffe066] text-glow-gold">
          {VAULT_2_DATA.title}
        </h3>
        <p className="mt-1 text-xs text-[#ffb6d5]">{VAULT_2_DATA.subtitle}</p>
      </div>

      {/* Luxury Dark-Velvet Gallery */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {VAULT_2_DATA.photos.map((photo) => (
          <m.div
            key={photo.id}
            whileHover={{ y: -3 }}
            className="group overflow-hidden rounded-2xl border border-[#ffd700]/35 bg-[#190a20] p-3 shadow-xl"
          >
            <button
              type="button"
              onClick={() => handleOpenPhoto(photo)}
              className="relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-xl bg-black/40"
            >
              <SmartMediaImage
                relativePath={photo.image}
                alt={photo.caption}
                required={true}
                className="h-full w-full object-cover"
                placeholderClassName="h-full w-full rounded-none border-0"
              />
              <span className="absolute right-2.5 top-2.5 rounded-full bg-black/60 p-1.5 text-white/85 backdrop-blur-sm">
                <Maximize2 className="h-3.5 w-3.5" />
              </span>
            </button>
            <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
              <p className="text-xs font-semibold text-[#ffe066]">
                {photo.caption}
              </p>
              <button
                type="button"
                onClick={() => handleSavePhoto(photo)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#ff7eb3]/40 bg-[#ff7eb3]/15 px-2.5 py-1 text-[11px] font-semibold text-[#ffd1e6] hover:bg-[#ff7eb3]/25"
              >
                <Download className="h-3 w-3" /> Save
              </button>
            </div>
          </m.div>
        ))}
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxPhoto && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxPhoto(null)}
              className="fixed inset-0 bg-black/88 backdrop-blur-md"
            />
            <m.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="glass-plum relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border-[#ffd700]/45 p-4 sm:p-5"
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-bold text-[#ffe066]">
                  {lightboxPhoto.caption}
                </p>
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(null)}
                  className="cursor-pointer rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="aspect-[4/5] max-h-[60dvh] w-full overflow-hidden rounded-2xl bg-black/50">
                <SmartMediaImage
                  relativePath={lightboxPhoto.image}
                  alt={lightboxPhoto.caption}
                  required={true}
                  className="h-full w-full object-contain"
                  placeholderClassName="h-full w-full rounded-none border-0"
                />
              </div>

              <p className="mt-3 text-center text-xs leading-relaxed text-[#ffe9f4]">
                {lightboxPhoto.note}
              </p>

              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => handleSavePhoto(lightboxPhoto)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-5 py-2.5 text-xs font-bold text-[#17061b]"
                >
                  <Download className="h-4 w-4" /> 📥 Save Photo
                </button>
              </div>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
