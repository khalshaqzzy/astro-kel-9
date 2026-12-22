// The end: the notes rise over the lake and become stars; the sky, washed out by the city, gets dark again. Then the title.
import React, { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { CUT } from './cuts';
import { RISE } from './gl/daysets';
import { FIN, finaleLake, finaleView, noteUV } from './gl/finalelake';
import { setFont } from './gl/boards';
import { Set3D } from './gl/engine';
import { drawLake, type LakeState, loadLake } from './gl/lake';
import { toFrame, type View } from './gl/sky';
import { face, Line, useT } from './night';
import { arr, cl, inX, io, lin, mix, outX, st, wd } from './time';

const rnd = (i: number, k = 0) => { const x = Math.sin(i * 91.7 + k * 211.3 + 13.1) * 43758.5453; return x - Math.floor(x); };
const N = 46;
const CELLS = [0, 1, 4, 3, 5, 14, 6, 8, 2, 9, 12, 16, 7, 13, 15, 10, 11, 17];
const A = CUT.langit;
/** where note i ends up in the sky (azimuth, altitude), spread evenly over the frame that is on screen at the end */
const HOME = (() => {
  const out: { az: number; alt: number }[] = [];
  for (let i = 0; out.length < N && i < 900; i++) {
    const az = 50 + 62 * ((i * 0.7548776662 + 0.31) % 1); const alt = 8 + 34 * ((i * 0.5698402911 + 0.17) % 1);
    if (alt < 9.5 + Math.abs(az - 82) * 0.52) continue; // behind the hills
    if (az > 56 && az < 109 && alt > 11.5 && alt < 25.6) continue; // the title's place
    out.push({ az, alt });
  }
  return out;
})();
export const NAMES = ['Putu Agustya Dharma', 'Mohamad Dimas Raditya', 'Novri Yani Safitri', 'Syifa Alya Putri', 'Deswita Amanda Putri', 'Nurul Na’im Natifah', 'Marsya Gadi Priyatna', 'Rajendra Aryasuta', 'Irene Wardhani Ichsan', 'M Khalfani Shaquille Indrajaya', 'Carlen Asadel Axelle'];

export const Finale: React.FC = () => {
  const t = useT();
  if (t < A - 1e-4) return null;
  const view: View = finaleView(t);
  const s: LakeState = finaleLake(t);
  // where the two hikers and the photographer are in the frame
  const CROWD = [{ x: -10.5, z: -0.65, r: 0.10 }, { x: -8.2, z: 3.1, r: 0.055 }].flatMap((c) => { const [px, , pz] = view.pos as [number, number, number]; const dx = c.x - px; const dz = c.z - pz; const q = toFrame(view, (Math.atan2(dx, -dz) * 180) / Math.PI, (Math.atan2(-1.7, Math.hypot(dx, dz)) * 180) / Math.PI); return q ? [{ x: q.x, y: q.y, r: c.r }] : []; });
  const notes = HOME.map((h, i) => {
    const pick = PICK.indexOf(i); if (pick >= 0 && t >= LEAVE(pick)) return null; // it is on its way to a name
    const t0 = Math.min(A - 0.6, RISE(i)) + 0; // already in the air at the cut
    const arrive = mix(wd('s20', 'obrolan'), wd('s20', 'menjaganya') + 0.6, Math.pow(i / N, 0.9));
    const u = cl((t - t0) / (arrive - t0));
    const e = 1 - Math.pow(1 - u, 1.55); // quick at first, then floating
    const sway = (1 - u) * (1 - u * 0.4);
    const az = mix(view.az + (((i * 0.618034 + 0.2) % 1) - 0.5) * 86, h.az, io(u)) + Math.sin(t * 0.9 + i * 1.7) * 1.6 * sway;
    const alt = mix(-14 + (((i * 0.7548776 + 0.6) % 1) - 0.5) * 44, h.alt, e) + Math.cos(t * 0.8 + i * 2.3) * 1.0 * sway;
    const q = toFrame(view, az, alt);
    if (!q) return null;
    // they part around the people at the shore
    const side = ((i * 0.618034 + 0.2) % 1) < 0.5 ? -1 : 1;
    for (const p of CROWD) { const k = io(lin(q.y, p.y - 0.30, p.y - 0.06)); const d = q.x - p.x; if (k > 0 && Math.abs(d) < 0.3) q.x += k * (side * Math.sqrt(d * d + p.r * p.r) - d) * io(lin(Math.abs(d), 0.3, 0.16)); }
    const size = mix(120 + 150 * rnd(i, 3) * rnd(i, 7), 3, Math.pow(e, 0.62));
    const free = mix(1, 0.45, io(u)); const rx = (54 * Math.sin(t * (1.25 + 0.5 * rnd(i, 8)) + i) + 10) * free; const ry = 62 * Math.sin(t * (1.0 + 0.45 * rnd(i, 9)) + i * 1.9) * free;
    const face3 = Math.cos((rx * Math.PI) / 180) * Math.cos((ry * Math.PI) / 180); const lum = mix(0.50 + 0.46 * Math.pow(face3, 1.6) + 0.12 * Math.sin((ry * Math.PI) / 180), 1.05, io(u));
    const paper = cl((size - 9) / 16);
    const lit = 1 - paper;
    const tw = 1 + 0.16 * Math.sin(t * (2.2 + rnd(i, 4)) + i * 3.1);
    const c = CELLS[i % CELLS.length];
    const star = outX(lin(t, arrive - 0.9, arrive + 0.5));
    const flash = Math.exp(-Math.max(0, t - arrive) * 2.2) * star;
    const col = i % 5 === 0 ? '#ffd9b0' : i % 3 === 0 ? '#dbeaff' : '#fff6dc';
    const r = (1.9 + 1.5 * rnd(i, 5)) * tw;
    return (
      <React.Fragment key={i}>
        {lit > 0.01 ? <div style={{ position: 'absolute', left: q.x * 1920 - 60, top: q.y * 1080 - 60, width: 120, height: 120, opacity: lit * (0.85 + 0.15 * tw), background: `radial-gradient(circle, #fff 0, ${col} ${r * 0.8}px, ${col}88 ${r * 1.5}px, ${col}22 ${r * (3.4 + 4 * flash)}px, transparent ${r * (7 + 12 * flash)}px)` }} /> : null}
        {paper > 0.01 ? <div style={{ position: 'absolute', left: q.x * 1920 - size / 2, top: q.y * 1080 - size / 2, width: size, height: size, opacity: paper, transform: `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${((rnd(i, 6) - 0.5) * 70 + 24 * Math.sin(t * 0.8 + i)).toFixed(2)}deg)` }}>
          <div style={{ position: 'absolute', inset: `${-size * 0.6}px`, background: 'radial-gradient(circle, rgba(255,214,120,.34) 0, rgba(255,200,110,.12) 38%, transparent 70%)' }} />
          <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${staticFile('day/notes.jpg')})`, backgroundSize: '400% 500%', backgroundPosition: `${((c % 4) / 3) * 100}% ${(Math.floor(c / 4) / 4) * 100}%`, filter: `brightness(${lum.toFixed(3)}) saturate(1.1)`, borderRadius: `${size * 0.02}px ${size * 0.01}px ${size * 0.16}px ${size * 0.02}px / ${size * 0.01}px ${size * 0.02}px ${size * 0.05}px ${size * 0.02}px` }} />
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(${160 + 30 * Math.sin(i)}deg, rgba(20,30,40,.0) 40%, rgba(16,26,38,${(0.34 * (1 - io(u))).toFixed(3)}) 100%)` }} />
        </div> : null}
      </React.Fragment>
    );
  });
  return (
    <AbsoluteFill style={{ background: '#040b10' }}>
      <Set3D id="lake" load={loadLake} draw={drawLake} state={s} />
      {t < FIN.names + 1 ? <AbsoluteFill style={{ opacity: 1 - io(lin(t, FIN.climb + 0.8, FIN.names + 0.6)) }}>{notes}</AbsoluteFill> : null}
      <Nama />
    </AbsoluteFill>
  );
};
/** the note-stars that come down to stand for the group */
const PICK = (() => { const c = HOME.map((h, i) => ({ i, ...h })).filter((h) => h.alt > 20).sort((p, q) => q.alt - p.alt); return NAMES.map((_, k) => c[Math.floor((k * (c.length - 1)) / 10)].i); })();
const LEAVE = (k: number) => FIN.names + k * FIN.step - 2.0;
const HX = 716; const ROW = 62; const LINE_Y = 548; const GAP = 106;
/** star k's place on screen at any moment: from the sky into the column, then the whole column turns about its middle star into a level line */
const place = (k: number, t: number): [number, number] => {
  const j = k - 5;
  const c: [number, number] = [HX, 540 + j * ROW];
  if (t < FIN.turn) {
    const a = LEAVE(k); const h = HOME[PICK[k]]; const q = toFrame(finaleView(Math.min(t, FIN.names + 0.5)), h.az, h.alt);
    const e = io(lin(t, a, a + 2.0)); const u = Math.pow(e, 0.9);
    return q && e < 1 ? [mix(q.x * 1920, c[0], u), mix(q.y * 1080, c[1], Math.pow(e, 1.12))] : c;
  }
  const e = io(lin(t, FIN.turn, FIN.line + 0.25)); const an = mix(Math.PI / 2, 0, e); const r = j * mix(ROW, GAP, e);
  return [mix(HX, 960, e) + r * Math.cos(an), mix(540, LINE_Y, e) + r * Math.sin(an)];
};
const TINT = ['#fff3e0', '#e4f0ff', '#ffffff', '#ffe6cc', '#ffffff', '#e4f0ff', '#fff3e0', '#ffffff', '#ffe6cc', '#e4f0ff', '#ffffff'];
const Nama: React.FC = () => {
  const t = useT();
  if (t < LEAVE(0)) return null;
  const level = io(lin(t, FIN.line - 0.1, FIN.line + 1.3));
  const T = Array.from({ length: 34 }, (_, i) => t - i * 0.026);
  const quiet = io(lin(t, FIN.names - 0.9, FIN.names + 1.2)); // no stray star may sit on a letter
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 260, top: 40, width: 1400, height: 1000, opacity: 0.86 * quiet, background: 'radial-gradient(closest-side, rgba(7,18,25,.96) 0, rgba(7,18,25,.92) 48%, rgba(7,18,25,.5) 74%, rgba(7,18,25,0) 100%)' }} />
      {NAMES.map((n, k) => {
        const a = FIN.names + k * FIN.step - 0.06; const z = FIN.out + k * 0.045;
        if (t < a || t > z + 0.62) return null;
        const o = arr(t, a, 1.1); const c = inX(lin(t, z, z + 0.6)); const m = o * 112 * (1 - c);
        return (
          <div key={n} style={{ position: 'absolute', left: HX + 40, top: 540 + (k - 5) * ROW - 32, width: 620, height: 64, maskImage: `linear-gradient(90deg, #000 ${(m - 12).toFixed(2)}%, transparent ${m.toFixed(2)}%)`, WebkitMaskImage: `linear-gradient(90deg, #000 ${(m - 12).toFixed(2)}%, transparent ${m.toFixed(2)}%)` }}>
            <div style={{ ...face(44, 460, -0.006), lineHeight: '64px', color: '#f7fbf7', transform: `translateX(${(-(1 - o) * 26 - c * 26).toFixed(2)}px)` }}>{n}</div>
          </div>
        );
      })}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', width: 1920, height: 1080, overflow: 'visible' }}>
        <defs>
          {['#ffffff', '#fff3e0', '#e4f0ff', '#ffe6cc'].map((c) => <radialGradient key={c} id={`b${c.slice(1)}`}><stop offset="0" stopColor="#fff" stopOpacity={1} /><stop offset="0.10" stopColor="#fff" stopOpacity={0.95} /><stop offset="0.17" stopColor={c} stopOpacity={0.42} /><stop offset="0.42" stopColor={c} stopOpacity={0.10} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>)}
          <linearGradient id="muka" x1="0" x2="1"><stop offset="0" stopColor="#e7f0ec" stopOpacity={0} /><stop offset="0.14" stopColor="#e7f0ec" stopOpacity={0.62} /><stop offset="0.86" stopColor="#e7f0ec" stopOpacity={0.62} /><stop offset="1" stopColor="#e7f0ec" stopOpacity={0} /></linearGradient>
        </defs>
        {level > 0 ? <rect x={960 - 700 * level} y={LINE_Y - 0.8} width={1400 * level} height={1.6} fill="url(#muka)" /> : null}
        {t > FIN.turn && t < FIN.line + 1.6 ? NAMES.map((_, k) => T.slice(1).map((q, i) => { if (q < FIN.turn) return null; const [x1, y1] = place(k, T[i]); const [x2, y2] = place(k, q); return Math.hypot(x1 - x2, y1 - y2) < 0.05 ? null : <line key={`${k}-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={TINT[k]} strokeWidth={2.4 * (1 - (i / 33) * 0.6)} strokeLinecap="round" opacity={0.62 * Math.pow(1 - i / 33, 1.6)} />; })) : null}
        {NAMES.map((_, k) => {
          if (t < LEAVE(k)) return null;
          const [x, y] = place(k, t); const land = FIN.names + k * FIN.step; const f = t < land ? 0 : Math.exp(-(t - land) * 2.6); const up = io(lin(t, LEAVE(k), land));
          const r = mix(16, 27, up) * (1 + 0.06 * Math.sin(t * (2.1 + k * 0.17) + k * 1.9)) * (1 + 0.9 * f);
          return <circle key={k} cx={x} cy={y} r={r} fill={`url(#b${TINT[k].slice(1)})`} />;
        })}
      </svg>
      <Judul />
    </AbsoluteFill>
  );
};
/** the title comes up through the line, letter by letter, and its picture goes down into the water below it */
const Judul: React.FC = () => {
  const t = useT();
  const ref = useRef<HTMLCanvasElement>(null);
  const on = t > FIN.title - 0.05;
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return;
    const K = 1.5; const w = 1920; const h = 520; const mid = 240; // canvas px per film px, size, height of the waterline inside the canvas
    const paint = (g: CanvasRenderingContext2D) => {
      const size = 150; const text = 'Malam Langit Semeru'; setFont(g, size, 500, -0.02); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = '#f7fbf7';
      const full = g.measureText(text).width; let done = '';
      [...text].forEach((ch, i) => { const x = w / 2 - full / 2 + g.measureText(done).width; done += ch; const k = arr(t, FIN.title + 0.034 * Math.abs(i - 9), 1.5); if (k <= 0) return; g.fillText(ch, x, mid - 62 + (1 - k) * 210); });
    };
    const up = document.createElement('canvas'); up.width = w * K; up.height = mid * K; const a = up.getContext('2d') as CanvasRenderingContext2D; a.scale(K, K); paint(a);
    c.width = w * K; c.height = h * K; const g = c.getContext('2d') as CanvasRenderingContext2D;
    g.drawImage(up, 0, 0);
    // the water: every row is the mirrored row above the line, pushed sideways by small waves that grow with depth
    const D = 190 * K; const s = t - FIN.title;
    for (let y = 0; y < D; y++) {
      const d = y / D; const sy = mid * K - 1 - y * 1.12; if (sy < 0) break;
      const wv = (Math.sin(y / (7.5 * K) - s * 2.3) * 1.5 + Math.sin(y / (3.1 * K) + s * 3.1) * 0.7 + Math.sin(y / (17 * K) - s * 1.3) * 2.2) * K * (0.25 + 1.6 * d);
      g.globalAlpha = 0.40 * Math.pow(1 - d, 1.35) * (0.86 + 0.14 * Math.sin(y / (4.2 * K) - s * 2.7));
      g.drawImage(up, 0, sy, w * K, 1, wv, mid * K + 2 + y, w * K, 1);
    }
  }, [t]);
  if (!on) return null;
  const soft = 0;
  return (
    <AbsoluteFill style={{ opacity: 1 - soft }}>
      <canvas ref={ref} style={{ position: 'absolute', left: 0, top: LINE_Y - 240, width: 1920, height: 520 }} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 786, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <Line text="Kelompok 9" at={FIN.group} size={46} weight={500} color="#f7fbf7" />
        <Line text="Astronomi dan Lingkungan, Astrowisata" at={FIN.course} size={34} weight={430} color="#c9d8d6" step={0.07} />
      </div>
    </AbsoluteFill>
  );
};
/** one note passes right in front of the lens and hides the change of place */
export const Wipe: React.FC = () => {
  const t = useT();
  const k = (t - A) / 0.36;
  if (k <= -1 || k >= 1) return null;
  const y = -k * 1420 - 40 * k * k;
  const [u0, , , v1] = noteUV(1);
  return (<div style={{ position: 'absolute', left: 960 - 1300, top: 540 - 1000 + y * 1.36, width: 2600, height: 2000, transform: `rotate(${(-6 + 9 * k).toFixed(2)}deg)`, filter: 'blur(5px)', overflow: 'hidden', borderRadius: '0 0 160px 0 / 0 0 40px 0' }}>
    <div style={{ position: 'absolute', left: 0, top: -120, width: 2600, height: 2600, backgroundImage: `url(${staticFile('day/notes.jpg')})`, backgroundSize: '400% 500%', backgroundPosition: `${(Math.round(u0 * 4) / 3) * 100}% ${(Math.round((1 - v1) * 5) / 4) * 100}%` }} />
    <div style={{ position: 'absolute', inset: 0, mixBlendMode: 'multiply', background: `linear-gradient(${172 + 8 * k}deg, #8f8a7c 0%, #e9e2cc 32%, #cfc7b2 66%, #6f6a5e 100%)` }} />
  </div>);
};
void st;
