export const TOWN_STAGE_SIZE = {
  width: 1400,
  height: 860,
  centerX: 700,
  centerY: 430,
};

export const BUTTERFLY_GUIDE_COPY = {
  idleBubble:
    "Wahan kone me kuch chamak raha hai… ya mera dhyaan bhatak gaya? 🦋",
  idleDelayMs: 10000,
};

export const ALARM_GHAR_DATA = {
  id: "alarm-ghar",
  title: "⏰ Subah Ka Alarm Ghar",
  x: 1175,
  y: 135,
  popupMessage:
    "Uth jaao Ullu Ji! Khud video call par sone wali alarm clock reporting for duty ⏰😴",
};

export const TOWN_NPCS = [
  {
    id: "npc-ullu",
    keyId: "key-26",
    emoji: "🦉",
    label: "Ullu Ji Cutout",
    x: 475,
    y: 545,
    toast: "Arre pakad liya! Chashma sach me tezz hai aapka 🦉",
  },
  {
    id: "npc-angoor",
    keyId: "key-27",
    emoji: "🍇",
    label: "Bhaagne Wala Angoor",
    x: 525,
    y: 315,
    altSpots: [
      { x: 610, y: 285 },
      { x: 455, y: 285 },
    ],
    dodgeToast: "Gala se neeche nahi jaata toh pakad ke kya karogi? 😜",
    catchToast: "Pakad liya bhaagte Angoor ko! Bravery +100 🍇✨",
  },
  {
    id: "npc-worm",
    keyId: "key-28",
    emoji: "🐛",
    label: "Earthworm",
    x: 1155,
    y: 545,
    toast: "EWWW!! Horror movie entry! 😱🐛",
  },
];

