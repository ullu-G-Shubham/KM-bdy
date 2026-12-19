import { useMemo, useState } from "react";
import { ExternalLink, X, Compass } from "lucide-react";

export function InAppBrowserBanner() {
  const [dismissed, setDismissed] = useState(false);

  const env = useMemo(() => {
    if (typeof navigator === "undefined") return { isInApp: false, isIOS: false };
    const ua = navigator.userAgent || "";
    const isInApp =
      /(Instagram|FBAN|FBAV|FB_IAB|Snapchat|WhatsApp)/i.test(ua) ||
      (/Android/i.test(ua) && /;\s*wv\)/i.test(ua));
    const isIOS = /iPhone|iPad|iPod/i.test(ua);
    return { isInApp, isIOS };
  }, []);

  if (!env.isInApp || dismissed) return null;

  const openInChromeHref = (() => {
    if (typeof window === "undefined") return "#";
    const { host, pathname, search, hash } = window.location;
    const scheme = window.location.protocol.replace(":", "") || "https";
    return `intent://${host}${pathname}${search}${hash}#Intent;scheme=${scheme};package=com.android.chrome;end`;
  })();

  return (
    <div className="relative z-50 border-b border-[#ffd700]/30 bg-gradient-to-r from-[#280f2e] via-[#341236] to-[#240d29] px-3 py-2.5 text-xs text-[#fff5fb] shadow-lg">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <Compass className="h-4 w-4 shrink-0 text-[#ffe066]" />
          {env.isIOS ? (
            <p className="leading-snug text-[#ffe8f3]">
              Best music &amp; Taptic experience ke liye{" "}
              <span className="font-semibold text-[#ffe066]">
                ••• → Open in Safari
              </span>{" "}
              tap karein ✨
            </p>
          ) : (
            <p className="leading-snug text-[#ffe8f3]">
              In-app browser mein audio/animations ruk sakti hain — Chrome mein
              kholo!
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {!env.isIOS && (
            <a
              href={openInChromeHref}
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-3 py-1 text-[11px] font-semibold text-[#18071b] shadow-md"
            >
              🚀 Open in Chrome <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss browser notice"
            className="rounded-full p-1 text-[#ffb6d5]/80 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
