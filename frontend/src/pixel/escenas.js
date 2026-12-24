// Escenas vivas en canvas. Los tipos públicos están en escenas.d.ts.
import {
  K,
  N1,
  N2,
  N3,
  LI,
  W0,
  TE,
  PK,
  PD,
  AM0,
  CR,
  GR,
  GD,
  VI,
  VD,
  px,
  dith,
  BSP,
  GL,
  RK,
} from './dibujos.js';
// Lo que las escenas leen del piso. Se cambia con ajustar().
let P = { on: false },
  inv = [],
  rango = 0,
  gH = 1,
  gK = 0,
  gHit = 0,
  gEco = [];
const HR = {
  noche: {
    s: ['#14132b', '#1f1d47', '#37306f', '#5c4690'],
    b: ['#34306c', '#231f50', '#171533'],
    m: '#f3e9d8',
    n: 1,
  },
  amanecer: {
    s: ['#3b3470', '#74529a', '#bf7aa6', '#f2b39b'],
    b: ['#80588f', '#4d3d7c', '#2b2450'],
    m: '#ffe0b8',
    n: 0.6,
  },
  mediodia: {
    s: ['#43508f', '#5f76ad', '#86a4c4', '#b4cdd2'],
    b: ['#7288b4', '#4d5f97', '#333f75'],
    m: '#f6efdc',
    n: 0.35,
  },
  atardecer: {
    s: ['#2b2458', '#5b3c80', '#a55a8c', '#ef9a8a'],
    b: ['#6d4488', '#41306c', '#241f4a'],
    m: '#ffc98c',
    n: 0.9,
  },
  lluvia: {
    s: ['#20244a', '#2f3862', '#424f78', '#5b6a8c'],
    b: ['#3a466f', '#293155', '#1c2142'],
    m: '#9aa6bf',
    n: 1,
  },
};
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
let seaP = 0,
  seaT = 'noche',
  tankL = 1,
  fP = 0,
  fRun = false,
  glT = 0,
  pour = 0,
  lamp = true,
  party = 0;
const spr = (g) => {
    const c = document.createElement('canvas');
    c.width = g.w;
    c.height = g.h;
    const q = c.getContext('2d');
    g.f((x, y, k) => {
      if (k) {
        q.fillStyle = k;
        q.fillRect(x, y, 1, 1);
      }
    });
    return c;
  },
  mkc = (W, H) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    return c;
  };
const NE = [PK, TE, AM0, VI],
  SP = {
    pers: [0, 1, 2, 3].map((f) =>
      spr(
        px(32, 30, (g) => {
          const h = '#6d55a8',
            d = '#4a3a78',
            s = '#e8b08c',
            p = '#3a2040',
            b = f % 2;
          g.e(16, 27, 13, 9, h)
            .f((x, y, c) => (c == h && (x > 22 || y > 27) ? d : undefined))
            .r(13, 17 + b, 6, 4, '#c98a70')
            .e(16, 11 + b, 8, 8, s)
            .e(16, 7 + b, 9, 6, p)
            .r(7, 8 + b, 3, 7, p)
            .r(23, 8 + b, 2, 6, p)
            .f((x, y, c) => (c == p && y < 5 + b && x < 17 ? '#6a3a68' : undefined));
          if (f < 2)
            g.r(11, 12 + b, 3, 3, W0)
              .r(12, 13 + b, 2, 2, K)
              .r(18, 12 + b, 3, 3, W0)
              .r(19, 13 + b, 2, 2, K);
          else g.r(11, 14 + b, 3, 1, K).r(18, 14 + b, 3, 1, K);
          g.r(14, 17 + b, 4, 1, '#a8556a')
            .r(6, 9 + b, 3, 6, TE)
            .r(23, 9 + b, 3, 6, TE)
            .l(7, 8 + b, 11, 1 + b, TE)
            .l(24, 8 + b, 20, 1 + b, TE)
            .r(11, 1 + b, 10, 1, TE)
            .r(15, 22, 2, 5, AM0)
            .o();
        }),
      ),
    ),
    lap: spr(
      px(26, 13, (g) =>
        g
          .r(2, 0, 22, 11, '#c9c6ec')
          .r(2, 0, 22, 1, W0)
          .r(21, 1, 3, 10, LI)
          .r(11, 4, 4, 3, TE)
          .r(0, 11, 26, 2, LI),
      ),
    ),
    ramen: spr(
      px(16, 11, (g) =>
        g
          .r(9, 0, 1, 4, AM0)
          .r(12, 0, 1, 4, AM0)
          .e(7.5, 4, 7, 2.5, '#ffd9a0')
          .r(4, 3, 3, 2, W0)
          .r(9, 3, 3, 1, GR)
          .f((x, y) =>
            y > 4 && y < 10 && Math.abs(x - 7.5) < 8.5 - (y - 4) * 0.8 ? (y > 7 ? PD : CR) : undefined,
          )
          .r(5, 10, 6, 1, PD),
      ),
    ),
    lamp: [0, 1].map((o) =>
      spr(
        px(16, 24, (g) =>
          g
            .r(7, 10, 2, 12, LI)
            .r(4, 22, 8, 2, LI)
            .f((x, y) =>
              y < 11 && Math.abs(x - 7.5) < 3 + y * 0.5
                ? o
                  ? y > 8
                    ? '#fff0c2'
                    : AM0
                  : '#6d5a78'
                : undefined,
            ),
        ),
      ),
    ),
    plant: [0, 1].map((f) =>
      spr(
        px(18, 26, (g) => {
          [
            [-6, 8],
            [-3, 3],
            [1, 1],
            [4, 5],
            [7, 10],
          ].forEach(([a, y], i) => {
            g.l(9, 18, 9 + a + f * (y < 6 ? 1 : 0), y, i % 2 ? GD : GR, 2);
          });
          g.r(4, 17, 10, 8, CR).r(12, 17, 2, 8, PD).r(3, 16, 12, 2, '#ffc0a8');
        }),
      ),
    ),
    tt: [0, 1, 2].map((f) =>
      spr(
        px(24, 14, (g) =>
          g
            .r(0, 6, 24, 8, '#6d55a8')
            .r(0, 12, 24, 2, '#4a3a78')
            .e(10, 6, 9, 3.5, K)
            .e(10, 6, 3, 1.2, PK)
            .r([3, 8, 14][f], 5, 3, 1, LI)
            .r(19, 2, 2, 6, W0)
            .r(16, 7, 4, 1, W0)
            .r(20, 10, 2, 1, TE),
        ),
      ),
    ),
    books: spr(
      px(14, 16, (g) => g.r(0, 3, 3, 13, PK).r(3, 1, 3, 15, TE).r(6, 5, 3, 11, AM0).l(10, 4, 12, 15, VI, 2)),
    ),
    car: [0, 1].map((f) =>
      spr(
        px(46, 18, (g) =>
          g
            .r(2, 8, 40, 6, PD)
            .r(5, 6, 34, 3, PK)
            .f((x, y) =>
              y > 0 && y < 7 && x > 12 + (6 - y) && x < 33 - (6 - y) * 0.6 ? '#7fd6e0' : undefined,
            )
            .r(22, 1, 1, 6, PD)
            .r(15, 1, 14, 1, PK)
            .r(2, 8, 40, 1, '#ffc0dc')
            .r(40, 9, 3, 2, '#fff0c2')
            .r(0, 8, 3, 3, CR)
            .r(6, 14, 8, 2, N3)
            .r(29, 14, 8, 2, N3)
            .r(7, 16, 6, f ? 1 : 2, TE)
            .r(30, 16, 6, f ? 2 : 1, TE)
            .r(18, 10, 6, 1, AM0),
        ),
      ),
    ),
    mini: [TE, AM0, PK].map((c) =>
      spr(px(9, 4, (g) => g.r(1, 1, 7, 2, LI).r(3, 0, 3, 1, c).r(8, 1, 1, 1, '#fff0c2').r(0, 1, 1, 1, CR))),
    ),
    pig: [0, 1].map((f) =>
      spr(
        px(20, 14, (g) =>
          g
            .e(9, 7, 7.5, 5, PK)
            .r(14, 5, 5, 4, PK)
            .r(18, 6, 1, 2, PD)
            .r(14, 1, 2, 3, PD)
            .r(8, 2, 4, 1, K)
            .r(16, 5, 1, 1, K)
            .f((x, y, c) => (c == PK && y > 9 ? PD : undefined))
            .r(4 + f, 11, 2, 3, PD)
            .r(11 - f, 11, 2, 3, PD)
            .p(1, 5 + f, PD)
            .p(0, 4 + f, PD)
            .r(6, 7, 2, 1, TE)
            .o(),
        ),
      ),
    ),
    coin: spr(px(6, 3, (g) => g.r(0, 0, 6, 3, '#e6a04e').r(0, 0, 6, 1, '#ffe0a0').r(1, 1, 4, 1, AM0))),
  };