export const EXPLORE_ITEMS = [
  // Cat 1: E01 - E11 (11 sections)
  { id: "E01", catId: "cat-1", icon: "⌨️", title: "Sach Bolo", teaser: "Lie detector jo sirf sach sunna chahta hai", implemented: true },
  { id: "E02", catId: "cat-1", icon: "📞", title: "Call Ji", teaser: "Katt dungi call ji ka interactive simulator", implemented: true },
  { id: "E03", catId: "cat-1", icon: "⚡", title: "Choose 1", teaser: "KitKat vs Ice-Cream vs Sleep — mushkil faisle!", implemented: true },
  { id: "E04", catId: "cat-1", icon: "🧠", title: "Genius?", teaser: "Rasgulla IQ test with hilarious marks", implemented: true },
  { id: "E05", catId: "cat-1", icon: "📻", title: "Radio FM", teaser: "Khushi FM 99.9 — secret frequency dhundho", implemented: true },
  { id: "E06", catId: "cat-1", icon: "🌀", title: "Seedha?", teaser: "Jalebi se bhi zyada seedhe sawaal", implemented: true },
  { id: "E07", catId: "cat-1", icon: "🔄", title: "Translator", teaser: "Khushi Silence Mode -> English translator", implemented: true },
  { id: "E08", catId: "cat-1", icon: "💍", title: "Wifu Tease", teaser: "Shaadi ke baad sab kha-pakaa dene wali tease", implemented: true },
  { id: "E09", catId: "cat-1", icon: "⚖️", title: "Adalat", teaser: "Judge Ullu Ji ki adalat me mukadma!", implemented: true },
  { id: "E10", catId: "cat-1", icon: "📰", title: "News", teaser: "Breaking News: Aaj fir glass toot gaya!", implemented: true },
  { id: "E11", catId: "cat-1", icon: "👻", title: "Story", teaser: "EvilKM ke 2 AM wale horror-comedy kisse", implemented: true },

  // Cat 2: E12 - E15 (4 sections)
  { id: "E12", catId: "cat-2", icon: "🔍", title: "Gwogle", teaser: "Sirf Khushi Ji ke baare me search results", implemented: true },
  { id: "E13", catId: "cat-2", icon: "📖", title: "KhushiPedia", teaser: "World's most dramatic encyclopedia entry", implemented: true },
  { id: "E14", catId: "cat-2", icon: "🎛️", title: "Mood Panel", teaser: "Volcano, Nap & Smile sliders live control", implemented: true },
  { id: "E15", catId: "cat-2", icon: "💻", title: "KhushiOS", teaser: "Desktop OS with secret hacker terminal", implemented: true },

  // Cat 3: E16 - E22 (7 sections)
  { id: "E16", catId: "cat-3", icon: "🎮", title: "Catch It", teaser: "KitKat & Ice-Cream pakdo, Angoor se bacho!", implemented: true },
  { id: "E17", catId: "cat-3", icon: "🧹", title: "Clean It", teaser: "VIP saaf table banane ki fast challenge", implemented: true },
  { id: "E18", catId: "cat-3", icon: "🐒", title: "Bandar Sena", teaser: "Shaitaan bacchon ko shant karne ka game", implemented: true },
  { id: "E19", catId: "cat-3", icon: "✨", title: "Echo Game", teaser: "Memory lights repeat karo star style me", implemented: true },
  { id: "E20", catId: "cat-3", icon: "🛍️", title: "Fashion", teaser: "Gol chashma & dreamy outfit studio", implemented: true },
  { id: "E21", catId: "cat-3", icon: "💄", title: "Makeup", teaser: "Low makeup me bhi full glow touch-up", implemented: true },
  { id: "E22", catId: "cat-3", icon: "🦉", title: "Baby Ullu", teaser: "Raat 2 baje ullu ko khana khilao", implemented: true },

  // Cat 4: E23 - E34 (12 sections)
  { id: "E23", catId: "cat-4", icon: "🪐", title: "Gravity Lab", teaser: "Floating hearts & zero-gravity playground", implemented: true },
  { id: "E24", catId: "cat-4", icon: "🌫️", title: "Fog Mirror", teaser: "Steam saaf karke secret message padho", implemented: true },
  { id: "E25", catId: "cat-4", icon: "🔦", title: "UV Room", teaser: "Invisible UV flashlight se secrets dhoondho", implemented: true },
  { id: "E26", catId: "cat-4", icon: "👁️", title: "Perspective", teaser: "Angle badlo aur hidden shape dekho", implemented: true },
  { id: "E27", catId: "cat-4", icon: "🦋", title: "Origami Magic", teaser: "Paper fold karke butterfly udao", implemented: true },
  { id: "E28", catId: "cat-4", icon: "🔬", title: "Tiny World", teaser: "Microscope me chhoti pyari duniya", implemented: true },
  { id: "E29", catId: "cat-4", icon: "🌸", title: "Free Spa Pond", teaser: "Relaxing koi pond & water ripples", implemented: true },
  { id: "E30", catId: "cat-4", icon: "🎧", title: "Nap Mixer", teaser: "Rain + lullaby + wind sound mixer", implemented: true },
  { id: "E31", catId: "cat-4", icon: "🧪", title: "Lab Fun", teaser: "Rang-birange potions mix karo", implemented: true },
  { id: "E32", catId: "cat-4", icon: "🎡", title: "Spin It", teaser: "Fortune wheel: aaj kya treat milegi?", implemented: true },
  { id: "E33", catId: "cat-4", icon: "🎧", title: "DJ Night", teaser: "Live beat pad & neon lights party", implemented: true },
  { id: "E34", catId: "cat-4", icon: "✨", title: "Holo Card", teaser: "3D holographic card — peeche bhi dekho!", implemented: true },

  // Cat 5: E35 - E46 (12 sections)
  { id: "E35", catId: "cat-5", icon: "⏳", title: "Live Clock", teaser: "Janam se ab tak ke seconds & smiles", implemented: true },
  { id: "E36", catId: "cat-5", icon: "🧘‍♀️", title: "Guruji", teaser: "Guruji Khushi ke golden life lessons", implemented: true },
  { id: "E37", catId: "cat-5", icon: "📜", title: "Reading", teaser: "Daily reading archive — best chats", implemented: true },
  { id: "E38", catId: "cat-5", icon: "🩹", title: "Kit Unbox", teaser: "First-aid swag kit for cute clumsiness", implemented: true },
  { id: "E39", catId: "cat-5", icon: "🍽️", title: "Menu", teaser: "Rasgulla Cafe ka VVIP food menu", implemented: true },
  { id: "E40", catId: "cat-5", icon: "🔐", title: "Locker", teaser: "4-digit secret pin locker dhoondho", implemented: true },
  { id: "E41", catId: "cat-5", icon: "🌌", title: "Multiverse", teaser: "Har universe me Khushi Ji ki kahani", implemented: true },
  { id: "E42", catId: "cat-5", icon: "📸", title: "Darkroom", teaser: "Red light me photos develop karo", implemented: true },
  { id: "E43", catId: "cat-5", icon: "🎲", title: "3D Cube", teaser: "6-sided rotatable memory cube", implemented: true },
  { id: "E44", catId: "cat-5", icon: "✨", title: "Magic View", teaser: "Interactive parallax depth viewer", implemented: true },
  { id: "E45", catId: "cat-5", icon: "🎞️", title: "Gallery", teaser: "Curated filmstrip highlights", implemented: true },
  { id: "E46", catId: "cat-5", icon: "🎨", title: "Golden Heart", teaser: "Draw with glowing golden stardust", implemented: true },

  // Cat 6: E47 - E55 (9 sections)
  { id: "E47", catId: "cat-6", icon: "🎁", title: "Rip Gift", teaser: "Gift wrap faad ke surprise nikalo", implemented: true },
  { id: "E48", catId: "cat-6", icon: "🎟️", title: "VIP Gift", teaser: "Redeemable coupons (Ice-Cream, Nap, Call)", implemented: true },
  { id: "E49", catId: "cat-6", icon: "🍯", title: "Open When", teaser: "Mood ke hisaab se secret chits jar", implemented: true },
  { id: "E50", catId: "cat-6", icon: "🎐", title: "Wind Chimes", teaser: "Swipe karke peaceful chimes bajao", implemented: true },
  { id: "E51", catId: "cat-6", icon: "✨", title: "Fireflies", teaser: "Raat ke jugnu pakad ke wish maango", implemented: true },
  { id: "E52", catId: "cat-6", icon: "🎹", title: "Piano", teaser: "Sweet birthday piano keys bajao", implemented: true },
  { id: "E53", catId: "cat-6", icon: "🏮", title: "Wishes", teaser: "Glowing sky lanterns aasmaan me udao", implemented: true },
  { id: "E54", catId: "cat-6", icon: "📊", title: "Wrapped 26", teaser: "Spotify Wrapped style friendship recap", implemented: true },
  { id: "E55", catId: "cat-6", icon: "🕰️", title: "Capsule", teaser: "Agle birthday ke liye time capsule seal karo", implemented: true },
];

