// The film's clock. Every picture and sound reads its frame from here; the voice-over sets the pace.
import vo from './vo.json';

export const FPS = 60;
type Seg = { dur: number; text: string; words: [string, number, number][] };
const V = vo as unknown as Record<string, Seg>;
/** Order of voice segments and booth sound, with the breath before each (seconds). */
const ORDER: [string, number, number?][] = [
  ['s01', 1.2], ['s02', 0.75], ['s03', 3.5], ['s04', 0.7], ['s05', 0.7], ['s06', 1.45], ['s07', 1.5], ['s07b', 0.3], ['s08', 0.95], ['s08b', 0.45], ['s08c', 0.55], ['s09', 1.9], ['s10', 0.55], ['s11', 0.8], ['s12', 0.6], ['s13', 0.6],
  ['s14', 1.0], ['hai', 0.2, 2.95], ['s15', 0.35], ['kisah', 0.15, 4.4], ['s15b', 0.3], ['s15c', 0.4], ['s16', 0.5], ['tiga', 0.15, 2.7], ['s17', 0.45], ['sky', 0.25, 1.95], ['tepuk', 0.1, 3.55], ['s18', 4.07], ['s19', 0.8], ['s20', 2.2],
];
const S: Record<string, number> = {};
const D: Record<string, number> = {};
let t = 0;
for (const [id, gap, d] of ORDER) { t += gap; S[id] = t; D[id] = d ?? V[id].dur; t += D[id]; }
/** start / end of a segment in seconds */
export const st = (id: string) => S[id];
export const en = (id: string) => S[id] + D[id];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/** start of a word in seconds (nth occurrence), so a picture lands on the word */
export const wd = (id: string, word: string, n = 0) => {
  const hit = V[id].words.filter((w) => norm(w[0]).startsWith(norm(word)));
  if (!hit[n]) throw new Error(`word "${word}" #${n} not in ${id}: ${V[id].words.map((w) => w[0]).join(' ')}`);
  return S[id] + hit[n][1];
};
export const END = en('s20') + 16.8;
export const F = (sec: number) => Math.round(sec * FPS);
export const VO_IDS = Object.keys(V);
export const voText = (id: string) => V[id].text;

export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0..1 between two times */
export const lin = (x: number, a: number, b: number) => cl((x - a) / (b - a));
export const outX = (k: number) => (k >= 1 ? 1 : (1 - Math.pow(2, -9 * cl(k))) / (1 - Math.pow(2, -9)));
export const inX = (k: number) => 1 - outX(1 - cl(k));
export const io = (k0: number) => { const k = cl(k0); return k * k * k * (k * (k * 6 - 15) + 10); };
export const inOutX = (k0: number) => { const k = cl(k0); const p = 4.2; const g = (x: number) => (Math.pow(2, p * 2 * x) - 1) / (Math.pow(2, p) - 1); return k < 0.5 ? g(k) / 2 : 1 - g(1 - k) / 2; };
/** arrive: 0..1 from time a over d seconds, fast in, long tail */
export const arr = (x: number, a: number, d = 1.2) => outX((x - a) / d);
export const leave = (x: number, a: number, d = 0.5) => inX((x - a) / d);
export const move = (x: number, a: number, b: number) => io((x - a) / (b - a));
/** smooth path through keyframes: monotone cubic, continuous speed, no overshoot */
export const path = (x: number, k: [number, number][]) => {
  const n = k.length;
  if (x <= k[0][0]) return k[0][1];
  if (x >= k[n - 1][0]) return k[n - 1][1];
  let i = 0;
  while (x > k[i + 1][0]) i++;
  const sl = (j: number) => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]);
  const m = (j: number) => { if (j === 0 || j === n - 1) return 0; const a = sl(j - 1); const b = sl(j); if (a * b <= 0) return 0; const h0 = k[j][0] - k[j - 1][0]; const h1 = k[j + 1][0] - k[j][0]; const w1 = 2 * h1 + h0; const w2 = h1 + 2 * h0; return (w1 + w2) / (w1 / a + w2 / b); };
  const h = k[i + 1][0] - k[i][0];
  const u = (x - k[i][0]) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * k[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * k[i + 1][1] + (u3 - u2) * h * m(i + 1);
};
export const pathLog = (x: number, k: [number, number][]) => Math.exp(path(x, k.map(([a, b]) => [a, Math.log(b)])));
