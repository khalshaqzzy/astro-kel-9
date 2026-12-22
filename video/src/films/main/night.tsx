// Part one, the study: city -> lake -> all-sky -> map -> 2035 -> the score -> zones -> one night at the lake -> dawn.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Set3D } from './gl/engine';
import { TORCH, CAMP_CAM, drawLake, type LakeState, loadLake } from './gl/lake';
import { type CityState, drawCity, loadCity } from './gl/city';
import { drawMap, EXAG, loadMap, mapPoint, type MapState, type MapView, PLACES } from './gl/map';
import { CITIES, toFrame, type View } from './gl/sky';
import { horizon, LINKS, scorpius } from './gl/scorpius';
import { FACE } from './gl/boards';
import { SCORE_PX, SCORE_T } from './gl/score';
import { arr, cl, en, FPS, io, leave, lin, mix, move, outX, path, pathLog, st, wd } from './time';

export const INK = { night: '#0a1a22', paper: '#e8ece3', ink: '#1c2a22', star: '#e7f0ec', sky: '#7cc3dd', lamp: '#f0a456', petal: '#e68c74', moss: '#a9cc6c', note: '#f3e27c' };
export const useT = () => useCurrentFrame() / FPS;
export const face = (size: number, weight = 500, track = -0.012): React.CSSProperties => ({ fontFamily: FACE, fontSize: size, fontWeight: weight, letterSpacing: `${track}em`, fontStretch: '88%', lineHeight: 1.08, whiteSpace: 'nowrap' });

/** A line of text that rises word by word from behind its own baseline and leaves the same way. */
export const Line: React.FC<{ text: string; at: number; out?: number; size?: number; color?: string; weight?: number; step?: number; style?: React.CSSProperties; track?: number }> = ({ text, at, out = 1e9, size = 56, color = INK.star, weight = 500, step = 0.055, style, track }) => {
  const t = useT();
  if (t < at - 0.02 || t > out + 0.9) return null;
  return (
    <div style={{ ...face(size, weight, track), color, display: 'flex', ...style }}>
      {text.split(' ').map((w, i, a) => {
        const k = arr(t, at + i * step, 1.15);
        const o = leave(t, out + i * 0.02, 0.45);
        return (
          <span key={i} style={{ display: 'inline-block', overflow: 'hidden', padding: '0.12em 0.04em 0.24em', margin: '-0.12em -0.04em -0.24em' }}>
            <span style={{ display: 'inline-block', transform: `translateY(${(1 - k) * 118 - o * 118}%)`, whiteSpace: 'pre' }}>{w}{i < a.length - 1 ? ' ' : ''}</span>
          </span>
        );
      })}
    </div>
  );
};

/* ---------------------------------------------------------------- timing of the part */
const tCut = st('s02') - 0.12; // city -> lake, same sky
const tTitle = en('s02') + 0.05;
const tUp = st('s04') - 0.9; // the camera starts to tilt to the zenith
const tMapIn = wd('s04', 'sebagai') - 0.5;
const tBack = st('s05') - 0.75;
const tFlip2 = wd('s05', 'cakrawalanya') + 2.55;
const tDive = en('s05') + 0.5;
const tChart = st('s06') - 0.35; // map -> lake
const tCross = wd('s06', '2035') + 0.35;
const tScore = st('s07') - 0.75;
const tZone = st('s08') - 0.55;
const tCore = wd('s08', 'cukup') - 0.04; // map -> camp
const tLook = st('s08b') + 0.05; // the camera looks up from the camp
const tMirror = wd('s08b', 'memantul') - 0.22; // galactic centre -> the lake as a mirror
const tGuide = st('s08c') - 0.5; // the mirror -> the constellation, in one move
const tPack = wd('s08c', 'paket') - 0.1;
export const tPaper = st('s09') - 0.62; // dawn has turned to paper

const LST0 = 14.55;
/** sidereal time; the sky turns faster while the second question ("until when?") is on screen */
const lst = (t: number) => LST0 + t * 0.0045 + 0.42 * io(lin(t, st('s03') - 0.6, tUp + 2.4));

/* ---------------------------------------------------------------- opening */
const Opening: React.FC = () => {
  const t = useT();
  if (t >= tCut) return null;
  const on = path(t, [[1.6, 0], [wd('s01', 'tidak'), 0.42], [wd('s01', 'terang'), 0.86], [tCut, 1]]);
  const dome = pathLog(t + 0.0001, [[0, 0.0008], [1.8, 0.0014], [wd('s01', 'melihat'), 0.030], [wd('s01', 'langit'), 0.105], [tCut, 0.30]]);
  const view: View = { az: 90, alt: path(t, [[-1.5, 33], [4.2, 23.5], [tCut + 1.5, 18.6]]), fov: path(t, [[-1, 50], [tCut + 2, 45]]), pos: [path(t, [[-2, -26], [tCut + 2, 34]]), 62, 0] };
  const s: CityState = {
    sky: { lst: lst(t), t, glow: 0.12, mw: path(t, [[2.4, 1.12], [wd('s01', 'melihat'), 0.62], [wd('s01', 'langit') + 0.4, 0.13], [tCut - 0.7, 0.012]]), lim: path(t, [[1.5, 6.7], [wd('s01', 'melihat'), 4.2], [tCut - 1, 0.9]]), exposure: pathLog(t, [[0, 2.35], [3, 2.3], [wd('s01', 'langit'), 1.55], [tCut, 0.98]]) },
    view, on, dome, black: 1 - outX(lin(t, -0.25, 1.1)),
    boards: [{ id: 'line', az: 88.5, alt: 32, wide: 60, px: [1560, 330], op: 1 - 0.97 * io(lin(t, wd('s01', 'tidak') + 0.3, tCut - 0.9)), gain: 0.42, p: { t: Math.min(4, t + 0.05), text: 'Bima Sakti', step: 0.16 } },
      { id: 'line', az: 88.5, alt: 24.2 - 5 * leave(t, wd('s01', 'tidak') - 0.45, 0.45), wide: 46, px: [1260, 150], op: t > wd('s01', 'lebih') - 0.1 && t < wd('s01', 'tidak') + 0.2 ? 1 - lin(t, wd('s01', 'tidak') - 0.3, wd('s01', 'tidak') + 0.05) : 0, gain: 0.40, p: { t: cl(t - wd('s01', 'lebih') + 0.1, 0, 3), text: 'Lebih dari sepertiga penduduk dunia' } },
      { id: 'line', az: 88.5, alt: 24.2, wide: 46, px: [1260, 150], op: t > wd('s01', 'tidak') ? 1 : 0, gain: 0.40, p: { t: cl(t - wd('s01', 'tidak'), 0, 3), text: 'tidak lagi bisa melihatnya' } }],
  };
  return <Set3D id="city" load={loadCity} draw={drawCity} state={s} />;
};