export const TOTAL_EXPLORE_SECTIONS = EXPLORE_ITEMS.length;

function getCategoryRangeLabel(catId) {
  const list = EXPLORE_ITEMS.filter((it) => it.catId === catId);
  if (list.length === 0) return "";
  if (list.length === 1) return list[0].id;
  return `${list[0].id}–${list[list.length - 1].id}`;
}

export const EXPLORE_CATEGORIES = [
  {
    id: "cat-1",
    name: "Comedy & Pranks",
    icon: "🎭",
    range: getCategoryRangeLabel("cat-1"),
    landmarkId: "lm-cat-1",
    description: "Roasts, courtroom drama, secret calls & non-stop comedy!",
  },
  {
    id: "cat-2",
    name: "Khushi Internet & Meta-OS",
    icon: "💻",
    range: getCategoryRangeLabel("cat-2"),
    landmarkId: "lm-cat-2",
    description: "Gwogle search, KhushiPedia & mini operating system.",
  },
  {
    id: "cat-3",
    name: "Mini-Games Arcade",
    icon: "🎮",
    range: getCategoryRangeLabel("cat-3"),
    landmarkId: "lm-cat-3",
    description: "Bandar Sena mischief, Echo lights, fashion & baby Ullu!",
  },
  {
    id: "cat-4",
    name: "Physics, Magic & Art Lab",
    icon: "✨",
    range: getCategoryRangeLabel("cat-4"),
    landmarkId: "lm-cat-4",
    description: "UV rooms, gravity toys, spin wheel & Free Spa Pond!",
  },
  {
    id: "cat-5",
    name: "Quirks, Story & Media Vault",
    icon: "🔮",
    range: getCategoryRangeLabel("cat-5"),
    landmarkId: "lm-cat-5",
    description: "Guruji lessons, darkroom, 3D cube & golden heart art.",
  },
  {
    id: "cat-6",
    name: "Gifts, Rituals & Keepsakes",
    icon: "🌹",
    range: getCategoryRangeLabel("cat-6"),
    landmarkId: "lm-cat-6",
    description: "Open-when jars, sky wishes, piano & time capsule.",
  },
];

