// Part one, the study: city -> lake -> all-sky -> map -> 2035 -> the score -> zones -> one night at the lake -> dawn.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Set3D } from './gl/engine';
import { CAMP_CAM, drawLake, type LakeState, loadLake } from './gl/lake';
import { type CityState, drawCity, loadCity } from './gl/city';
import { drawMap, EXAG, loadMap, mapPoint, type MapState, type MapView, PLACES } from './gl/map';
import { CITIES, toFrame, type View } from './gl/sky';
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
const tDive = en('s05') + 0.15;
const tChart = st('s06') - 0.35; // map -> lake
const tCross = wd('s06', '2035') + 0.35;
const tScore = st('s07') - 0.75;
const tZone = st('s08') - 0.55;
const tGuide = wd('s08', 'pelatihan') - 0.62;
const tPack = wd('s08', 'paket') - 0.1;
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
    { id: 'title', az: 80, alt: 15.6 - drop(st('s03') - 0.15), wide: 41, px: [1560, 340], op: t > tTitle && t < st('s03') + 0.75 ? 1 : 0, gain: 0.36, p: { t: cl(t - tTitle, 0, 3.2) } },
    { id: 'line', az: 81.0, alt: 17.0 - drop(q2 - 0.55), wide: 47, px: [1700, 260], op: t > q1 && t < q2 + 0.3 ? 1 : 0, gain: 0.34, p: { t: cl(t - q1, 0, 3), text: 'Layak jadi tujuan astrowisata?' } },
    { id: 'line', az: 81.0, alt: 17.0, wide: 47, px: [1700, 260], op: t > q2 ? 1 - lin(t, tUp + 0.9, tUp + 1.5) : 0, gain: 0.34, p: { t: cl(t - q2, 0, 3), text: 'Sampai kapan langitnya gelap?' } },
    { id: 'line', az: 79.5, alt: 13.8 - drop(tTitle - 0.75), wide: 30, px: [1100, 200], op: t > wd('s02', 'ranu') && t < tTitle + 0.05 ? 1 : 0, gain: 0.34, p: { t: cl(t - wd('s02', 'ranu'), 0, 3), text: 'Ranu Kumbolo' } },
  ];
  const s: LakeState = { sky: { lst: lst(t), t, glow: 0.34, mw: 1.0, lim: 6.6, exposure: 2.15 * (1 - 0.35 * wake) }, view: v, mist: 0.35, wind: 0.8, land: 1.9, boards: bd, disc: io(lin(t, tUp + 0.8, tMapIn - 0.5)) };
  return <><Set3D id="lake" load={loadLake} draw={drawLake} state={s} /><Kel9 /></>;
};