/* ---------------------------------------------------------------- lake: arrival, title, questions, zenith */
const lakeView = (t: number): View => {
  const k = io(lin(t, tUp, tMapIn - 0.35));
  const alt0 = path(t, [[tCut - 2, 19.4], [wd('s02', 'danau') + 0.6, 6.4], [tTitle + 1, 5.2], [tUp + 0.6, 6.4]]);
  const fov0 = path(t, [[tCut - 2, 45], [tTitle - 1, 50], [tUp, 45]]);
  const a = Math.exp(mix(0, Math.log(0.02), Math.pow(k, 0.72)));
  // low over the water, then back over the heads of the people at the camp
  const b0 = st('s03') - 1.5;
  const b = io(lin(t, b0, b0 + 4.6));
  const pos: [number, number, number] = [mix(path(t, [[tCut, 1], [b0 + 4, 13]]), CAMP_CAM[0] + 0.8 - 0.8 * lin(t, b0 + 2, tUp + 2), b), mix(2.1, CAMP_CAM[1], io(lin(t, b0, b0 + 2.9))), 0];
  return { az: path(t, [[tCut - 2, 90.5], [tTitle, 82.5], [tUp, 81.5]]), alt: mix(alt0, 90, io(lin(t, tUp, tMapIn - 0.7))), fov: mix(fov0, 198, k), a, roll: 0, pos };
};
/** the group's name over the empty middle of the all-sky image */
const Kel9: React.FC = () => <div style={{ position: 'absolute', left: 0, right: 0, top: 480, display: 'flex', justifyContent: 'center' }}><Line text="Kelompok 9" at={Math.max(wd('s04', 'kelompok') - 0.1, tUp + 2.1)} out={tMapIn - 0.45} size={104} track={-0.015} /></div>;
const Lake: React.FC = () => {
  const t = useT();
  if (t < tCut || t >= tMapIn - 0.35) return null;
  const q1 = wd('s03', 'layak') - 0.35;
  const q2 = wd('s03', 'sampai') - 0.15;
  const v = lakeView(t);
  const wake = 1 - outX(lin(t, tCut, tCut + 1.6));
  const fall = (o: number) => leave(t, o, 0.75);
  const drop = (o: number) => 17 * fall(o);
  const bd: LakeState['boards'] = [
    { id: 'title', az: 82.4, alt: 17.3 - drop(st('s03') - 0.15), wide: 38.5, px: [1560, 340], op: t > tTitle && t < st('s03') + 0.75 ? 1 : 0, gain: 0.36, p: { t: cl(t - tTitle, 0, 3.2) } },
    { id: 'line', az: 82.6, alt: 18.4 - drop(q2 - 0.55), wide: 43.5, px: [1700, 260], op: t > q1 && t < q2 + 0.3 ? 1 : 0, gain: 0.34, p: { t: cl(t - q1, 0, 3), text: 'Layak jadi tujuan astrowisata?' } },
    { id: 'line', az: 82.6, alt: 18.4, wide: 43.5, px: [1700, 260], op: t > q2 ? 1 - lin(t, tUp + 0.9, tUp + 1.5) : 0, gain: 0.34, p: { t: cl(t - q2, 0, 3), text: 'Sampai kapan langitnya gelap?' } },
    { id: 'line', az: 79.5, alt: 13.8 - drop(tTitle - 0.75), wide: 30, px: [1100, 200], op: t > wd('s02', 'ranu') && t < tTitle + 0.05 ? 1 : 0, gain: 0.34, p: { t: cl(t - wd('s02', 'ranu'), 0, 3), text: 'Ranu Kumbolo' } },
  ];
  const s: LakeState = { sky: { lst: lst(t), t, glow: 0.34, mw: 1.0, lim: 6.6, exposure: 2.15 * (1 - 0.35 * wake) }, view: v, mist: 0.35, wind: 0.8, land: 1.9, boards: bd, disc: io(lin(t, tUp + 0.8, tMapIn - 0.5)) };
  return <><Set3D id="lake" load={loadLake} draw={drawLake} state={s} /><Kel9 /></>;
};

