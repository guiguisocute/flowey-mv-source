import { bar as sung } from './anim.js';

export const PAUSE = { at: 382.3767, long: 24 };

export const film = (t) => (t < PAUSE.at ? t : t + PAUSE.long);

export const bar = (n, s = 0) => film(sung(n, s));