/* ---------------------------------------------------------------- the disc of sky travels onto the map */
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
  const p = mapPoint(v, [0, 0], 0);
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
  const rk = mapPoint(v, [0, 0], 2.4 * EXAG * 0.2);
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
          <Tag x={rut.x} y={rut.y} at={sayR + 0.25} out={tBack - 0.3} title="Ruteng, Flores" sub="8,61° LS" dx={-22} dy={70} anchor="start" size={48} />
          <Tag x={rk.x} y={rk.y} at={tMapIn + 1.0} out={tBack - 0.3} title="Ranu Kumbolo" sub="8,05° LS" dy={86} size={48} />
          <Tag x={ln(620).x} y={ln(620).y} at={wd('s04', 'garis') - 0.1} out={tBack - 0.3} title="Garis lintang hampir sama" dy={-34} size={42} color={INK.sky} />
        </g> : null}
        {t > tFlip2 ? CityOrder.map((c) => { const p = q(c); const o: Record<string, [number, number, 'start' | 'middle' | 'end']> = { Malang: [-26, 40, 'end'], Batu: [-26, -14, 'end'], Pasuruan: [0, -78, 'middle'], Probolinggo: [26, -66, 'start'], Lumajang: [34, 10, 'start'] }; return <Tag key={c} x={p.x} y={p.y} at={LIT[c] - 0.05} out={tDive - 0.1} title={c} dx={o[c][0]} dy={o[c][1]} anchor={o[c][2]} size={46} />; }) : null}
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
  const b = t >= tGuide && t < tPaper;
  if (!a && !b) return null;
  if (a) {
    const yr = path(t, [[wd('s06', 'cahaya') - 0.1, 2012], [wd('s06', 'tahun') + 0.15, 2025], [wd('s06', 'tren'), 2025.6], [tCross, 2034.57], [tCross + 0.75, 2035.2], [en('s06') + 0.35, 2045]]);
    const B = 108 * Math.pow(1.0492, yr - 2025);
    const back = io(lin(t, tScore - 0.3, tScore + 1.9));
    const glow = mix(0.32 * Math.pow(B / 57.8, 1.65), 0.40, back);
    const land = io(lin(t, tChart - 0.6, tChart + 1.9));
    const ho = move(t, SCORE_T.hold - 0.35, SCORE_T.hold + 2.1);
    const up = move(t, SCORE_T.sky - 0.45, SCORE_T.sky + 1.35);
    const view: View = {
      az: path(t, [[tChart, 85.5], [tCross, 87.5], [tScore, 88]]) - 7.4 * ho + 11.2 * up,
      alt: mix(52, path(t, [[tChart, 12.5], [tScore, 11.4], [tScore + 2.4, 14.6], [SCORE_T.hold, 14.9]]), land) + 5.0 * ho + 0.6 * up,
      fov: path(t, [[tChart, 50], [tChart + 2, 45], [tScore, 42.5], [tScore + 2.4, 45], [SCORE_T.hold, 44]]) - 12.5 * ho + 1.6 * up, pos: [path(t, [[tChart, 0], [tZone, 5]]), 2.2, 0],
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
  const sun = path(t, [[tGuide, -30], [tPack - 0.1, -30], [wd('s08', 'malam', 1) - 0.5, -17], [en('s08') - 0.05, -9.5], [tPaper + 0.1, -3.4]]);
  const view: View = { az: path(t, [[tGuide, 112], [tPack, 110], [en('s08') + 0.3, 82]]), alt: path(t, [[tGuide, 49], [tPack - 0.1, 47], [en('s08') - 0.4, 7.6], [tPaper + 0.4, 5.6]]), fov: path(t, [[tGuide, 56], [tPack, 54], [en('s08'), 47], [tPaper + 0.4, 45]]), pos: [path(t, [[tGuide, CAMP_CAM[0] - 0.9], [tPaper, CAMP_CAM[0] + 0.1]]), CAMP_CAM[1], 0] };
  const s: LakeState = {
    sky: { lst: path(t, [[tGuide, 14.4], [tPack, 14.55], [en('s08') + 0.4, 18.6]]), t, glow: 0.25, mw: 1.0, lim: 6.6, sun, exposure: pathLog(t, [[tGuide, 2.1], [wd('s08', 'malam', 1), 2.0], [en('s08') - 0.05, 1.35], [tPaper - 0.6, 1.0], [tPaper + 0.6, 0.94]]) },
    view, mist: path(t, [[tPack, 0.3], [en('s08'), 0.95]]), land: mix(1.8, 1, lin(sun, -18, -4)), wind: 0.8, lamp: 1 - io(lin(sun, -15, -5)),
  };
  // the guide's line: Scorpius drawn over its real stars
  const SCO: [number, number][] = [[241.36, -19.8], [240.08, -22.62], [239.71, -26.11], [245.3, -25.59], [247.35, -26.43], [248.97, -28.22], [252.54, -34.29], [252.97, -38.05], [253.65, -42.36], [258.04, -43.24], [264.33, -43.0], [266.9, -40.13], [265.62, -39.03], [263.4, -37.1]];
  const LINKS = [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13]];
  const L = s.sky.lst;
  const pt = (ra: number, de: number) => { const la = -0.140435; const H = ((L * 15 - ra) * Math.PI) / 180; const d = (de * Math.PI) / 180; const al = Math.asin(Math.sin(la) * Math.sin(d) + Math.cos(la) * Math.cos(d) * Math.cos(H)); const A = Math.atan2(-Math.sin(H) * Math.cos(d), Math.sin(d) * Math.cos(la) - Math.cos(d) * Math.sin(la) * Math.cos(H)); const q = toFrame(view, (A * 180) / Math.PI, (al * 180) / Math.PI); return q ? { x: q.x * 1920, y: q.y * 1080 } : { x: -999, y: -999 }; };
  const P = SCO.map(([r, d]) => pt(r, d));
  const gone = io(lin(t, wd('s08', 'paket') - 0.1, wd('s08', 'paket') + 0.7));
  const day = [{ x: 'Hari pertama', a: wd('s08', '2') - 0.15 }, { x: 'Malam', a: wd('s08', 'malam') - 0.35 }];
  void day;
  return (
    <AbsoluteFill>
      <Set3D id="lake" load={loadLake} draw={drawLake} state={s} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', width: 1920, height: 1080 }} opacity={1 - gone}>
        {LINKS.map(([i, j], n) => { const k = io(lin(t, wd('s08', 'pelatihan') - 0.35 + n * 0.085, wd('s08', 'pelatihan') + 0.15 + n * 0.085)); return k > 0 ? <line key={n} x1={P[i].x} y1={P[i].y} x2={mix(P[i].x, P[j].x, k)} y2={mix(P[i].y, P[j].y, k)} stroke={INK.star} strokeWidth={2.4} strokeLinecap="round" opacity={0.85} /> : null; })}
        {P.map((p, i) => { const k = arr(t, wd('s08', 'pelatihan') - 0.4 + i * 0.08, 0.7); return <circle key={i} cx={p.x} cy={p.y} r={(i === 4 ? 9 : 5.5) * k} fill={i === 4 ? '#ffc79b' : INK.star} />; })}
        <Tag x={P[4].x} y={P[4].y} at={wd('s08', 'pelatihan') + 0.3} out={wd('s08', 'paket') - 0.3} title="Skorpius" dx={44} dy={-6} anchor="start" size={44} />
      </svg>
      <div style={{ position: 'absolute', left: 150, top: 850 }}><Line text="Pelatihan pemandu lokal" at={wd('s08', 'pelatihan') - 0.1} out={wd('s08', 'paket') - 0.25} size={58} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
        <Line text="Malam Langit Semeru" at={wd('s08', 'malam', 1) - 0.3} out={en('s08') + 0.12} size={128} track={-0.018} step={0.12} />
        <Line text="Dua hari satu malam" at={wd('s08', '2') - 0.1} out={en('s08') + 0.08} size={44} weight={450} />
      </div>
    </AbsoluteFill>
  );
};

