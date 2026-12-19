import React from "react";

/**
 * Safely trigger vibration on supported Android Chromium browsers.
 * Never throws on iOS Safari, Firefox, or desktop browsers.
 */
export function triggerHaptic(pattern = 18) {
  try {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.vibrate === "function"
    ) {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported platforms silently
  }
}

/**
 * Reusable wrapper for CTA buttons that adds:
 * 1) Android navigator.vibrate() tick
 * 2) Direct-tap native <input type="checkbox" switch> overlay for iOS 18+/26.5+ native Taptic Engine ticks
 */
export function HapticTapWrapper({
  children,
  onTap,
  disabled = false,
  pattern = 18,
  className = "",
}) {
  const handleDirectTap = (e) => {
    if (disabled) return;
    triggerHaptic(pattern);
    onTap?.(e);
  };

  return React.createElement(
    "div",
    { className: `relative inline-flex ${className}` },
    children,
    !disabled
      ? React.createElement("input", {
          type: "checkbox",
          switch: "",
          "aria-hidden": "true",
          tabIndex: -1,
          onChange: handleDirectTap,
          className:
            "absolute inset-0 z-10 h-full w-full cursor-pointer opacity-[0.001]",
        })
      : null
  );
}
