// Arte del piso, dibujado en rejillas de píxeles. Los tipos públicos están en dibujos.d.ts.
import { animos } from '@/diario/dominio';
const K = '#14132b',
  N1 = '#1d1f45',
  N2 = '#2e3268',
  N3 = '#4a4a8f',
  LI = '#8d86c9',
  W0 = '#f3f0ff',
  TE = '#4fc4c0',
  TD = '#1f7a8c',
  PK = '#ee86b7',
  PD = '#a8457f',
  AM0 = '#ffc27a',
  CR = '#ff9d84',
  GR = '#7fd6a0',
  GD = '#3f8f78',
  BL = '#6aa9f0',
  BD = '#3d63b8',
  VI = '#a98cf0',
  VD = '#6a4fc0';
class Px {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.d = Array(w * h).fill(0);
  }
  p(x, y, c) {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
    return this;
  }
  r(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c);
    return this;
  }
  f(fn) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const v = fn(x, y, this.d[y * this.w + x]);
        if (v !== undefined) this.d[y * this.w + x] = v;
      }
    return this;
  }
  e(cx, cy, rx, ry, c, on) {
    return this.f((x, y, o) =>
      ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && (!on || on(x, y, o)) ? c : undefined,
    );
  }
  l(a, b, c, d, k, t = 1) {
    const n = Math.max(Math.abs(c - a), Math.abs(d - b), 1);
    for (let i = 0; i <= n; i++)
      this.r(Math.round(a + ((c - a) * i) / n), Math.round(b + ((d - b) * i) / n), t, t, k);
    return this;
  }
  o(k = K) {
    const s = [...this.d],
      g = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && s[y * this.w + x];
    return this.f((x, y, c) =>
      !c && (g(x - 1, y) || g(x + 1, y) || g(x, y - 1) || g(x, y + 1)) ? k : undefined,
    );
  }
  t(rows, x, y, m) {
    rows.forEach((r, j) => [...r].forEach((q, i) => m[q] && this.p(x + i, y + j, m[q])));
    return this;
  }
  s(u = 1) {
    const P = {};
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w;) {
        const c = this.d[y * this.w + x];
        let n = 1;
        while (x + n < this.w && this.d[y * this.w + x + n] === c) n++;
        if (c) (P[c] ??= []).push(`M${x * u} ${y * u}h${n * u}v${u}h${-n * u}z`);
        x += n;
      }
    return Object.entries(P)
      .map(([c, d]) => `<path fill="${c}" d="${d.join('')}"/>`)
      .join('');
  }
  url() {
    const c = document.createElement('canvas');
    c.width = this.w;
    c.height = this.h;
    const g = c.getContext('2d');
    this.f((x, y, k) => {
      if (k) {
        g.fillStyle = k;
        g.fillRect(x, y, 1, 1);
      }
    });
    return `url(${c.toDataURL()})`;
  }
}
const px = (w, h, fn) => {
    const g = new Px(w, h);
    fn(g);
    return g;
  },
  BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5],
  dith = (cs, t, x, y) => {
    const q = Math.max(0, Math.min(0.9999, t)) * (cs.length - 1),
      i = Math.floor(q);
    return cs[q - i > (BY[(y % 4) * 4 + (x % 4)] + 0.5) / 16 ? i + 1 : i];
  };
// criaturas: 32x25, dos cuadros, ojos aparte para que puedan dormir
const eyes = (...P) =>
  `<g class="eo">${px(32, 25, (g) => P.forEach(([x, y]) => g.r(x, y, 3, 3, W0).r(x + 1, y + 1, 2, 2, K))).s(3.125)}</g><g class="ec">${px(
    32,
    25,
    (g) =>
      P.forEach(([x, y]) =>
        g
          .r(x, y + 1, 3, 1, K)
          .p(x - 1, y, K)
          .p(x + 3, y, K),
      ),
  ).s(3.125)}</g>`;
const mk2 = (fn, ...E) =>
  [0, 1].map((f) => `<g class="f${f}">${px(32, 25, (g) => fn(g, f)).s(3.125)}</g>`).join('') + eyes(...E);
