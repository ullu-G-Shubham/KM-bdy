import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Volume2, Square, Lock, Sparkles, Check } from "lucide-react";
import { FOUR_SECRETS_DATA, getBlushVerdict } from "./data";
import {
  SmartMediaImage,
  checkOptionalMediaExists,
  getMediaUrl,
} from "../../../utils/mediaHelper";
import { audioEngine } from "../../../engine/audioEngine";
import { HapticTapWrapper, triggerHaptic } from "../../../engine/hapticsEngine";
import { logChoice } from "../../../engine/choiceLogger";

export default function Section03FourSecrets({
  onCompleteSection,
  onShowToast,
  isCompleted,
}) {
  const [flippedIds, setFlippedIds] = useState([]);
  const [cardReactions, setCardReactions] = useState({});
  const [availableAudio, setAvailableAudio] = useState({});
  const [playingCardId, setPlayingCardId] = useState(null);
  const [blushValue, setBlushValue] = useState(50);
  const [lockedVerdict, setLockedVerdict] = useState(null);
  const voiceRef = useRef(null);

  // Probe optional card audio files cleanly so missing audio renders zero controls
  useEffect(() => {
    let active = true;
    FOUR_SECRETS_DATA.cards.forEach(async (card) => {
      if (!card.audio) return;
      const exists = await checkOptionalMediaExists(card.audio);
      if (active && exists) {
        setAvailableAudio((prev) => ({ ...prev, [card.id]: true }));
      }
    });
    return () => {
      active = false;
      if (voiceRef.current) {
        voiceRef.current.pause();
        voiceRef.current = null;
        audioEngine.resumeAfterVoice();
      }
    };
  }, []);

  const firstThreeReady = ["card-1", "card-2", "card-3"].every(
    (id) => flippedIds.includes(id) && Boolean(cardReactions[id])
  );
  const card4Flipped = flippedIds.includes("card-4");

  const stopOptionalVoice = () => {
    if (voiceRef.current) {
      voiceRef.current.pause();
      voiceRef.current = null;
      setPlayingCardId(null);
      audioEngine.resumeAfterVoice();
    }
  };

  const handleToggleOptionalVoice = (e, card) => {
    e.stopPropagation();
    if (playingCardId === card.id) {
      stopOptionalVoice();
      return;
    }
    stopOptionalVoice();
    const audio = new Audio(getMediaUrl(card.audio));
    voiceRef.current = audio;
    setPlayingCardId(card.id);
    audioEngine.pauseForVoice();

    audio.onended = () => {
      voiceRef.current = null;
      setPlayingCardId(null);
      audioEngine.resumeAfterVoice();
    };
    audio.onerror = () => {
      voiceRef.current = null;
      setPlayingCardId(null);
      audioEngine.resumeAfterVoice();
    };
    audio.play().catch(() => {
      voiceRef.current = null;
      setPlayingCardId(null);
      audioEngine.resumeAfterVoice();
    });
  };

  const handleCardFlip = (card) => {
    if (card.isFinaleSecret && !firstThreeReady) {
      triggerHaptic([25, 25, 25]);
      onShowToast?.(
        "Pehle Cards 1, 2 aur 3 ko flip karke unpar react toh karo! 👀",
        "warn"
      );
      return;
    }

    if (flippedIds.includes(card.id)) return;
    triggerHaptic(18);
    setFlippedIds((prev) => [...prev, card.id]);

    if (card.isFinaleSecret) {
      try {
        confetti({
          particleCount: 90,
          spread: 78,
          origin: { y: 0.62 },
          colors: ["#ff4d8d", "#ff7eb3", "#ffd700", "#ff99c8"],
        });
      } catch {
        // Ignore confetti errors
      }
      logChoice({
        section: "04 Four Secrets",
        action: "Secret #4 Revealed",
        detail: "Flipped Secret #4 (Aur aapse zyada sundar koi)",
      });
    }
  };

  const handleReactionSelect = (e, card, reactionText) => {
    e.stopPropagation();
    triggerHaptic(14);
    setCardReactions((prev) => ({ ...prev, [card.id]: reactionText }));
    logChoice({
      section: "04 Four Secrets",
      action: "Card Reaction",
      detail: `${card.title}: "${reactionText}"`,
    });
  };

  const handleLockBlush = () => {
    triggerHaptic([20, 35, 20]);
    const verdict = getBlushVerdict(blushValue);
    setLockedVerdict(verdict);
    logChoice({
      section: "04 Four Secrets",
      action: "Blush Meter",
      detail: `${verdict.badge} | Reactions: ${JSON.stringify(cardReactions)}`,
      meta: { blushValue, cardReactions },
    });
    onCompleteSection?.(4, { advanceTo: null });
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff7eb3]/35 bg-[#ff7eb3]/12 px-3.5 py-1 text-xs font-semibold text-[#ffb6d5]">
          👀 4 Cheezein Kabhi Nahi Dekhi
        </span>
        <h2 className="mt-3 text-lg font-semibold leading-relaxed text-[#fff5fb] sm:text-2xl">
          {FOUR_SECRETS_DATA.headerText}
        </h2>
      </div>

      {/* 4 Interactive 3D Flip Cards (2x2 mobile, 1x4 desktop) */}
      <div className="mt-7 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
        {FOUR_SECRETS_DATA.cards.map((card) => {
          const isFlipped = flippedIds.includes(card.id);
          const isSecretLocked = card.isFinaleSecret && !firstThreeReady;
          const isSecretReady =
            card.isFinaleSecret && firstThreeReady && !isFlipped;
          const chosenReaction = cardReactions[card.id];
          const hasAudio = Boolean(availableAudio[card.id]);

          return (
            <div
              key={card.id}
              onClick={() => handleCardFlip(card)}
              className={`perspective-1000 min-h-[275px] sm:min-h-[305px] ${
                isSecretLocked ? "cursor-not-allowed" : "cursor-pointer"
              }`}
            >
              <m.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="preserve-3d relative h-full w-full"
              >
                {/* FRONT FACE */}
                <m.div
                  animate={
                    isSecretReady
                      ? {
                          boxShadow: [
                            "0 0 18px rgba(255,126,179,0.45)",
                            "0 0 36px rgba(255,215,0,0.85)",
                            "0 0 18px rgba(255,126,179,0.45)",
                          ],
                          scale: [1, 1.02, 1],
                        }
                      : {}
                  }
                  transition={{ duration: 1.6, repeat: Infinity }}
                  className={`backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-3xl border p-4 text-center ${
                    isSecretLocked
                      ? "border-white/15 bg-[#15081d]/85 opacity-75"
                      : isSecretReady
                        ? "border-[#ffd700] bg-gradient-to-br from-[#341133] via-[#260e2a] to-[#362211]"
                        : "border-[#ff7eb3]/35 bg-gradient-to-br from-[#230e2a] to-[#14071a] hover:border-[#ffd700]/65"
                  }`}
                >
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#ffd700]/35 bg-[#ffd700]/10 text-3xl">
                    {card.isFinaleSecret && isSecretReady ? "💖" : card.emoji}
                  </div>
                  <p className="text-sm font-bold text-[#ffe066]">
                    {card.isFinaleSecret ? "🔒 Secret #4" : `${card.title}`}
                  </p>
                  <p className="mt-1 text-[11px] text-[#ffb6d5]/85">
                    {isSecretLocked
                      ? "Cards 1–3 complete karo pehle"
                      : isSecretReady
                        ? "Unlocked! Tap to reveal ✨"
                        : "Tap to flip ✨"}
                  </p>
                  {isSecretLocked && (
                    <Lock className="mt-3 h-4 w-4 text-white/40" />
                  )}
                </m.div>

                {/* BACK FACE */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl border border-[#ffd700]/45 bg-gradient-to-b from-[#250e2b] to-[#15071b] p-3.5 shadow-[0_14px_38px_rgba(0,0,0,0.6)] sm:p-4">
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-lg">
                        {card.isFinaleSecret ? card.unlockedEmoji : card.emoji}
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffe066]">
                        {card.title}
                      </span>
                    </div>

                    {/* Optional Image — renders NOTHING if absent/missing */}
                    {card.image && (
                      <div className="mt-2">
                        <SmartMediaImage
                          relativePath={card.image}
                          alt={card.title}
                          required={false}
                          className="h-24 w-full rounded-xl object-cover"
                        />
                      </div>
                    )}

                    <p className="mt-2.5 text-xs leading-relaxed text-[#fff2f8] sm:text-[13px]">
                      {card.text}
                    </p>

                    {/* Optional Voice Button — renders ONLY if audio exists */}
                    {hasAudio && (
                      <button
                        type="button"
                        onClick={(e) => handleToggleOptionalVoice(e, card)}
                        className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#ffd700]/45 bg-[#ffd700]/15 px-2.5 py-1 text-[11px] font-semibold text-[#ffe066]"
                      >
                        {playingCardId === card.id ? (
                          <>
                            <Square className="h-3 w-3" /> Stop Voice
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3 w-3" /> Play Voice
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Reaction Chips for Cards 1-3 */}
                  {card.reactions.length > 0 ? (
                    <div className="mt-3 flex flex-col gap-1.5">
                      {card.reactions.map((rx) => {
                        const selected = chosenReaction === rx;
                        return (
                          <button
                            key={rx}
                            type="button"
                            onClick={(e) => handleReactionSelect(e, card, rx)}
                            className={`flex cursor-pointer items-center justify-between rounded-xl border px-2.5 py-1.5 text-left text-[11px] font-medium ${
                              selected
                                ? "border-[#7ef7b8] bg-[#143528] text-[#a5ffd0]"
                                : "border-[#ff7eb3]/30 bg-white/8 text-[#ffe6f2] hover:bg-white/15"
                            }`}
                          >
                            <span>{rx}</span>
                            {selected && <Check className="h-3 w-3 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-3 rounded-xl border border-[#ff7eb3]/40 bg-[#ff7eb3]/15 px-2.5 py-2 text-center text-[11px] font-semibold text-[#ffd1e6]">
                      Neeche Blush Meter dekho 🤭👇
                    </div>
                  )}
                </div>
              </m.div>
            </div>
          );
        })}
      </div>

      {/* Blush Meter + Completion */}
      <AnimatePresence>
        {(card4Flipped || isCompleted) && (
          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mx-auto mt-8 max-w-xl px-2 py-4 sm:px-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#ffe066]">
                {FOUR_SECRETS_DATA.blushPrompt}
              </h3>
              <span className="rounded-full bg-[#ff7eb3]/20 px-3 py-1 text-xs font-bold text-[#ff9ec7]">
                {blushValue}%
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={blushValue}
              onChange={(e) => setBlushValue(Number(e.target.value))}
              className="mt-4 w-full accent-[#ff7eb3]"
            />

            <div className="mt-1 flex justify-between text-[11px] text-[#f7d8e8]/75">
              <span>0% Poker Face 😐</span>
              <span>50% Chhupi Smile 🤭</span>
              <span>100% Full Tamatar 🍅</span>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <HapticTapWrapper onTap={handleLockBlush} className="flex-1">
                <button
                  type="button"
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff7eb3] to-[#ffd700] px-5 py-3 text-sm font-bold text-[#17061b] shadow-lg"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{FOUR_SECRETS_DATA.lockButtonLabel}</span>
                </button>
              </HapticTapWrapper>

              {(lockedVerdict || isCompleted) && (
                <button
                  type="button"
                  onClick={() => onCompleteSection?.(4, { advanceTo: 5 })}
                  className="flex-1 cursor-pointer rounded-2xl border border-[#7ef7b8]/50 bg-[#143627] px-5 py-3 text-sm font-bold text-[#a8ffcf] hover:bg-[#1a4733]"
                >
                  {FOUR_SECRETS_DATA.nextButtonLabel}
                </button>
              )}
            </div>

            {lockedVerdict && (
              <m.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-4 rounded-2xl border border-[#ffd700]/45 bg-black/35 p-4 text-center"
              >
                <span className="inline-block rounded-full bg-[#ffd700]/20 px-3 py-1 text-xs font-bold text-[#ffe066]">
                  {lockedVerdict.badge}
                </span>
                <p className="mt-2 text-xs leading-relaxed text-[#ffe9f4]">
                  {lockedVerdict.verdict}
                </p>
              </m.div>
            )}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