/* ---------------------------------------------------------------- the disc of sky travels onto the map */
const LAKE_H = 2.461 * EXAG; // the lake's height on the relief
const DISC_R = 0.93 * 540; // radius in px of the all-sky image at full size
const mapView = (t: number): MapView => {
  const kx = [[tMapIn - 0.6, 0], [wd('s04', 'taman') + 0.1, 405], [wd('s04', 'garis') + 1.2, 412], [tBack + 1.4, 0]] as [number, number][];
  const orbit = path(t, [[tFlip2 - 0.8, 0], [tDive + 0.6, 26]]);
  return {
    x: path(t, kx), z: path(t, [[tMapIn, 0], [wd('s04', 'taman'), 34], [tBack, 34], [tBack + 1.4, 0], [tFlip2, 0], [tFlip2 + 2.4, -7], [tDive + 1, 0]]),
    dist: pathLog(t, [[tMapIn - 0.6, 620], [wd('s04', 'taman'), 1230], [tBack - 0.1, 1200], [tBack + 1.5, 210], [tFlip2 + 0.3, 190], [tDive - 0.2, 148], [tDive + 1.15, 15]]),
    tilt: path(t, [[tMapIn, 8], [wd('s04', 'taman'), 26], [tBack, 26], [tBack + 1.4, 0], [tFlip2 - 0.2, 4], [tFlip2 + 2.2, 50], [tDive, 54], [tDive + 1.1, 20]]), rot: -8 * lin(t, tFlip2, tFlip2 + 0.01) * 0 + orbit - 10 * move(t, tFlip2, tFlip2 + 2), fov: 34,
  };
};
/** all-sky image as an object: position, scale, flip */
const disc = (t: number) => {
  const v = mapView(t);
  const p = mapPoint(v, [0, 0], LAKE_H);
  const a = io(lin(t, tMapIn - 0.35, tMapIn + 1.35)); // shrinks onto the map
  const b = io(lin(t, tBack - 0.1, tBack + 1.35)); // grows back
  const c = io(lin(t, tFlip2 - 0.1, tFlip2 + 1.5)); // lands for good
  const small = 0.032;
  const land = Math.max(a - b, c);
  const scale = Math.exp(mix(0, Math.log(small), land));
  return { x: mix(960, p.x, land), y: mix(540, p.y, land), scale, flip: 180 * land, land, op: 1 - 0 * land };
};
const Marker: React.FC<{ x: number; y: number; at: number; out: number; color: string; r?: number }> = ({ x, y, at, out, color, r = 9 }) => {
  const t = useT();
  const k = arr(t, at, 0.9) * (1 - leave(t, out, 0.4));
  if (k <= 0) return null;
  const p = ((t - at) % 2.4) / 2.4;
  return (<g transform={`translate(${x} ${y})`}><circle r={r * k} fill={color} /><circle r={r + 40 * outX(p)} fill="none" stroke={color} strokeWidth={2} opacity={k * (1 - p) * 0.8} /></g>);
};
const Tag: React.FC<{ x: number; y: number; at: number; out: number; title: string; sub?: string; dx?: number; dy?: number; anchor?: 'start' | 'middle' | 'end'; size?: number; color?: string }> = ({ x, y, at, out, title, sub, dx = 0, dy = -34, anchor = 'middle', size = 34, color = INK.star }) => {
  const t = useT();
  const k = arr(t, at, 1.1);
  const o = leave(t, out, 0.4);
  if (t < at || o >= 1) return null;
  const id = `c${title.replace(/\W/g, '')}`;
  const w = 700;
  const bx = anchor === 'middle' ? x + dx - w / 2 : anchor === 'end' ? x + dx - w : x + dx;
  return (
    <g style={{ fontFamily: FACE, fontStretch: '88%' }} textAnchor={anchor}>
      <clipPath id={id}><rect x={bx - 10} y={y + dy - size * 1.1} width={w + 20} height={size * (sub ? 2.5 : 1.45)} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <text x={x + dx} y={y + dy + (1 - k + o) * size * 2.6} fontSize={size} fontWeight={520} letterSpacing="-0.006em" fill={color} stroke="#06131a" strokeOpacity={0.62} strokeWidth={size * 0.2} strokeLinejoin="round" paintOrder="stroke">{title}</text>
        {sub ? <text x={x + dx} y={y + dy + size * 1.02 + (1 - arr(t, at + 0.1, 1.1) + o) * size * 2.6} fontSize={size * 0.74} fontWeight={440} letterSpacing="0" fill={color} stroke="#06131a" strokeOpacity={0.62} strokeWidth={size * 0.16} strokeLinejoin="round" paintOrder="stroke">{sub}</text> : null}
      </g>
    </g>
  );
};
/** a thin line from a point on the map to its label */
const Lead: React.FC<{ x: number; y: number; dx: number; dy: number; at: number; out: number; color: string }> = ({ x, y, dx, dy, at, out, color }) => {
  const t = useT();
  const k = arr(t, at, 0.9);
  const o = leave(t, out, 0.3);
  return t < at || o >= 1 ? null : <line x1={x + dx * o} y1={y + dy * o} x2={x + dx * k} y2={y + dy * k} stroke={color} strokeWidth={2.5} strokeLinecap="round" />;
};
const LIT: Record<string, number> = { Malang: wd('s05', 'malang'), Batu: wd('s05', 'batu'), Pasuruan: wd('s05', 'pasuruan'), Probolinggo: wd('s05', 'probolinggo'), Lumajang: wd('s05', 'lumajang') };
const CityOrder = ['Malang', 'Batu', 'Pasuruan', 'Probolinggo', 'Lumajang'] as const;

