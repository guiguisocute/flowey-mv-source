import art from '../assets/trident.json' with { type: 'json' };

const { TRIDENT } = art;
const RGB = {
    w: [255, 255, 255],
    s: [203, 210, 228],
    g: [128, 134, 156],
    d: [40, 38, 54],
    k: [15, 13, 22],
    p: [255, 79, 216],
    q: [146, 26, 128],
  },
  INK = Object.fromEntries(Object.entries(RGB).map(([k, c]) => [k, [...c, 255]]));
const lit = (g, c = [255, 79, 216]) => [...c, 128 + g],
  HOT = [255, 196, 244],
  VIOLET = [206, 0, 214],
  abs = Math.abs,
  max = Math.max,
  min = Math.min;

function made([x0, x1], ry, rz, f, o = [0, 0, 0]) {
  const X = x1 - x0 + 3,
    Y = 2 * ry + 3,
    Z = 2 * rz + 3,
    px = new Uint8Array(X * Y * Z * 4),
    at = (i, j, k) => (i + X * (j + Y * k)) * 4;
  for (let k = 0; k < Z - 2; k++)
    for (let j = 0; j < Y - 2; j++)
      for (let i = 0; i < X - 2; i++) {
        const c = f(i + x0, j - ry, k - rz);
        if (c) px.set(typeof c === 'string' ? INK[c] : c, at(i + 1, j + 1, k + 1));
      }
  const near = [];
  for (let k = 0; k < Z; k++)
    for (let j = 0; j < Y; j++)
      for (let i = 0; i < X; i++) {
        if (px[at(i, j, k) + 3]) continue;
        let has = false;
        for (const [a, b, c] of [
          [1, 0, 0],
          [-1, 0, 0],
          [0, 1, 0],
          [0, -1, 0],
          [0, 0, 1],
          [0, 0, -1],
        ]) {
          const u = i + a,
            v = j + b,
            w = k + c;
          if (u >= 0 && v >= 0 && w >= 0 && u < X && v < Y && w < Z && px[at(u, v, w) + 3] > 1) {
            has = true;
            break;
          }
        }
        if (has) near.push(at(i, j, k) + 3);
      }
  for (const q of near) px[q] = 1;
  return { n: [X, Y, Z], o: [o[0] - x0 + 1.5, o[1] + ry + 1.5, o[2] + rz + 1.5], px };
}
const eight = (y, z) => max(abs(y), abs(z), (abs(y) + abs(z)) * 0.7072),
  way = (y, z) => ((Math.atan2(y, z) / (2 * Math.PI)) * 360 + 360) % 360;