const HO = [
  '.#.....#.|.##...##.|.#######.|#########|##.###.##|#########|####.####|.#######.|..#####..',
  '....#....|....#....|...###...|#########|.#######.|..#####..|..#####..|.##...##.|.#.....#.',
  '...######|...######|...#....#|...#....#|...#....#|.###..###|####.####|.##...##.|.........',
  '..##.##..|.#######.|.#######.|.#######.|..#####..|...###...|....#....|.........|.........',
].map((s) => s.split('|'));
function city(W, B, P, seed, k = 1) {
  const c = mkc(W, B),
    g = c.getContext('2d'),
    R = rng(seed),
    F = (x, y, w, h, q) => {
      g.fillStyle = q;
      g.fillRect(x | 0, y | 0, w, h);
    },
    N = [],
    V = [];
  for (let y = 0; y < B; y++) for (let x = 0; x < W; x++) F(x, y, 1, 1, dith(P.s, y / B, x, y));
  if (P.n > 0.8 && seaT != 'lluvia')
    for (let i = 0; i < W / 4; i++) F(R() * W, R() * B * 0.6, 1, 1, i % 3 ? LI : W0);
  const mr = W < 220 ? 13 : 17,
    mx = (W * 0.82) | 0,
    my = (B * 0.56) | 0;
  for (let y = -mr; y <= mr; y++)
    for (let x = -mr; x <= mr; x++)
      if (x * x + y * y <= mr * mr && !(seaT == 'atardecer' && y > 2 && y % 3 == 0))
        F(mx + x, my + y, 1, 1, P.m);
  P.b.forEach((q, L) => {
    for (let x = -4; x < W;) {
      const w = (7 + R() * [9, 12, 15][L]) | 0,
        h = ((R() * [24, 30, 24][L] + [34, 20, 8][L]) * k) | 0,
        y = B - h;
      F(x, y, w, h, q);
      F(x, y, w, 1, P.b[Math.max(0, L - 1)]);
      if (R() < 0.35) {
        F(x + (w >> 1), y - 5, 1, 5, q);
        if (L) V.push([x + (w >> 1), y - 6, PK, 1]);
      }
      if (R() < 0.3) F(x + 2, y - 2, w - 4, 2, q);
      if (L)
        for (let b = y + 3; b < B - 1; b += 3)
          for (let a = x + 2; a < x + w - 1; a += 3)
            if (R() < 0.42 * P.n + 0.05) {
              F(a, b, 1, R() < 0.3 ? 2 : 1, R() < 0.7 ? AM0 : R() < 0.5 ? TE : PK);
              if (R() < 0.08) V.push([a, b, q, 0]);
            }
      if (L == 1 && h > 30 * k && w > 9 && R() < 0.6) {
        F(x + 2, y + 3, w - 4, 8, K);
        N.push([x + 3, y + 4, w - 6, 6, NE[(R() * 4) | 0], (R() * 60) | 0]);
      }
      if (L == 2 && h > 12 && w > 8 && R() < 0.9) {
        F(x + w - 5, y + 2, 5, h - 5, K);
        N.push([x + w - 4, y + 3, 3, h - 7, NE[(R() * 4) | 0], (R() * 60) | 0]);
      }
      x += w + (R() < 0.25 ? 2 : 0);
    }
  });
  return { c, N, V, B };
}
const fresh = (S, W, H, b) => {
  if (S.W != W || S.H != H) {
    S.cv.width = S.W = W;
    S.cv.height = S.H = H;
    S.cv.style.width = W * 3 + 'px';
    S.cv.style.height = H * 3 + 'px';
    S.key = '';
  }
  const k = seaT + W + 'x' + H + b;
  if (S.key == k) return 0;
  S.key = k;
  const R = rng(77);
  S.rain = [...Array(Math.round(W * (seaT == 'lluvia' ? 0.55 : 0.16)))].map(() => [
    R() * W,
    R() * b,
    2 + R() * 1.5,
  ]);
  S.drop = [...Array((W / 11) | 0)].map(() => [(R() * W) | 0, R() * b, 0.15 + R() * 0.5]);
  S.mote = [...Array((W / 8) | 0)].map(() => [R() * W, R() * H, R() * 9]);
  return 1;
};
const pen =
  (g) =>
  (x, y, w, h, k, a = 1) => {
    g.globalAlpha = a;
    g.fillStyle = k;
    g.fillRect(Math.floor(x), Math.floor(y), w, h);
    g.globalAlpha = 1;
  };