const MapPart: React.FC = () => {
  const t = useT();
  if (t < tMapIn - 0.35 || t >= tChart) return null;
  const v = mapView(t);
  const far = io(lin(t, tBack + 0.35, tBack + 1.6)) - io(lin(t, tFlip2 - 0.1, tFlip2 + 1.3)); // the map steps back behind the sky image
  const lights = io(lin(t, tMapIn - 0.35, tMapIn + 1.5)) * (1 - 0.80 * far);
  const m: MapState = {
    t, view: v, lights, relief: mix(0.45, 1, lights), exposure: 2.05,
    hot: CityOrder.map((c) => arr(t, LIT[c] - 0.15, 1.2) * 0.8), arc: CityOrder.map((c) => (t > LIT[c] + 0.12 ? io(lin(t, LIT[c] + 0.12, LIT[c] + 1.45)) * 1.02 : 0)), arcOut: 0,
    black: io(lin(t, tDive + 0.55, tDive + 0.95)) * 0.9,
  };
  const d = disc(t);
  // the sky image: zenith dark, then the glowing rim, city by city
  const rim = wd('s05', 'cakrawalanya');
  const hot = [2, 3, 4, 0, 1].map((o, i) => { void o; const a = rim + 0.25 + [3, 4, 0, 1, 2][i] * 0.26; return arr(t, a, 1.0) * 0.9; });
  const glow = path(t, [[tMapIn, 0.34], [st('s05'), 0.4], [rim - 0.2, 0.45], [rim + 1.4, 1.05]]);
  const v0 = lakeView(tMapIn - 0.35);
  const turn = io(lin(t, tMapIn - 0.35, tMapIn + 1.3));
  const view: View = { az: mix(v0.az, 90, turn), alt: 90, fov: 198, a: 0.02, pos: v0.pos, roll: -90 * turn };
  const ls: LakeState = { sky: { lst: lst(t) + 1.2 * io(lin(t, tBack, tBack + 3)), t, glow, mw: 1.05, lim: 6.4, exposure: 2.05, hot }, view, mist: 0, disc: 1, land: 1.5 };
  const px = Math.max(0.2, Math.min(1, d.scale * 1.15));
  const q = (n: keyof typeof PLACES, h = 0.3) => mapPoint(v, PLACES[n], h * EXAG);
  const rut = q('Ruteng', 0);
  const rk = mapPoint(v, [0, 0], LAKE_H);
  const tz = wd('s05', 'langit') - 0.15;
  const sayR = wd('s04', 'ruteng') - 0.55;
  const lineK = io(lin(t, wd('s04', 'taman') - 0.3, wd('s04', 'ruteng') + 0.5));
  const lineO = leave(t, tBack - 0.25, 0.5);
  const ln = (x: number) => mapPoint(v, [x, 0], 0);
  const xs = Array.from({ length: 60 }, (_, i) => -60 + (i / 59) * 1000 * lineK).map(ln);
  const big = 1 - d.land;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={far > 0.004 ? { filter: `blur(${(far * 9).toFixed(2)}px) brightness(${(1 - 0.3 * far).toFixed(3)})`, transform: `scale(${1 + 0.02 * far})` } : undefined}><Set3D id="map" load={loadMap} draw={drawMap} state={m} /></AbsoluteFill>
      {t < tMapIn + 0.8 ? <AbsoluteFill style={{ background: '#040b10', opacity: 1 - io(lin(t, tMapIn - 0.35, tMapIn + 0.75)) }} /> : null}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: 1920, height: 1080 }}>
        {t < tBack + 0.6 && lineK > 0.01 ? <g opacity={1 - lineO}>
          <polyline points={xs.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} fill="none" stroke={INK.sky} strokeWidth={2.5} strokeDasharray="2 12" strokeLinecap="round" />
          <Marker x={rut.x} y={rut.y} at={sayR + 0.2} out={tBack - 0.3} color={INK.star} />
          <Tag x={rut.x} y={rut.y} at={sayR + 0.25} out={tBack - 0.3} title="Ruteng, Flores" sub="8,61° LS" dx={40} dy={74} anchor="end" size={48} />
          <Tag x={rk.x} y={rk.y} at={tMapIn + 1.0} out={tBack - 0.3} title="Ranu Kumbolo" sub="8,05° LS" dy={86} size={48} />
          <Tag x={ln(620).x} y={ln(620).y} at={wd('s04', 'garis') - 0.1} out={tBack - 0.3} title="Garis lintang hampir sama" dy={-34} size={42} color={INK.sky} />
        </g> : null}
        {t > tFlip2 ? CityOrder.map((c) => { const p = q(c); const o: Record<string, [number, number, 'start' | 'middle' | 'end']> = { Malang: [-26, 40, 'end'], Batu: [-26, -14, 'end'], Pasuruan: [0, -78, 'middle'], Probolinggo: [26, -66, 'start'], Lumajang: [34, 10, 'start'] }; return <Tag key={c} x={p.x} y={p.y} at={LIT[c] - (c === 'Lumajang' ? 0.4 : 0.15)} out={tDive - 0.1} title={c} dx={o[c][0]} dy={o[c][1]} anchor={o[c][2]} size={46} />; }) : null}
        {t > tFlip2 + 0.8 ? <Tag x={rk.x} y={rk.y} at={tFlip2 + 1.25} out={tDive - 0.1} title="Ranu Kumbolo" dy={100} size={42} color={INK.sky} /> : null}
      </svg>
      <div style={{ position: 'absolute', left: d.x - 960, top: d.y - 540, width: 1920, height: 1080, transform: `perspective(2600px) scale(${d.scale}) rotateY(${d.flip}deg)`, opacity: t > tDive - 0.1 ? 1 - lin(t, tDive - 0.1, tDive + 0.35) : 1 }}>
        <Set3D id="lake" load={loadLake} draw={drawLake} state={ls} ss={px} />
      </div>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: 1920, height: 1080 }}>
        {t > tz && big > 0.02 ? <g>
          <circle cx={960} cy={540} r={150 * arr(t, tz, 1.4) * (1 + 0.6 * d.land)} fill="none" stroke={INK.sky} strokeWidth={3} opacity={(1 - io(lin(t, tFlip2 - 0.3, tFlip2 + 0.2)))} strokeDasharray="3 13" strokeLinecap="round" transform={`rotate(${t * 4} 960 540)`} />
          <Tag x={960} y={540} at={tz + 0.25} out={tFlip2 - 0.35} title="Tepat di atas kepala" sub="Bortle 4, masih gelap" dy={0} size={46} />
          {CITIES.map((c, i) => { const a = (c.az * Math.PI) / 180; const r0 = DISC_R + 26; const k = hot[i]; if (k <= 0.01) return null; const w = c.w * 0.95 * k; const pt = (az: number, r: number) => { const q2 = (az * Math.PI) / 180; return `${960 - Math.sin(q2) * r},${540 - Math.cos(q2) * r}`; }; void a; return <path key={c.name} d={`M ${pt(c.az - w, r0)} A ${r0} ${r0} 0 0 0 ${pt(c.az + w, r0)}`} fill="none" stroke={INK.lamp} strokeWidth={7} strokeLinecap="round" opacity={0.9 * k * (1 - io(lin(t, tFlip2 - 0.4, tFlip2)))} />; })}
        </g> : null}
      </svg>
      {t < tMapIn + 0.6 ? <Kel9 /> : null}
      {t > tz ? <AbsoluteFill style={{ opacity: 1 }}>
        <div style={{ position: 'absolute', left: 1500, top: 492, opacity: 1 - lin(t, tFlip2 - 0.3, tFlip2) }}><Line text="Cakrawala" at={rim - 0.1} out={tFlip2 - 0.45} size={50} /><div style={{ height: 6 }} /><Line text="terang hampir" at={rim + 0.35} out={tFlip2 - 0.42} size={37} weight={430} color={INK.lamp} /><Line text="di semua arah" at={rim + 0.55} out={tFlip2 - 0.4} size={37} weight={430} color={INK.lamp} /></div>
      </AbsoluteFill> : null}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 2035, the score, the guide, the night */
