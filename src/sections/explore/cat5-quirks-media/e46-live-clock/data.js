export const E46_DATA = {
  title: "Live Time Vault",
  subtitle: "Har ek second jabse duniya aur meri chat dono zyada bright hui ✨",
  birthLabel: "🎂 Duniya Me Aaye Hue",
  friendshipLabel: "👻 Hamari Dosti Ka Meter (EvilKM Day Se)",
  guessPrompt: "Guess karo hamari dosti ko exact kitne din ho gaye?",
  statCards: [
    {
      id: "kitkats",
      icon: "🍫",
      label: "Estimated KitKats Consumed",
      compute: (birthDays) => Math.max(42, Math.round(birthDays * 0.38)).toLocaleString(),
    },
    {
      id: "podcast",
      icon: "✨",
      label: "Mirror Podcast Hours",
      compute: (friendDays) => Math.max(24, Math.round(friendDays * 0.45)).toLocaleString(),
    },
    {
      id: "calls",
      icon: "📞",
      label: '"Hlo Pata Hai Aaj Kya Hua?" Calls',
      compute: (friendDays) => Math.max(18, Math.round(friendDays * 0.85)).toLocaleString(),
    },
    {
      id: "angoor",
      icon: "🍇❌",
      label: "Angoor Avoided",
      compute: () => "100%",
    },
  ],
  guessReactions: {
    bullseye: {
      badge: "🎯 Wah! Elephant Memory Pro Max!",
      note: "Itne accurate din sirf asli Best Friend ko yaad rehte hain!",
    },
    close: {
      badge: "✨ Kaafi Kareeb Ji!",
      note: "Chashma aur yaaddasht dono sahi chal rahe hain aaj!",
    },
    goldfish: {
      badge: "🐟 Certified Goldfish Memory!",
      note: "2 minute pehle ki baat bhi bhool jaati ho, din kahan yaad rahenge 😂💛",
    },
  },
};
