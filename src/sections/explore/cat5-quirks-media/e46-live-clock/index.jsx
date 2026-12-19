import { useEffect, useMemo, useState } from "react";
import { m } from "motion/react";
import confetti from "canvas-confetti";
import { Clock, CheckCircle2, Sparkles } from "lucide-react";
import { E46_DATA } from "./data";
import { GLOBAL_CONFIG } from "../../../../config/globalConfig";
import { triggerHaptic } from "../../../../engine/hapticsEngine";
import { logChoice } from "../../../../engine/choiceLogger";

function computeCalendarDiff(startIso, nowMs) {
  const start = new Date(startIso);
  const now = new Date(nowMs);
  if (Number.isNaN(start.getTime()) || now < start) {
    return {
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalDays: 0,
    };
  }

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();
  let hours = now.getHours() - start.getHours();
  let minutes = now.getMinutes() - start.getMinutes();
  let seconds = now.getSeconds() - start.getSeconds();

  if (seconds < 0) {
    seconds += 60;
    minutes -= 1;
  }
  if (minutes < 0) {
    minutes += 60;
    hours -= 1;
  }
  if (hours < 0) {
    hours += 24;
    days -= 1;
  }
  if (days < 0) {
    const prevMonthLastDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      0
    ).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const totalDays = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return { years, months, days, hours, minutes, seconds, totalDays };
}

function computeSimpleDiff(startIso, nowMs) {
  const startMs = new Date(startIso).getTime();
  if (Number.isNaN(startMs) || nowMs < startMs) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  let diff = Math.floor((nowMs - startMs) / 1000);
  const days = Math.floor(diff / 86400);
  diff %= 86400;
  const hours = Math.floor(diff / 3600);
  diff %= 3600;
  const minutes = Math.floor(diff / 60);
  const seconds = diff % 60;
  return { days, hours, minutes, seconds };
}