const Night: React.FC = () => {
  const t = useT();
  const a = t >= tChart && t < tZone;
  if (!a && !(t >= tGuide && t < tPaper)) return null;
  if (a) {
    const yr = path(t, [[wd('s06', 'cahaya') - 0.1, 2012], [wd('s06', 'tahun') + 0.15, 2025], [wd('s06', 'tren'), 2025.6], [tCross, 2034.57], [tCross + 0.75, 2035.2], [en('s06') + 0.35, 2045]]);
    const B = 108 * Math.pow(1.0492, yr - 2025);
    const back = io(lin(t, tScore - 0.3, tScore + 1.9));
    const glow = mix(0.32 * Math.pow(B / 57.8, 1.65), 0.40, back);
    const land = io(lin(t, tChart - 0.6, tChart + 1.9));
    const ho = move(t, SCORE_T.hold - 0.35, SCORE_T.hold + 2.1);
    const up = move(t, SCORE_T.sky - 0.45, SCORE_T.sky + 1.35);
    const re = io(lin(t, SCORE_T.re, SCORE_T.re + 1.7)); // the whole scale again
    const view: View = {
      az: path(t, [[tChart, 85.5], [tCross, 87.5], [tScore, 88]]) - 7.4 * ho + 11.2 * up - 2.6 * re,
      alt: mix(52, path(t, [[tChart, 12.5], [tScore, 11.4], [tScore + 2.4, 14.6], [SCORE_T.hold, 14.9]]), land) + 5.0 * ho + 0.6 * up - 1.6 * re,
      fov: path(t, [[tChart, 50], [tChart + 2, 45], [tScore, 42.5], [tScore + 2.4, 45], [SCORE_T.hold, 44]]) - 12.5 * ho + 1.6 * up + (5.6 - 0.9 * lin(t, SCORE_T.up, tZone + 1)) * re, pos: [path(t, [[tChart, 0], [tZone, 5]]), 2.2, 0],
    };
    const s: LakeState = {
      sky: { lst: lst(t) + 0.1, t, glow, mw: mix(path(t, [[tChart, 1], [wd('s06', 'tren'), 0.95], [tScore, 0.62]]), 0.42, back), lim: mix(6.5 - 1.5 * lin(yr, 2020, 2045), 5.4, back), exposure: mix(2.1 / Math.pow(1 + glow * 0.16, 0.9), 1.85, back) },
      view, mist: 0.4, wind: 0.8, land: 1.7,
      boards: [{ id: 'chart', az: 88, alt: 20.4, wide: 58, px: [2000, 860], op: 1, gain: 0.44, p: { y: +yr.toFixed(3), n: +arr(t, st('s06') + 0.1, 1.8).toFixed(4), lab: +(arr(t, wd('s06', 'buatan') - 0.1, 0.8) * cl((yr - 2016) / 1.4)).toFixed(3), grow: +arr(t, wd('s06', '5') - 0.35, 1).toFixed(3), x: +Math.max(0, t - tCross).toFixed(3), out: +io(lin(t, tScore - 0.35, tScore + 0.35)).toFixed(3) } },
        { id: 'score', az: 86.3, alt: 24, wide: 66, px: SCORE_PX, op: t > SCORE_T.in - 1.2 ? 1 : 0, gain: 1.24, p: { t: +t.toFixed(4) } }],
    };
    return <Set3D id="lake" load={loadLake} draw={drawLake} state={s} />;
  }
  // one evening, one night, one morning
  const W2 = (w: string, n = 0) => wd('s08c', w, n);
  const sun = path(t, [[tGuide, -30], [tPack - 0.1, -30], [W2('malam', 1) - 0.4, -17], [en('s08c') - 0.05, -9.5], [tPaper + 0.1, -3.4]]);
  const rise = io(lin(t, tGuide, tGuide + 2.1));
  const m0 = mirrorView(t);
  const view: View = { az: mix(m0.az, path(t, [[tGuide, 112], [tPack, 110], [en('s08c') + 0.3, 82]]), rise), alt: mix(m0.alt, path(t, [[tGuide, 49], [tPack - 0.1, 47], [en('s08c') - 0.4, 7.6], [tPaper + 0.4, 5.6]]), rise), fov: mix(m0.fov, path(t, [[tGuide, 56], [tPack, 54], [en('s08c'), 47], [tPaper + 0.4, 45]]), rise),
    pos: t < tGuide + 1.75 ? m0.pos : [path(t, [[tGuide, CAMP_CAM[0] - 0.9], [tPaper, CAMP_CAM[0] + 0.1]]), CAMP_CAM[1], 0] };
  const s: LakeState = {
    sky: { lst: path(t, [[tGuide, 14.4], [tPack, 14.55], [en('s08c') + 0.4, 18.6]]), t, glow: 0.25, mw: 1.0, lim: 6.6, sun, exposure: pathLog(t, [[tGuide, 2.1], [W2('malam', 1), 2.0], [en('s08c') - 0.05, 1.35], [tPaper - 0.6, 1.0], [tPaper + 0.6, 0.94]]) },
    view, mist: path(t, [[tPack, 0.3], [en('s08c'), 0.95]]), land: mix(1.8, 1, lin(sun, -18, -4)), wind: mix(0.12, 0.8, rise), lamp: 0, red: 1 - io(lin(sun, -14, -6)),
  };
  // the guide's line: Scorpius drawn over its real stars
  const P = scorpius(view, s.sky.lst);
  const gone = io(lin(t, W2('paket') - 0.1, W2('paket') + 0.7));
  const g0 = W2('mengajak') - 0.05;
  return (
    <AbsoluteFill>
      <Set3D id="lake" load={loadLake} draw={drawLake} state={s} />
      <Torch view={view} k={s.red ?? 0} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', width: 1920, height: 1080 }} opacity={1 - gone}>
        {LINKS.map(([i, j], n) => { const k = io(lin(t, g0 + n * 0.085, g0 + 0.5 + n * 0.085)); return k > 0 ? <line key={n} x1={P[i].x} y1={P[i].y} x2={mix(P[i].x, P[j].x, k)} y2={mix(P[i].y, P[j].y, k)} stroke={INK.star} strokeWidth={2.4} strokeLinecap="round" opacity={0.85} /> : null; })}
        {P.map((p, i) => { const k = arr(t, g0 - 0.05 + i * 0.08, 0.7); return <circle key={i} cx={p.x} cy={p.y} r={(i === 4 ? 9 : 5.5) * k} fill={i === 4 ? '#ffc79b' : INK.star} />; })}
        <Tag x={P[4].x} y={P[4].y} at={W2('membaca') + 0.1} out={W2('paket') - 0.2} title="Skorpius" dx={44} dy={-6} anchor="start" size={48} />
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 196, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, textShadow: '0 1px 18px rgba(4,11,16,.45)' }}><Line text="Malam Langit Semeru" at={W2('malam', 1) - 0.25} out={en('s08c') + 0.25} size={120} track={-0.018} step={0.12} /><Line text="Dua hari satu malam" at={W2('2') - 0.1} out={en('s08c') + 0.2} size={56} weight={460} /></div>
    </AbsoluteFill>
  );
};
/** the lens of the red torch in the grass */
const Torch: React.FC<{ view: View; k: number }> = ({ view, k }) => {
  if (k < 0.01) return null;
  const [px, py, pz] = view.pos as [number, number, number]; const dx = TORCH[0] - px; const dz = TORCH[1] - pz;
  const q = toFrame(view, (Math.atan2(dx, -dz) * 180) / Math.PI, (Math.atan2(0.52 - py, Math.hypot(dx, dz)) * 180) / Math.PI);
  return q ? <div style={{ position: 'absolute', left: q.x * 1920 - 90, top: q.y * 1080 - 90, width: 180, height: 180, mixBlendMode: 'screen', opacity: k, background: 'radial-gradient(circle, #ffd9cc 0, #ff5a3c 4px, rgba(255,54,30,.55) 9px, rgba(255,40,20,.16) 30px, rgba(255,40,20,0) 88px)' }} /> : null;
};