const C = {
  ballena: mk2(
    (g, f) => {
      const b = '#94a4e6',
        d = '#5f6cb8';
      g.l(5, 17, 2, 9 + f * 2, d, 2)
        .r(2, 7 + f * 2, 2, 2, TE)
        .e(12, 17, 8, 5.5, b)
        .r(6, 20, 3, 4, d)
        .r(15, 20, 3, 4, d)
        .r(10, 21, 3, 3, b)
        .e(22, 11, 6.5, 5.5, b)
        .t(['#..', '##.', '###'], 17, 3, { '#': b })
        .t(['..#', '.##', '###'], 24, 3, { '#': b })
        .p(18, 5, PK)
        .p(25, 5, PK)
        .f((x, y, c) =>
          c == b && (y > 19 || (y > 13 && x > 25))
            ? d
            : c == b && y < 8 && x > 17 && x < 27
              ? '#b9c5ff'
              : undefined,
        )
        .r(17, 16, 8, 1, TE)
        .r(20, 17, 2, 1, AM0)
        .r(22, 13, 2, 1, PK)
        .r(7, 15, 4, 1, '#b9c5ff')
        .o();
    },
    [18, 9],
    [24, 9],
  ),
  tortuga: mk2(
    (g, f) => {
      const b = '#5bb8a8',
        d = '#2f7f80';
      g.e(16, 17, 13, 6, b)
        .f((x, y, c) => (c == b ? (y > 17 ? d : y < 13 ? '#a0e8d8' : undefined) : undefined))
        .r(3, 18, 26, 1, AM0)
        .r(11, 9, 10, 3, d)
        .r(15, 5, 1, 4, LI)
        .r(14, f ? 4 : 3, 3, 2, f ? PK : CR)
        .r(6, 22, 4, 2, N1)
        .r(22, 22, 4, 2, N1)
        .r(f ? 0 : 1, 21, 3, 1, LI)
        .r(f ? 2 : 0, 23, 2, 1, LI)
        .o();
    },
    [11, 13],
    [18, 13],
  ),
  medusa: mk2(
    (g, f) => {
      const b = '#ffbe7a',
        d = '#e08a5a';
      g.r(f ? 9 : 13, 1, f ? 14 : 6, 1, LI)
        .r(15, 2, 2, 2, N3)
        .r(11, 4, 10, 2, PD)
        .e(16, 12, 9, 7.5, b)
        .f((x, y, c) =>
          c == b
            ? x > 21 || y > 16
              ? d
              : x < 13 && y < 9
                ? '#ffe6bd'
                : y % 4 == 1
                  ? '#ffd29a'
                  : undefined
            : undefined,
        )
        .r(11, 19, 10, 2, PD)
        .r(15, 21, 2, 2 + f, PK)
        .r(14, 23, 1, 1, AM0)
        .o();
    },
    [11, 10],
    [18, 10],
  ),
  pez: mk2(
    (g, f) => {
      const b = '#ff9a5c',
        d = '#c8605a';
      g.e(5, 13 - f, 4.5, 5, b)
        .e(4, 9 - f, 3, 3, W0)
        .e(13, 17, 7, 5, b)
        .r(8, 20, 3, 4, d)
        .r(15, 20, 3, 4, d)
        .e(22, 11, 6, 5, b)
        .t(['#...', '##..', '###.'], 17, 4, { '#': b })
        .t(['...#', '..##', '.###'], 24, 4, { '#': b })
        .r(21, 14, 7, 2, W0)
        .r(27, 13, 2, 2, K)
        .f((x, y, c) => (c == b && y > 18 ? d : undefined))
        .r(11, 18, 5, 3, W0)
        .r(16, 16, 7, 1, TE)
        .p(18, 6, K)
        .p(26, 6, K)
        .o();
    },
    [18, 9],
    [24, 9],
  ),
  pulpo: mk2(
    (g, f) => {
      const b = VI,
        d = VD;
      g.r(15, 0, 2, 3, LI)
        .r(14, f ? 0 : 1, 4, 1, f ? AM0 : PK)
        .r(8, 3, 16, 10, b)
        .r(8, 3, 16, 1, '#d3c5ff')
        .r(22, 4, 2, 9, d)
        .r(10, 5, 11, 6, N1)
        .r(11, 14, 10, 7, b)
        .r(19, 14, 2, 7, d)
        .r(13, 16, 3, 2, TE)
        .r(17, 16, 1, 2, AM0)
        .r(7, 14 + f, 4, 2, d)
        .r(5, 15 + f * 2, 3, 2, b)
        .r(21, 14 - f + 1, 4, 2, d)
        .r(24, 15 - f * 2 + 1, 3, 2, b)
        .r(12, 21, 3, 3, N3)
        .r(17, 21, 3, 3, N3)
        .o();
    },
    [11, 6],
    [17, 6],
  ),
  caballito: mk2(
    (g, f) => {
      const p = '#e0709a',
        d = '#a8457f';
      g.l(16, 12, 16, 5, GD, 2)
        .e(11 + f, 6, 5, 2.5, GR)
        .e(21 + f, 5, 5, 2.5, GR)
        .e(16 + f, 3, 3, 3, GR)
        .f((x, y, c) => (c == GR && (x + y) % 5 == 0 ? '#b8f0cc' : undefined))
        .r(21 + f, 8, 3, 2, PK)
        .r(8, 12, 16, 3, p)
        .f((x, y) =>
          y > 14 && y < 24 && Math.abs(x - 15.5) < 7.5 - (y - 15) * 0.25 ? (x > 19 ? d : p) : undefined,
        )
        .r(8, 12, 16, 1, '#ffb0cd')
        .r(9, 20, 3, 1, TE)
        .o();
    },
    [12, 16],
    [18, 16],
  ),
  cangrejo: mk2(
    (g, f) => {
      const b = '#ef6a78',
        d = '#a83e62';
      [10, 15, 20].forEach((x, i) => {
        for (let y = 0; y < 5; y++) if ((y + f + i) % 2) g.p(x + (y % 4 > 1 ? 1 : 0), y, '#b9b6e0');
      });
      g.l(23, 2, 19, 9, AM0)
        .l(26, 3, 21, 9, AM0)
        .e(16, 11, 11, 3.5, '#ffd9a0')
        .f((x, y, c) => (c == '#ffd9a0' && (x + y * 2) % 5 == 0 ? '#e0a060' : undefined))
        .e(11, 10, 3, 2, W0)
        .e(11, 10, 1.2, 1.2, AM0)
        .r(17, 8, 4, 3, GR)
        .f((x, y) =>
          y > 11 && y < 22 && Math.abs(x - 15.5) < 12.5 - Math.max(0, y - 14) * 0.9
            ? y > 18
              ? d
              : b
            : undefined,
        )
        .r(4, 12, 24, 1, '#ffb0a8')
        .r(12, 22, 8, 2, d)
        .o();
    },
    [11, 14],
    [18, 14],
  ),
  raya: mk2(
    (g, f) => {
      const b = '#5fc0d0',
        d = '#2d7a96';
      g.e(16, 14, 9, 9, b)
        .t(['#..', '##.', '###'], 7, 2, { '#': b })
        .t(['..#', '.##', '###'], 22, 2, { '#': b })
        .e(16, 17, 5.5, 6, '#c9f0ee')
        .f((x, y, c) => (c == '#c9f0ee' && y % 3 == 0 && x % 2 ? b : undefined))
        .r(f ? 4 : 6, 11, 3, 8 - f * 2, d)
        .r(f ? 25 : 23, 11, 3, 8 - f * 2, d)
        .r(9, 7, 6, 6, W0)
        .r(17, 7, 6, 6, W0)
        .r(15, 12, 2, 3, AM0)
        .r(12, 23, 3, 1, AM0)
        .r(17, 23, 3, 1, AM0)
        .o();
    },
    [11, 9],
    [18, 9],
  ),
};
const CNm = {
  ballena: 'Gato',
  tortuga: 'Aspiradora',
  medusa: 'Farol',
  pez: 'Zorro',
  pulpo: 'Robot',
  caballito: 'Maceta',
  cangrejo: 'Ramen',
  raya: 'Búho',
};
const CN = Object.keys(C),
  cr = (k, z) =>
    `<svg viewBox="0 0 100 80" aria-hidden="true"${z ? ' class="zz"' : ''}>${C[k] || C.pez}</svg>`;
