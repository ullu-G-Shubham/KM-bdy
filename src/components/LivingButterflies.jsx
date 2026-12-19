import { memo, useEffect, useRef, useState } from "react";
import { getMediaUrl } from "../utils/mediaHelper";

const DESKTOP_SPECS = [
  { id: 0, variant: "pink", baseSize: 32, filter: "brightness(1.04)" },
  { id: 1, variant: "lavender", baseSize: 28, filter: "hue-rotate(-8deg) brightness(1.06)" },
  { id: 2, variant: "gold", baseSize: 35, filter: "saturate(1.08)" },
  { id: 3, variant: "pink", baseSize: 26, filter: "hue-rotate(14deg) saturate(1.1)" },
];

const MOBILE_SPECS = [
  { id: 0, variant: "pink", baseSize: 30, filter: "brightness(1.04)" },
  { id: 1, variant: "lavender", baseSize: 25, filter: "brightness(1.06)" },
  { id: 2, variant: "gold", baseSize: 28, filter: "saturate(1.08)" },
];

const ALL_SPECS = [0, 1, 2, 3];

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function getZoneIndex(x, y, vw, vh) {
  const col = clamp(Math.floor((x / Math.max(1, vw)) * 3), 0, 2);
  const row = clamp(Math.floor((y / Math.max(1, vh)) * 3), 0, 2);
  return row * 3 + col;
}