/* ---------------------------------------------------------------- the camp without lamps, the galactic centre, the lake as a mirror */
const GC: [number, number] = [266.42, -29.0]; // galactic centre
const mirrorView = (t: number): View => ({ az: path(t, [[tMirror, 83.4], [tGuide + 1.5, 81.6]]), alt: path(t, [[tMirror, 0.2], [tGuide + 1.5, 1.5]]), fov: path(t, [[tMirror, 50], [tGuide + 1.5, 47]]), pos: [path(t, [[tMirror, 1], [tGuide + 2, 9]]), 1.7, 0] });
/** short trails out of one radiant low in the east: seconds, from az/alt to az/alt */
const METEOR: [number, [number, number], [number, number], number][] = [[-0.05, [79.5, 12.2], [71.4, 21.2], 1], [0.62, [87.6, 13.4], [94.6, 21.4], 0.75], [1.16, [82.6, 14.2], [81.6, 23.6], 0.9]];
const Dark: React.FC = () => {
  const t = useT();
  if (t < tCore || t >= tGuide) return null;
  if (t < tMirror) {
    // the core zone: lamps out, a red torch is enough; then the sky turns until the galactic centre stands highest
    const turn = io(lin(t, tLook + 0.3, wd('s08b', 'derajat') + 0.35));
    const ls = mix(14.72, 17.7, turn); const [ga, gh] = horizon(...GC, ls);
    const look = io(lin(t, tLook, tLook + 2.9));
    const view: View = { az: mix(path(t, [[tCore, 82.5], [tLook + 1, 82]]), 166, look), alt: mix(path(t, [[tCore, 6.2], [tLook + 1, 7]]), 41, look), fov: mix(path(t, [[tCore, 49], [tLook + 1, 46]]), 82, look), pos: [CAMP_CAM[0] + path(t, [[tCore, 0], [tMirror, 1.4]]), CAMP_CAM[1], 0] };
    const off = (a: number) => 1 - pathLog(t, [[a, 0.001], [a + 0.1, 0.8], [a + 0.5, 1]]);
    const red = arr(t, wd('s08', 'senter') + 0.06, 0.8);
    const s: LakeState = { sky: { lst: ls, t, glow: mix(0.3, 0.14, look), mw: 1.08, lim: 6.8, exposure: mix(1.95, 2.25, look) }, view, mist: 0.3, wind: 0.5, land: 1.75, lamp: [off(tCore + 0.30), off(tCore + 0.14)], red };
    const k = arr(t, tLook + 1.35, 1.2) * (1 - leave(t, tMirror - 0.22, 0.22));
    const arc = Array.from({ length: 48 }, (_, i) => toFrame(view, ga, 6 + (gh - 6 - 5.2) * (i / 47) * k)).filter(Boolean) as { x: number; y: number }[];
    const c = toFrame(view, ga, gh);
    return (
      <AbsoluteFill>
        <Set3D id="lake" load={loadLake} draw={drawLake} state={s} />
        <Torch view={view} k={red} />
        {k > 0.01 && c ? <>
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', width: 1920, height: 1080 }}>
            {arc.slice(1).map((p, i) => <line key={i} x1={arc[i].x * 1920} y1={arc[i].y * 1080} x2={p.x * 1920} y2={p.y * 1080} stroke={INK.star} strokeWidth={3} opacity={0.92 * io(lin(i, 0, 26))} />)}
            <circle cx={c.x * 1920} cy={c.y * 1080} r={mix(90, 46, k)} fill="none" stroke={INK.star} strokeWidth={3} opacity={k} />
          </svg>
          <div style={{ position: 'absolute', left: c.x * 1920 + 78, top: c.y * 1080 - 78, ...face(132, 480, -0.02), color: '#f7fbf7', opacity: cl(k * 1.4), textShadow: '0 0 34px rgba(4,11,16,.75), 0 0 8px rgba(4,11,16,.5)', fontVariantNumeric: 'tabular-nums' }}>{Math.min(69, Math.round(gh))}°</div>
        </> : null}
      </AbsoluteFill>
    );
  }
  const view = mirrorView(t);
  const s: LakeState = { sky: { lst: 14.4, t, glow: 0.2, mw: 1.12, lim: 6.9, exposure: 2.2 }, view, mist: 0.22, wind: 0.12, land: 1.7 };
  const m0 = wd('s08b', 'hujan');
  return (
    <AbsoluteFill>
      <Set3D id="lake" load={loadLake} draw={drawLake} state={s} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', width: 1920, height: 1080 }}>
        {METEOR.map(([d, a, b, w], i) => [1, -1].map((up) => {
          const u = (t - m0 - d) / 0.55; if (u <= 0 || u >= 1.9) return null;
          const h = outX(cl(u) * 0.9); const q = io(cl(u - 0.35) / 1.1); const fade = 1 - io(lin(u, 0.7, 1.9));
          const p0 = toFrame(view, mix(a[0], b[0], q), mix(a[1], b[1], q) * up); const p1 = toFrame(view, mix(a[0], b[0], h), mix(a[1], b[1], h) * up); if (!p0 || !p1) return null;
          const [x0, y0, x1, y1] = [p0.x * 1920, p0.y * 1080, p1.x * 1920, p1.y * 1080]; const L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return null; const id = `me${i}${up > 0 ? 'a' : 'b'}`;
          const nx = (-(y1 - y0) / L) * 4.4 * w; const ny = ((x1 - x0) / L) * 4.4 * w; const k = (up > 0 ? 1 : 0.5) * fade * w;
          return (<g key={id} opacity={k} style={up < 0 ? { filter: 'blur(1.6px)' } : undefined}><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x0} y1={y0} x2={x1} y2={y1}><stop offset="0" stopColor="#bfe3f2" stopOpacity={0} /><stop offset="0.7" stopColor="#e2f3fa" stopOpacity={0.62} /><stop offset="1" stopColor="#fff" stopOpacity={1} /></linearGradient>
            <path d={`M${x0} ${y0}L${x1 + nx} ${y1 + ny}Q${x1 + ((x1 - x0) / L) * 7 * w} ${y1 + ((y1 - y0) / L) * 7 * w} ${x1 - nx} ${y1 - ny}Z`} fill={`url(#${id})`} /></g>);
        }))}
      </svg>
    </AbsoluteFill>
  );
};