const Zones: React.FC = () => {
  const t = useT();
  if (t < tZone || t >= tGuide) return null;
  const zi = wd('s08', 'inti') - 0.15;
  const zp = wd('s08', 'penyangga') - 0.15;
  const zl = wd('s08', 'luar') - 0.15;
  const v: MapView = { x: 0, z: path(t, [[tZone, 1.5], [zl + 1, -1]]), dist: pathLog(t, [[tZone - 0.8, 50], [zi, 46], [zp + 0.1, 70], [zl + 0.5, 178], [tGuide + 0.4, 192]]), tilt: path(t, [[tZone, 34], [zl + 0.4, 25]]), rot: path(t, [[tZone, -14], [tGuide, 6]]), fov: 34 };
  const k = [arr(t, zi, 1.1), arr(t, zp, 1.1), arr(t, zl, 1.2)];
  const m: MapState = { t, view: v, lights: 1, exposure: 1.95, rings: [[1.35 * k[0] + 0.02, k[0]], [7 * k[1] + 0.02, k[1]], [48 * k[2] + 0.02, k[2] * 0.85]], ringFill: 1, shield: io(lin(t, zl + 0.05, zl + 1.0)) };
  const lab = (r: number, ang: number) => mapPoint(v, [Math.sin(ang) * r, -Math.cos(ang) * r], 2.0);
  const p0 = lab(1.35 * k[0], 5.55);
  const p1 = lab(7, 1.75);
  const p2 = lab(48, 2.35);
  const o = tGuide - 0.32;
  return (
    <AbsoluteFill>
      <Set3D id="map" load={loadMap} draw={drawMap} state={m} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', width: 1920, height: 1080 }}>
        <Lead x={p0.x} y={p0.y} dx={-92} dy={-118} at={zi} out={o} color="#bfe6f4" />
        <Tag x={p0.x} y={p0.y} at={zi} out={o} title="Zona inti" sub="danau dan kemah" dx={-108} dy={-126} anchor="end" size={46} color="#bfe6f4" />
        <Tag x={p1.x} y={p1.y} at={zp} out={o} title="Zona penyangga" sub="jalur pendakian" dx={26} dy={2} anchor="start" size={46} color="#d5e8b0" />
        <Tag x={p2.x} y={p2.y} at={zl} out={o} title="Zona luar" sub="kota di sekitarnya" dx={30} dy={0} anchor="start" size={46} color="#ffd3a4" />
      </svg>
      <div style={{ position: 'absolute', left: -200, top: 640, width: 1300, height: 640, background: 'radial-gradient(closest-side, rgba(6,16,23,.86), rgba(6,16,23,.62) 45%, rgba(6,16,23,0))', opacity: arr(t, wd('s08', 'tiga') - 0.2, 1.2) * (1 - io(lin(t, o, o + 0.6))) }} />
      <div style={{ position: 'absolute', left: 130, top: 830 }}><Line text="Tiga zona" at={wd('s08', 'tiga') - 0.1} out={o} size={64} /><Line text="penataan cahaya" at={wd('s08', 'penataan') - 0.1} out={o} size={64} /></div>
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
  </AbsoluteFill>
);
export const NIGHT_T = { tCut, tTitle, tUp, tMapIn, tBack, tFlip2, tDive, tChart, tCross, tScore, tZone, tGuide, tPack, tPaper };
