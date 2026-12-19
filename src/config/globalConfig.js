export const TOTAL_MAIN_SECTIONS = 11;

export const GLOBAL_CONFIG = {
  brandTitle: "♡ For Khushi Ji ♡",
  appTitle: "Khushi Ji Birthday Universe",
  footerCredit: "Made with ♡ by Ullu Ji",
  whatsappDigitsOnly: "91XXXXXXXXXX", // Replace with digits-only WhatsApp number (e.g. 919876543210)
  birthDate: "2004-12-10T00:00:00", // Replace with Khushi Ji's exact birth date
  friendshipStartDate: "2024-05-15T00:00:00", // Replace with exact Snapchat EvilKM friendship start date
  timeCapsuleUnlockDate: "2027-06-04T00:00:00", // 6 months later — or change to next birthday Dec 2027
  creatorTapCount: 5,
  showDevResetButton: true, // Set to false before sending final link to Khushi Ji
  inactivityDelayMs: 35000,
  goldenButterflyIntervalMs: 25000,
  idleToastMessage:
    "Oye! Video call ki tarah website khol kar so toh nahi gayi? 😴💤",
  lockedSectionRoasts: [
    "Sabr karo Rasgulla Ji! Pehle pichhla wala toh complete karo 😌🔒",
    "Arre itni jaldi kya hai? Step-by-step surprise khulega na! ✨",
    "Oye cheating nahi! Pehle pichhli side poori karo madam 😤",
    "Signal red hai abhi! Pichhla level clear karo pehle 🚦",
    "Jaldi ka kaam shaitaan ka… aap toh jalpari ho, aaram se chalo 🧜‍♀️",
  ],
  media: {
    bgSong: "00-global/bg-song-1.mp3",
    welcomeSong: "main/02-welcome/welcome-song-1.mp3",
    mainPuzzleImage: "00-global/mystery-puzzle-1.jpg",
    explorePuzzleImage: "00-global/mystery-puzzle-2.jpg",
  },
  timeGreetings: {
    morning: "Good Morning Sunshine ☀️",
    afternoon: "Good Afternoon Queen ✨",
    evening: "Good Evening Starlight 🌆",
    night: "Late Night Birthday Vibes 🌙",
  },
};

export function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return GLOBAL_CONFIG.timeGreetings.morning;
  if (hour >= 12 && hour < 17) return GLOBAL_CONFIG.timeGreetings.afternoon;
  if (hour >= 17 && hour < 21) return GLOBAL_CONFIG.timeGreetings.evening;
  return GLOBAL_CONFIG.timeGreetings.night;
}