/** the path from Ranupani down to the lake, km from the lake: small lamps stand along it */
const TRAIL: [number, number][] = [[2.5, -3.66], [2.02, -3.42], [1.52, -3.2], [1.06, -2.88], [0.72, -2.46], [0.36, -2.06], [0.02, -1.66], [-0.14, -1.2], [-0.02, -0.76]];
const Zones: React.FC = () => {
  const t = useT();
  if (t < tZone || t >= tCore) return null;
  const zl = wd('s08', 'luar') - 0.15;
  const zp = wd('s08', 'penyangga') - 0.15;
  const zi = wd('s08', 'inti') - 0.42;
  const v: MapView = { x: path(t, [[tZone, 0], [zp + 1, 0.9], [zi, 0.5], [tCore, -0.05]]), z: path(t, [[tZone, -4], [zp + 1, -1.5], [zi, -1.1], [tCore, 0]]), dist: pathLog(t, [[tZone - 0.8, 232], [zl, 200], [zp - 0.35, 176], [zp + 1.0, 25.5], [zi - 0.2, 22], [tCore + 0.3, 11.5]]), tilt: path(t, [[tZone, 22], [zp - 0.3, 26], [zp + 1.2, 33], [tCore, 26]]), rot: path(t, [[tZone, 7], [tCore + 0.3, -13]]), fov: 34 };
  const w0 = wd('s08', 'tiga') - 0.2;
  const k = [arr(t, w0 + 0.42, 1.1), arr(t, w0 + 0.22, 1.1), arr(t, w0, 1.3)]; // all three at "tiga zona", then one after the other
  const say = [io(lin(t, zi - 0.1, zi + 0.5)), io(lin(t, zp - 0.3, zp + 0.4)) * (1 - 0.7 * io(lin(t, zi - 0.1, zi + 0.5))), io(lin(t, zl - 0.2, zl + 0.5)) * (1 - io(lin(t, zp - 0.2, zp + 0.5)))];
  const shut = io(lin(t, wd('s08', 'menata') + 0.05, wd('s08', 'jalannya') + 0.75)); // the towns' lamps get their hoods
  const hood = io(lin(t, wd('s08', 'lampunya') + 0.25, wd('s08', 'tertutup') + 0.55)); // and so do the ones along the path
  const m: MapState = { t, view: v, lights: 1, exposure: mix(1.95, 1.55, io(lin(t, zp, zp + 1.2))), rings: [[1.35 * k[0] + 0.02, k[0] * (0.55 + 0.45 * say[0])], [7 * k[1] + 0.02, k[1] * (0.5 + 0.5 * say[1])], [48 * k[2] + 0.02, k[2] * (0.45 + 0.5 * say[2])]], ringFill: 1, shield: shut, ex: mix(1, 0.34, io(lin(t, zp - 0.5, zp + 0.9))), hot: [0.62, 0.5, 0.55, 0.55, 0.5].map((x) => x * (1 - shut) * arr(t, tZone, 0.4)),
    pools: TRAIL.map(([x, z], i) => { const on = arr(t, zp + 0.35 + i * 0.07, 0.7); return [x, z, mix(0.50, 0.24, hood), on * mix(1.0, 0.95, hood)] as [number, number, number, number]; }) };
  const lab = (r: number, ang: number, h = 2.0) => mapPoint(v, [Math.sin(ang) * r, -Math.cos(ang) * r], h);
  const p0 = lab(1.35 * k[0], 4.9, 1.6); const p1 = lab(7, 1.9, 1.1); const p2 = lab(48, 2.12);
  return (
    <AbsoluteFill>
      <Set3D id="map" load={loadMap} draw={drawMap} state={m} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', width: 1920, height: 1080 }}>
        <Tag x={p2.x} y={p2.y} at={zl} out={zp - 0.35} title="Zona luar" dx={34} dy={10} anchor="start" size={64} color="#ffd3a4" />
        <Tag x={p1.x} y={p1.y} at={zp + 0.1} out={zi - 0.25} title="Zona penyangga" dx={56} dy={16} anchor="start" size={64} color="#d5e8b0" />
        <Tag x={p0.x} y={p0.y} at={zi} out={tCore + 1} title="Zona inti" dx={-34} dy={16} anchor="end" size={64} color="#bfe6f4" />
      </svg>
    </AbsoluteFill>
  );
};

export const NightPart: React.FC = () => (
  <AbsoluteFill style={{ background: '#040b10' }}>
    <Opening />
    <Lake />
    <MapPart />
    <Night />
    <Zones />
    <Dark />
  </AbsoluteFill>
);
export const NIGHT_T = { tCore, tLook, tMirror, tCut, tTitle, tUp, tMapIn, tBack, tFlip2, tDive, tChart, tCross, tScore, tZone, tGuide, tPack, tPaper };