export default function E46LiveClock({ onComplete, onShowToast }) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const birth = useMemo(
    () => computeCalendarDiff(GLOBAL_CONFIG.birthDate, nowMs),
    [nowMs]
  );
  const friendship = useMemo(
    () => computeSimpleDiff(GLOBAL_CONFIG.friendshipStartDate, nowMs),
    [nowMs]
  );

  const sliderMax = Math.max(1200, friendship.days + 400);
  const [guessDays, setGuessDays] = useState(() =>
    Math.max(100, Math.round(friendship.days * 0.72) || 365)
  );
  const [lockedResult, setLockedResult] = useState(null);

  const handleLockGuess = () => {
    triggerHaptic([16, 28, 16]);
    const diff = Math.abs(guessDays - friendship.days);
    const tier =
      diff <= 10 ? "bullseye" : diff <= 80 ? "close" : "goldfish";
    const reaction = E46_DATA.guessReactions[tier];

    setLockedResult({
      guessed: guessDays,
      actual: friendship.days,
      diff,
      ...reaction,
    });

    try {
      confetti({
        particleCount: tier === "bullseye" ? 75 : 40,
        spread: 65,
        origin: { y: 0.7 },
        colors: ["#f472b6", "#fde047", "#fcd34d"],
      });
    } catch {
      // Ignore
    }

    logChoice({
      section: "E35 Live Clock",
      action: "Friendship Days Guessed",
      detail: `Guessed ${guessDays} days vs actual ${friendship.days} days (${reaction.badge})`,
    });
    onShowToast?.(`${reaction.badge}`, "gold");
    onComplete?.(`Guessed friendship days: ${guessDays} vs ${friendship.days}`);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Header Banner */}
      <div className="glass-plum rounded-3xl p-5 text-center sm:p-6">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#fde047]/45 bg-[#fde047]/15 text-[#fde047]">
          <Clock className="h-6 w-6" />
        </div>
        <h2 className="font-cursive text-3xl text-[#fde047] sm:text-4xl">
          {E46_DATA.title}
        </h2>
        <p className="mt-1 text-xs text-[#ffd7eb] sm:text-sm">
          {E46_DATA.subtitle}
        </p>

        {/* Birth Ticker */}
        <div className="mt-5 rounded-2xl border border-[#f472b6]/35 bg-[#12061c]/80 p-4">
          <p className="mb-3 text-xs font-bold tracking-wide text-[#f9a8d4]">
            {E46_DATA.birthLabel}
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {[
              { v: birth.years, k: "Years" },
              { v: birth.months, k: "Months" },
              { v: birth.days, k: "Days" },
              { v: birth.hours, k: "Hours" },
              { v: birth.minutes, k: "Mins" },
              { v: birth.seconds, k: "Secs" },
            ].map((cell) => (
              <div
                key={cell.k}
                className="rounded-xl border border-white/10 bg-black/50 px-2 py-2.5"
              >
                <div className="font-mono text-xl font-extrabold text-[#fde047] sm:text-2xl">
                  {String(cell.v).padStart(2, "0")}
                </div>
                <div className="text-[10px] font-medium text-white/70">
                  {cell.k}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Friendship Ticker */}
        <div className="mt-3.5 rounded-2xl border border-[#fde047]/35 bg-[#180a22]/85 p-4">
          <p className="mb-3 text-xs font-bold tracking-wide text-[#fde047]">
            {E46_DATA.friendshipLabel}
          </p>
          <div className="grid grid-cols-4 gap-2">
            {[
              { v: friendship.days, k: "Days" },
              { v: friendship.hours, k: "Hours" },
              { v: friendship.minutes, k: "Mins" },
              { v: friendship.seconds, k: "Secs" },
            ].map((cell) => (
              <div
                key={cell.k}
                className="rounded-xl border border-[#f472b6]/25 bg-black/50 px-2 py-2.5"
              >
                <div className="font-mono text-xl font-extrabold text-[#f472b6] sm:text-2xl">
                  {cell.k === "Days" ? cell.v : String(cell.v).padStart(2, "0")}
                </div>
                <div className="text-[10px] font-medium text-white/70">
                  {cell.k}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Funny Lifetime Estimates */}
      <div className="grid grid-cols-2 gap-3">
        {E46_DATA.statCards.map((card, i) => (
          <m.div
            key={card.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="glass-plum rounded-2xl p-4 text-center"
          >
            <div className="text-2xl">{card.icon}</div>
            <div className="mt-1 font-mono text-lg font-extrabold text-[#fde047] sm:text-xl">
              {card.compute(
                card.id === "kitkats" ? birth.totalDays : friendship.days
              )}
            </div>
            <p className="mt-0.5 text-[11px] leading-snug text-[#ffd6ea]">
              {card.label}
            </p>
          </m.div>
        ))}
      </div>

      {/* Interactive Guess Game */}
      <div className="glass-plum rounded-3xl p-5 text-center">
        <p className="flex items-center justify-center gap-1.5 text-sm font-bold text-[#fde047]">
          <Sparkles className="h-4 w-4" />
          {E46_DATA.guessPrompt}
        </p>

        <div className="mt-4">
          <div className="mb-2 font-mono text-2xl font-extrabold text-[#f472b6]">
            {guessDays} Days
          </div>
          <input
            type="range"
            min={1}
            max={sliderMax}
            value={guessDays}
            disabled={Boolean(lockedResult)}
            onChange={(e) => setGuessDays(Number(e.target.value))}
            className="h-2.5 w-full cursor-pointer accent-[#f472b6]"
          />
          <div className="mt-1 flex justify-between text-[10px] text-white/55">
            <span>1 Day</span>
            <span>{sliderMax} Days</span>
          </div>
        </div>

        {!lockedResult ? (
          <m.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleLockGuess}
            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#f472b6] to-[#fde047] px-6 py-2.5 text-xs font-extrabold text-[#17061b] shadow-lg"
          >
            🔒 Lock Guess & Reveal Truth
          </m.button>
        ) : (
          <m.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4 rounded-2xl border border-[#fde047]/50 bg-black/45 p-4"
          >
            <p className="text-base font-extrabold text-[#fde047]">
              {lockedResult.badge}
            </p>
            <p className="mt-1 text-xs text-white/90">
              Real Count: <span className="font-bold text-[#f472b6]">{lockedResult.actual} Days</span>{" "}
              (Fark: {lockedResult.diff} din)
            </p>
            <p className="mt-1 text-xs text-[#ffd7eb]">{lockedResult.note}</p>
            <p className="mt-2 flex items-center justify-center gap-1 text-xs font-bold text-[#7ef7b8]">
              <CheckCircle2 className="h-4 w-4" /> Time Vault Completed!
            </p>
          </m.div>
        )}
      </div>
    </div>
  );
}
