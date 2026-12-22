// Part two, the preparation and the day itself.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Set3D } from './gl/engine';
import { CUT } from './cuts';
import { DAY, type DayState, drawDay, loadDay, PORTAL, YEAR } from './gl/daysets';
import { face, INK, useT } from './night';
import { arr, cl, io, leave, lin, wd } from './time';

/** sub-renders per frame: few while working, many in the final */
export const SAMPLES = Number(process.env.REMOTION_SAMPLES ?? 12);

/** the site, once its screen fills the picture: one slide of the year from 2012 to 2045 */
const Tahun: React.FC = () => {
  const t = useT();
  const a = DAY.open + 1.35;
  const b = DAY.deal - 1.78;
  if (t < a || t > b + 0.5 || PORTAL(t) < 0.5) return null;
  const k = arr(t, a, 1.1);
  const o = io(lin(t, b, b + 0.42));
  const yr = YEAR(t);
  const p = cl((yr - 2012) / 33);
  const x0 = 250;
  const x1 = 1670;
  const x = x0 + (x1 - x0) * p;
  const touch = io(lin(t, wd('s12', 'untuk') - 0.55, wd('s12', 'untuk') - 0.1)) * (1 - io(lin(t, wd('s12', '2045') + 0.35, wd('s12', '2045') + 0.8)));
  const y = 918;
  return (
    <AbsoluteFill style={{ opacity: cl(k * 1.4) * (1 - o), transform: `translateY(${(1 - k) * 46 + o * 120}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: -50, height: 470, background: 'linear-gradient(rgba(4,11,16,0), rgba(4,11,16,.62))' }} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <line x1={x0} x2={x1} y1={y} y2={y} stroke={INK.star} strokeOpacity={0.3} strokeWidth={6} strokeLinecap="round" />
        <line x1={x0} x2={x} y1={y} y2={y} stroke={INK.lamp} strokeWidth={6} strokeLinecap="round" />
        <circle cx={x} cy={y} r={20 + 30 * touch} fill={INK.star} opacity={0.2} />
        <circle cx={x} cy={y} r={20 + 2 * touch} fill="#f7fbf7" />
      </svg>
      <div style={{ position: 'absolute', left: x - 300, top: y - 232, width: 600, textAlign: 'center', ...face(168, 520, 0), color: '#f7fbf7', fontVariantNumeric: 'tabular-nums' }}>{Math.round(yr)}</div>
      {[2012, 2045].map((v, i) => <div key={v} style={{ position: 'absolute', left: (i ? x1 : x0) - 100, top: y + 34, width: 200, textAlign: 'center', ...face(40, 450, 0), color: INK.star, opacity: 0.85 * io(lin(i ? 1 - p : p, 0.04, 0.13)) }}>{v}</div>)}
    </AbsoluteFill>
  );
};

export const DayPart: React.FC = () => {
  const t = useT();
  const e = 1e-4;
  const shot: DayState['shot'] | null = t < DAY.paper ? null : t < DAY.table ? 'pages' : t < DAY.show ? 'table' : t >= CUT.game - e && t < CUT.runding - e ? 'game' : t >= CUT.cetak - e && t < CUT.tunjuk - e ? 'cetak' : t >= CUT.notes - e && t < CUT.makro - e ? 'notes' : t >= CUT.makro - e && t < CUT.tim - e ? 'makro' : t >= CUT.naik - e && t < CUT.langit - e ? 'naik' : null;
  return <AbsoluteFill>{shot ? <Set3D id="day" load={loadDay} draw={drawDay} state={{ shot, t: Number(t.toFixed(4)), n: SAMPLES }} /> : null}<Tahun /></AbsoluteFill>;
};