const MO = animos.map((a) => [a.nombre, a.color]);
const FC = MO.map((m, i) =>
  px(16, 17, (g) => {
    g.e(8, 8.5, 7, 7, m[1]).f((x, y, c) => (c && y > 12 ? LI : undefined));
    if (i > 2)
      [
        [8, 0],
        [0, 8],
        [15, 8],
        [8, 16],
        [2, 2],
        [13, 2],
      ]
        .slice(0, i == 4 ? 6 : 4)
        .forEach(([x, y]) => g.p(x, y, m[1]));
    g.o()
      .r(5, 6, 2, i == 4 ? 1 : 2, K)
      .r(10, 6, 2, i == 4 ? 1 : 2, K);
    [
      () => g.r(6, 11, 5, 1, K).p(5, 12, K).p(11, 12, K),
      () => g.r(6, 11, 4, 1, K).p(5, 12, K),
      () => g.r(6, 11, 5, 1, K),
      () => g.r(6, 12, 5, 1, K).p(5, 11, K).p(11, 11, K),
      () => g.r(5, 10, 7, 1, K).r(6, 11, 5, 2, K).r(7, 12, 3, 1, PK),
    ][i]();
  }).s(3.5),
);
const face = (i) => `<svg viewBox="0 0 56 60" aria-hidden="true">${FC[i]}</svg>`;
const CO = [CR, TE, PK, AM0, VI, GR];
// iconos de 11x11
const ICO = Object.fromEntries(
  Object.entries({
    hoy: '.....#.....|....###....|...#####...|..#######..|.#########.|###########|..#######..|..##...##..|..##...##..|..##...##..',
    sistema:
      '.....#.....|....#.#....|...#.#.#...|..#.###.#..|.#.#####.#.|#.###.###.#|.#.#####.#.|..#.###.#..|...#.#.#...|....#.#....|.....#.....',
    habitos:
      '...........|.##.....##.|.###...###.|.#########.|.#########.|.##.###.##.|.##.###.##.|.#########.|.####.####.|..#######..',
    tareas:
      '...........|...#.#####.|#.#........|.#...#####.|...........|...#.#####.|#.#........|.#...#####.|...........|.....#####.|.....#####.',
    libros:
      '...........|###.##.....|###.##.##..|#.#.##.##..|###.##.###.|###.##.###.|###.##..##.|#.#.##..###|###.##..###|###########',
    musica:
      '....#######|....#######|....#.....#|....#.....#|....#.....#|....#.....#|..###...###|.####..####|.####..####|..##....##.',
    dinero:
      '...#####...|..#.....#..|.#...#...#.|#...####..#|#..#.#....#|#...###...#|#....#.#..#|#..####...#|.#...#...#.|..#.....#..|...#####...',
    semana:
      '..#.....#..|###########|###########|#.........#|#.#.#.#.#.#|#.........#|#.#.#.#.#.#|#.........#|#.#.#.....#|#.........#|###########',
    diario:
      '........##.|.......####|......#.###|.....#...#.|....#...#..|...#...#...|..#...#....|.#...#.....|.##.#......|.###.......',
    metas:
      '.....#.....|.....#.....|....###....|###########|.#########.|..#######..|...#####...|..#######..|..###.###..|.##.....##.',
    enfoque:
      '.#########.|..#.....#..|..#.....#..|..#######..|...#####...|....#.#....|...#.#.#...|..#..#..#..|..#.###.#..|..#######..|.#########.',
    comidas:
      '...#..#....|....#..#...|...#..#....|...........|###########|###########|.#########.|.#########.|..#######..|...#####...',
    listas:
      '.#########.|.#.......#.|.#.#.###.#.|.#.......#.|.#.#.###.#.|.#.......#.|.#.#.###.#.|.#.......#.|.#.......#.|.#########.',
    resumen:
      '...........|.......##..|.......##..|...##..##..|...##..##..|##.##..##..|##.##..##.#|##.##..##.#|##.##..##.#|...........|###########',
    mas: '.....#.....|.....#.....|...........|.....#.....|..#######..|..#######..|.#.#.#.#.#.|.#########.|.#########.|.#########.|###########',
    buscar:
      '..####.....|.#....#....|#......#...|#......#...|#......#...|#......#...|.#....#....|..####.#...|.......###.|........###|.........#.',
    cfg: '...........|..##.......|########.##|..##.......|...........|.......##..|###.#######|.......##..|...........|..##.......|###########',
    play: '..##.......|..####.....|..######...|..########.|..#########|..#########|..########.|..######...|..####.....|..##.......',
    pausa:
      '...........|.###...###.|.###...###.|.###...###.|.###...###.|.###...###.|.###...###.|.###...###.|.###...###.|.###...###.',
    sig: '...........|##......##.|####....##.|######..##.|########.##|########.##|######..##.|####....##.|##......##.',
    ant: '...........|.##......##|.##....####|.##..######|##.########|##.########|.##..######|.##....####|.##......##',
    azar: '...........|........#..|###...#####|...#.#..#..|....#......|...#.#..#..|###...#####|........#..',
    Casa: '.....#.....|....###....|...#####...|..#######..|.#########.|###########|..#######..|..##...##..|..##...##..|..##...##..',
    Transporte:
      '...........|.#########.|.#..#..#.#.|.#..#..#.#.|.#########.|.#########.|.#.#####.#.|.#########.|..##...##..',
    Salud:
      '...........|.###...###.|###########|###########|###########|.#########.|..#######..|...#####...|....###....|.....#.....',
    Ocio: '...........|..#######..|.#########.|##.#####.##|#...###.#.#|##.#####.##|###########|###.....###|##.......##',
    Otros: '...........|...........|...........|...........|##..##..##.|##..##..##.',
    Ingreso:
      '.....#.....|....###....|...#####...|..#######..|....###....|....###....|....###....|....###....|...........|.#########.',
  }).map(([k, s]) => [k, px(11, 11, (g) => g.t(s.split('|'), 0, 0, { '#': 'currentColor' })).s()]),
);
ICO.Comida = ICO.comidas;
const ico = (k) => `<svg viewBox="0 0 11 11" aria-hidden="true">${ICO[k]}</svg>`;
const PZ = Object.fromEntries(
  Object.entries({
    star: '...#...|...#...|..###..|#######|..###..|...#...|...#...',
    coin: '..###..|.#####.|###.###|###.###|###.###|.#####.|..###..',
    note: '..#####|..#...#|..#...#|..#...#|###.###|###.###|.......',
    page: '#####..|#...##.|#.#..##|#....##|#.###.#|#.....#|#######',
    bub: '..###..|.#...#.|#.#...#|#.....#|#.....#|.#...#.|..###..',
  }).map(([k, s]) => [k, px(7, 7, (g) => g.t(s.split('|'), 0, 0, { '#': 'currentColor' })).s()]),
);
// piezas sueltas
const PC = {
  marca: px(17, 17, (g) =>
    g
      .r(1, 1, 15, 15, '#3a2456')
      .r(3, 5, 5, 11, VI)
      .r(9, 2, 5, 14, TE)
      .f((x, y, c) => (c == VI || c == TE ? (x % 2 && y % 3 == 1 ? AM0 : undefined) : undefined))
      .r(1, 14, 15, 2, PK)
      .p(11, 1, AM0)
      .f((x, y, c) => ((x == 1 || x == 15) && (y == 1 || y == 15) ? 0 : c)),
  ).s(2),
  libro: px(40, 32, (g) =>
    g
      .r(5, 20, 30, 10, PD)
      .r(7, 18, 13, 11, '#fff4e2')
      .r(21, 18, 13, 11, '#fff4e2')
      .r(20, 19, 1, 11, '#c9a9b8')
      .f((x, y, c) =>
        c == '#fff4e2' && y % 2 == 0 && y < 27 && x % 13 != 7 && x > 8 && x < 32 ? '#b9a5c8' : undefined,
      ),
  ).s(6),
  hoja: px(40, 32, (g) =>
    g
      .r(21, 18, 12, 11, '#ffffff')
      .f((x, y, c) => (c && y % 2 == 0 && y < 27 && x < 31 && x > 21 ? '#cdbfe0' : undefined)),
  ).s(6),
  metro: px(26, 28, (g) =>
    g
      .f((x, y) =>
        y > 0 && y < 27 && Math.abs(x - 12.5) < 5 + y * 0.27
          ? x > 15 + y * 0.1
            ? '#4a3a78'
            : '#6d55a8'
          : undefined,
      )
      .f((x, y, c) => (y > 3 && y < 20 && Math.abs(x - 12.5) < 3 + y * 0.22 ? N1 : undefined))
      .r(12, 4, 1, 16, N3)
      .f((x, y, c) => (c == N1 && y % 3 == 0 && Math.abs(x - 12.5) < 2.5 ? N3 : undefined)),
  ).s(5),
  pend: px(26, 28, (g) => g.r(12, 3, 1, 22, W0).r(10, 8, 5, 4, PK).r(10, 11, 5, 1, PD)).s(5),
  base: px(26, 28, (g) => g.r(2, 21, 21, 6, '#4a3a78').r(2, 21, 21, 1, VI).r(11, 23, 3, 2, TE)).s(5),
  brazo: px(20, 42, (g) =>
    g
      .r(10, 1, 9, 9, N3)
      .r(11, 2, 7, 7, LI)
      .r(13, 4, 3, 3, K)
      .r(14, 9, 2, 18, W0)
      .l(14, 27, 8, 34, W0, 2)
      .r(4, 34, 6, 5, K)
      .r(5, 35, 4, 2, PK),
  ).s(5),
};
const corona = px(32, 25, (g) =>
    g
      .r(13, 0, 1, 3, AM0)
      .r(17, 0, 1, 3, AM0)
      .r(9, 1, 1, 2, AM0)
      .r(21, 1, 1, 2, AM0)
      .r(9, 3, 13, 2, AM0)
      .r(15, 3, 1, 1, PK),
  ).s(3.125),
  chispa = px(32, 25, (g) =>
    [
      [2, 3],
      [28, 20],
      [29, 3],
    ].forEach(([x, y]) => g.r(x, y - 1, 1, 3, '#fff0c2').r(x - 1, y, 3, 1, '#fff0c2')),
  ).s(3.125);
