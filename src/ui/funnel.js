export const sunk = (p, e, o, R, r = 0, most = [-300, 130], w = 1) => {
  const deep = p[2] - o[2],
    [a, b, c, d] = [e[0] - o[0], p[0] - e[0], e[1] - o[1], p[1] - e[1]],
    A = r + ((R - r) * (e[2] - o[2])) / deep,
    B = ((R - r) * (e[2] - p[2])) / deep,
    q = b * b + d * d - B * B,
    h = a * b + c * d + A * B,
    n = a * a + c * c - A * A,
    D = Math.sqrt(Math.max(0, h * h - q * n));
  let l =
    Math.abs(q) < 1e-6
      ? -n / (2 * h)
      : ([(-h - D) / q, (-h + D) / q].filter((x) => x > 0 && A - B * x >= 0).sort((x, y) => x - y)[0] ?? 9);
  const far = e[2] - p[2];
  l = Math.min((far - most[0]) / far, Math.max((far - most[1]) / far, l));
  l = 1 + (l - 1) * w;
  return [e[0] + b * l, e[1] + d * l, e[2] - far * l];
};
