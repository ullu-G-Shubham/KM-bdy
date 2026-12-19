export const E12_DATA = {
  suggestions: [
    "khushi ji ullu banaye ya nahi",
    "rasgulla ji ka gussa kaise shant kare",
    "khushi ji ki 2 din ki ramayana summary",
    "world's best friend without angoor",
    "bada gol chashma glow secret",
    "kya ullu ji genius hain",
  ],
  statsText: "About 1,00,00,000 results (0.69 seconds)",
  didYouMeanText: "🦉 Ullu Ji?",
  didYouMeanCard:
    "Aapne Ullu Ji ko dhoondha? Wo toh hamesha yahin hain! 🦉✨",
  peopleAlsoAsk: [
    {
      id: "paa1",
      q: "Khushi Ji ke phone me 99.9% kya bhara hai?",
      a: "45% Shopping Screenshots, 45% Memes, aur 9.9% Mirror Selfies — par ek bhi delete nahi ho sakta! 📸😤",
    },
    {
      id: "paa2",
      q: "Video call par sabse pehle kaun sota hai?",
      a: "Khushi Ji enters Shortcut Sleep Mode in 5 minutes flat — world record holder! 😴💤",
    },
    {
      id: "paa3",
      q: "KitKat vs Dairy Milk court verdict?",
      a: "KitKat ko Supreme Rasgulla Award mila hai; Dairy Milk par 'katt dungi call ji' ban lagaya gaya hai! 🍫⚖️",
    },
    {
      id: "paa4",
      q: "Kya 17 × 8 yaad hai?",
      a: "Gwogle Servers ne kaha: 'Sab kha-pakaa gaye ji 🍽️' — please Calculator use karein 😂",
    },
  ],
  cuteCompliments: [
    "Tareefon Ki Machine Alert: Low makeup me bhi 1000-watt ka natural glow! ✨",
    "Aapki smile dekh kar Gwogle ka search algorithm bhi blush kar gaya 🤭💖",
    "Certified Best Friend Award: Zero loss-profit, 100% golden heart 💛",
    "Gol Chashma + Drama Queen Swag = Unbeatable Combo 👓👑",
  ],
  bottomCard:
    "Aapne search kiya… humne dhoondh liya: Sabse Best Insaan = Khushi Ji 💛",
};

export function buildGwogleResults(query) {
  const clean = (query || "").trim() || "Khushi Ji";
  return [
    {
      id: "res1",
      url: "https://rasgulla-official.universe/wiki/khushi-ji",
      title: `${clean} — Official Rasgulla Research Report`,
      snippet:
        "Latest study confirms Khushi Ji ki muskurahat aur 2-din ki Ramayana duniya ki sabse pyari cheezon me top rank par hain.",
      modalBody:
        `Gwogle Special Investigation on "${clean}":\n\nExperts ne 100% confirm kiya hai ki Rasgulla Ji bina kisi filter ya makeup ke bhi sabko outshine karti hain. Unke pass har mushkil ka hal (Guruji style) aur har bore din ke liye unlimited comedy stock hota hai! ✨💛`,
    },
    {
      id: "res2",
      url: "https://ullu-archive.in/secret-logs",
      title: `Top 10 Secrets Behind "${clean}" (Verified by Ullu Ji)`,
      snippet:
        "KitKat supply, VIP afternoon naps, aur zero-angoor policy ke bina yeh article adhoora hai.",
      modalBody:
        `Verified Archive Note:\n\n1. Angoor & Earthworms se door raho.\n2. Gol chashma hamesha ready rakho.\n3. Jab bhi Ullu Ji pareshan karein, 'Katt dungi call ji' bol kar smile kar do! 🦉😜`,
    },
    {
      id: "res3",
      url: "https://bandar-sena.edu/notices",
      title: `Bandar Sena Reaction on "${clean}" 🐒`,
      snippet:
        "Students ne aaj birthday par homework maafi aur double Ice-Cream treat ki maang ki hai.",
      modalBody:
        `Bandar Sena Bulletin:\n\n"Ma'am aaj toh Birthday hai, kam se kam aaj chashme ke peeche wala strict look off kar do aur party de do!" 🎉🍦`,
    },
    {
      id: "res4",
      url: "https://kitkat-club.org/vip-pass",
      title: `Gwogle Verified: Bestie Status 100% Permanent`,
      snippet:
        "Har timeline aur har universe me Rasgulla Ji × Ullu Ji friendship score: ∞/10.",
      modalBody:
        `Gwogle Trust Badge ✓\n\nYeh dosti online filter se shuru zaroor hui thi, par ab duniya ki sabse real aur golden chemistry ban chuki hai 💛✨`,
    },
  ];
}
