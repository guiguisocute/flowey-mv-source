import art from '../assets/trident.json' with { type: 'json' };

export const { EDGE, BONES, SEAT, HOLE, LONG } = art;
const between = (P, i, u) => {
  const a = P[Math.max(0, i - 1)],
    b = P[i],
    c = P[i + 1],
    d = P[Math.min(P.length - 1, i + 2)];
  return [0, 1].map(
    (k) =>
      0.5 *
      (2 * b[k] +
        (c[k] - a[k]) * u +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u),
  );
};

export const outline = (step = 8) => {
  const out = [],
    C = EDGE.map((p, i) => (p[2] ? i : -1)).filter((i) => i >= 0);
  for (let c = 0; c < C.length - 1; c++) {
    const P = EDGE.slice(C[c], C[c + 1] + 1);
    for (let i = 0; i < P.length - 1; i++)
      for (let j = 0; j < step; j++)
        out.push(
          P.length < 3 ? [0, 1].map((k) => P[i][k] + ((P[i + 1][k] - P[i][k]) * j) / step) : between(P, i, j / step),
        );
  }
  out.push(EDGE.at(-1).slice(0, 2));
  return out;
};
const off = (O, i, x, y) => {
  const [ax, ay] = O[i],
    [bx, by] = O[i + 1],
    ux = bx - ax,
    uy = by - ay,
    l = ux * ux + uy * uy || 1e-9,
    s = Math.max(0, Math.min(1, ((x - ax) * ux + (y - ay) * uy) / l));
  return Math.hypot(x - ax - ux * s, y - ay - uy * s);
};

export const field = (k = 5, O = outline()) => {
  const x0 = -8,
    C = 4,
    cols = Math.ceil((LONG + 16) / C),
    rows = 9,
    w = cols * C * k,
    h = rows * C * k,
    px = new Float32Array(w * h * 4),
    n = O.length - 1;
  const cut = Array.from({ length: w }, (_, i) => {
    const x = x0 + (i + 0.5) / k,
      L = [];
    for (let m = 0; m < n; m++) {
      const [ax, ay] = O[m],
        [bx, by] = O[m + 1];
      if (ax > x !== bx > x) L.push(ay + ((x - ax) * (by - ay)) / (bx - ax));
    }
    return L;
  });
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const D = Array.from({ length: n }, (_, m) => off(O, m, x0 + (c + 0.5) * C, (r + 0.5) * C)),
        most = Math.min(...D) + 2 * C * 0.7072,
        near = D.flatMap((d, m) => (d <= most ? [m] : []));
      for (let j = r * C * k; j < (r + 1) * C * k; j++)
        for (let i = c * C * k; i < (c + 1) * C * k; i++) {
          const x = x0 + (i + 0.5) / k,
            y = (j + 0.5) / k;
          let d = 1e9;
          for (const m of near) d = Math.min(d, off(O, m, x, y));
          let inn = false;
          for (const v of cut[i]) if (y < v) inn = !inn;
          px[(j * w + i) * 4] = Math.max(inn ? -d : d, HOLE - Math.hypot(x - SEAT, y));
        }
    }
  return { w, h, px, x0, k };
};