function drawCity(S, g, F, t, Q, W, B) {
  g.drawImage(Q.c, 0, 0);
  Q.V.forEach(([x, y, k, r], i) => {
    if (r ? (t + i * 7) % 24 < 12 : (t + i * 31) % 180 < 70) F(x, y, 1, r ? 1 : 2, k);
  });
  Q.N.forEach(([x, y, w, h, k, s]) => {
    const v = (t + s) % 90;
    F(x, y, w, h, k, v == 3 || v == 5 ? 0.35 : 0.9);
    for (let j = 1; j < (h > w ? h - 1 : w - 1); j += 4)
      h > w ? F(x + 1, y + j, 1, 2, K) : F(x + j, y + 2, 2, h - 4, K);
    F(x - 3, y - 3, w + 6, h + 6, k, 0.12);
  });
  const hx = (W * 0.44) | 0,
    hy = B - 46 + Math.round(Math.sin(t * 0.06) * 1.5),
    G = HO[((t / 55) | 0) % 4],
    hk = [TE, PK, VI, AM0][((t / 55) | 0) % 4];
  if (S.k == 'room' && t % 55 > 2) {
    for (let i = 0; i < 12; i++) F(hx - i * 0.6, B - 20 - i, i * 1.2 + 2, 1, hk, 0.12);
    G.forEach((r, j) =>
      [...r].forEach(
        (q, i) => q == '#' && F(hx - 9 + i * 2, hy - 10 + j * 2, 2, 2, hk, (j + (t >> 1)) % 5 ? 0.75 : 0.35),
      ),
    );
  }
  for (let i = 0; i < 4; i++) {
    const s = i % 2 ? -1 : 1,
      v = 0.5 + i * 0.23,
      x = ((t * v + i * 97) % (W + 40)) - 20,
      y = B * (0.3 + 0.13 * i) + Math.sin(t * 0.05 + i) * 1.5,
      X = s > 0 ? x : W - x;
    g.save();
    if (s < 0) {
      g.translate(X | 0, 0);
      g.scale(-1, 1);
      g.drawImage(SP.mini[i % 3], 0, y | 0);
    } else g.drawImage(SP.mini[i % 3], X | 0, y | 0);
    g.restore();
    for (let j = 1; j < 6; j++)
      F(s > 0 ? X - j * 2 : X + j * 2, y + 1, 2, 1, s > 0 ? CR : '#ffe9b8', 0.4 - j * 0.06);
  }
  S.rain.forEach((r) => {
    r[1] += r[2];
    r[0] -= 0.4;
    if (r[1] > B) {
      r[1] = -4;
      r[0] = (r[0] + 37) % W;
    }
    if (r[0] < 0) r[0] += W;
    F(r[0], r[1], 1, Math.min(3, B - r[1]), '#b9c4ee', 0.45);
  });
}
const PT = [];
const emit = (x, y, n, ks, o = {}) => {
  for (let i = 0; i < n; i++)
    PT.push({
      x,
      y,
      vx: (Math.random() - 0.5) * (o.s || 2),
      vy: -(Math.random() * (o.u || 2) + 0.4),
      g: o.g ?? 0.12,
      l: o.l || 22,
      k: ks[i % ks.length],
    });
};
const bulbs = (F, t, W, y, n, p, seg) => {
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * W) / n,
      q = (x % seg) / seg,
      Y = y + Math.sin(q * Math.PI) * 6,
      on = i < Math.round(p * n) || (party > 0 && (i + t) % 3),
      k = NE[i % 4];
    F(x - W / n / 2, Y - 1, Math.ceil(W / n) + 1, 1, '#0d0c20');
    F(x, Y, 2, 3, on ? k : '#3a365e');
    if (on) F(x - 2, Y - 2, 6, 7, k, (t + i * 5) % 26 < 3 ? 0.08 : 0.2);
  }
};
const KD = {
  room(S, g, F, t, W, H) {
    const B = Math.round(H * 0.585);
    if (fresh(S, W, H, B)) {
      S.Q = city(W, B, HR[seaT], 4711);
    }
    drawCity(S, g, F, t, S.Q, W, B);
    S.drop.forEach((d) => {
      d[1] += (t + d[0]) % 17 < 4 ? d[2] * 5 : 0.05;
      if (d[1] > B) ((d[1] = 0), (d[0] = (d[0] + 41) % W));
      F(d[0], d[1], 1, 2, '#d5dcff', 0.55);
      F(d[0], d[1] - 5, 1, 5, '#d5dcff', 0.13);
    });
    const n = W < 220 ? 3 : 5,
      sg = W / n;
    for (let i = 1; i < n; i++) {
      F(i * sg - 1, 0, 3, B, '#241a3f');
      F(i * sg - 1, 0, 1, B, '#4a3a78');
    }
    bulbs(F, t, W, B * 0.54, (W / 11) | 0, seaP, sg);
    const w = '#3a2a55',
      nl = HR[seaT].n > 0.5;
    F(0, B, W, H - B, '#2b1f48');
    F(0, B, W, 3, '#a07ad0');
    F(0, B + 3, W, 2, '#6d55a8');
    F(0, B + 5, W, 13, w);
    for (let x = 6; x < W; x += 30) {
      F(x, B + 8, 20, 7, '#33244d');
      F(x + 8, B + 10, 4, 1, LI);
    }
    F(0, B + 18, W, 1, '#ffb877', 0.8);
    F(0, B + 19, W, 5, '#ffb877', 0.12);
    for (let y = B + 24; y < H; y += 7) {
      F(0, y, W, 1, '#1f1638');
      for (let x = (y * 13) % 40; x < W; x += 40) F(x, y, 1, 7, '#1f1638');
    }
    const rx = (W * 0.1) | 0,
      rw = (W * 0.8) | 0;
    F(rx, B + 34, rw, H - B - 34, '#4a2f63');
    F(rx, B + 34, rw, 2, PD);
    F(rx + 4, B + 39, rw - 8, 1, '#8a4f86');
    for (let x = rx; x < rx + rw; x += 4) F(x, B + 32, 2, 2, PD);
    deco(S, g, F, t, W, H, B, 0);
    const X = (S.X = {
      plant: (W * 0.02) | 0,
      tt: (W * (W < 220 ? 0.17 : 0.2)) | 0,
      me: (W * (W < 220 ? 0.36 : 0.45)) | 0,
      ra: (W * (W < 220 ? 0.64 : 0.62)) | 0,
      lamp: (W * (W < 220 ? 0.78 : 0.74)) | 0,
      bk: (W * 0.9) | 0,
    });
    g.drawImage(SP.plant[(t >> 4) % 2], X.plant, B - 25);
    g.drawImage(SP.tt[P.on ? (t >> 1) % 3 : 0], X.tt, B - 13);
    const bl = t % 46 < 2 ? 2 : 0,
      bob = P.on ? (t >> 2) % 2 : (t >> 4) % 2;
    g.drawImage(SP.pers[bl + bob], X.me, B - 34);
    g.drawImage(SP.lap, X.me + 4, B - 12);
    F(X.me + 6, B - 14, 22, 2, '#a9e8e2', 0.25 + (t % 3) * 0.05);
    if (t % 4 < 2) F(X.me + 3 + (t % 8 < 4 ? 0 : 23), B - 2, 4, 2, '#e8b08c');
    g.drawImage(SP.ramen, X.ra, B - 10);
    g.drawImage(SP.lamp[lamp ? 1 : 0], X.lamp, B - 23);
    g.drawImage(SP.books, X.bk, B - 15);
    for (let i = 0; i < 5; i++) {
      const q = (t * 0.6 + i * 7) % 28;
      F(X.ra + 4 + i * 2 + Math.sin(q * 0.5 + i) * 1.5, B - 12 - q, 1, 2, W0, 0.5 * (1 - q / 28));
    }
    if (P.on)
      for (let i = 0; i < 3; i++) {
        const q = (t + i * 14) % 42;
        PZN(F, X.tt + 8 + i * 5 + Math.sin(q * 0.2) * 3, B - 18 - q * 0.8, NE[i], 1 - q / 42);
      }
    if (lamp)
      for (let i = 0; i < 7; i++)
        (F(X.lamp - 18 + i * 3, B - 26 + i * 3 - (i % 2), 52 - i * 6, 3, AM0, 0.05),
          F(X.lamp - 10 - i * 3, B + 18 + i * 5, 36 + i * 6, 5, AM0, 0.035));
    S.mote.forEach((m, i) => {
      m[1] -= 0.12;
      m[0] += Math.sin(t * 0.03 + m[2]) * 0.15;
      if (m[1] < B * 0.6) m[1] = H;
      F(m[0], m[1], 1, 1, i % 3 ? AM0 : TE, 0.25 + 0.3 * Math.abs(Math.sin(t * 0.06 + m[2])));
    });
    deco(S, g, F, t, W, H, B, 1);
    if (party > 0) {
      party--;
      if (party % 7 == 0)
        emit(Math.random() * W, B * 0.35 + Math.random() * B * 0.3, 26, NE, { s: 5, u: 3, g: 0.1, l: 26 });
    }
    for (let i = PT.length - 1; i >= 0; i--) {
      const q = PT[i];
      q.x += q.vx;
      q.y += q.vy;
      q.vy += q.g;
      if (--q.l < 0) PT.splice(i, 1);
      else F(q.x, q.y, q.l > 8 ? 2 : 1, q.l > 8 ? 2 : 1, q.k, Math.min(1, q.l / 10));
    }
  },
  roof(S, g, F, t, W, H) {
    const B = (H * 0.66) | 0;
    if (fresh(S, W, H, B)) S.Q = city(W, B, HR[seaT], 2077, 0.8);
    drawCity(S, g, F, t, S.Q, W, B);
    F(0, B - 8, W, 8, '#2b1f48');
    F(0, B - 8, W, 2, '#6d55a8');
    for (let x = 4; x < W; x += 14) F(x, B - 6, 2, 6, '#3f3068');
    F(0, B, W, H - B, '#33285a');
    for (let y = B; y < H; y += 6) F(0, y, W, 1, '#271d48');
    for (let x = 0; x < W; x += 16) F(x, B, 1, H - B, '#271d48');
    F(0, 0, W, 36, K, 0.4);
    bulbs(F, t, W, B * 0.62, (W / 9) | 0, seaP, W / 3);
    g.drawImage(SP.plant[(t >> 4) % 2], 2, B - 24);
    g.drawImage(SP.plant[(t >> 4) % 2 ? 0 : 1], W - 20, B - 24);
    for (let i = 0; i < 6; i++) {
      const q = (t * 0.5 + i * 6) % 34;
      F(W * 0.62 + Math.sin(q * 0.3 + i) * 3, B - 9 - q, 3, 3, '#c9c6ec', 0.22 * (1 - q / 34));
    }
    F(W * 0.62 - 3, B - 11, 9, 4, N3);
    S.rain.slice(0, (W / 9) | 0).forEach((r, i) => {
      const q = (t + i * 7) % 16;
      if (q < 4)
        F((i * 47 + ((t / 16) | 0) * 31) % W, B + 4 + ((i * 9) % (H - B)), 2 + q, 1, W0, 0.4 - q * 0.09);
    });
  },
  vault(S, g, F, t, W, H) {
    const B = (H * 0.72) | 0;
    if (fresh(S, W, H, B)) {
      S.Q = city(W, B, HR[seaT], 977, 0.55);
      S.h = [];
    }
    drawCity(S, g, F, t, S.Q, W, B);
    F(0, 0, W, 46, K, 0.35);
    F(0, B, W, H - B, '#2b1f48');
    F(0, H - 4, W, 4, '#6d55a8');
    const n = (W / 7) | 0;
    let top = H;
    for (let i = 0; i < n; i++) {
      const z = Math.sin(i * 2.7) * 1.3,
        q = Math.max(
          tankL > 0 ? 1 : 0,
          Math.round((4 + 5 * Math.sin(((i + 0.5) / n) * Math.PI) + z) * Math.max(0, tankL) * 1.5),
        );
      S.h[i] ??= 0;
      if (S.h[i] < q && t % 2 == 0) (S.h[i]++, (S.f = 1));
      if (S.h[i] > q) {
        S.h[i]--;
        emit2(S, i * 7 + 4, H - 4 - S.h[i] * 3);
      }
      for (let j = 0; j < S.h[i]; j++) g.drawImage(SP.coin, i * 7 + (j % 2), H - 7 - j * 3);
      if (S.h[i] && (t + i * 13) % 70 < 3)
        (F(i * 7 + 3, H - 9 - S.h[i] * 3, 1, 3, W0), F(i * 7 + 2, H - 8 - S.h[i] * 3, 3, 1, W0));
    }
    (S.fl ??= []).forEach((q) => {
      q.y += q.vy;
      q.vy += 0.25;
      q.x += q.vx;
      g.drawImage(SP.coin, q.x | 0, q.y | 0);
    });
    S.fl = S.fl.filter((q) => q.y < H);
    if (tankL > 0.05 && t % 50 == 0) S.fl.push({ x: Math.random() * W, y: -4, vx: 0, vy: 0.6 });
    const a = (t * 0.35) % (2 * W - 40),
      r = a < W - 20,
      x = r ? a : 2 * W - 40 - a,
      i = Math.min(n - 1, Math.max(0, ((x + 10) / 7) | 0)),
      y = H - 4 - (S.h[i] || 0) * 3 - 13;
    S.py = S.py == null ? y : S.py + (y - S.py) * 0.3;
    g.save();
    if (!r) {
      g.translate((x + 20) | 0, 0);
      g.scale(-1, 1);
      g.drawImage(SP.pig[(t >> 2) % 2], 0, S.py | 0);
    } else g.drawImage(SP.pig[(t >> 2) % 2], x | 0, S.py | 0);
    g.restore();
  },
  drive(S, g, F, t, W, H) {
    const T = fP > 0.8 ? 'amanecer' : 'noche';
    if (fresh(S, W, H, H) || S.T != T) {
      S.T = T;
      const p = HR[T];
      S.L = [0, 1, 2].map((L) => {
        const w = W * 2,
          c = mkc(w, H),
          q = c.getContext('2d'),
          R = rng(31 + L * 7),
          f = pen(q);
        if (!L)
          for (let y = 0; y < H; y++)
            for (let x = 0; x < w; x++) f(x, y, 1, 1, dith(p.s, (y / H) * 1.1, x, y));
        for (let x = 0; x < w;) {
          const bw = Math.min(w - x, (10 + R() * [12, 18, 26][L]) | 0),
            h = (H * [0.62, 0.5, 0.3][L] * (0.5 + R() * 0.6)) | 0,
            y = H - h;
          f(x, y, bw - 1, h, p.b[L]);
          f(x, y, bw - 1, 1, p.b[Math.max(0, L - 1)]);
          for (let b = y + 4; b < H; b += 4)
            for (let a = x + 2; a < x + bw - 3; a += 4)
              if (R() < 0.4) f(a, b, L + 1, L + 1, R() < 0.65 ? AM0 : R() < 0.5 ? TE : PK, 0.9);
          if (L && bw > 14 && R() < 0.7) {
            const k = NE[(R() * 4) | 0];
            f(x + 3, y + 5, 5, (h * 0.5) | 0, K);
            f(x + 4, y + 6, 3, ((h * 0.5) | 0) - 2, k);
            f(x, y + 2, 12, ((h * 0.5) | 0) + 6, k, 0.13);
          }
          x += bw;
        }
        return c;
      });
      S.o ??= [0, 0, 0];
      S.v ??= 0.1;
    }
    S.v += ((fRun ? 1 : 0.07) - S.v) * 0.06;
    S.L.forEach((c, L) => {
      S.o[L] = (S.o[L] + S.v * [0.5, 1.6, 3.6][L]) % (W * 2);
      g.drawImage(c, -S.o[L] | 0, 0);
      g.drawImage(c, W * 2 - (S.o[L] | 0), 0);
    });
    for (let i = 0; i < 14; i++) {
      const l = (4 + S.v * 16) | 0,
        x = W - ((t * (3 + (i % 4)) * (0.3 + S.v) + i * 53) % (W + 40)),
        y = (i * 37) % ((H * 0.8) | 0);
      F(x, y, l, 1, i % 3 ? '#b9c4ee' : TE, 0.35);
    }
    const y = (H * 0.36 + Math.sin(t * 0.09) * 2.5) | 0,
      x = (W / 2 - 23) | 0;
    for (let i = 0; i < 22; i++)
      F(x + 44 + i * 2, y + 10 - i * 0.35, 2, (2 + i * 0.7) | 0, '#fff0c2', 0.2 - i * 0.008);
    for (let i = 0; i < 9; i++) {
      const q = (t * 1.5 + i * 4) % 18;
      F(
        x - q * (0.6 + S.v * 1.6),
        y + 9 + Math.sin(i * 3 + t) * 1.5,
        2,
        2,
        [CR, AM0, PK][i % 3],
        (1 - q / 18) * (0.3 + S.v * 0.7),
      );
    }
    g.drawImage(SP.car[t % 2], x, y);
    F(0, H * 0.6, W, H, K, 0.35);
    F(0, H * 0.66, W, H, K, 0.4);
    F(8, H - 7, W - 16, 3, K);
    F(8, H - 7, (W - 16) * fP, 3, TE);
    F(8 + (W - 18) * fP, H - 10, 2, 7, W0);
    F(W - 9, H - 13, 1, 9, LI);
    F(W - 14, H - 13, 5, 4, PK);
  },
  glass(S, g, F, t, W, H) {
    if (S.W != W || S.H != H) {
      S.cv.width = S.W = W;
      S.cv.height = S.H = H;
      S.cv.style.width = W * 3 + 'px';
      S.cv.style.height = H * 3 + 'px';
      S.l = null;
    }
    g.clearRect(0, 0, W, H);
    const gx = 8,
      gw = W - 16,
      gy = 16,
      b = H - 4,
      mxh = b - gy - 4;
    S.l ??= glT;
    if (pour > 0) {
      pour--;
      if (pour < 13) S.l += (glT - S.l) * 0.16;
    } else S.l += (glT - S.l) * 0.25;
    const lv = Math.min(1, S.l / 8) * mxh,
      sy = b - Math.round(lv),
      cx = (W / 2) | 0;
    F(cx - 9, 0, 18, 5, '#6d55a8');
    F(cx - 9, 0, 18, 1, VI);
    F(cx - 3, 5, 6, 3, LI);
    F(cx + 5, 2, 2, 1, pour ? GR : t % 20 < 10 ? AM0 : CR);
    F(gx, gy, gw, b - gy, N1);
    for (let x = 0; x < gw; x++) {
      const k = pour > 0 ? 1.9 : 0.8,
        h = Math.round(Math.sin(x * 0.5 + t * 0.4) * k * (lv > 1));
      if (lv > 1) {
        F(gx + x, sy + h, 1, b - sy - h, '#2f8fb0');
        F(gx + x, sy + h, 1, 2, '#8feaf0');
      }
    }
    if (lv > 8)
      [
        [0.22, 0.1],
        [0.6, 2],
      ].forEach(([p, s]) => {
        const y = sy - 2 + Math.sin(t * 0.13 + s) * 1.3,
          x = gx + gw * p;
        F(x, y, 6, 6, '#d9f7ff', 0.55);
        F(x, y, 6, 1, W0, 0.8);
        F(x, y, 1, 6, W0, 0.8);
      });
    for (let i = 0; i < 5; i++) {
      const q = (t * (pour ? 1.6 : 0.4) + i * 11) % Math.max(4, lv);
      if (lv > 6) F(gx + 3 + ((i * 7) % (gw - 5)), b - q, 1 + (i % 2), 1 + (i % 2), '#c5f7ff', 0.7);
    }
    if (pour > 2) {
      const e = Math.min(sy, 8 + (18 - pour) * 7);
      F(cx - 1, 8, 3, e - 8, '#5fd0e8');
      F(cx - 1, 8, 1, e - 8, W0);
      if (e >= sy - 1) {
        S.d ??= [];
        for (let i = 0; i < 3; i++)
          S.d.push([cx, sy - 1, (Math.random() - 0.5) * 2.6, -Math.random() * 2.2 - 0.6, 9]);
      }
    }
    S.d = (S.d || []).filter((d) => {
      d[0] += d[2];
      d[1] += d[3];
      d[3] += 0.35;
      F(Math.max(gx + 1, Math.min(gx + gw - 2, d[0])), d[1], 1, 1, '#bff3ff');
      return --d[4] > 0;
    });
    F(gx - 2, gy - 2, 2, b - gy + 4, '#c9c6ec');
    F(gx + gw, gy - 2, 2, b - gy + 4, '#c9c6ec');
    F(gx, b, gw, 2, '#c9c6ec');
    F(gx + 2, gy + 3, 2, b - gy - 14, W0, 0.3);
    if (glT >= 8)
      for (let i = 0; i < 5; i++) {
        const q = (t + i * 9) % 30;
        if (q < 6)
          (F(gx - 5 + ((i * 13) % (gw + 10)), gy + ((i * 17) % (b - gy)), 1, 3, AM0),
            F(gx - 6 + ((i * 13) % (gw + 10)), gy + 1 + ((i * 17) % (b - gy)), 3, 1, AM0));
      }
  },
};
const emit2 = (S, x, y) => (S.fl ??= []).push({ x, y, vx: (Math.random() - 0.5) * 2, vy: -2.5 }),
  NOT = ['.###', '.#.#', '.#.#', '##.#', '##..'],
  PZN = (F, x, y, k, a) =>
    NOT.forEach((r, j) => [...r].forEach((c, i) => c == '#' && F(x + i * 1, y + j, 1, 1, k, a)));