const torre = (i) =>
  px(22, 30, (g) => {
    const h = 12 + ((i * 7) % 17),
      w = 8 + ((i * 5) % 7),
      x = (22 - w) >> 1,
      y = 30 - h,
      c = [N2, '#3a2f73', '#2b3f78'][i % 3];
    g.r(x, y, w, h, c)
      .r(x + w - 2, y, 2, h, N1)
      .r(x, y, w, 1, LI);
    if (i % 2) g.r(x + 3, y - 4, 1, 4, LI).p(x + 3, y - 5, PK);
    for (let b = y + 2; b < 28; b += 3)
      for (let a = x + 1; a < x + w - 2; a += 2)
        if ((a * 7 + b * 3 + i * 5) % 4) g.r(a, b, 1, 1, [AM0, AM0, TE, PK][(a + b + i) % 4]);
    if (i % 3 == 0) g.r(x - 1, y + 4, 2, 7, PK).r(x - 1, y + 6, 1, 1, W0);
  }).s(5);
// paisajes de las metas, 80x50
const SKY = {
  a: ['#2b2458', '#5b3c80', '#a55a8c', '#f2a28f'],
  b: ['#14132b', '#262a5c', '#3f3f86', '#6a5fae'],
  c: ['#1d2a55', '#2f5a80', '#4f9aa6', '#a8ddcf'],
};
const sky = (g, k, h = 50) => g.f((x, y) => (y < h ? dith(SKY[k], y / h, x, y) : undefined));
const skyl = (g, b, c, s = 1) => {
  for (let x = 0, i = s; x < g.w; i++) {
    const w = 4 + ((i * 7) % 6),
      h = 5 + ((i * 11) % 13);
    g.r(x, b - h, w, h, c);
    for (let a = b - h + 2; a < b - 1; a += 3)
      for (let q = x + 1; q < x + w - 1; q += 2)
        if ((q * 3 + a * 5 + i) % 5 < 2) g.p(q, a, [AM0, TE, PK][(q + a) % 3]);
    x += w;
  }
  return g;
};
const ES = {
  playa: (g) => {
    sky(g, 'a', 30).e(52, 26, 9, 9, '#ffd9a0', (x, y) => y < 30 && !(y > 22 && y % 3 == 0));
    skyl(g, 30, '#3a2f73', 4).f((x, y, c) =>
      y >= 30 ? dith(['#8a5290', '#3d5a94', '#24305f'], (y - 30) / 16, x, y) : undefined,
    );
    for (let i = 0; i < 14; i++) g.r(44 + ((i * 5) % 17), 31 + (i % 9), 3, 1, '#ffd9a0');
    g.f((x, y) =>
      y > 40 + Math.sin(x / 12) * 2 ? (y > 43 + Math.sin(x / 12) * 2 ? '#5a57a6' : '#8d86c9') : undefined,
    ).l(16, 42, 20, 20, K, 2);
    [
      [-9, 3],
      [-7, -3],
      [0, -5],
      [8, -3],
      [10, 4],
    ].forEach(([a, b]) => g.l(20, 20, 20 + a, 20 + b, TE, 2));
  },
  montaña: (g) => {
    sky(g, 'b').e(60, 12, 5, 5, W0);
    for (let i = 0; i < 20; i++) g.p((i * 37) % 80, (i * 13) % 22, W0);
    g.f((x, y) =>
      y > 10 + Math.abs(x - 30) * 0.9 ? (y < 17 + (x % 4) ? W0 : x > 30 ? '#2b2f66' : '#5a57a6') : undefined,
    )
      .f((x, y, c) => (y > 24 + Math.abs(x - 62) * 0.8 ? (x > 62 ? '#1d1f45' : '#3b3d78') : undefined))
      .r(29, 6, 1, 5, LI)
      .p(29, 5, PK)
      .f((x, y) => (y > 42 + Math.sin(x / 6) ? '#1f5a6c' : undefined));
    [8, 20, 44, 56, 72].forEach((x, i) =>
      g
        .r(x, 36 - (i % 2), 1, 8, K)
        .r(x - 1, 38, 3, 2, TD)
        .r(x - 2, 40, 5, 3, TD),
    );
  },
  casa: (g) => {
    sky(g, 'b');
    skyl(g, 40, '#232656', 7)
      .r(18, 20, 44, 24, '#3a2f73')
      .r(16, 18, 48, 3, PD)
      .r(16, 18, 48, 1, PK)
      .r(24, 26, 10, 8, AM0)
      .r(28, 26, 1, 8, K)
      .r(24, 30, 10, 1, K)
      .r(40, 28, 9, 16, TD)
      .r(46, 36, 1, 1, AM0)
      .r(53, 26, 6, 8, AM0)
      .r(20, 8, 1, 10, LI)
      .r(16, 10, 9, 1, LI)
      .r(66, 24, 2, 20, N3)
      .r(63, 22, 8, 4, PK)
      .f((x, y) => (y >= 44 ? (y == 44 ? LI : (x + y) % 7 ? N1 : N2) : undefined));
    [20, 30, 60].forEach((x) => g.r(x, 40, 4, 4, GD).r(x + 1, 38, 2, 2, GR));
  },
  estudio: (g) => {
    g.r(0, 0, 80, 50, '#262253').r(46, 5, 26, 20, N3);
    const w = px(24, 18, (q) => {
      sky(q, 'b', 18);
      skyl(q, 18, '#1d1f45', 3);
    });
    w.f((x, y, c) => {
      g.p(47 + x, 6 + y, c);
    });
    g.r(58, 5, 1, 20, N3)
      .r(0, 38, 80, 3, '#6d55a8')
      .r(0, 41, 80, 9, '#1d1f45')
      .r(12, 16, 26, 18, N3)
      .r(14, 18, 22, 14, '#123c4c')
      .r(22, 34, 6, 4, N3);
    [20, 23, 26, 29].forEach((y, i) => g.r(16, y, [12, 8, 15, 6][i], 1, [TE, PK, TE, AM0][i]));
    g.r(46, 32, 6, 6, CR)
      .r(52, 33, 2, 3, CR)
      .p(48, 30, W0)
      .p(49, 28, W0)
      .r(60, 30, 3, 8, GD)
      .r(57, 26, 9, 5, GR)
      .r(8, 36, 24, 2, LI);
  },
  viaje: (g) => {
    sky(g, 'a').e(16, 14, 6, 6, '#ffd9a0');
    skyl(g, 44, '#3a2f73', 2);
    skyl(g, 50, '#1d1f45', 9).r(0, 34, 80, 2, N3);
    [6, 26, 46, 66].forEach((x) => g.r(x, 36, 2, 14, N3));
    g.r(14, 26, 54, 8, '#dfe6ff')
      .r(12, 28, 2, 6, '#dfe6ff')
      .r(66, 28, 5, 6, '#dfe6ff')
      .r(70, 30, 3, 4, '#dfe6ff')
      .r(14, 32, 58, 1, PK);
    for (let x = 18; x < 64; x += 6) g.r(x, 28, 4, 3, TD);
    g.r(67, 29, 3, 2, TD);
  },
  salud: (g) => {
    sky(g, 'c');
    const h =
      '.###...###.|#####.#####|###########|###########|.#########.|..#######..|...#####...|....###....|.....#.....'.split(
        '|',
      );
    h.forEach((r, j) =>
      [...r].forEach((c, i) => c == '#' && g.r(24 + i * 3, 10 + j * 3, 3, 3, i > 7 ? PD : PK)),
    );
    g.r(28, 14, 5, 3, '#ffd0e6')
      .r(4, 24, 24, 1, W0)
      .l(28, 24, 33, 16, W0)
      .l(33, 16, 39, 32, W0)
      .l(39, 32, 43, 22, W0)
      .r(43, 22, 33, 1, W0);
  },
};
const ESC = {};
const esv = (k) =>
  `<svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(ESC[k] ??= px(80, 50, ES[k] || ES.playa).s(3))}</svg>`;
