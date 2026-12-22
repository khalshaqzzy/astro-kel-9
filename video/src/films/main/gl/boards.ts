// 2D drawings placed inside the 3D sky (see BoardSpec): the film's title, the 2012-2045 chart, small labels.
import '@fontsource-variable/bricolage-grotesque/standard.css';
import { delayRender, continueRender } from 'remotion';

export const FACE = '"Bricolage Grotesque Variable"';
let fonts: Promise<unknown> | null = null;
export const loadFonts = () => (fonts ??= Promise.all([400, 500, 600].map((w) => document.fonts.load(`${w} 80px ${FACE}`, 'Malam Langit 0123456789,+%'))));
if (typeof document !== 'undefined') { const h = delayRender('fonts'); loadFonts().then(() => continueRender(h), () => continueRender(h)); }

export type BoardSpec = { id: string; /** centre of the board in the sky, degrees */ az: number; alt: number; /** width in degrees */ wide: number; /** drawing size in px */ px: [number, number]; op: number; gain?: number; p: Record<string, number | string | number[]> };

type G = CanvasRenderingContext2D;
export const C = { star: '#e7f0ec', sky: '#7cc3dd', lamp: '#f0a456', petal: '#e68c74', moss: '#a9cc6c', night: '#0a1a22' };
export const setFont = (g: G, size: number, weight = 500, track = -0.012, stretch: CanvasFontStretch = 'semi-condensed') => {
  g.font = `${weight} ${size}px ${FACE}`;
  g.letterSpacing = `${size * track}px`;
  g.fontStretch = stretch;
};
const cl = (x: number) => Math.min(1, Math.max(0, x));
const out3 = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const outX = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * cl(x)));

/** Words that rise out of a soft edge one after another. p.t = seconds since the first word, p.out = 0..1 leaving. */
export const riseWords = (g: G, text: string, x: number, y: number, size: number, t: number, o: { step?: number; dur?: number; weight?: number; align?: 'left' | 'center'; color?: string; track?: number; by?: 'word' | 'char' } = {}) => {
  setFont(g, size, o.weight ?? 500, o.track ?? -0.012);
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left';
  const full = g.measureText(text).width;
  let cx = (o.align ?? 'center') === 'center' ? x - full / 2 : x;
  const parts = o.by === 'char' ? [...text] : text.split(/(?<= )/);
  let done = '';
  parts.forEach((w, i) => {
    const px = cx + g.measureText(done).width;
    done += w;
    const k = outX((t - i * (o.step ?? 0.07)) / (o.dur ?? 1.1));
    if (k <= 0) return;
    g.save();
    g.globalAlpha *= cl(k * 1.4);
    g.fillStyle = o.color ?? C.star;
    g.fillText(w, px, y + (1 - k) * size * 0.55);
    g.restore();
  });
  return full;
};

