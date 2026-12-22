// The score as light: twelve criteria are stars that come down onto a scale over the lake (report table 4.5: weight = size, score = place).
import { arr, cl, en, io, leave, lin, mix, outX, st, wd } from '../time';
import { BOARDS, setFont } from './boards';

type G = CanvasRenderingContext2D;
type K = 'akses' | 'pemandu' | 'fasilitas' | 'sky' | 'other';
export const SCORE_PX: [number, number] = [2400, 1500];
export const SCORE_AXIS = 928; // y of the scale
const CX = 1200;
const STEP = 272;
/** the board is drawn with extra gain so the points can bloom; ordinary ink is this much darker */
const INKC = '148,154,152';
const WARM = '158,140,118';
const BLUE = '84,132,150';
const X = (s: number) => CX + (s - 2.87) * STEP;
const CRIT: { n: string; w: number; s: number; k: K }[] = [
  { n: 'Akses', w: 8, s: 2, k: 'akses' }, { n: 'Pemandu', w: 7, s: 2, k: 'pemandu' }, { n: 'Penginapan', w: 7, s: 2, k: 'fasilitas' }, { n: 'Fasilitas', w: 8, s: 2, k: 'fasilitas' },
  { n: 'Keamanan', w: 10, s: 3, k: 'other' }, { n: 'Cuaca', w: 8, s: 3, k: 'other' }, { n: 'Musim', w: 10, s: 3, k: 'other' }, { n: 'Langit terbuka', w: 10, s: 3, k: 'sky' }, { n: 'Polusi cahaya', w: 15, s: 3, k: 'sky' },
  { n: 'Kontur', w: 5, s: 4, k: 'other' }, { n: 'Budaya', w: 5, s: 4, k: 'other' }, { n: 'Polusi udara', w: 7, s: 4, k: 'sky' },
];
export const SCORE_T = { in: wd('s07', '12') - 0.45, num: wd('s07', '2,87') - 0.15, rut: wd('s07', '5') + 0.25, hold: wd('s07', 'menahan') - 0.15, sky: wd('s07', 'bukan') - 0.4, out: st('s08') - 0.55,
  /** the second look: guide 2 to 4, facilities 2 to 3, the needle follows to 3.09 */ re: st('s07b') + 0.1, guide: wd('s07b', 'pemandu') - 0.1, fac: wd('s07b', 'fasilitas') - 0.05, up: wd('s07b', 'naik') - 0.05, full: wd('s07b', 'atau') - 0.35 };
const SAY: Record<K, number> = { akses: wd('s07', 'akses') - 0.15, pemandu: wd('s07', 'pemandu') - 0.15, fasilitas: wd('s07', 'fasilitas') - 0.15, sky: wd('s07', 'bukan') - 0.25, other: 1e9 };
void en;