const funnel = () => {
  const lead = (a) => 31 - (a - 4) * 1.5,
    trail = (a) => 12 - (a - 4) * 0.8 + max(0, 6 - abs(a - 9) * 2.4) + max(0, 5 - abs(a - 14) * 2.2);
  return made(
    [0, 47],
    11,
    19,
    (x, y, z) => {
      const a = abs(z),
        up = -y,
        W = x < 3 ? 3 : x < 25 ? 4 : x < 31 ? 3 : 2,
        H = x < 3 ? 2 : x < 25 ? 3 : 2;

      if (x >= 13 && x <= 25 && (up === 4 || up === 3)) {
        const h = x > 24 ? 0 : x > 22 ? 1 : x > 14 ? 2 : -1,
          on = h >= 0 ? a <= h : x === 14 ? a === 1 || a === 2 : false;
        if (on) return lit(0, z < 0 && x > 15 ? HOT : z > 1 ? VIOLET : [255, 79, 216]);
        if (up === 3 && a <= min(3, h + 2)) return 'w';
      }

      if (z === 0 && up >= 4 && up <= 11) {
        const f = 2 - (up - 4) * 0.55,
          e = 12 - (up - 4) * 1.35;
        if (x >= f && x <= e) return x > e - 1.6 || up === 11 || x < f + 1 ? 'w' : 'd';
      }

      if (x >= 31) {
        const r = max(abs(y), a);
        if (x >= 38) {
          if (r === 0 && x < 46) return lit(0, HOT);
          if (abs(y) <= 2 && a <= 1 && abs(y) === 2) return x === 38 || x === 47 || a === 0 ? 'w' : 's';
          if (x < 41 && r === 1) return x === 40 ? lit(2) : 'k';
          if (a === 2 && y === 0 && x < 43) return 'g';
          return 0;
        }
        if (r <= 1) return x === 34 || x === 35 ? lit(1) : 'g';
        if (r === 2 && (x < 33 || x === 37)) return abs(y) === 2 && a === 2 ? 0 : 'd';
        if (x < 38 && a === 4 && up === 0) return x > 35 ? 'w' : 'd';
        if (x === 32 && a === 3 && up === 0) return 'g';
      }

      if (x < 3 && a >= 1 && a <= 3 && abs(y) <= 1)
        return x === 0 && a === 2 && y === 0 ? lit(0, HOT) : a === 2 && y === 0 ? lit(0) : 'g';

      if (x >= 2 && x < 32 && a <= W && abs(y) <= H && a + abs(y) <= W + H - 1)
        return x === 2 || x === 31 || x === 12 || (x === 25 && a === W) || (a + abs(y) === W + H - 1 && y < 0)
          ? 'w'
          : a === W && abs(y) === 0 && x % 4 === 1 && x < 25
            ? lit(3)
            : 'd';

      if (y === 4 && a <= 1 && x > 8 && x < 27) return a === 0 && x > 9 && x < 26 ? lit(4) : 'k';

      if (a > 4 && a <= 19) {
        const l = lead(a),
          t = trail(a),
          th = a <= 8 ? 1 : 0;
        if (x <= l && x >= t && ((y <= 0 && up <= th) || (y > 0 && y <= th && a <= 7)))
          return y > 0
            ? 's'
            : a > 6 && x < l - 2.2 && x > l - 4 && up === th
              ? lit(0)
              : x < l - 4.2 && x > t + 1.6 && up === th && a > 6 && a < 17
                ? 's'
                : 'w';
        if (a <= 6 && abs(y) <= 2 && ((x >= 26 && x <= 29) || (x >= 14 && x <= 17))) return 'g';
      }
      return 0;
    },
    [18, 0, 0],
  );
};

const arm = () =>
  made(
    [0, 71],
    24,
    24,
    (x, y, z) => {
      const r = eight(y, z),
        a = abs(z),
        b = abs(y),
        w = way(y, z),
        slit = abs(b - a);

      if (x < 14) {
        const q = Math.hypot(x - 7, y, z);
        if (a > 8 && a <= 12 && Math.hypot(x - 7, y) <= 5.4)
          return a === 12 ? (Math.hypot(x - 7, y) <= 2.3 ? lit(0) : Math.hypot(x - 7, y) > 4.3 ? 'w' : 'k') : 'g';
        if (q <= 9.4) return x === 7 ? 'w' : q > 8.4 && (abs(x - 4) < 0.5 || abs(x - 10) < 0.5) ? 'g' : 'd';
      }
      if (x >= 13 && x < 18 && r <= 8) return x % 2 ? 'k' : 'g';

      if (x >= 18 && x <= 24 && r <= (x === 18 || x === 24 ? 13 : 15))
        return x === 18 || x === 24 ? 's' : (w % 45 < 5 || w % 45 > 40) && r > 13 ? 'k' : 'w';

      if (x > 24 && x < 64) {
        const R = 16 + Math.floor((x - 25) / 9),
          seam = x === 38 || x === 51,
          side = a > b,
          g = 1 + Math.floor((x - 25) / 5);
        if (r <= 10) return r > 9 && (x - 25) % 5 > 0 ? lit(g, (x - 25) % 5 === 2 ? HOT : [255, 79, 216]) : 'k';
        if (x > 26 && x < 62 && slit < 3.2 && r > 10) return r > 11 && r < R - 3 && (x === 38 || x === 51) ? 'g' : 0;
        if (r > R || (seam && r > R - 1)) return 0;
        if (r > R - 3) {
          const e = min(x - 25, 63 - x, abs(x - 38) - 1, abs(x - 51) - 1),
            n = slit - 3.2,
            line = e < 1 || n < 1.5;
          if (seam) return 'k';
          if (r <= R - 1) return 'g';
          const run = (x - 25) % 5 !== 0;
          if (side)
            return line
              ? 'w'
              : b <= 3 && e > 1
                ? b <= 1 && run
                  ? lit(g, b === 0 ? HOT : undefined)
                  : 'k'
                : b === 6 && e > 2
                  ? 'k'
                  : 'd';
          if (a <= 3 && e > 1) return a <= 1 && run ? lit(g, a === 0 ? HOT : undefined) : 'k';
          return line ? 'k' : e < 3 || n < 4.6 ? 'w' : 's';
        }
        return 'k';
      }

      if (x >= 64 && x <= 70) {
        const tooth = Math.floor(w / 22.5 + 0.5) % 2;
        if (r < 13) return x < 66 ? 'k' : 0;
        if (r <= (tooth ? 23 : 20)) return x === 64 || x === 70 ? (tooth ? 's' : 'k') : tooth ? 'w' : 'd';
      }
      return 0;
    },
    [7, 0, 0],
  );

