export const INV = 1.0;

export const flicker = (t, hits, { dark = 0.24, long = INV } = {}) => {
  let h = -1e9;
  for (const q of hits) if (t >= q && q > h) h = q;
  const u = t - h;
  return u < long && Math.floor(u * 15 + 1e-6) % 2 === 0 ? dark : 1;
};