function pickDistantZoneTarget(recentZones, vw, vh, allowEdgeOvershoot = true) {
  const available = [];
  for (let z = 0; z < 9; z += 1) {
    if (!recentZones.includes(z)) {
      available.push(z);
    }
  }
  const pool = available.length > 0 ? available : [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const zone = pool[Math.floor(Math.random() * pool.length)];

  const col = zone % 3;
  const row = Math.floor(zone / 3);
  const cellW = vw / 3;
  const cellH = vh / 3;

  let tx = col * cellW + (0.15 + Math.random() * 0.7) * cellW;
  let ty = row * cellH + (0.15 + Math.random() * 0.7) * cellH;

  // Occasionally sweep slightly outside screen edges and re-enter from a fresh angle
  if (allowEdgeOvershoot && Math.random() < 0.24) {
    const edge = Math.floor(Math.random() * 4);
    if (edge === 0) tx = -34;
    else if (edge === 1) tx = vw + 34;
    else if (edge === 2) ty = -30;
    else ty = vh + 30;
  }

  return { zone, x: tx, y: ty };
}

function isRectPerchable(rect, vw, vh, isHeader) {
  if (!rect || rect.width < 6 || rect.height < 6) return false;
  const minTop = isHeader ? 10 : 54;
  if (rect.top < minTop || rect.bottom > vh - 20) return false;
  if (rect.left < 12 || rect.right > vw - 12) return false;
  if (rect.width > vw * 0.92 && rect.height > vh * 0.65) return false;
  return true;
}

function readTargetCoords(target, vw, vh) {
  if (!target) return null;
  try {
    if (target.kind === "text") {
      const { textNode, el, charOffset, anchorRatio } = target;
      if (!textNode?.isConnected || !el?.isConnected) return null;
      const len = textNode.nodeValue?.length || 0;
      if (len === 0 || charOffset >= len) return null;
      const range = document.createRange();
      range.setStart(textNode, charOffset);
      range.setEnd(textNode, Math.min(len, charOffset + 1));
      const rect = range.getBoundingClientRect();
      if (!isRectPerchable(rect, vw, vh, target.isHeader)) return null;
      return {
        x: rect.left + rect.width * anchorRatio,
        y: rect.top - 5,
      };
    }

    const { el, anchorRatio } = target;
    if (!el?.isConnected) return null;
    const rect = el.getBoundingClientRect();
    if (!isRectPerchable(rect, vw, vh, target.isHeader)) return null;
    return {
      x: rect.left + rect.width * anchorRatio,
      y: rect.top - 4,
    };
  } catch {
    return null;
  }
}

function pickRealDomPerchTarget(vw, vh) {
  if (typeof document === "undefined") return null;
  const candidates = [];

  const elemSelector = [
    "header button span",
    "main h1",
    "main h2",
    "main h3",
    "main button",
    "main img",
    "main .rounded-2xl",
    "main .rounded-3xl",
  ].join(", ");

  const elems = Array.from(document.querySelectorAll(elemSelector));
  for (const el of elems) {
    if (el.closest("[aria-hidden='true']")) continue;
    const isHeader = Boolean(el.closest("header"));
    const rect = el.getBoundingClientRect();
    if (!isRectPerchable(rect, vw, vh, isHeader)) continue;
    candidates.push({
      kind: "element",
      el,
      isHeader,
      anchorRatio: 0.16 + Math.random() * 0.68,
    });
  }

  // Also sample individual letters / words / emojis from real visible text nodes
  const roots = [
    document.querySelector("header"),
    document.querySelector("main"),
  ].filter(Boolean);

  for (const root of roots) {
    const isHeader = root.tagName.toLowerCase() === "header";
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    let safety = 0;
    while ((node = walker.nextNode()) && safety < 140) {
      safety += 1;
      const val = node.nodeValue;
      if (!val || !val.trim()) continue;
      const parent = node.parentElement;
      if (!parent || parent.closest("[aria-hidden='true']")) continue;
      const parentRect = parent.getBoundingClientRect();
      if (!isRectPerchable(parentRect, vw, vh, isHeader)) continue;

      // Pick a non-whitespace character index (letter or emoji)
      const trimmedLen = val.length;
      for (let tries = 0; tries < 3; tries += 1) {
        const idx = Math.floor(Math.random() * trimmedLen);
        const ch = val[idx];
        if (!ch || /\s/.test(ch)) continue;
        // Avoid splitting surrogate pairs on emojis
        const code = val.charCodeAt(idx);
        const safeIdx =
          code >= 0xdc00 && code <= 0xdfff && idx > 0 ? idx - 1 : idx;
        try {
          const range = document.createRange();
          range.setStart(node, safeIdx);
          range.setEnd(node, Math.min(trimmedLen, safeIdx + 1));
          const r = range.getBoundingClientRect();
          if (isRectPerchable(r, vw, vh, isHeader)) {
            candidates.push({
              kind: "text",
              el: parent,
              textNode: node,
              charOffset: safeIdx,
              isHeader,
              anchorRatio: 0.5,
            });
            break;
          }
        } catch {
          // Ignore invalid range offsets
        }
      }
    }
  }

  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function SvgButterflyFallback({ variant, isPerched }) {
  const palette =
    variant === "gold"
      ? { outer: "#b45309", inner: "#fde047" }
      : variant === "lavender"
        ? { outer: "#7e22ce", inner: "#e9d5ff" }
        : { outer: "#be185d", inner: "#fbcfe8" };

  return (
    <svg
      viewBox="0 0 64 64"
      className="h-full w-full"
      aria-hidden="true"
    >
      <g
        style={{
          transformOrigin: "32px 32px",
          animation: isPerched
            ? "butterflyWingRest 1.6s ease-in-out infinite"
            : "butterflyWingFly 0.28s ease-in-out infinite",
        }}
      >
        <path
          d="M31 28 C21 8, 5 12, 8 28 C11 37, 23 36, 31 32 Z"
          fill={palette.outer}
        />
        <path
          d="M33 28 C43 8, 59 12, 56 28 C53 37, 41 36, 33 32 Z"
          fill={palette.outer}
        />
        <path
          d="M30 29 C22 15, 11 18, 13 27 C15 33, 24 33, 30 30 Z"
          fill={palette.inner}
          fillOpacity="0.72"
        />
        <path
          d="M34 29 C42 15, 53 18, 51 27 C49 33, 40 33, 34 30 Z"
          fill={palette.inner}
          fillOpacity="0.72"
        />
        <path
          d="M31 34 C21 35, 13 44, 18 52 C23 57, 30 48, 31 37 Z"
          fill={palette.outer}
        />
        <path
          d="M33 34 C43 35, 51 44, 46 52 C41 57, 34 48, 33 37 Z"
          fill={palette.outer}
        />
      </g>
      <ellipse cx="32" cy="34" rx="2" ry="9" fill="#1f0b24" />
      <path d="M31 25 Q27 17 24 14 M33 25 Q37 17 40 14" stroke="#f9a8d4" strokeWidth="1.2" fill="none" />
    </svg>
  );
}

export const LivingButterflies = memo(function LivingButterflies() {
  const wrapperRefs = useRef([]);
  const imgRefs = useRef([]);
  const [fallbackModes, setFallbackModes] = useState([
    "webp",
    "webp",
    "webp",
    "webp",
  ]); // "webp" -> "gif" -> "svg"
  const [perchedFlags, setPerchedFlags] = useState([
    false,
    false,
    false,
    false,
  ]);

  const fallbackRef = useRef(fallbackModes);
  fallbackRef.current = fallbackModes;

  useEffect(() => {
    const styleId = "living-butterflies-svg-keyframes";
    if (!document.getElementById(styleId)) {
      const styleEl = document.createElement("style");
      styleEl.id = styleId;
      styleEl.textContent = `
        @keyframes butterflyWingFly {
          0%, 100% { transform: scaleX(1); }
          50% { transform: scaleX(0.32); }
        }
        @keyframes butterflyWingRest {
          0%, 100% { transform: scaleX(0.92); }
          50% { transform: scaleX(0.55); }
        }
      `;
      document.head.appendChild(styleEl);
    }

    let vw = window.innerWidth || 1024;
    let vh = window.innerHeight || 768;
    let lastScrollY = window.scrollY || 0;

    const getSpecs = () => (vw < 768 ? MOBILE_SPECS : DESKTOP_SPECS);
    let activeSpecs = getSpecs();

    // Initialize 4 slots cleanly across distinct regions
    const butterflies = ALL_SPECS.map((idx) => {
      const startZone = (idx * 2 + 1) % 9;
      const col = startZone % 3;
      const row = Math.floor(startZone / 3);
      const sx = col * (vw / 3) + (0.2 + Math.random() * 0.6) * (vw / 3);
      const sy = row * (vh / 3) + (0.2 + Math.random() * 0.6) * (vh / 3);
      const initialTarget = pickDistantZoneTarget([startZone], vw, vh, false);

      return {
        idx,
        x: sx,
        y: sy,
        vx: (Math.random() - 0.5) * 60,
        vy: (Math.random() - 0.5) * 60,
        angle: Math.random() * Math.PI * 2,
        baseSpeed: 76 + idx * 11 + Math.random() * 18,
        state: "roam", // "roam" | "approach" | "perch" | "flee"
        layer: idx % 2 === 0 ? "front" : "back",
        targetX: initialTarget.x,
        targetY: initialTarget.y,
        recentZones: [startZone, initialTarget.zone],
        nextDecisionAt: performance.now() + 2500 + idx * 900,
        perchUntil: 0,
        fleeUntil: 0,
        fleeSpeedMult: 3.1,
        perchCooldownUntil: performance.now() + 1800 + idx * 1400,
        perchTarget: null,
        perchAngleDeg: -12 + Math.random() * 24,
        noiseSeed: idx * 13.7 + Math.random() * 10,
        lastSpritePerched: false,
      };
    });

    const syncPerchedSprite = (b, shouldBePerched) => {
      if (b.lastSpritePerched === shouldBePerched) return;
      b.lastSpritePerched = shouldBePerched;

      const spec = activeSpecs[b.idx] || DESKTOP_SPECS[b.idx];
      const img = imgRefs.current[b.idx];
      if (img && fallbackRef.current[b.idx] === "webp" && spec) {
        const nextUrl = getMediaUrl(
          shouldBePerched
            ? `00-global/butterfly-${spec.variant}-rest.webp`
            : `00-global/butterfly-${spec.variant}.webp`
        );
        if (img.getAttribute("data-sprite") !== nextUrl) {
          img.setAttribute("data-sprite", nextUrl);
          img.src = nextUrl;
        }
      }

      setPerchedFlags((prev) => {
        if (prev[b.idx] === shouldBePerched) return prev;
        const next = [...prev];
        next[b.idx] = shouldBePerched;
        return next;
      });
    };

    const triggerFlee = (b, fromX, fromY, speedMult, durationMs) => {
      const now = performance.now();
      let dx = b.x - fromX;
      let dy = b.y - fromY;
      if (Math.hypot(dx, dy) < 4) {
        const a = Math.random() * Math.PI * 2;
        dx = Math.cos(a);
        dy = Math.sin(a);
      }
      const baseAngle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.7;
      // Gently bias away from edges if escaping near wall
      const escapeDist = 260 + Math.random() * 180;
      let tx = b.x + Math.cos(baseAngle) * escapeDist;
      let ty = b.y + Math.sin(baseAngle) * escapeDist;
      if (tx < 20 || tx > vw - 20) tx = vw * (0.2 + Math.random() * 0.6);
      if (ty < 40 || ty > vh - 40) ty = vh * (0.2 + Math.random() * 0.6);

      b.state = "flee";
      b.layer = "front";
      b.perchTarget = null;
      b.targetX = tx;
      b.targetY = ty;
      b.fleeSpeedMult = speedMult;
      b.fleeUntil = now + durationMs;
      b.perchCooldownUntil = now + 3500;
      b.angle = baseAngle;
      syncPerchedSprite(b, false);
    };

    const handlePointerDown = (e) => {
      const tx = e.clientX;
      const ty = e.clientY;
      for (let i = 0; i < activeSpecs.length; i += 1) {
        const b = butterflies[i];
        const dist = Math.hypot(b.x - tx, b.y - ty);
        if (dist <= 48) {
          const speedMult = 2.8 + Math.random() * 0.8;
          const durMs = 900 + Math.random() * 600;
          triggerFlee(b, tx, ty, speedMult, durMs);
        }
      }
    };

    const handlePointerMove = (e) => {
      if (e.pointerType !== "mouse") return;
      const mx = e.clientX;
      const my = e.clientY;
      for (let i = 0; i < activeSpecs.length; i += 1) {
        const b = butterflies[i];
        if (b.state === "perch" || b.state === "approach") {
          const dist = Math.hypot(b.x - mx, b.y - my);
          if (dist <= 36) {
            triggerFlee(b, mx, my, 2.35, 850 + Math.random() * 350);
          }
        }
      }
    };

    const handleScroll = () => {
      const currentY = window.scrollY || 0;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      if (Math.abs(delta) < 0.5) return;

      for (let i = 0; i < activeSpecs.length; i += 1) {
        const b = butterflies[i];
        if (b.state !== "perch") {
          b.y -= delta * 0.6;
        }
      }
    };

    const handleResize = () => {
      vw = window.innerWidth || 1024;
      vh = window.innerHeight || 768;
      activeSpecs = getSpecs();
      for (let i = 0; i < ALL_SPECS.length; i += 1) {
        const b = butterflies[i];
        b.x = clamp(b.x, 16, Math.max(24, vw - 16));
        b.y = clamp(b.y, 24, Math.max(32, vh - 24));
        if (b.targetX > vw + 40) b.targetX = vw * 0.5;
        if (b.targetY > vh + 40) b.targetY = vh * 0.5;
        const node = wrapperRefs.current[i];
        const sp = activeSpecs[i];
        if (node && sp) {
          node.style.width = `${sp.baseSize}px`;
          node.style.height = `${sp.baseSize}px`;
        }
      }
    };

    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;
      const sec = now / 1000;

      for (let i = 0; i < ALL_SPECS.length; i += 1) {
        const el = wrapperRefs.current[i];
        if (!el) continue;

        if (i >= activeSpecs.length) {
          el.style.display = "none";
          continue;
        }
        el.style.display = "block";

        const b = butterflies[i];
        const spec = activeSpecs[i];

        if (b.state === "perch") {
          const coords = readTargetCoords(b.perchTarget, vw, vh);
          if (!coords || now >= b.perchUntil) {
            // Take off smoothly from exact current position into free roaming
            b.perchTarget = null;
            const curZone = getZoneIndex(b.x, b.y, vw, vh);
            const nextT = pickDistantZoneTarget(
              [...b.recentZones.slice(-3), curZone],
              vw,
              vh,
              true
            );
            b.recentZones = [...b.recentZones.slice(-3), nextT.zone];
            b.targetX = nextT.x;
            b.targetY = nextT.y;
            b.state = "roam";
            b.layer = Math.random() < 0.45 ? "back" : "front";
            b.nextDecisionAt = now + 2600 + Math.random() * 2600;
            b.perchCooldownUntil = now + 4200 + Math.random() * 2800;
            syncPerchedSprite(b, false);
          } else {
            // Stay anchored smoothly to the real element / letter / emoji
            b.x += (coords.x - b.x) * Math.min(1, dt * 14);
            b.y += (coords.y - b.y) * Math.min(1, dt * 14);
            b.layer = "front";
            syncPerchedSprite(b, true);
          }
        } else {
          syncPerchedSprite(b, false);

          if (b.state === "flee" && now >= b.fleeUntil) {
            const curZone = getZoneIndex(b.x, b.y, vw, vh);
            const nextT = pickDistantZoneTarget(
              [...b.recentZones.slice(-3), curZone],
              vw,
              vh,
              true
            );
            b.recentZones = [...b.recentZones.slice(-3), nextT.zone];
            b.targetX = nextT.x;
            b.targetY = nextT.y;
            b.state = "roam";
            b.layer = Math.random() < 0.45 ? "back" : "front";
            b.nextDecisionAt = now + 2500 + Math.random() * 2800;
          }

          if (b.state === "approach") {
            const coords = readTargetCoords(b.perchTarget, vw, vh);
            if (!coords) {
              b.state = "roam";
              b.perchTarget = null;
            } else {
              b.targetX = coords.x;
              b.targetY = coords.y;
              b.layer = "front";
              if (Math.hypot(coords.x - b.x, coords.y - b.y) < 16) {
                b.state = "perch";
                b.perchUntil = now + 2500 + Math.random() * 3000;
                b.perchAngleDeg = -14 + Math.random() * 28;
                syncPerchedSprite(b, true);
              }
            }
          }

          const dx = b.targetX - b.x;
          const dy = b.targetY - b.y;
          const dist = Math.hypot(dx, dy);

          if (
            b.state === "roam" &&
            (dist < 42 || now >= b.nextDecisionAt)
          ) {
            const shouldTryPerch =
              now >= b.perchCooldownUntil && Math.random() < 0.36;
            const domTarget = shouldTryPerch
              ? pickRealDomPerchTarget(vw, vh)
              : null;

            if (domTarget) {
              const coords = readTargetCoords(domTarget, vw, vh);
              if (coords) {
                b.state = "approach";
                b.layer = "front";
                b.perchTarget = domTarget;
                b.targetX = coords.x;
                b.targetY = coords.y;
                b.nextDecisionAt = now + 5500;
              }
            }

            if (b.state === "roam") {
              const curZone = getZoneIndex(b.x, b.y, vw, vh);
              const nextT = pickDistantZoneTarget(
                [...b.recentZones.slice(-3), curZone],
                vw,
                vh,
                true
              );
              b.recentZones = [...b.recentZones.slice(-3), nextT.zone];
              b.targetX = nextT.x;
              b.targetY = nextT.y;
              b.layer = Math.random() < 0.45 ? "back" : "front";
              b.nextDecisionAt = now + 2500 + Math.random() * 3000;
            }
          }

          // Steering + organic flutter wobble + subtle glide speed modulation
          const desiredAngle = Math.atan2(b.targetY - b.y, b.targetX - b.x);
          const flutter =
            Math.sin(sec * 3.1 + b.noiseSeed) * 0.48 +
            Math.cos(sec * 5.7 + b.noiseSeed * 1.7) * 0.24;
          const turnRate =
            b.state === "flee" ? 9.5 : b.state === "approach" ? 5.2 : 3.2;
          const diff = normalizeAngle(desiredAngle + flutter - b.angle);
          b.angle = normalizeAngle(b.angle + diff * clamp(dt * turnRate, 0, 1));

          const glideMod =
            b.state === "flee"
              ? b.fleeSpeedMult
              : b.state === "approach"
                ? clamp(dist / 95, 0.55, 1.15)
                : 0.78 + 0.34 * Math.sin(sec * 1.7 + b.noiseSeed);

          const speed = b.baseSpeed * glideMod;
          b.vx = Math.cos(b.angle) * speed;
          b.vy = Math.sin(b.angle) * speed;
          b.x += b.vx * dt;
          b.y += b.vy * dt;

          // Allow slight off-edge sweeps (-45..+45) then gracefully aim back inside
          if (
            b.x < -48 ||
            b.x > vw + 48 ||
            b.y < -48 ||
            b.y > vh + 48
          ) {
            b.x = clamp(b.x, -44, vw + 44);
            b.y = clamp(b.y, -44, vh + 44);
            const curZone = getZoneIndex(
              clamp(b.x, 10, vw - 10),
              clamp(b.y, 10, vh - 10),
              vw,
              vh
            );
            const nextT = pickDistantZoneTarget([curZone], vw, vh, false);
            b.targetX = nextT.x;
            b.targetY = nextT.y;
            b.layer = Math.random() < 0.45 ? "back" : "front";
          }
        }

        // Apply GPU transform + dynamic back/front depth directly
        const isBack = b.layer === "back";
        const depthScale = isBack ? 0.86 : 1;
        const opacity = isBack ? 0.82 : 1;
        const zIndex = isBack ? 5 : 32;
        const rotDeg =
          b.state === "perch"
            ? b.perchAngleDeg + Math.sin(sec * 2.1 + b.noiseSeed) * 3.5
            : (b.angle * 180) / Math.PI + 90;

        const half = spec.baseSize / 2;
        el.style.zIndex = String(zIndex);
        el.style.opacity = String(opacity);
        el.style.transform = `translate3d(${(b.x - half).toFixed(1)}px, ${(b.y - half).toFixed(1)}px, 0) rotate(${rotDeg.toFixed(1)}deg) scale(${depthScale})`;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const isMobile =
    typeof window !== "undefined" ? window.innerWidth < 768 : false;
  const specs = isMobile ? MOBILE_SPECS : DESKTOP_SPECS;

  const handleImageError = (idx) => {
    setFallbackModes((prev) => {
      const next = [...prev];
      if (next[idx] === "webp") next[idx] = "gif";
      else if (next[idx] === "gif") next[idx] = "svg";
      return next;
    });
  };

  return (
    <>
      {ALL_SPECS.map((idx) => {
        const spec = specs[idx] || DESKTOP_SPECS[idx];
        const mode = fallbackModes[idx];
        const isPerched = perchedFlags[idx];
        const src =
          mode === "gif"
            ? getMediaUrl("00-global/butterfly.gif")
            : getMediaUrl(
                isPerched
                  ? `00-global/butterfly-${spec.variant}-rest.webp`
                  : `00-global/butterfly-${spec.variant}.webp`
              );

        return (
          <div
            key={idx}
            ref={(node) => {
              wrapperRefs.current[idx] = node;
            }}
            aria-hidden="true"
            data-living-butterfly={idx}
            style={{
              width: `${spec.baseSize}px`,
              height: `${spec.baseSize}px`,
              willChange: "transform",
            }}
            className="pointer-events-none fixed left-0 top-0 select-none"
          >
            {mode === "svg" ? (
              <SvgButterflyFallback
                variant={spec.variant}
                isPerched={isPerched}
              />
            ) : (
              <img
                ref={(node) => {
                  imgRefs.current[idx] = node;
                }}
                src={src}
                data-sprite={src}
                alt=""
                draggable={false}
                onError={() => handleImageError(idx)}
                style={{
                  filter: spec.filter,
                  mixBlendMode: mode === "gif" ? "screen" : "normal",
                }}
                className="h-full w-full select-none object-contain"
              />
            )}
          </div>
        );
      })}
    </>
  );
});
