export const E07_DATA = {
  presets: [
    "Aaj chai gir gayi",
    "Kal market gayi thi",
    "Bandar Sena shaitaan thi",
    "Neend aa rahi hai",
    "Ek chhoti baat batani hai",
  ],
};

export function expandToRamayana(inputPhrase, intensity = 5) {
  const clean = (inputPhrase || "").trim() || "Aaj ek chhoti si baat hui";
  const part1 = `Hlo pata hai aaj kya hua?! 😱 Suno dhyan se—bas normal lag raha tha sab, par achanak "${clean}" wala scene ho gaya!`;
  const part2 =
    intensity >= 4
      ? `\n\nAb iske peeche ek 45-minute ki backstory bhi hai: pehle toh maine socha chhodo jaane do, par fir mere andar ka Sherlock jaag gaya 🕵️‍♀️✨`
      : "";
  const part3 =
    intensity >= 7
      ? `\n\nWait wait, asli twist abhi baaki hai!! Beech me Bandar Sena aur chai dono ki entry ho gayi, aur phir jo dramatic silence chhaya na... ufff Oscar-level suspense! 🎭🔥`
      : "";
  const cliffhanger =
    intensity >= 9
      ? `\n\n📜 [TO BE CONTINUED... Kal Part 2 sunaungi, abhi cliffhanger par chhod rahi hoon! 😜💛]`
      : `\n\n✨ (Moral of the story: Baat chhoti thi par feel ekdum cinematic tha!)`;

  return `${part1}${part2}${part3}${cliffhanger}`;
}
