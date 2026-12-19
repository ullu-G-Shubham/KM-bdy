export const E52_DATA = {
  title: "Khushi in the Multiverse",
  subtitle: "Har faisle se ek naya universe khulta hai — 3 endings collect karo! 🌌✨",
  nodes: {
    ch1: {
      chapter: "Chapter 1 • The Portal Opens",
      badge: "🌌 Earth-616",
      text: "Aaj raat 11:59 PM par aapke kamre mein ek glowing gulabi portal khula! Saamne table par 2 cheezein chamak rahi hain. Sabse pehle kya uthaogi?",
      choices: [
        {
          id: "ch1-a",
          label: "👓 Bada Gol Chashma & Walkie-Talkie",
          next: "ch2_comedy",
        },
        {
          id: "ch1-b",
          label: "🍫 Golden KitKat & Yellow Rose Ticket",
          next: "ch2_cozy",
        },
      ],
    },
    ch2_comedy: {
      chapter: "Chapter 2 • Bandar Sena Crossing",
      badge: "🎭 Chaos Dimension",
      text: "Portal se nikalte hi 12 Bandar Sena bacche aas-paas shor macha rahe hain aur ek giant speaker par 'Hlo pata hai aaj kya hua?' baj raha hai!",
      choices: [
        {
          id: "ch2-ca",
          label: "📢 2-Din ki Ramayana Storytime Start Karo!",
          next: "ch3_rampage",
        },
        {
          id: "ch2-cb",
          label: "💛 Sabko shaant karke dil ki baat suno",
          next: "ch3_bridge",
        },
      ],
    },
    ch2_cozy: {
      chapter: "Chapter 2 • Velvet Cloud Express",
      badge: "🎀 Cozy Dimension",
      text: "Golden ticket ne aapko ek floating pink cloud cafe mein pahuncha diya — yahan zero stress hai, bas garam coffee ki khushboo aur peaceful rain!",
      choices: [
        {
          id: "ch2-za",
          label: "🛏️ VIP Nap & Unlimited Ice-Cream Lounge Chuno",
          next: "ch3_nap",
        },
        {
          id: "ch2-zb",
          label: "✨ Starlight Balcony me Ullu Ji ko bulao",
          next: "ch3_bridge",
        },
      ],
    },
    ch3_rampage: {
      chapter: "Chapter 3 • The Grand Roasts Stage",
      badge: "🎤 Comedy Arena",
      text: "Poore universe ke log aapki non-stop comedy timing aur quick-wit sunne aaye hain! Judge table pe rakhe hain 2 mysterious boxes.",
      choices: [
        {
          id: "ch3-ra",
          label: "😂 Mic pakdo aur Sabka Roast Kar Do!",
          ending: "end_comedy",
        },
        {
          id: "ch3-rb",
          label: "💛 Sabko hasa ke warm hug & smile de do",
          ending: "end_golden",
        },
      ],
    },
    ch3_nap: {
      chapter: "Chapter 3 • Forever Comfort Palace",
      badge: "🌹 Rose Sanctuary",
      text: "Yahan har mod par Yellow Roses khile hain aur ek giant billboard likha hai: 'NO ANGOOR, NO EARTHWORMS ALLOWED'. Bas aakhri wish baaki hai:",
      choices: [
        {
          id: "ch3-na",
          label: "🎀 Unlimited KitKat + Forever Peace Lock Karo!",
          ending: "end_cozy",
        },
        {
          id: "ch3-nb",
          label: "💛 Is peace ko apni best friendship ke naam karo",
          ending: "end_golden",
        },
      ],
    },
    ch3_bridge: {
      chapter: "Chapter 3 • The Starlight Bridge",
      badge: "🌠 Memory Bridge",
      text: "Is bridge par har woh pal chamak raha hai jab aapne bina soche kisi ki help ki, aur har late-night hasi jo din ki thakan mita deti hai.",
      choices: [
        {
          id: "ch3-ba",
          label: "💛 Heartfelt Finale Unlock Karo",
          ending: "end_golden",
        },
        {
          id: "ch3-bb",
          label: "🍫 Cozy KitKat Universe me Chalo",
          ending: "end_cozy",
        },
      ],
    },
  },
  endings: {
    end_comedy: {
      id: "end_comedy",
      icon: "😂",
      title: "Ending 1: The Comedy Queen Universe",
      badge: "🏆 Certified Chaos & Laughs Monarch",
      text: "Aapne Bandar Sena ko bhi fan bana liya aur 2-Din ki Ramayana ko galactic blockbuster hit kar diya! Har universe mein aapki hasi sabse tez aur sabse iconic hai 😂👑",
    },
    end_cozy: {
      id: "end_cozy",
      icon: "🎀",
      title: "Ending 2: The Cozy KitKat & Nap Universe",
      badge: "☁️ Zero Stress • 100% Sukoon",
      text: "Infinite Yellow Roses, crispy KitKats, garam coffee, aur bilkul zero Angoor! Is universe mein Khushi Ji ko sirf aaram, muskurahat aur VIP naps milte hain 🎀🍫",
    },
    end_golden: {
      id: "end_golden",
      icon: "💛",
      title: "Ending 3: The Golden Heart Universe",
      badge: "🌟 Sabse Safest & Sabse Khaas Universe",
      text: "Chahe koi bhi universe ho, dosti wahi rahegi — asli, honest, aur hamesha saath dene wali. Aap jaisi Golden Heart dost milna har universe ka sabse rare miracle hai 💛✨",
    },
  },
};