export const BOARDS: Record<string, (g: G, w: number, h: number, p: BoardSpec['p']) => void> = {
  title: (g, w, h, p) => {
    riseWords(g, 'Malam Langit Semeru', w / 2, h * 0.66, h * 0.5, p.t as number, { step: 0.045, dur: 1.5, by: 'char', track: -0.018 });
  },
  /** artificial against natural sky light at the zenith, 2012-2045 (report 4.4): 108 ucd/m2 in 2025, +4.92 %/yr, natural 171 */
  chart: (g, w, h, p) => {
    const y = p.y as number;
    const n = p.n as number;
    const out = (p.out as number) ?? 0;
    const X = (yr: number) => 130 + ((yr - 2012) / 33) * (w - 330);
    const Y = (b: number) => h - 90 - (b / 322) * (h - 210);
    const B = (yr: number) => 108 * Math.pow(1.0492, yr - 2025);
    const cross = 2025 + Math.log(171 / 108) / Math.log(1.0492);
    const shade = 0.25 + 0.45 * cl((y - 2024) / 14);
    const sh = (on: boolean) => { g.shadowColor = on ? `rgba(16,9,4,${shade})` : 'transparent'; g.shadowBlur = on ? 46 * g.getTransform().a : 0; };
    g.globalAlpha = 1 - out;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    // natural light: level
    if (n > 0) {
      g.strokeStyle = C.sky;
      g.lineWidth = 5;
      g.beginPath(); g.moveTo(X(2012), Y(171)); g.lineTo(X(2012 + 33 * n), Y(171)); g.stroke();
      g.shadowColor = `rgba(16,9,4,${shade})`; g.shadowBlur = 46 * g.getTransform().a;
      setFont(g, 64, 500, -0.008);
      g.fillStyle = C.sky; g.textAlign = 'left';
      g.globalAlpha = (1 - out) * cl(n * 2.4 - 0.4);
      g.fillText('Cahaya alami langit', X(2012), Y(171) - 32); g.shadowBlur = 0; g.shadowColor = 'transparent';
      g.globalAlpha = 1 - out;
    }
    if (y > 2012) {
      // area above natural after the crossing
      if (y > cross) {
        g.beginPath(); g.moveTo(X(cross), Y(171));
        for (let q = cross; q <= y; q += 0.25) g.lineTo(X(q), Y(B(q)));
        g.lineTo(X(y), Y(B(y))); g.lineTo(X(y), Y(171)); g.closePath();
        const gr = g.createLinearGradient(X(cross), 0, X(2045), 0); gr.addColorStop(0, 'rgba(240,164,86,.05)'); gr.addColorStop(1, 'rgba(240,164,86,.42)'); g.fillStyle = gr; g.fill();
      }
      g.strokeStyle = C.lamp; g.lineWidth = 6.5;
      g.beginPath(); g.moveTo(X(2012), Y(B(2012)));
      for (let q = 2012; q <= Math.min(y, 2025); q += 0.25) g.lineTo(X(q), Y(B(q)));
      const e1 = Math.min(y, 2025); g.lineTo(X(e1), Y(B(e1))); g.stroke();
      if (y > 2025) { g.setLineDash([2, 17]); g.beginPath(); g.moveTo(X(2025), Y(B(2025))); for (let q = 2025; q <= y; q += 0.25) g.lineTo(X(q), Y(B(q))); g.lineTo(X(y), Y(B(y))); g.stroke(); g.setLineDash([]); }
      for (let q = 2012; q <= Math.min(2025, Math.floor(y)); q++) { const k = outX((y - q) / 1.6); g.fillStyle = '#ffd9ac'; g.beginPath(); g.arc(X(q), Y(B(q)), 8.5 * k, 0, 7); g.fill(); }
      // pen head with the year
      g.fillStyle = '#fff1dd'; g.beginPath(); g.arc(X(y), Y(B(y)), 13, 0, 7); g.fill();
      const lab = (p.lab as number) ?? 0;
      if (lab > 0) { sh(true); setFont(g, 64, 500, -0.008); g.fillStyle = '#ffc78e'; g.textAlign = 'left'; g.globalAlpha = lab * (1 - out); g.fillText('Cahaya buatan', X(2020.4), Y(B(2020.4)) + 98 + (1 - lab) * 20); g.globalAlpha = 1 - out; sh(false); }
      const gr2 = (p.grow as number) ?? 0;
      if (gr2 > 0) { sh(true); setFont(g, 64, 450, 0); g.fillStyle = '#ffe3c2'; g.textAlign = 'left'; g.globalAlpha = cl(gr2 * 1.5) * (1 - out); g.fillText('+4,92% per tahun', X(2020.4), Y(B(2020.4)) + 176 + (1 - gr2) * 22); g.globalAlpha = 1 - out; sh(false); }
      const xk = (p.x as number) ?? 0;
      if (xk > 0) {
        g.strokeStyle = '#fff1dd'; g.lineWidth = 4; g.globalAlpha = (1 - out) * (0.25 + 0.75 * Math.exp(-xk * 1.6)); g.beginPath(); g.arc(X(cross), Y(171), 18 + 46 * outX(xk / 1.4), 0, 7); g.stroke(); g.globalAlpha = (1 - out) * cl(xk * 3);
        const k = outX(xk / 1.1); g.lineWidth = 3; g.beginPath(); g.moveTo(X(cross), Y(171) - 34); g.lineTo(X(cross), Y(171) - 34 - 96 * k); g.stroke();
        sh(true); setFont(g, 132, 500, -0.005); g.fillStyle = C.star; g.textAlign = 'center'; g.fillText('2035', X(cross) - 40, Y(171) - 150 + (1 - k) * 50); g.globalAlpha = 1 - out; sh(false);
      }
      if (xk <= 0 || y > 2040.5) {
        // while the line grows the year walks below its head; at the end it stands above it
        const end = y > 2040.5;
        const near = end ? cl((y - 2040.5) / 2) : 1 - cl((y - 2032.6) / 1.3);
        sh(true); setFont(g, 88, 500, 0); g.fillStyle = C.star; g.textAlign = end ? 'center' : 'left'; g.globalAlpha = (1 - out) * near * cl((y - 2014.6) / 1.1);
        if (end) g.fillText(String(Math.round(y)), X(y), Y(B(y)) - 44); else g.fillText(String(Math.round(y)), X(y) + 34, Y(B(y)) + 30); g.globalAlpha = 1 - out; sh(false);
      }
    }
    g.globalAlpha = 1;
  },
  line: (g, w, h, p) => {
    riseWords(g, p.text as string, w / 2, h * 0.68, h * 0.46, p.t as number, { step: (p.step as number) ?? 0.08, dur: 1.2, color: (p.color as string) ?? C.star });
  },
};
export { cl, out3, outX };