const point = (g: G, x: number, y: number, r: number, rgb: string, a: number, halo: number) => {
  if (a <= 0.003) return;
  const R = r * halo;
  const gr = g.createRadialGradient(x, y, 0, x, y, R);
  gr.addColorStop(0, `rgba(${rgb},${0.34 * a})`); gr.addColorStop(0.3, `rgba(${rgb},${0.09 * a})`); gr.addColorStop(0.6, `rgba(${rgb},${0.022 * a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
  const c = g.createRadialGradient(x, y, 0, x, y, r);
  c.addColorStop(0, `rgba(255,255,255,${a})`); c.addColorStop(0.62, `rgba(${rgb},${a})`); c.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
};
const text = (g: G, s: string, x: number, y: number, size: number, k: number, o: { a?: number; color?: string; align?: CanvasTextAlign; weight?: number; track?: number } = {}) => {
  if (k <= 0) return;
  setFont(g, size, o.weight ?? 500, o.track ?? -0.005);
  g.textAlign = o.align ?? 'left'; g.fillStyle = `rgb(${o.color ?? INKC})`;
  g.globalAlpha = cl(k * 1.5) * (o.a ?? 1);
  g.fillText(s, x, y + (1 - k) * size * 0.5);
  g.globalAlpha = 1;
};

BOARDS.score = (g, w, h, p) => {
  void w; void h;
  const t = p.t as number;
  const T = SCORE_T;
  const A = SCORE_AXIS;
  const all = 1 - leave(t, T.out - 0.1, 0.4) * 0;
  g.lineCap = 'round'; g.globalAlpha = all;
  // the scale
  const k0 = arr(t, T.in, 1.5);
  if (k0 > 0) {
    g.strokeStyle = `rgb(${INKC})`; g.lineWidth = 4;
    g.beginPath(); g.moveTo(CX - (CX - X(1) + 34) * k0, A); g.lineTo(CX + (X(5) - CX + 34) * k0, A); g.stroke();
    [1, 2, 3, 4, 5].forEach((s, i) => {
      const k = arr(t, T.in + 0.3 + i * 0.06, 0.9);
      if (k <= 0) return;
      g.globalAlpha = k; g.lineWidth = 3.5; g.beginPath(); g.moveTo(X(s), A); g.lineTo(X(s), A + 16 * k); g.stroke();
      if (s === 1 || s === 5) text(g, String(s), X(s), A + 70, 50, k, { align: 'center', a: 0.85, weight: 450, track: 0 });
    });
    g.globalAlpha = 1;
  }
  const re = io(lin(t, T.re, T.re + 1.3)); // back to the whole scale
  const mg = io(lin(t, T.guide, T.guide + 1.15)); const mf = io(lin(t, T.fac, T.fac + 1.05));
  const now = mix(2.87, 3.09, io(lin(t, T.up, T.up + 1.35)));
  const dim = arr(t, T.hold, 1.0) * (1 - 0.55 * re);
  const n: Record<number, number> = {};
  // strings of light first, points above them
  const pts = CRIT.map((c, i) => {
    const row = (n[c.s] = (n[c.s] ?? 0) + 1);
    const y1 = A - 6 - row * 84;
    const a0 = T.in + 0.1 + i * 0.085;
    const u = lin(t, a0, a0 + 1.35);
    const sx = 420 + ((i * 577 + 140) % 1560);
    const sy = 372 + ((i * 263) % 210);
    const f = io(u);
    const x = mix(sx, X(c.s), Math.pow(f, 0.85));
    const y = mix(sy, y1, 0.25 * f + 0.75 * Math.pow(u, 2.4) * (3.4 - 2.4 * u) / 1);
    const say0 = arr(t, SAY[c.k], 1.0); const moved = i === 1 ? mg : i === 3 ? mf : 0;
    const say = i === 1 || i === 3 ? say0 : say0 * (1 - re); // only the two that change keep their names
    // the two that improve fly over to their new column; the one above the gap sinks into it
    const to = i === 1 ? [4, 4] : i === 3 ? [3, 6] : null;
    const sink = i === 2 ? 84 * mg : i === 3 ? 84 * mg * (1 - mf) : 0;
    const X1 = to ? mix(x, X(to[0]), moved) : x; const Y1 = to ? mix(Math.min(y, y1) + sink, A - 6 - to[1] * 84, moved) - Math.sin(moved * Math.PI) * (i === 1 ? 150 : 70) : Math.min(y, y1) + sink;
    return { c, i, row, x: X1, y: Y1, y1: to || sink ? Y1 : y1, u, say, a0, moved, gain: to ? io(lin(t, T.guide - 0.3 + (i === 3 ? T.fac - T.guide : 0), T.guide + 0.4 + (i === 3 ? T.fac - T.guide : 0))) : 0 };
  });
  [2, 3, 4].forEach((s) => {
    const col = pts.filter((q) => (q.moved > 0.5 ? (q.i === 1 ? 4 : 3) : q.c.s) === s && q.u > 0.75 && (q.moved < 0.04 || q.moved > 0.96));
    if (!col.length) return;
    const top = Math.min(...col.map((q) => q.y));
    const weak = s === 2 ? 1 : 1 - 0.6 * dim;
    const gr = g.createLinearGradient(0, A, 0, top); gr.addColorStop(0, `rgba(${INKC},${0.8 * weak})`); gr.addColorStop(1, `rgba(${INKC},${0.25 * weak})`);
    g.strokeStyle = gr; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(s), A); g.lineTo(X(s), top); g.stroke();
  });
  pts.forEach((q) => {
    const born = arr(t, q.a0 - 1.0 + q.i * 0.01, 0.9);
    if (born <= 0) return;
    const big = 9.5 * Math.sqrt(q.c.w / 7);
    const weak = q.c.s === 2;
    const late = arr(t, SAY.sky, 1.0) * (1 - re);
    const isSky = q.c.k === 'sky';
    const r = mix(5.5, big * 1.35, outX(lin(q.u, 0.2, 1))) * (1 + 0.32 * q.say);
    const lit = weak ? mix(mix(1, 0.5, dim), 1.25, q.say) * (1 - 0.45 * late) : isSky ? mix(mix(1, 0.4, dim), 1.3, q.say) : mix(1, 0.36, dim);
    const rgb = isSky && q.say > 0 ? `${Math.round(mix(231, 124, q.say))},${Math.round(mix(240, 205, q.say))},${Math.round(mix(236, 236, q.say))}` : '231,240,236';
    // the fall leaves a short trace
    const v = q.u > 0.02 && q.u < 0.98 ? Math.sin(q.u * Math.PI) : 0;
    if (v > 0.02) {
      const L = 230 * v; const gr = g.createLinearGradient(q.x, q.y, q.x, q.y - L); gr.addColorStop(0, `rgba(${INKC},${0.55 * v})`); gr.addColorStop(1, 'rgba(231,240,236,0)');
      g.strokeStyle = gr; g.lineWidth = r * 0.55; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x, q.y - L); g.stroke();
    }
    // on the way over: a short bright trail
    if (q.moved > 0.01 && q.moved < 0.995) for (let j = 1; j < 16; j++) { const m = q.moved; const d = 0.55 * Math.sin(m * Math.PI); const b = m - (j / 16) * d * 0.5; if (b <= 0) break; const to = q.i === 1 ? 4 : 3; const x0 = X(2); const y0 = A - 6 - (q.i === 1 ? 2 : 3) * 84; const yy = mix(y0, A - 6 - (q.i === 1 ? 4 : 6) * 84, b) - Math.sin(b * Math.PI) * (q.i === 1 ? 150 : 70); g.globalAlpha = 0.5 * (1 - j / 16); g.fillStyle = `rgb(${WARM})`; g.beginPath(); g.arc(mix(x0, X(to), b), yy, r * (0.62 - 0.03 * j), 0, 7); g.fill(); g.globalAlpha = 1; }
    const tw = 1 + 0.06 * Math.sin(t * 2.1 + q.i * 1.7);
    point(g, q.x, q.y, r * tw, q.gain > 0 ? `${Math.round(mix(231, 255, q.gain))},${Math.round(mix(240, 196, q.gain))},${Math.round(mix(236, 138, q.gain))}` : rgb, born * Math.min(1, mix(lit, 1, q.gain)), mix(3.1, 3.5, q.say));
    if (q.say > 0 && (weak || isSky)) {
      const left = weak && !(q.i === 1 || q.i === 3); // the two that move carry their names on the right
      const side = weak && !left ? (q.gain < 0.5 ? -1 : 1) : left ? -1 : 1; const swap = weak && !left ? Math.pow(Math.abs(2 * q.gain - 1), 0.7) : 1;
      const x = q.x + side * (big * 1.8 + 34);
      { setFont(g, 58, 500, -0.005); const wd0 = weak ? g.measureText(q.c.n).width : 0; text(g, q.c.n, weak ? x - wd0 * (1 - (side + 1) / 2) : x, q.y1 + 19, 58, q.say, { align: 'left', color: isSky ? '112,160,178' : q.gain > 0.5 ? WARM : INKC, a: (weak ? 1 - 0.4 * late : 1) * swap }); }
    }
  });
  // the result hangs from the scale
  const kn = arr(t, T.num, 1.1);
  if (kn > 0) {
    const d2 = Math.min(1, 1 - 0.45 * dim + 0.45 * re);
    const N = X(now); const ghost = io(lin(t, T.up + 0.3, T.up + 1.2));
    if (ghost > 0) { g.globalAlpha = 0.42 * ghost; g.strokeStyle = `rgb(${INKC})`; g.lineWidth = 3; g.beginPath(); g.moveTo(CX, A - 20); g.lineTo(CX, A + 30); g.stroke(); }
    g.globalAlpha = 1; g.strokeStyle = `rgba(${WARM},${d2})`; g.lineWidth = 5; g.beginPath(); g.moveTo(N, A - 26 * kn); g.lineTo(N, A + 266 * kn); g.stroke();
    text(g, now.toFixed(2).replace('.', ','), N - 28, A + 176, 196, kn, { align: 'right', a: d2, track: 0 });
    // "layak bersyarat" loses its condition
    const kl = arr(t, wd('s07', 'layak') - 0.1, 1.1); const off = io(lin(t, T.full, T.full + 0.42)); const go = io(lin(t, T.full + 0.25, T.full + 0.95)); setFont(g, 68, 500, -0.005); const wb = g.measureText(' bersyarat').width;
    text(g, 'layak', N - 28 - wb * (1 - go), A + 264, 68, kl, { align: 'right', a: d2, color: WARM });
    if (off < 1) text(g, 'bersyarat', N - 28, A + 264, 68, kl, { align: 'right', a: d2 * (1 - off), color: WARM });
    const kr = arr(t, T.rut, 1.1);
    if (kr > 0) {
      const xr = X(3.13);
      g.strokeStyle = `rgba(${BLUE},${d2})`; g.lineWidth = 4; g.beginPath(); g.moveTo(xr, A - 18 * kr); g.lineTo(xr, A + 84 * kr); g.stroke();
      text(g, 'Ruteng 3,13', xr + 18, A + 84, 56, kr, { a: d2, color: '102,146,164', track: 0 });
    }
  }
  g.globalAlpha = 1;
};