const BSC = BSP.map((b) => b.map(spr));
const HERO = [0, 1].map((f) =>
  spr(
    px(20, 26, (g) => {
      const c = '#2b2458',
        l = '#6d55a8';
      g.e(10, 6 + f, 5, 5, '#e8b08c')
        .e(10, 4 + f, 6, 4, '#3a2040')
        .r(4, 5 + f, 2, 4, TE)
        .r(14, 5 + f, 2, 4, TE)
        .r(6, 11 + f, 9, 9 - f, c)
        .r(5, 13 + f, 11, 4, l)
        .r(4, 18, 4, 4, c)
        .r(12, 18, 5, 3 + f, c)
        .r(7, 20, 3, 5, K)
        .r(12, 20, 3, 5, K)
        .r(9, 12 + f, 2, 5, TE)
        .r(16, 12 + f, 3, 2, '#e8b08c')
        .r(18, 5 + f, 1, 8, '#bff3ff')
        .r(17, 5 + f, 1, 7, TE);
      g.o();
    }),
  ),
);
KD.gate = (S, g, F, t, W, H) => {
  const B = H - 13;
  if (fresh(S, W, H, B)) {
    S.Q = city(W, B, HR.noche, 5150, 0.6);
  }
  F(0, 0, W, H, K);
  g.globalAlpha = 0.55;
  g.drawImage(S.Q.c, 0, 0);
  g.globalAlpha = 1;
  const cx = (W * 0.72) | 0,
    cy = B - 27,
    wo = gH <= 0;
  for (let r = 30; r > 4; r -= 2)
    for (let a = 0; a < 26; a++) {
      const q = (a / 26) * 6.283 + t * 0.035 * (r % 4 ? 1 : -1) + r * 0.21,
        j = (a * 7 + r * 3) % 5;
      if (j < 3)
        F(
          cx + Math.cos(q) * r * 0.85,
          cy + Math.sin(q) * r,
          2,
          2,
          wo ? N3 : [VD, VI, TE][j],
          wo ? 0.35 : r > 24 ? 0.95 : 0.5,
        );
    }
  F(0, B, W, H - B, '#2b1f48');
  F(0, B, W, 2, VI);
  for (let i = 0; i < W; i += 12) F(i, B + 5, 6, 1, '#4a3a78');
  (gHit > 0 && (S.n ??= []).push([cx - 6, cy - 16, gHit, 26]), (S.sh = gHit > 0 ? 14 : S.sh || 0));
  gHit = 0;
  if (S.sh > 0) S.sh--;
  if (!wo) {
    const y = cy - 16 + Math.round(Math.sin(t * 0.09) * 2),
      x = cx - 20 + (S.sh ? (t % 2 ? 2 : -2) : 0);
    g.drawImage(BSC[gK][(t >> 3) % 2], x, y);
    if (S.sh > 8)
      for (let i = 0; i < 9; i++) F(cx - 14 + ((i * 37) % 30), y + ((i * 17) % 28), 3, 3, W0, 0.8);
  }
  const hx = (W * 0.14) | 0;
  gEco.forEach((b, i) => {
    const y = B - 18 - i * 13 + Math.sin(t * 0.1 + i * 2) * 2;
    g.globalAlpha = 0.6;
    g.drawImage(BSC[b][(t >> 3) % 2], (hx - 16 - i * 5) | 0, y | 0, 20, 16);
    g.globalAlpha = 1;
    F(hx - 16 - i * 5, y + ((t >> 1) % 16), 20, 1, TE, 0.5);
  });
  for (let i = 0; i < 8; i++) {
    const q = (t + i * 5) % 20;
    F(
      hx + 2 + ((i * 5) % 18) + Math.sin(q * 0.6 + i) * 1.5,
      B - q * 1.3,
      2,
      2,
      i % 2 ? VI : TE,
      0.55 * (1 - q / 20),
    );
  }
  g.drawImage(HERO[(t >> 3) % 2], hx, B - 26);
  if (!wo && t % (fRun ? 12 : 34) < 11) {
    const q = (t % (fRun ? 12 : 34)) / 11,
      x = hx + 20 + (cx - hx - 28) * q,
      y = B - 17 - 27 * Math.sin(q * 1.5);
    for (let i = 0; i < 6; i++) F(x - i * 3, y + i * 0.6, 3, 2, i % 2 ? TE : W0, 1 - i * 0.15);
  }
  S.n = (S.n || []).filter((n) => {
    n[1] -= 0.8;
    g.globalAlpha = Math.min(1, n[3] / 8);
    g.fillStyle = '#ffe0a0';
    g.font = '16px "Jersey 15"';
    g.fillText('-' + Math.round(n[2]), n[0] | 0, n[1] | 0);
    g.globalAlpha = 1;
    return --n[3] > 0;
  });
};
const ARC2 = [0, 1, 2].map((f) =>
    spr(
      px(18, 32, (g) =>
        g
          .r(1, 1, 16, 29, PD)
          .r(1, 1, 16, 4, AM0)
          .r(3, 2, 12, 2, K)
          .r(3 + f * 4, 2, 3, 2, PK)
          .r(3, 7, 12, 9, '#123c4c')
          .r(5 + f * 3, 9 + f, 2, 2, TE)
          .r(4, 14, 10, 1, PK)
          .r(1, 17, 16, 3, LI)
          .r(4, 16, 1, 2, CR)
          .r(9, 17, 2, 1, TE)
          .r(12, 17, 2, 1, PK)
          .r(15, 1, 2, 29, '#6d2f62')
          .r(2, 30, 4, 2, K)
          .r(12, 30, 4, 2, K),
      ),
    ),
  ),
  DRO = [0, 1].map((f) =>
    spr(
      px(18, 16, (g) =>
        g
          .r(f ? 0 : 2, 1, f ? 7 : 3, 1, W0)
          .r(f ? 11 : 13, 1, f ? 7 : 3, 1, W0)
          .r(3, 2, 1, 2, LI)
          .r(14, 2, 1, 2, LI)
          .r(3, 4, 12, 4, N3)
          .r(7, 5, 4, 2, TE)
          .r(5, 9, 8, 6, AM0)
          .r(8, 9, 2, 6, PD),
      ),
    ),
  ),
  PTL = [...Array(18)].map((_, i) => [((i * 53) % 100) / 100, ((i * 37) % 100) / 100, i * 1.7]);
