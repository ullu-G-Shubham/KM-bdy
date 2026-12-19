import React, { useEffect, useState } from "react";
import { Sparkles, ImageOff } from "lucide-react";

/**
 * Build a safe public media URL compatible with both localhost and subpath hosts (Cloudflare Pages / GitHub Pages).
 */
export function getMediaUrl(relativePath) {
  if (!relativePath) return "";
  const base = (import.meta.env.BASE_URL || "./").replace(/\/+$/, "");
  const cleanRel = String(relativePath)
    .replace(/^\/+/, "")
    .replace(/^media\/+/, "");
  return `${base}/media/${cleanRel}`;
}

export function getExpectedPublicPath(relativePath) {
  const cleanRel = String(relativePath || "")
    .replace(/^\/+/, "")
    .replace(/^media\/+/, "");
  return `public/media/${cleanRel}`;
}

/**
 * Probe whether an optional media file (like an optional MP3 voice clip) actually exists
 * and is not an SPA index.html fallback.
 */
export async function checkOptionalMediaExists(relativePath) {
  if (!relativePath) return false;
  const url = getMediaUrl(relativePath);
  try {
    const res = await fetch(url, { method: "HEAD" });
    if (!res.ok) return false;
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (ct.includes("text/html")) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Smart image component:
 * - required=true: renders a dreamy dark-gold placeholder card with the exact expected file path if missing/failed.
 * - required=false: renders NOTHING (zero box, zero layout shift) if null or failed to load.
 */
export function SmartMediaImage({
  relativePath,
  alt = "Memory photo",
  className = "",
  placeholderClassName = "",
  required = true,
  onLoadSuccess,
  onLoadError,
}) {
  const [status, setStatus] = useState(relativePath ? "loading" : "error");
  const src = getMediaUrl(relativePath);

  useEffect(() => {
    setStatus(relativePath ? "loading" : "error");
  }, [relativePath]);

  if (!relativePath || status === "error") {
    if (!required) {
      return null;
    }
    const expectedPath = getExpectedPublicPath(relativePath);
    return React.createElement(
      "div",
      {
        className: `flex flex-col items-center justify-center text-center rounded-xl border border-[#ffd700]/35 bg-gradient-to-br from-[#1d0c24] via-[#130718] to-[#261229] p-4 shadow-inner ${placeholderClassName || className}`,
      },
      React.createElement(
        "div",
        {
          className:
            "mb-2 flex h-11 w-11 items-center justify-center rounded-full border border-[#ffd700]/40 bg-[#ffd700]/10 text-[#ffe066]",
        },
        React.createElement(Sparkles, { className: "h-5 w-5" })
      ),
      React.createElement(
        "p",
        { className: "text-xs font-semibold tracking-wide text-[#ffe066]" },
        "Photo Slot Ready ✨"
      ),
      React.createElement(
        "p",
        {
          className:
            "mt-1.5 max-w-[240px] break-all rounded-md border border-[#ff7eb3]/25 bg-black/40 px-2.5 py-1.5 font-mono text-[11px] leading-snug text-[#ffd7e8]",
        },
        `Add file: ${expectedPath}`
      ),
      React.createElement(
        "span",
        {
          className:
            "mt-2 inline-flex items-center gap-1 text-[10px] text-[#ffb6d5]/70",
        },
        React.createElement(ImageOff, { className: "h-3 w-3" }),
        " Placeholder auto-hides once added"
      )
    );
  }

  return React.createElement("img", {
    src,
    alt,
    loading: "lazy",
    decoding: "async",
    className,
    onLoad: () => {
      setStatus("loaded");
      onLoadSuccess?.();
    },
    onError: () => {
      setStatus("error");
      onLoadError?.();
    },
  });
}