// portadas y vinilos generados con el nombre
const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const artG = (s) => {
  const h = hash(s),
    p = [
      [PD, AM0, N1],
      [TD, TE, AM0],
      ['#3a2456', PK, AM0],
      [BD, '#9cc8ff', W0],
      [VD, PK, K],
      [N2, TE, PK],
    ][h % 6],
    n = (h >>> 4) % 6,
    r = (h >>> 8) % 5;
  return px(20, 20, (g) => {
    g.r(0, 0, 20, 20, p[0]);
    [
      () =>
        g
          .e(9 + r, 9, 6, 6, p[1], (x, y) => y < 8 || y % 2)
          .f((x, y) => (y > 13 + Math.sin(x / 2) ? p[2] : undefined)),
      () => [9, 7, 5, 3].forEach((q, i) => g.e(10, 11 - r / 2, q, q, p[i % 2 ? 0 : 1])),
      () => g.f((x, y) => ((x + y + r) % 7 < 3 ? p[1] : (x + y + r) % 7 == 3 ? p[2] : undefined)),
      () => {
        for (let i = 0; i < 5; i++) g.r(i * 4, 8 + ((h >>> i) % 8), 3, 12, i % 2 ? p[1] : p[2]);
        g.r(14, 2, 3, 3, p[1]);
      },
      () => {
        for (let i = 0; i < 10; i++) {
          const q = 2 + ((h >>> i) % 7);
          g.r(i * 2, 10 - q, 1, q * 2, p[1 + (i % 2)]);
        }
      },
      () =>
        g.f((x, y) => {
          const a = x < 10 ? x : 19 - x;
          return hash(a * 13 + y * 7 + s) % 5 < 2 && a > 2 && y > 2 && y < 17 ? p[1 + (y % 2)] : undefined;
        }),
    ][n]();
  });
};
const ARC = {},
  art = (s) =>
    (ARC[s] ??=
      `<svg class="a" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${artG(s).s(5)}</svg>`);
