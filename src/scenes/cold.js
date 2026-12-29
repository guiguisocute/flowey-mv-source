export const BEAT = 0.8,
  beat = (n) => 0.079 + BEAT * n;
export const FLOWER = beat(-8) - 11.21;
export const KING = FLOWER - 14.9;
export const BAR = 86.6,
  FLOOR = 720 - BAR;
