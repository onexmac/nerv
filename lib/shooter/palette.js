// Shooter's colours, all in one place (docs/checklist.md, 17). The recipe is flat shapes with no outlines, one hard
// shadow that is tinted and never grey, a hot rim light, and mist behind.
export const C = {
  sun: 0xfff0b0, shade: 0x6a70b4, rim: 0xffe58a, bounce: 0xc9d86a,
  mist: 0xc6d38a, mistSun: 0xfbeeb0, mistLow: 0x7fa58c,
  ground: 0x7f9f45, grass: 0x8fb03f, grassTip: 0xe6dc4a, trunk: 0x4d4a52, rock: 0x6c716f,
  // cover she can use: pale stone under golden moss. That gold is on nothing else that stands.
  stone: 0xd2c8b4, moss: 0xffd21c,
  // the stand-in: greys only, until she is drawn
  suit: 0x9a9aa2, jacket: 0xe4e1da, boot: 0x65656e, glove: 0x74747d, helmet: 0xc4c4ca, trim: 0x8b8b94, hair: 0x7c767a,
  glass: 0xdfefff, gun: 0xb9bcc4, gunDark: 0x55565f,
  robot: 0xf3e7cf, robotDark: 0x2f6f78, robotTrim: 0x24424c, eye: 0xff5a3c, eyeOff: 0x6b2a24,
  shot: 0xfff6c8, bolt: 0xff6a3c, dust: 0xe9e2b8,
};
export const BACK = {
  sky: ["#f7edb0", "#dfe59b", "#a9c08a", "#5f8a78", "#3b625f"],
  glow: "rgba(255,246,196,", far: "rgba(120,152,120,", mid: "rgba(74,112,102,", near: "rgba(42,74,74,",
  leaf: ["rgba(236,222,74,", "rgba(190,206,72,", "rgba(118,158,70,", "rgba(255,240,150,"],
  ground: ["#6f9140", "#86a548", "#5b7f42", "#a7b84c"], dapple: "rgba(246,226,92,", path: "rgba(214,200,120,",
  frame: ["rgba(28,54,46,", "rgba(44,78,48,", "rgba(214,206,70,"],
};