const barrel = () =>
  made(
    [0, 47],
    18,
    18,
    (x, y, z) => {
      const r = eight(y, z),
        w = way(y, z);
      if (r < 9.5) return x === 14 ? lit(9, HOT) : x < 14 ? 'k' : 0;
      if (x < 26) {
        const m = x % 6,
          g = 9 + Math.floor(x / 6);
        if (r > 12.5) return 0;
        return m === 0 || m === 3 ? 'w' : m === 1 || m === 2 ? lit(g) : r > 11.5 ? 'd' : 'k';
      }
      if (x < 32) return r <= 17 ? (x === 26 || x === 31 ? 's' : r > 15 && w % 45 > 18 && w % 45 < 27 ? 'k' : 'w') : 0;
      if (r > 12.5) return 0;
      return r < 10.6 && [34, 38, 42, 46].includes(x)
        ? lit(12 + (x - 34) / 4, HOT)
        : x === 47
          ? 'w'
          : r > 11.5
            ? 'd'
            : 'k';
    },
    [0, 0, 0],
  );

const leaf = () =>
  made(
    [0, 27],
    4,
    6,
    (x, y, z) => {
      const a = abs(z),
        W = x < 4 ? 4 : x < 18 ? 6 : 6 - (x - 18) * 0.42,
        bow = Math.round(-0.0065 * (x - 10) ** 2 * (x > 10 ? 1 : 0.4)),
        up = bow - y;
      if (a > W || up < -1 || up > 2) return 0;
      if (x < 4) return 'g';
      if (up === 2) return a > W - 1.2 || x < 5 || x > 26 ? 'w' : a < 1 && x > 7 && x < 23 ? lit(15) : 'd';
      return x > 25 ? 'w' : up < 0 ? 'g' : 's';
    },
    [1, 0, 0],
  );

const head = () =>
  made(
    [0, 25],
    9,
    9,
    (x, y, z) => {
      const r = Math.hypot(y, z);
      if (x < 7) return r <= 7.2 - (x === 0 ? 1.4 : 0) ? (x % 2 ? 'g' : 'k') : 0;
      if (x < 19)
        return r <= 8.4 ? (x === 7 || x === 18 ? 'w' : abs(z) > 7 && abs(y) < 2 && x > 9 && x < 16 ? 'g' : 'd') : 0;
      if (x === 21) return r <= 7.6 ? lit(0, [255, 255, 255]) : r <= 9.2 ? 'd' : 0;
      if (x < 21) return r <= 9.2 ? 'd' : 0;
      return r <= 9.4 && r > 7.9 ? (x === 25 ? 'w' : 'd') : 0;
    },
    [12, 0, 0],
  );
