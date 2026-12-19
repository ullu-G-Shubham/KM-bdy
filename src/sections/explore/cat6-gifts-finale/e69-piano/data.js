export const E69_DATA = {
  title: "Neon Rose-Gold Birthday Piano",
  subtitle:
    "Golden glowing keys pe tap karke khud 'Happy Birthday' melody bajao (ya Free Play mode chuno) 🎹✨",
  keys: [
    { id: "C4", label: "Sa", note: "C4", freq: 261.63 },
    { id: "D4", label: "Re", note: "D4", freq: 293.66 },
    { id: "E4", label: "Ga", note: "E4", freq: 329.63 },
    { id: "F4", label: "Ma", note: "F4", freq: 349.23 },
    { id: "G4", label: "Pa", note: "G4", freq: 392.0 },
    { id: "A4", label: "Dha", note: "A4", freq: 440.0 },
    { id: "B4", label: "Ni", note: "B4", freq: 466.16 }, // Bb4 for sweet F-major Happy Birthday tune!
    { id: "C5", label: "Sa↑", note: "C5", freq: 523.25 },
  ],
  // 25-note classic Happy Birthday melody mapped cleanly to keys C4..C5
  melody: [
    "C4", "C4", "D4", "C4", "F4", "E4",
    "C4", "C4", "D4", "C4", "G4", "F4",
    "C4", "C4", "C5", "A4", "F4", "E4", "D4",
    "B4", "B4", "A4", "F4", "G4", "F4",
  ],
};