const deco = (S, g, F, t, W, H, B, z) => {
  if (!z) {
    if (inv.includes('rug')) {
      const x = (W * 0.1) | 0,
        w = (W * 0.8) | 0;
      F(x, B + 34, w, H - B - 34, '#1b4358');
      for (let i = 0; i < w; i += 8) F(x + i, B + 34, 1, H - B - 34, TE, 0.4);
      for (let y = (t >> 1) % 8; y < H - B - 34; y += 8) F(x, B + 34 + y, w, 1, TE, 0.55);
      F(x, B + 34, w, 2, TE);
    }
    if (inv.includes('let')) {
      const r = rango,
        x = (W * (W < 220 ? 0.02 : 0.62)) | 0,
        y = (B * (W < 220 ? 0.66 : 0.3)) | 0;
      F(x - 2, y - 2, 18, 20, RK[r][1], 0.14);
      F(x, y, 14, 16, K);
      [
        [0, 0, 14, 1],
        [0, 15, 14, 1],
        [0, 0, 1, 16],
        [13, 0, 1, 16],
      ].forEach((q) => F(x + q[0], y + q[1], q[2], q[3], PK));
      if (t % 80 != 3)
        GL[RK[r][0]]
          .split('|')
          .forEach((l, j) => [...l].forEach((c, i) => c == '#' && F(x + 4 + i, y + 4 + j, 1, 1, RK[r][1])));
    }
    if (inv.includes('aur')) {
      const x = S.X?.me ?? W * 0.4;
      for (let i = 0; i < 22; i++) {
        const q = (t * 1.2 + i * 5) % 30;
        F(
          x + 2 + ((i * 11) % 28) + Math.sin(q * 0.4 + i) * 2,
          B - 4 - q * 1.35,
          2,
          3,
          i % 3 ? VI : TE,
          0.75 * (1 - q / 30),
        );
      }
    }
    return;
  }
  if (inv.includes('arc')) g.drawImage(ARC2[(t >> 2) % 3], W - (W < 220 ? 20 : 34), B + 10);
  if (inv.includes('dro')) {
    const x = W * 0.5 + Math.sin(t * 0.02) * W * 0.3,
      y = B * 0.72 + Math.sin(t * 0.09) * 3;
    g.drawImage(DRO[t % 2], x | 0, y | 0);
    F(x + 8, y + 8, 2, 1, PK, t % 8 < 4 ? 1 : 0.2);
  }
  if (inv.includes('pet'))
    PTL.forEach(([a, b, c]) => {
      const y = (b * H + t * 0.45) % H,
        x = (a * W + Math.sin(t * 0.04 + c) * 9 + W) % W;
      F(x, y, 2, 1, PK, 0.85);
      F(x + 1, y + 1, 1, 1, '#ffd0e6', 0.8);
    });
};