const fork = () =>
  made(
    [-5, 5],
    21,
    13,
    (x, y, z) => {
      const a = abs(z);
      if (y > 2) return 0;
      if (y >= -13)
        return a >= 10 && a <= 12 && abs(x) <= (y > -3 ? 3 : 2) && Math.hypot(x, max(y, 0)) < 3.6
          ? a === 12 && Math.hypot(x, y) < 1.6
            ? 'w'
            : 'g'
          : 0;
      if (y >= -16) return a <= 12 && abs(x) <= 3 ? (y === -16 ? 'w' : 'd') : 0;
      return a <= 4 && abs(x) <= 3 && y >= -20 ? (a >= 3 || y === -20 ? 'g' : 'k') : 0;
    },
    [0, 0, 0],
  );

const truss = () =>
  made(
    [0, 63],
    9,
    9,
    (x, y, z) => {
      const a = abs(z),
        b = abs(y);
      if (y >= 7 && y <= 9 && z >= 7 && z <= 9 && x % 8 >= 3 && x % 8 <= 5)
        return lit(Math.floor(x / 8), x % 8 === 4 && (y === 9 || z === 9) ? [255, 255, 255] : [255, 236, 168]);
      if (a > 7 || b > 7) return 0;
      if (a >= 6 && b >= 6) return x % 32 < 2 ? 'w' : a === 7 && b === 7 ? 's' : 'g';
      const tri = (q) => {
        const m = ((q % 16) + 16) % 16;
        return (m < 8 ? m : 16 - m) * 1.45 - 5.8;
      };
      if (b === 6 && abs(tri(x + (y > 0 ? 8 : 0)) - z) < 1.1) return 'g';
      if (a === 6 && abs(tri(x + (z > 0 ? 8 : 0)) - y) < 1.1) return 'g';
      return 0;
    },
    [32, 0, 0],
  );

const trident = (x0, x1, ry, most) => {
    const G = TRIDENT.map((r) => {
        const o = {};
        for (let i = 0; i < r.length; i += 3) for (let x = r[i]; x <= r[i + 1]; x++) o[x] = 1 + r[i + 2];
        return o;
      }),
      MID = 23,
      thick = (x, y) => {
        let a = y,
          b = y;
        while (G[a - 1]?.[x]) a--;
        while (G[b + 1]?.[x]) b++;
        const h = b - a + 1,
          c = (a + b) / 2,
          r = h / 2;
        return {
          deep: Math.floor(min(h > 14 ? 2.5 : most, Math.sqrt(max(0, r * r - (y - c) ** 2)))),
          mid: h < 10 && (x < 159 || abs(c - 22.5) < 1.3) && abs(y - c) < 0.6,
          rod: h < 10 && (x < 159 || abs(c - 22.5) < 1.3),
        };
      };
    return made(
      [x0, x1],
      ry,
      5,
      (x, y, z) => {
        const v = G[y + MID]?.[x];
        if (!v) return 0;
        const { deep, mid, rod } = thick(x, y + MID);
        return abs(z) <= deep ? [mid || (rod && z === 0) ? 255 : 0, x, v === 1 ? 255 : 0, 64] : 0;
      },
      [164, -0.5, 0],
    );
  },
  trishaft = () => trident(0, 158, 10, 4.6),
  trihead = () => trident(159, 229, 23, 3.2);

let all = null;
export const NAMES = ['funnel', 'arm', 'barrel', 'leaf', 'head', 'fork', 'truss', 'trishaft', 'trihead'];

export const models = () =>
  (all ||= Object.fromEntries(
    Object.entries({ funnel, arm, barrel, leaf, head, fork, truss, trishaft, trihead }).map(([k, f]) => [k, f()]),
  ));
