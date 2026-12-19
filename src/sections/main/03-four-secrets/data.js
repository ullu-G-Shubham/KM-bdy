export const FOUR_SECRETS_DATA = {
  headerText:
    "Waise pata hai Khushi Ji... maine aaj tak apni zindagi me yeh 4 cheezein kabhi nahi dekhi 👀",
  cards: [
    {
      id: "card-1",
      number: 1,
      emoji: "🧜‍♀️",
      title: "Mermaid",
      frontLabel: "Mystery #1",
      text: "Kahaniyon me bahut suna hai jalpari ke baare me, par asli me aaj tak nahi dekhi!",
      reactions: ["Haha sahi baat 😂", "Main hoon na? 😌"],
      image: "main/03-four-secrets/four-secrets-1.jpg",
      audio: "main/03-four-secrets/four-secrets-voice-1.mp3",
    },
    {
      id: "card-2",
      number: 2,
      emoji: "👻",
      title: "Ghost",
      frontLabel: "Mystery #2",
      text: "Raat 2 baje bhi jaag kar dekha, par bhoot se zyada dar toh aapke Silence Mode se lagta hai!",
      reactions: ["Volcano ON karun? 🌋", "Darna hi chahiye 😤"],
      image: "main/03-four-secrets/four-secrets-2.jpg",
      audio: "main/03-four-secrets/four-secrets-voice-2.mp3",
    },
    {
      id: "card-3",
      number: 3,
      emoji: "👽",
      title: "Alien",
      frontLabel: "Mystery #3",
      text: "NASA wale dhoondh rahe hain, mujhe toh nahi mila—haan Snapchat pe EvilKM zaroor mili thi!",
      reactions: ["Fake ID samjhe the na! 👻", "Best mystery thi 😎"],
      image: "main/03-four-secrets/four-secrets-3.jpg",
      audio: "main/03-four-secrets/four-secrets-voice-3.mp3",
    },
    {
      id: "card-4",
      number: 4,
      emoji: "🔒",
      unlockedEmoji: "❤️",
      title: "Secret #4",
      frontLabel: "Secret #4",
      text: "Aur aapse zyada sundar koi 🤭❤️",
      reactions: [],
      image: "main/03-four-secrets/four-secrets-4.jpg",
      audio: "main/03-four-secrets/four-secrets-voice-4.mp3",
      isFinaleSecret: true,
    },
  ],
  blushPrompt: "Sach-sach batao, kitna blush kiya?",
  lockButtonLabel: "Lock My Reaction",
  nextButtonLabel: "Next: Sundarta Research 🎙️ →",
};

export function getBlushVerdict(value) {
  if (value <= 20) {
    return {
      badge: "0% Poker Face 😐",
      verdict: "Itna bhi sakht mat bano madam, andar se toh smile aa hi gayi hogi 😏",
    };
  }
  if (value <= 70) {
    return {
      badge: `${value}% Chhupi Smile 🤭`,
      verdict: "Pakdi gayi! Haath chhupa ke muskura rahi ho na? 🫣✨",
    };
  }
  return {
    badge: `${value}% Full Tamatar 🍅`,
    verdict: "Alert! Chehre ki laali ne Mercury level cross kar diya hai 🍅🔥",
  };
}