const dsk = (s, a) => {
  const l = artG(s);
  return px(40, 40, (g) =>
    g.f((x, y) => {
      const X = x - 19.5,
        Y = y - 19.5,
        q = Math.hypot(X, Y);
      if (q > 19.6) return;
      if (q < 1) return W0;
      if (q < 7.6)
        return l.d[
          Math.min(19, Math.max(0, Math.floor((Y + 8) * 1.25))) * 20 +
            Math.min(19, Math.max(0, Math.floor((X + 8) * 1.25)))
        ];
      if (q > 19) return N3;
      const t = (((Math.atan2(Y, X) - a) % Math.PI) + Math.PI) % Math.PI;
      return t < 0.42
        ? Math.round(q) % 3
          ? '#4a4a8f'
          : '#34366f'
        : Math.round(q) % 3
          ? '#17162f'
          : '#24244a';
    }),
  ).s(5);
};
const DC = {},
  disc = (s) => (DC[s] ??= `<svg viewBox="0 0 200 200" aria-hidden="true">${dsk(s, 0.6)}</svg>`),
  vin = (s) =>
    `<svg viewBox="0 0 200 200" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((i) => `<g class="vf" style="animation-delay:${(i - 6) * 0.13}s">${dsk(s, (i * Math.PI) / 6)}</g>`).join('')}</svg>`;
const diskette = (c, on) =>
  `<svg viewBox="0 0 80 70" aria-hidden="true">${px(16, 14, (g) =>
    g
      .r(2, 1, 12, 12, on ? c : N2)
      .p(13, 1, 0)
      .r(5, 1, 6, 4, on ? W0 : N3)
      .r(9, 2, 1, 2, K)
      .r(4, 7, 8, 6, on ? '#fff4e2' : N1)
      .r(5, 8, 6, 1, on ? PD : N3)
      .r(5, 10, 4, 1, on ? PD : N3)
      .o(),
  ).s(5)}</svg>`;
const obj = (w, h, fn) =>
  `<svg class="ob" viewBox="0 0 ${w} ${h}" style="width:${w * 3}px" aria-hidden="true">${[0, 1].map((f) => `<g class="f${f}">${px(w, h, (g) => fn(g, f)).s()}</g>`).join('')}</svg>`;