export const TOWN_LANDMARKS = [
  {
    id: "lm-cat-1",
    categoryId: "cat-1",
    type: "category",
    icon: "🎭",
    title: "Comedy Chowk & Adalat Bhawan",
    subtitle: `${getCategoryRangeLabel("cat-1")} • Comedy & Pranks`,
    x: 245,
    y: 440,
  },
  {
    id: "lm-cat-2",
    categoryId: "cat-2",
    type: "category",
    icon: "💻",
    title: "Gwogle & Rasgulla Cyber Cafe",
    subtitle: `${getCategoryRangeLabel("cat-2")} • Khushi Internet & Meta-OS`,
    x: 345,
    y: 235,
  },
  {
    id: "lm-cat-3",
    categoryId: "cat-3",
    type: "category",
    icon: "🏫",
    title: "Bandar Sena School & Arcade",
    subtitle: `${getCategoryRangeLabel("cat-3")} • Mini-Games Arcade`,
    x: 1055,
    y: 235,
  },
  {
    id: "lm-cat-4",
    categoryId: "cat-4",
    type: "category",
    icon: "🌸",
    title: "Free Spa Pond & Science Lab",
    subtitle: `${getCategoryRangeLabel("cat-4")} • Physics, Magic & Art Lab`,
    x: 1155,
    y: 440,
  },
  {
    id: "lm-cat-5",
    categoryId: "cat-5",
    type: "category",
    icon: "🔮",
    title: "Mystery Haveli & Filter Studio",
    subtitle: `${getCategoryRangeLabel("cat-5")} • Quirks, Story & Media Vault`,
    x: 355,
    y: 650,
  },
  {
    id: "lm-cat-6",
    categoryId: "cat-6",
    type: "category",
    icon: "🌹",
    title: "Yellow Rose Bagicha & Gifts",
    subtitle: `${getCategoryRangeLabel("cat-6")} • Gifts, Rituals & Keepsakes`,
    x: 1045,
    y: 650,
  },
  {
    id: "lm-vaults",
    type: "vaults",
    icon: "🔐",
    title: "Royal Vaults Palace",
    subtitle: "5 Secret Vaults (Keys 4–24+)",
    x: 700,
    y: 205,
  },
  {
    id: "lm-cake-chowk",
    type: "monument",
    icon: "🎂",
    title: "Grand Cake Chowk",
    subtitle: "Town Center Completion Monument",
    x: 700,
    y: 440,
  },
];
