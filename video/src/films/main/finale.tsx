// The end: the notes rise over the lake and become stars; the sky, washed out by the city, gets dark again. Then the title.
import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { CUT } from './cuts';
import { RISE } from './gl/daysets';
import { finaleLake, finaleView, noteUV, T_TITLE } from './gl/finalelake';
import { Set3D } from './gl/engine';
import { CAMP_CAM, drawLake, type LakeState, loadLake } from './gl/lake';
import { toFrame, type View } from './gl/sky';
import { INK, Line, useT } from './night';
import { cl, en, io, lin, mix, outX, path, st, wd } from './time';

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
    if (az > 54 && az < 107 && alt > 17.6 && alt < 25.6) continue; // the title's place
    out.push({ az, alt });
  }
  return out;
})();
export const NAMES = ['Putu Agustya Dharma', 'Mohamad Dimas Raditya', 'Novri Yani Safitri', 'Syifa Alya Putri', 'Deswita Amanda Putri', 'Nurul Na’im Natifah', 'Marsya Gadi Priyatna', 'Rajendra Aryasuta', 'Irene Wardhani Ichsan', 'M Khalfani Shaquille Indrajaya'];

export const Finale: React.FC = () => {
  const t = useT();
  if (t < A - 1e-4) return null;
  const view: View = finaleView(t);
  const s: LakeState = finaleLake(t);
  // where the two hikers and the photographer are in the frame
  const CROWD = [{ x: -10.5, z: -0.65, r: 0.10 }, { x: -8.2, z: 3.1, r: 0.055 }].flatMap((c) => { const [px, , pz] = view.pos as [number, number, number]; const dx = c.x - px; const dz = c.z - pz; const q = toFrame(view, (Math.atan2(dx, -dz) * 180) / Math.PI, (Math.atan2(-1.7, Math.hypot(dx, dz)) * 180) / Math.PI); return q ? [{ x: q.x, y: q.y, r: c.r }] : []; });
  const notes = HOME.map((h, i) => {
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
  const g = T_TITLE + 1.0;
  return (
    <AbsoluteFill style={{ background: '#040b10' }}>
      <Set3D id="lake" load={loadLake} draw={drawLake} state={s} />
      <AbsoluteFill style={{ opacity: 1 }}>{notes}</AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 786, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Line text="Kelompok 9" at={g} size={54} />
        <div style={{ height: 20 }} />
        {[NAMES.slice(0, 4), NAMES.slice(4, 7), NAMES.slice(7)].map((row, r) => <div key={r} style={{ display: 'flex', justifyContent: 'center', gap: 52, marginBottom: 10 }}>{row.map((n, i) => <Line key={n} text={n} at={g + 0.35 + r * 0.16 + i * 0.07} size={35} weight={450} track={0} step={0.03} color={INK.star} />)}</div>)}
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