let BGC = null,
  bt = 0,
  bk0 = '',
  bq = null,
  bm = [];
const bgp = () => {
  const W = Math.ceil(innerWidth / 3),
    H = Math.ceil(innerHeight / 3),
    g = BGC.getContext('2d'),
    F = pen(g),
    k = W + 'x' + H + seaT,
    B = Math.min(70, (H * 0.4) | 0);
  if (document.hidden || W < 30 || H < 30) return;
  if (bk0 != k) {
    bk0 = k;
    BGC.width = W;
    BGC.height = H;
    BGC.style.width = W * 3 + 'px';
    BGC.style.height = H * 3 + 'px';
    const P = {
      s: ['#181838', '#1b1a40', '#211d4a'],
      b: ['#22204f', '#1e1b45', '#191737'],
      m: '#211d4a',
      n: 0.6,
    };
    bq = city(W, B, P, 1313, 0.8);
    bm = [...Array((W / 9) | 0)].map((_, i) => [
      Math.random() * W,
      Math.random() * H,
      Math.random() * 9,
      NE[i % 4],
    ]);
  }
  bt++;
  F(0, 0, W, H, '#181838');
  g.drawImage(bq.c, 0, H - B);
  bq.N.forEach(([x, y, w, h, q, s]) => F(x, y + H - B, w, h, q, (bt + s) % 80 < 3 ? 0.12 : 0.3));
  F(0, H - B, W, B, '#181838', 0.5);
  bm.forEach((m) => {
    m[1] -= 0.16;
    m[0] += Math.sin(bt * 0.03 + m[2]) * 0.2;
    if (m[1] < 0) m[1] = H;
    F(m[0], m[1], 1, 1, m[3], 0.15 + 0.35 * Math.abs(Math.sin(bt * 0.05 + m[2])));
  });
  const x = ((bt * 0.8) % (W + 80)) - 20;
  g.globalAlpha = 0.6;
  g.drawImage(SP.mini[0], x | 0, H - B - 6);
  g.globalAlpha = 1;
};
export function ajustar(c) {
  if ('ambiente' in c) seaT = c.ambiente;
  if ('luces' in c) seaP = c.luces;
  if ('boveda' in c) tankL = c.boveda;
  if ('ruta' in c) fP = c.ruta;
  if ('enRuta' in c) fRun = c.enRuta;
  if ('vasos' in c) glT = c.vasos;
  if ('suena' in c) P = { on: c.suena };
  if ('inventario' in c) inv = c.inventario;
  if ('rango' in c) rango = c.rango;
  if ('guardian' in c) gK = c.guardian;
  if ('energia' in c) gH = c.energia;
  if ('ecos' in c) gEco = c.ecos;
}
export const servirAgua = () => {
  pour = 18;
};
export const golpear = (n) => {
  gHit = n;
};
export const celebrar = () => {
  party = 90;
};
export const crearEscena = (cv, k) => ({ cv, k, t: 0 });
export function pintar(S, quieta) {
  const b = S.cv.parentElement;
  if (!b || !S.cv.offsetParent || document.hidden) return;
  const r = b.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  const W = Math.ceil(b.clientWidth / 3),
    H = Math.ceil(b.clientHeight / 3);
  if (W < 30 || H < 30) return;
  if (quieta) {
    S.t = 20;
    pour = 0;
  }
  const g = S.cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  KD[S.k](S, g, pen(g), S.t++, W, H);
}
export function tocar(S, px, py) {
  const x = px / 3,
    y = py / 3,
    X = S.X;
  if (!X) return null;
  const B = S.H * 0.585;
  if (y > B - 32 && y < B + 3) {
    if (Math.abs(x - X.lamp - 8) < 10) {
      lamp = !lamp;
      return null;
    }
    if (Math.abs(x - X.tt - 12) < 13) return 'tocadiscos';
    if (Math.abs(x - X.ra - 8) < 10) {
      emit(X.ra + 8, B - 12, 18, [W0, '#ffd9a0', GR], { s: 1.5, u: 1.6, g: -0.01, l: 26 });
      return null;
    }
    if (Math.abs(x - X.me - 16) < 16) {
      emit(X.me + 16, B - 30, 12, [PK, CR], { s: 1.5, u: 1.5, g: 0, l: 26 });
      return null;
    }
    if (x < X.plant + 18) {
      emit(X.plant + 9, B - 20, 14, [GR, GD, PK], { s: 3, u: 2, l: 24 });
      return null;
    }
  }
  emit(x, y, 14, NE, { s: 3, u: 2 });
  return null;
}
export function pintarFondo(cv) {
  BGC = cv;
  bgp();
}
