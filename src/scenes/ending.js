export const MEETS = [539.3, 542.4, 545.5, 548.8],
  LIGHT = MEETS[3] + 1.95,
  STOP = LIGHT + 1.75;

export const ROOM = STOP + 1.0,
  TURNS = ROOM + 19.7,
  BLACK = TURNS + 1.35;

export const WORD = ['TO', 'BE', 'CONTINUED', '...'],
  LETTERS = [0.95, 1.27, 1.59, 2.03].map((d) => BLACK + d),
  GONE = LETTERS[3] + 3.0,
  NAMES = GONE + 0.9,
  OUT = NAMES + 11.4,
  END = OUT + 1.2;
