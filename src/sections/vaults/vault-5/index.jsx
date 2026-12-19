import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { Download, Eraser, Wand2, Crown, CheckCircle2 } from "lucide-react";
import { VAULT_5_DATA } from "./data";
import { triggerHaptic } from "../../../engine/hapticsEngine";
import { logChoice } from "../../../engine/choiceLogger";

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let curY = y;
  for (let i = 0; i < words.length; i += 1) {
    const testLine = `${line}${words[i]} `;
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, curY);
      line = `${words[i]} `;
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, curY);
    curY += lineHeight;
  }
  return curY;
}

export default function Vault5RoyalContract({
  progressState,
  onUnlockRoyalRewards,
  onToggleMagicWand,
  onShowToast,
}) {
  const padRef = useRef(null);
  const drawingRef = useRef(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [signerName, setSignerName] = useState(
    progressState?.signedContractName || "Khushi Ji"
  );

  useEffect(() => {
    const canvas = padRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffd700";
  }, []);

  // Visiting Vault 5 itself unlocks Royal Crown + Magic Wand reward availability
  useEffect(() => {
    if (!progressState?.royalCrownUnlocked || !progressState?.magicWandUnlocked) {
      onUnlockRoyalRewards?.({
        royalCrownUnlocked: true,
        magicWandUnlocked: true,
      });
    }
  }, [
    progressState?.royalCrownUnlocked,
    progressState?.magicWandUnlocked,
    onUnlockRoyalRewards,
  ]);

  const getPadPoint = (e) => {
    const canvas = padRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e) => {
    const canvas = padRef.current;
    if (!canvas) return;
    canvas.setPointerCapture?.(e.pointerId);
    const ctx = canvas.getContext("2d");
    const pt = getPadPoint(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    setHasDrawn(true);
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current || !padRef.current) return;
    const ctx = padRef.current.getContext("2d");
    const pt = getPadPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleClearPad = () => {
    const canvas = padRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleLockSignature = () => {
    if (!hasDrawn) {
      onShowToast?.("Signature pad par pehle apna sign draw karo ✍️", "warn");
      return;
    }
    triggerHaptic([22, 40, 22]);
    try {
      confetti({
        particleCount: 95,
        spread: 85,
        origin: { y: 0.6 },
        colors: ["#ffd700", "#ffe066", "#ff7eb3", "#ffffff"],
      });
    } catch {
      // Ignore
    }

    onUnlockRoyalRewards?.({
      royalCrownUnlocked: true,
      magicWandUnlocked: true,
      magicWandEnabled: true,
      contractSigned: true,
      signedContractName: signerName.trim() || "Khushi Ji",
    });

    logChoice({
      section: "Vault 5 Contract",
      action: "Contract Signed",
      detail: `Signed by ${signerName.trim() || "Khushi Ji"} — Royal Crown & Magic Wand Activated! 👑✨`,
    });

    onShowToast?.(
      "👑 Royal Contract Sealed! Crown & Magic Wand Mode Activated ✨✨",
      "gold"
    );
  };

  /**
   * Pure HTML5 2D Canvas Certificate Generator (1200 x 1600) — zero html2canvas!
   */
  const handleDownloadContractPng = () => {
    const cert = document.createElement("canvas");
    cert.width = 1200;
    cert.height = 1600;
    const ctx = cert.getContext("2d");

    // 1. Royal Dark-Plum Background
    const bgGrad = ctx.createRadialGradient(600, 620, 80, 600, 800, 960);
    bgGrad.addColorStop(0, "#2c0d29");
    bgGrad.addColorStop(0.55, "#16071b");
    bgGrad.addColorStop(1, "#09030b");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1200, 1600);

    // 2. Ornate Double Gold & Rose Border
    ctx.strokeStyle = "#ffd700";
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 48, 1104, 1504);

    ctx.strokeStyle = "#ff7eb3";
    ctx.lineWidth = 3;
    ctx.strokeRect(72, 72, 1056, 1456);

    // 3. Header Crown & Title
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe066";
    ctx.font = "bold 56px Georgia, serif";
    ctx.fillText("👑", 600, 165);

    ctx.font = "bold 50px Georgia, serif";
    ctx.fillStyle = "#ffd700";
    ctx.fillText("ROYAL FRIENDSHIP CONTRACT", 600, 240);

    ctx.font = "italic 30px Georgia, serif";
    ctx.fillStyle = "#ffb6d5";
    ctx.fillText("Khushi Ji Birthday Universe • Official Royal Decree", 600, 295);

    // Divider
    ctx.strokeStyle = "rgba(255, 215, 0, 0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(180, 335);
    ctx.lineTo(1020, 335);
    ctx.stroke();

    // 4. Clauses
    ctx.textAlign = "left";
    let curY = 415;
    VAULT_5_DATA.clauses.forEach((clause, idx) => {
      ctx.fillStyle = "#ffe066";
      ctx.font = "bold 28px Arial, sans-serif";
      ctx.fillText(`Clause 0${idx + 1}:`, 130, curY);
      curY += 42;

      ctx.fillStyle = "#fff5fb";
      ctx.font = "27px Arial, sans-serif";
      curY = wrapCanvasText(ctx, clause, 130, curY, 940, 40);
      curY += 34;
    });

    // 5. Date & Seal Box
    const todayStr = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffb6d5";
    ctx.font = "26px Arial, sans-serif";
    ctx.fillText(`Date: ${todayStr}`, 600, 1130);

    ctx.fillStyle = "#ffe066";
    ctx.font = "bold 30px Georgia, serif";
    ctx.fillText(VAULT_5_DATA.sealLabel, 600, 1185);

    // 6. Signature Box + Composite Drawn Signature
    ctx.strokeStyle = "rgba(255, 215, 0, 0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(300, 1235, 600, 190);

    if (padRef.current) {
      ctx.drawImage(padRef.current, 320, 1245, 560, 165);
    }

    ctx.fillStyle = "#f8dce8";
    ctx.font = "bold 26px Georgia, serif";
    ctx.fillText(
      `Signed By: ${signerName.trim() || "Khushi Ji"}`,
      600,
      1470
    );

    const dataUrl = cert.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = "Khushi_Royal_Contract.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    onShowToast?.("📥 Khushi_Royal_Contract.png downloaded!", "success");
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h3 className="font-cursive text-4xl text-[#ffe066] text-glow-gold">
          {VAULT_5_DATA.title}
        </h3>
        <p className="mt-1 text-xs text-[#ffb6d5]">{VAULT_5_DATA.subtitle}</p>
      </div>

      {/* Royal Clauses */}
      <div className="space-y-2.5 rounded-2xl border border-[#ffd700]/35 bg-black/35 p-4">
        {VAULT_5_DATA.clauses.map((clause, idx) => (
          <div
            key={idx}
            className="flex items-start gap-2.5 text-xs leading-relaxed text-[#fff4fa]"
          >
            <span className="mt-0.5 rounded bg-[#ffd700]/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#ffe066]">
              0{idx + 1}
            </span>
            <p>{clause}</p>
          </div>
        ))}
      </div>

      {/* Live Signature Pad */}
      <div className="rounded-2xl border border-[#ff7eb3]/35 bg-[#17081c] p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-bold text-[#ffe066]">
            ✍️ Draw Your Royal Signature Below:
          </label>
          <button
            type="button"
            onClick={handleClearPad}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-white/8 px-2.5 py-1 text-[11px] text-white/80 hover:bg-white/15"
          >
            <Eraser className="h-3 w-3" /> Clear
          </button>
        </div>

        <canvas
          ref={padRef}
          width={560}
          height={160}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="h-36 w-full touch-none cursor-crosshair rounded-xl border border-dashed border-[#ffd700]/45 bg-[#0c0411]"
        />

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={signerName}
            onChange={(e) => setSignerName(e.target.value)}
            placeholder="Your Royal Name"
            className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white focus:border-[#ffd700] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleLockSignature}
            className="cursor-pointer rounded-xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-4 py-2 text-xs font-bold text-[#17061b] shadow-lg"
          >
            ✍️ Lock Signature &amp; Seal Contract
          </button>
        </div>

        {progressState?.contractSigned && (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#7ef7b8]">
            <CheckCircle2 className="h-3.5 w-3.5" /> Contract Signed by{" "}
            {progressState.signedContractName || "Khushi Ji"}!
          </p>
        )}
      </div>

      {/* Download PNG + Magic Wand & Crown Rewards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleDownloadContractPng}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#ffd700]/50 bg-[#ffd700]/15 px-4 py-3 text-xs font-bold text-[#ffe066] hover:bg-[#ffd700]/25"
        >
          <Download className="h-4 w-4" /> 📥 Download Signed Contract (PNG)
        </button>

        <button
          type="button"
          onClick={() => onToggleMagicWand?.()}
          className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-bold ${
            progressState?.magicWandEnabled
              ? "border-[#7ef7b8]/60 bg-[#123325] text-[#a5ffd0]"
              : "border-[#ff7eb3]/50 bg-[#ff7eb3]/15 text-[#ffd1e6]"
          }`}
        >
          <Wand2 className="h-4 w-4" />
          <span>
            ✨ Magic Wand Mode:{" "}
            {progressState?.magicWandEnabled ? "ON ✨" : "OFF (Tap to Enable)"}
          </span>
        </button>
      </div>

      <div className="flex items-center justify-center gap-2 rounded-xl border border-[#ffd700]/25 bg-black/25 px-3 py-2 text-[11px] text-[#ffe066]">
        <Crown className="h-4 w-4" />
        <span>Royal Crown (👑) unlocked permanently in your Top Bar!</span>
      </div>
    </div>
  );
}
