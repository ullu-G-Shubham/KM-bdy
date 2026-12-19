import { useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Gift, CheckCircle2 } from "lucide-react";
import { E11_DATA } from "./data";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

export default function E11Story({ onComplete, onUnlockKey, onShowToast }) {
  const [chapterIdx, setChapterIdx] = useState(0);
  const [usernameTaps, setUsernameTaps] = useState(0);
  const [snapOpened, setSnapOpened] = useState(false);
  const [favChapter, setFavChapter] = useState("");

  const cur = E11_DATA.chapters[chapterIdx];

  const handleUsernameTap = () => {
    triggerHaptic(14);
    const next = usernameTaps + 1;
    setUsernameTaps(next);
    if (next >= 3) {
      setUsernameTaps(0);
      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.45 },
          colors: ["#ffd700", "#fffc00", "#ff7eb3"],
        });
      } catch {
        // Ignore
      }
      onUnlockKey?.("key-17");
    } else {
      onShowToast?.(`👻 EvilKM shimmered! (${next}/3)`, "info");
    }
  };

  const handlePickReply = (rep) => {
    triggerHaptic(14);
    logChoice({
      section: "E11 Story",
      action: cur.title,
      detail: rep,
    });
    if (chapterIdx + 1 < E11_DATA.chapters.length) {
      setChapterIdx((i) => i + 1);
    }
  };

  const handleOpenBirthdaySnap = () => {
    triggerHaptic([20, 40, 20]);
    setSnapOpened(true);
    try {
      confetti({
        particleCount: 95,
        spread: 85,
        origin: { y: 0.6 },
        colors: ["#ff4d6d", "#ffd700", "#fffc00"],
      });
    } catch {
      // Ignore
    }
  };

  const handleFinishWithFav = (title) => {
    triggerHaptic(16);
    setFavChapter(title);
    logChoice({
      section: "E11 Story",
      action: "Favourite Chapter",
      detail: title,
    });
    onComplete?.(`Snapchat EvilKM Replay • Fav: ${title}`);
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#0e0a12] shadow-2xl">
        {/* Snapchat Dark Chat Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#17111e] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fffc00] text-lg text-black shadow">
              👻
            </span>
            <div>
              <m.button
                type="button"
                onClick={handleUsernameTap}
                animate={{ opacity: [0.8, 1, 0.8] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="cursor-pointer text-sm font-extrabold tracking-wide text-[#fffc00]"
              >
                {E11_DATA.username} ✨
              </m.button>
              <p className="text-[10px] text-[#ffb6d5]">
                🔥 Streak: ∞ • Chapter {chapterIdx + 1}/6
              </p>
            </div>
          </div>

          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/75">
            {cur.title}
          </span>
        </div>

        {/* Chat Body */}
        <div className="min-h-[320px] space-y-3 p-4">
          {!cur.isSnapFinale ? (
            <>
              {cur.messages.map((msg, idx) => (
                <m.div
                  key={idx}
                  initial={{ opacity: 0, x: msg.from === "ullu" ? -10 : 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`border-l-4 px-3 py-2 text-xs leading-relaxed ${
                    msg.from === "ullu"
                      ? "border-[#f43f5e] bg-[#1a1019] text-white"
                      : msg.from === "khushi"
                        ? "border-[#38bdf8] bg-[#101824] text-[#e0f2fe]"
                        : "border-[#ffd700] bg-black/40 italic text-[#ffe066]"
                  }`}
                >
                  <p className="text-[10px] font-bold uppercase opacity-75">
                    {msg.from === "ullu"
                      ? "Ullu Ji"
                      : msg.from === "khushi"
                        ? "EvilKM"
                        : "Memory Note"}
                  </p>
                  <p className="mt-0.5">{msg.text}</p>
                </m.div>
              ))}

              {/* Typing indicator */}
              <div className="flex items-center gap-1.5 px-2 pt-2 text-[11px] text-white/45">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#38bdf8]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#38bdf8]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#38bdf8]" />
                <span>EvilKM is replying...</span>
              </div>

              <div className="pt-4 space-y-2">
                {cur.replyChips.map((rep) => (
                  <button
                    key={rep}
                    type="button"
                    onClick={() => handlePickReply(rep)}
                    className="w-full cursor-pointer rounded-2xl border border-[#38bdf8]/40 bg-[#141b29] px-4 py-2.5 text-xs font-semibold text-[#bae6fd] hover:border-[#ffd700]"
                  >
                    {rep}
                  </button>
                ))}
              </div>
            </>
          ) : !snapOpened ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center text-center">
              <m.button
                type="button"
                onClick={handleOpenBirthdaySnap}
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                className="cursor-pointer rounded-3xl border-2 border-[#ffd700] bg-gradient-to-br from-[#e11d48] to-[#b45309] px-7 py-6 text-white shadow-[0_0_32px_rgba(244,63,94,0.55)]"
              >
                <Gift className="mx-auto h-10 w-10 text-[#ffe066]" />
                <p className="mt-2 text-sm font-extrabold">
                  Tap to Open Birthday Snap 🎁
                </p>
              </m.button>
            </div>
          ) : (
            <m.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4 text-center"
            >
              <div className="rounded-2xl border border-[#ffd700]/55 bg-gradient-to-br from-[#2a1026] to-[#231910] p-5">
                <p className="font-cursive text-3xl text-[#ffe066] text-glow-gold">
                  {cur.snapMessage}
                </p>
              </div>

              {!favChapter ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#ffb6d5]">
                    Sabse favourite chapter kaunsa tha?
                  </p>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {E11_DATA.chapters.slice(0, 5).map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => handleFinishWithFav(ch.title)}
                        className="cursor-pointer rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[11px] font-semibold text-white hover:border-[#ffd700]"
                      >
                        {ch.title}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#7ef7b8]">
                  <CheckCircle2 className="h-4 w-4" /> Fav Saved: {favChapter}
                </p>
              )}
            </m.div>
          )}
        </div>
      </div>
    </div>
  );
}