const OB = {
  sistema: (g, f) => {
    for (let i = 0; i < 2; i++)
      g.f((x, y) => {
        const q = Math.abs(x - 10.5) * 0.9 + Math.abs(y - 9);
        return q < 9 - i * 4 && q > 6 - i * 4 - f ? [VI, TE][i] : undefined;
      });
    g.r(9, 8, 3, 3, f ? W0 : PK);
  },
  habitos: (g, f) => {
    g.r(2, 8, 18, 9, N3)
      .r(2, 8, 18, 1, LI)
      .r(4, 10, 6, 4, TE)
      .r(12, 10, 3, 3, f ? PK : PD)
      .r(16, 12, 3, 3, f ? AM0 : CR)
      .r(10, 2 + f, 2, 6, LI)
      .r(9, 1 + f, 4, 2, PK);
  },
  tareas: (g, f) => {
    g.r(1, 1, 20, 14, LI).r(3, 3, 16, 10, '#123c4c').r(8, 15, 6, 2, N3).r(5, 17, 12, 1, LI);
    [4, 6, 8, 10].forEach((y, i) => g.r(5, y + 0, [9, 6, 11, 4][(i + f) % 4], 1, [TE, PK, AM0, TE][i]));
    g.r(5 + f * 5, 11, 2, 1, W0);
  },
  musica: (g, f) => {
    g.r(1, 3, 20, 13, PK).r(1, 14, 20, 2, PD).r(4, 5, 14, 5, W0).r(5, 6, 12, 1, VI).r(5, 11, 12, 3, K);
    [7, 14].forEach((x) =>
      g
        .r(x - 1, 11, 3, 3, W0)
        .r(f ? x : x - 1, 12, f ? 1 : 3, 1, K)
        .r(x, f ? 11 : 12, 1, f ? 3 : 1, K),
    );
  },
  dinero: (g, f) => {
    g.e(9, 10, 7.5, 5.5, PK)
      .r(14, 8, 5, 4, PK)
      .r(18, 9, 1, 2, PD)
      .r(14, 4, 2, 3, PD)
      .r(8, 5, 4, 1, K)
      .r(16, 8, 1, 1, K)
      .r(5 + f, 15, 2, 3, PD)
      .r(11 - f, 15, 2, 3, PD)
      .r(8, f ? 0 : 2, 4, 3, AM0);
  },
  semana: (g, f) => {
    g.r(2, 3, 18, 14, W0).r(2, 3, 18, 4, PK).r(5, 1, 2, 4, LI).r(15, 1, 2, 4, LI);
    for (let i = 0; i < 8; i++)
      g.r(4 + (i % 4) * 4, 9 + ((i / 4) | 0) * 4, 2, 2, i == (f ? 5 : 2) ? CR : '#b9b6e0');
  },
  diario: (g, f) => {
    g.r(2, 3, 15, 14, VI).r(4, 3, 13, 13, '#fff4e2').r(2, 3, 2, 14, VD);
    [6, 9, 12].forEach((y, i) => g.r(6, y, i == 2 ? 3 + f * 4 : 9, 1, LI));
    g.l(12 + f * 3, 12, 17 + f * 3, 4, AM0, 2).p(11 + f * 3, 13, K);
  },
  metas: (g, f) => {
    g.r(6, 2, 10, 8, AM0)
      .r(4, 3, 2, 4, AM0)
      .r(16, 3, 2, 4, AM0)
      .r(14, 2, 2, 8, '#e08a5a')
      .r(10, 10, 2, 4, AM0)
      .r(6, 14, 10, 3, N3)
      .r(9, 4, 3, 3, W0);
    if (f) g.r(18, 0, 1, 3, W0).r(17, 1, 3, 1, W0).p(3, 11, W0);
  },
  enfoque: (g, f) => {
    g.r(1, 8, 20, 5, PD)
      .r(3, 6, 16, 3, PK)
      .r(7, 3, 8, 3, '#7fd6e0')
      .r(19, 9, 2, 2, '#fff0c2')
      .r(4, 13, 4, f ? 1 : 3, TE)
      .r(14, 13, 4, f ? 3 : 1, TE);
  },
  comidas: (g, f) => {
    [6, 10, 14].forEach((x, i) => {
      for (let y = 0; y < 5; y++) if ((y + f + i) % 2) g.p(x + (y > 2 ? 1 : 0), y, W0);
    });
    g.l(17, 3, 14, 8, AM0)
      .e(11, 9, 9, 2.5, '#ffd9a0')
      .r(6, 7, 4, 2, W0)
      .r(12, 7, 3, 2, GR)
      .f((x, y) =>
        y > 8 && y < 17 && Math.abs(x - 10.5) < 10 - Math.max(0, y - 11) ? (y > 13 ? PD : CR) : undefined,
      );
  },
  listas: (g, f) => {
    g.r(3, 2, 16, 15, '#fff4e2').r(8, 1, 6, 3, N3);
    [6, 9, 12].forEach((y, i) => g.r(5, y, 2, 2, i < 1 + f ? TE : '#b9b6e0').r(9, y, 8, 1, LI));
  },
  resumen: (g, f) => {
    g.r(1, 16, 20, 2, LI);
    [
      [3, 6, TE],
      [8, 10, PK],
      [13, 7, AM0],
      [18, 12, VI],
    ].forEach(([x, h, k], i) => {
      const q = h + (i % 2 == f ? 2 : 0);
      for (let y = 0; y < q; y++) if (y % 3 < 2) g.r(x - 1, 15 - y, 3, 1, k);
    });
  },
  mas: (g, f) => {
    g.r(10, 2 + f, 2, 3 - f, AM0)
      .p(10, 1, f ? CR : 0)
      .r(10, 5, 2, 3, W0)
      .r(4, 8, 14, 4, PK)
      .r(4, 8, 14, 1, W0)
      .r(2, 12, 18, 5, VI)
      .r(2, 12, 18, 1, W0);
    [4, 9, 14].forEach((x) => g.r(x, 14, 2, 2, AM0));
  },
};
const cama = obj(30, 17, (g, f) => {
  g.r(1, 3, 2, 12, '#8a5a9a')
    .r(3, 9, 26, 4, '#fff4e2')
    .r(3, 7, 7, 3, W0)
    .r(10, 8, 19, 5, VI)
    .r(10, 8, 19, 1, '#d3c5ff')
    .r(1, 13, 28, 2, '#8a5a9a')
    .r(26, 15, 2, 2, '#8a5a9a')
    .r(2, 15, 2, 2, '#8a5a9a')
    .e(8, 6 + 0, 3, 2.5, '#e8b08c')
    .e(7, 4.5, 3.5, 2, '#3a2040')
    .r(f ? 14 : 13, f ? 1 : 3, 3, 1, TE)
    .p(f ? 15 : 14, f ? 2 : 4, TE)
    .r(f ? 14 : 13, f ? 3 : 5, 3, 1, TE)
    .r(f ? 20 : 19, f ? 0 : 1, 2, 1, PK);
});
const GL = {
  E: '####.|#....|#....|###..|#....|#....|####.',
  D: '###..|#..#.|#...#|#...#|#...#|#..#.|###..',
  C: '.###.|#...#|#....|#....|#....|#...#|.###.',
  B: '####.|#...#|#...#|####.|#...#|#...#|####.',
  A: '.###.|#...#|#...#|#####|#...#|#...#|#...#',
  S: '.####|#....|#....|.###.|....#|....#|####.',
};
const RK = [
  ['E', '#8f8dad'],
  ['D', '#7fd6a0'],
  ['C', '#6aa9f0'],
  ['B', '#a98cf0'],
  ['A', '#ffc27a'],
  ['S', '#ff8fb0'],
];
const badge = (i) =>
  `<svg viewBox="0 0 22 22" aria-hidden="true">${px(22, 22, (g) => {
    const c = RK[i][1];
    g.f((x, y) =>
      Math.abs(x - 10.5) + Math.abs(y - 10.5) < 14 && x > 1 && x < 20 && y > 0 && y < 21 ? N1 : undefined,
    ).f((x, y, q) =>
      q && (Math.abs(x - 10.5) + Math.abs(y - 10.5) > 12 || x < 4 || x > 17 || y < 3 || y > 18)
        ? c
        : undefined,
    );
    g.t(GL[RK[i][0]].split('|'), 9, 8, { '#': K }).t(GL[RK[i][0]].split('|'), 8, 7, { '#': W0 });
  }).s()}</svg>`;
