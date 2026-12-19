export const E40_DATA = {
  channels: [
    { id: "fan", label: "🌀 Slow Ceiling Fan", defaultVol: 45 },
    { id: "rain", label: "🌧️ Soft Baarish", defaultVol: 55 },
    { id: "lofi", label: "🎹 Dreamy Lofi Chords", defaultVol: 50 },
    { id: "coffee", label: "☕ Hot Coffee Sip", defaultVol: 30 },
  ],
  presets: [
    {
      id: "nap",
      label: "🛏️ VIP 2 PM Nap",
      vols: { fan: 70, rain: 60, lofi: 35, coffee: 15 },
    },
    {
      id: "reading",
      label: "📖 Rainy 1000-Line Reading",
      vols: { fan: 25, rain: 80, lofi: 65, coffee: 55 },
    },
    {
      id: "peace",
      label: "✨ Zero Overthinking",
      vols: { fan: 40, rain: 45, lofi: 80, coffee: 35 },
    },
  ],
};
