import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import { Terminal, CheckCircle2 } from "lucide-react";
import { E15_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E15KhushiOS({ onComplete, onShowToast }) {
  const [lines, setLines] = useState([
    {
      type: "sys",
      text: "Welcome to KhushiOS v2025.99 — Type 'help' or tap any command chip below!",
    },
  ]);
  const [inputCmd, setInputCmd] = useState("");
  const [uniqueCmds, setUniqueCmds] = useState([]);
  const [angoorProgress, setAngoorProgress] = useState(null);
  const [upgradedDone, setUpgradedDone] = useState(false);

  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, angoorProgress]);

  const appendLines = (newItems) => {
    setLines((prev) => [...prev.slice(-45), ...newItems]);
  };

  const runCommand = (rawCmd) => {
    const cmd = rawCmd.trim();
    if (!cmd) return;
    const lower = cmd.toLowerCase();
    triggerHaptic(12);

    if (lower === "clear") {
      setLines([]);
      setInputCmd("");
      return;
    }

    appendLines([{ type: "cmd", text: `${E15_DATA.prompt} ${cmd}` }]);

    const recordUnique = (key) => {
      setUniqueCmds((prev) => {
        if (prev.includes(key)) return prev;
        const next = [...prev, key];
        logChoice({
          section: "E15 KhushiOS",
          action: "Command Executed",
          detail: key,
        });
        if (next.length >= 4 && !upgradedDone) {
          setUpgradedDone(true);
          onShowToast?.("🎉 KhushiOS v2026 Upgraded Successfully!", "gold");
          onComplete?.(`Ran ${next.length} KhushiOS terminal commands`);
        }
        return next;
      });
    };

    if (lower === "help") {
      recordUnique("help");
      appendLines(E15_DATA.helpLines.map((t) => ({ type: "out", text: t })));
    } else if (lower === "ls memories/" || lower === "ls memories") {
      recordUnique("ls memories/");
      appendLines([
        {
          type: "warn",
          text: "memes_2024/   shopping_proofs/   mirror_selfies/   [WARNING: Storage 99.9% Full!]",
        },
      ]);
    } else if (lower === "rm -rf angoor") {
      recordUnique("rm -rf angoor");
      setAngoorProgress(10);
      let pct = 10;
      const timer = window.setInterval(() => {
        pct += 30;
        if (pct >= 100) {
          window.clearInterval(timer);
          setAngoorProgress(null);
          appendLines([
            {
              type: "gold",
              text: "[██████████] 100% — Permission granted! Bahut khushi se delete kiya gaya 🍇❌",
            },
          ]);
        } else {
          setAngoorProgress(pct);
        }
      }, 220);
    } else if (lower === "rm -rf earthworms") {
      recordUnique("rm -rf earthworms");
      appendLines([
        {
          type: "pink",
          text: "PURGED WITH FIRE! Horror movie entry permanently blocked 🐛🔥",
        },
      ]);
    } else if (lower === "sudo make smile") {
      recordUnique("sudo make smile");
      appendLines(E15_DATA.asciiArt.map((t) => ({ type: "gold", text: t })));
    } else if (lower === "ping ullu") {
      recordUnique("ping ullu");
      appendLines([
        { type: "out", text: "PING ullu-ji.heart (127.0.0.1): 56 data bytes" },
        {
          type: "gold",
          text: "Reply: Seen 3 hours ago... jk, 0ms instant reply for Khushi Ji! 🦉",
        },
        { type: "out", text: "0% packet loss — 100% loyalty confirmed." },
      ]);
    } else if (lower === "cat secret_truth.txt") {
      recordUnique("cat secret_truth.txt");
      appendLines(E15_DATA.secretTruth.map((t) => ({ type: "pink", text: t })));
    } else if (lower === "whoami") {
      recordUnique("whoami");
      appendLines([
        {
          type: "gold",
          text: "root@universe (Supreme Boss: Khushi Ji | Access: Unlimited)",
        },
      ]);
    } else if (lower === "math" || lower === "table") {
      recordUnique("math");
      appendLines([
        {
          type: "warn",
          text: "Fatal Error 404: Sab kha-pakaa gaye! 🧮💥",
        },
      ]);
    } else {
      appendLines([
        {
          type: "warn",
          text: `bash: '${cmd}': command not found — try 'help' ya tap a chip below! 😉`,
        },
      ]);
    }

    setInputCmd("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const val = inputCmd.trim().toLowerCase();
      if (!val) return;
      const match = E15_DATA.commandsList.find((c) => c.startsWith(val));
      if (match) setInputCmd(match);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="overflow-hidden rounded-3xl border border-[#4ade80]/35 bg-[#070b0f] shadow-2xl">
        {/* Terminal Top Chrome */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#10161d] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="ml-2 inline-flex items-center gap-1 font-mono text-xs font-bold text-[#7ef7b8]">
              <Terminal className="h-3.5 w-3.5" /> KhushiOS Terminal
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#ff7eb3]">
            {uniqueCmds.length}/4 cmds
          </span>
        </div>

        {/* Output History */}
        <div
          ref={scrollRef}
          className="h-72 space-y-1.5 overflow-y-auto p-4 font-mono text-xs sm:h-80"
        >
          {lines.map((line, i) => (
            <pre
              key={i}
              className={`whitespace-pre-wrap break-words font-mono ${
                line.type === "cmd"
                  ? "text-[#ff7eb3]"
                  : line.type === "gold"
                    ? "text-[#ffe066]"
                    : line.type === "pink"
                      ? "text-[#f9a8d4]"
                      : line.type === "warn"
                        ? "text-amber-300"
                        : line.type === "sys"
                          ? "text-[#7dd3fc]"
                          : "text-[#7ef7b8]"
              }`}
            >
              {line.text}
            </pre>
          ))}

          {angoorProgress !== null && (
            <p className="font-mono text-[#ffe066]">
              Deleting angoor... {angoorProgress}%
            </p>
          )}
        </div>

        {/* Input Line */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(inputCmd);
          }}
          className="flex items-center gap-2 border-t border-white/10 bg-[#0b1015] px-4 py-3 font-mono text-xs"
        >
          <span className="shrink-0 font-bold text-[#ff7eb3]">
            {E15_DATA.prompt}
          </span>
          <input
            type="text"
            value={inputCmd}
            onChange={(e) => setInputCmd(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="type command (Tab to autocomplete)..."
            className="w-full bg-transparent text-[#7ef7b8] placeholder:text-white/30 focus:outline-none"
          />
          <span className="h-4 w-2 animate-pulse bg-[#7ef7b8]" />
        </form>
      </div>

      {/* 1-Tap Command Chips */}
      <div className="glass-plum rounded-2xl p-4">
        <p className="mb-2.5 text-xs font-bold text-[#ffe066]">
          1-Tap Terminal Commands:
        </p>
        <div className="flex flex-wrap gap-2">
          {E15_DATA.commandsList.map((cmd) => {
            const ran = uniqueCmds.includes(cmd);
            return (
              <button
                key={cmd}
                type="button"
                onClick={() => runCommand(cmd)}
                className={`cursor-pointer rounded-xl border px-3 py-1.5 font-mono text-[11px] font-semibold ${
                  ran
                    ? "border-[#7ef7b8]/55 bg-[#123325] text-[#a5ffd0]"
                    : "border-white/15 bg-black/40 text-[#7dd3fc] hover:border-[#ff7eb3]"
                }`}
              >
                {cmd}
              </button>
            );
          })}
        </div>

        {upgradedDone && (
          <m.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-[#7ef7b8]/50 bg-[#123325] px-4 py-2.5 text-xs font-bold text-[#a5ffd0]"
          >
            <CheckCircle2 className="h-4 w-4" /> KhushiOS v2026 Upgraded
            Successfully 🎉
          </m.div>
        )}
      </div>
    </div>
  );
}