const BSP = [
  (g, f) => {
    g.e(20, 20 + f, 14, 10, VI)
      .f((x, y, c) => (c && y > 24 + f ? VD : undefined))
      .e(20, 9 + f, 8, 8, W0)
      .e(20, 9 + f, 6, 6, N1)
      .l(20, 9 + f, 20, 5 + f, AM0)
      .l(20, 9 + f, f ? 23 : 17, 9 + f, PK)
      .r(12, 18 + f, 4, 3, W0)
      .r(24, 18 + f, 4, 3, W0)
      .r(14, 19 + f, 2, 2, K)
      .r(26, 19 + f, 2, 2, K)
      .r(16, 24 + f, 8, 1, K);
  },
  (g, f) => {
    g.e(20, 15, 13, 13, '#6f7fd6').f((x, y, c) => (c && x > 25 ? '#4a55a8' : undefined));
    [8, 14, 20, 26].forEach((x, i) => g.r(x, 25, 5, 4 + ((i + f) % 2) * 2, '#6f7fd6'));
    g.e(14, 13, 5, 5, W0)
      .e(26, 13, 5, 5, W0)
      .r(13 + f, 12, 3, 3, '#e5607a')
      .r(25 + f, 12, 3, 3, '#e5607a')
      .r(16, 21, 8, 3, K)
      .r(10, 5, 6, 1, K)
      .r(24, 5, 6, 1, K);
  },
  (g, f) => {
    g.r(10, 1, 20, 28, N3).r(12, 4, 16, 21, '#123c4c');
    for (let i = 0; i < 6; i++)
      g.r(14, 5 + ((i * 4 + f * 2) % 19), [10, 7, 12, 5, 9, 11][i], 2, [TE, PK, AM0, TE, VI, PK][i]);
    g.r(14, 10, 5, 5, W0)
      .r(22, 10, 5, 5, W0)
      .r(16, 12, 2, 2, K)
      .r(24, 12, 2, 2, K)
      .r(15, 19, 11, 4, K)
      .r(16, 19, 2, 1, W0)
      .r(20, 19, 2, 1, W0)
      .r(24, 19, 2, 1, W0)
      .l(10, 16, 3, 12 + f * 4, LI, 2)
      .l(30, 16, 36, 16 - f * 4, LI, 2)
      .r(18, 26, 4, 2, LI);
  },
  (g, f) => {
    [
      [8, 20, -3],
      [20, 22, 2],
      [14, 14, 4],
      [24, 12, -2],
      [18, 6, 1],
    ].forEach(([x, y, k], i) =>
      g
        .r(x - 3 + ((i + f) % 2), y, 16, 7, [W0, '#ffd9a0', '#c9c6ec', '#f7b6d6', W0][i])
        .r(x - 1 + ((i + f) % 2), y + 2, 9, 1, LI)
        .r(x - 1 + ((i + f) % 2), y + 4, 6, 1, LI),
    );
    g.r(15, 15, 4, 4, K)
      .r(24, 15, 4, 4, K)
      .r(16, 16, 2, 2, CR)
      .r(25, 16, 2, 2, CR)
      .l(7, 24, 2, 16 + f * 3, PD, 2)
      .l(33, 22, 37, 14 - f * 3, PD, 2);
  },
  (g, f) => {
    g.e(20, 22, 13, 10, '#3a2456')
      .f((x, y, c) => (c && y > 26 ? '#241338' : undefined))
      .e(20, 11, 9, 10, W0)
      .f((x, y, c) => (c == W0 && x > 19 ? PK : undefined))
      .r(14, 9, 4, 2, K)
      .r(22, 9, 4, 2, K)
      .r(15, 15, 4, 1, K)
      .p(14, 14, K)
      .r(21, 14, 4, 1, K)
      .p(25, 15, K)
      .r(5, 18 + f, 5, 4, W0)
      .r(31, 20 - f, 5, 4, PK);
  },
  (g, f) => {
    g.r(9, 3, 22, 25, '#4a3a78')
      .r(9, 3, 22, 1, VI)
      .e(20, 9, 4, 4, K)
      .e(20, 9, 2 + f, 2 + f, PK)
      .e(20, 20, 8, 7, K)
      .e(20, 20, 5 + f, 4 + f, TE)
      .e(20, 20, 2, 2, K)
      .r(12, 5, 3, 2, AM0)
      .r(25, 5, 3, 2, AM0)
      .r(11, 28, 4, 2, N3)
      .r(25, 28, 4, 2, N3);
    [3, 36].forEach((x, i) =>
      g.r(x - f + i * f * 2, 10, 1, 8, AM0).r(x + (i ? 2 : -2) - f + i * f * 2, 12, 1, 4, AM0),
    );
  },
].map((fn) =>
  [0, 1].map((f) =>
    px(40, 32, (g) => {
      fn(g, f);
      g.o();
    }),
  ),
);
const SHO = [
  [
    'rug',
    'Alfombra holográfica',
    60,
    (g) => g.r(2, 8, 18, 10, '#1f5a6c').f((x, y, c) => (c && (x % 4 == 0 || y % 3 == 0) ? TE : undefined)),
  ],
  [
    'pet',
    'Pétalos de neón',
    80,
    (g) =>
      [
        [4, 4],
        [12, 2],
        [16, 9],
        [7, 11],
        [13, 16],
        [3, 17],
      ].forEach(([x, y]) => g.r(x, y, 3, 2, PK).p(x + 1, y - 1, '#ffd0e6')),
  ],
  [
    'dro',
    'Dron de reparto',
    120,
    (g) =>
      g
        .r(3, 5, 6, 1, LI)
        .r(13, 5, 6, 1, LI)
        .r(6, 6, 10, 4, N3)
        .r(9, 7, 4, 2, TE)
        .r(7, 11, 8, 7, AM0)
        .r(10, 11, 2, 7, PD),
  ],
  [
    'let',
    'Letrero de rango',
    150,
    (g) => {
      g.r(3, 3, 16, 16, K)
        .r(3, 3, 16, 1, PK)
        .r(3, 18, 16, 1, PK)
        .r(3, 3, 1, 16, PK)
        .r(18, 3, 1, 16, PK)
        .t(GL.S.split('|'), 9, 8, { '#': TE });
    },
  ],
  [
    'arc',
    'Máquina arcade',
    200,
    (g) =>
      g
        .r(5, 1, 12, 20, PD)
        .r(5, 1, 12, 3, AM0)
        .r(7, 5, 8, 6, '#123c4c')
        .r(9, 7, 2, 2, TE)
        .r(6, 12, 10, 2, LI)
        .r(8, 11, 1, 1, PK)
        .r(12, 11, 2, 1, TE),
  ],
  [
    'aur',
    'Aura del despertar',
    250,
    (g) =>
      g.f((x, y) =>
        Math.abs(x - 10.5) < (20 - Math.abs(y - 13)) * 0.4 + Math.sin(x * 2) * 2 && y > 2 && y < 21
          ? Math.abs(x - 10.5) < 4 && y > 8
            ? W0
            : y % 3
              ? VI
              : TE
          : undefined,
      ),
  ],
];
const svg = (caja, dentro, clase = '') =>
  `<svg viewBox="${caja}" aria-hidden="true"${clase && ` class="${clase}"`}>${dentro}</svg>`;
export const bot = (k, o = {}) =>
  `<svg viewBox="0 0 100 80" aria-hidden="true" class="${o.dormido ? 'zz' : ''}"${o.escala ? ` style="transform:scale(${o.escala})"` : ''}>${C[k] || C.pez}${o.corona ? corona : ''}${o.chispa ? chispa : ''}</svg>`;
export const nombresBot = CNm;
export const cara = face;
export const icono = ico;
export const particula = (k) => svg('0 0 7 7', PZ[k]);
export const pieza = (k) => PC[k];
export const paisaje = esv;
export const portada = art;
export const disco = disc;
export const vinilo = vin;
export const disquete = diskette;
export const torreDeCiudad = torre;
export const objeto = (k) => obj(22, 19, OB[k]);
export const camaDurmiendo = () => cama;
export const insignia = badge;
export const guardian = (i) =>
  svg('0 0 40 32', `<g class="f0">${BSP[i][0].s()}</g><g class="f1">${BSP[i][1].s()}</g>`);
export const articulo = (id) => svg('0 0 22 22', px(22, 22, SHO.find((s) => s[0] == id)[3]).s());
export const semilla = hash;
export { K, N1, N2, N3, LI, W0, TE, PK, PD, AM0, CR, GR, GD, VI, VD, px, dith, BSP, GL, RK, CO };
