// Part three: the day at the booth. Real photos and footage, with lettering that lives in the room:
// printed on the wall behind people, on the ceiling, on the photo they are pointing at.
import React, { useLayoutEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import ceil from '../../../data/track/ceil.json';
import trkDua from '../../../data/track/dua.json';
import trkHai from '../../../data/track/hai.json';
import trkPindai from '../../../data/track/pindai.json';
import trkSatu from '../../../data/track/satu.json';
import trkTiga from '../../../data/track/tiga.json';
import trkTunjuk from '../../../data/track/tunjuk.json';
import { CUT, HIT, IN } from './cuts';
import { face, INK, useT } from './night';
import { arr, cl, F, FPS, io, leave, lin, mix, outX, path, pathLog, st, wd } from './time';

type Trk = { f0: number; m: number[][] };
const W = 1920;
const H = 1080;
const full: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: W, height: H };
const m3 = (m: number[]) => `matrix3d(${[m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, 1, 0, m[2], m[5], 0, m[8]].join(',')})`;

/* ------------------------------------------------------------------ pieces */
/** a booth clip on the film's clock: second `from` of the clip is on screen at film time `at` */
const Clip: React.FC<{ n: string; at: number; from: number; len: number; style?: React.CSSProperties }> = ({ n, at, from, len, style }) => (
  <Sequence from={F(at)} durationInFrames={F(len) + 2} layout="none">
    <OffthreadVideo src={staticFile(`clip/${n}.mp4`)} startFrom={Math.round(from * FPS)} muted style={{ ...full, ...style }} />
  </Sequence>
);
/** things behind the people of a clip: the children are cut by that frame's matte */
const Behind: React.FC<{ n: string; frame: number; max: number; min?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ n, frame, max, min = 0, children, style }) => {
  const src = staticFile(`matte/${n}/${String(Math.min(max, Math.max(min, frame))).padStart(4, '0')}.png`);
  const [on, setOn] = useState('');
  useLayoutEffect(() => {
    const h = delayRender(`matte ${src}`);
    const i = new Image();
    let live = true;
    i.onload = () => i.decode().catch(() => undefined).then(() => { if (live) setOn(src); continueRender(h); });
    i.onerror = () => continueRender(h);
    i.src = src;
    return () => { live = false; continueRender(h); };
  }, [src]);
  return <div style={{ ...full, ...style, maskImage: `url(${on || src})`, maskSize: '100% 100%', WebkitMaskImage: `url(${on || src})`, WebkitMaskSize: '100% 100%' }}>{children}</div>;
};
/** a plane that is glued to something in the clip */
const Stick: React.FC<{ trk: Trk; frame: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ trk, frame, children, style }) => {
  const i = Math.min(trk.m.length - 1, Math.max(0, frame - trk.f0));
  return <div style={{ ...full, transformOrigin: '0 0', transform: m3(trk.m[i]), ...style }}>{children}</div>;
};
/** one word rising behind its own baseline */
const Word: React.FC<{ t: number; at: number; children: string; d?: number }> = ({ t, at, children, d = 0.95 }) => {
  const k = arr(t, at, d);
  return <span style={{ display: 'inline-block', overflow: 'hidden', padding: '0.1em 0.05em 0.22em', margin: '-0.1em -0.05em -0.22em' }}><span style={{ display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - k) * 122}%)` }}>{children}</span></span>;
};
const Words: React.FC<{ t: number; w: [string, number][]; style?: React.CSSProperties }> = ({ t, w, style }) => <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style }}>{w.map(([s, a], i) => <React.Fragment key={i}><Word t={t} at={a}>{s}</Word>{i < w.length - 1 ? ' ' : ''}</React.Fragment>)}</div>;
const show = (t: number, a: number, b: number) => t >= a - 1e-4 && t < b - 1e-4;

/* ------------------------------------------------------------------ 4 December: the booth photo in depth */
const Foto: React.FC = () => {
  const t = useT();
  const a = CUT.foto;
  if (!show(t, a, CUT.datang)) return null;
  const u = t - a;
  const push = pathLog(u, [[-0.5, 1.95], [0.0, 1.5], [1.35, 1.09], [3.3, 1.045]]);
  const out = Math.pow(lin(t, CUT.datang - 0.3, CUT.datang + 0.02), 2.2); // the camera leaves to the left, into the next pan
  const x = path(u, [[0, 46], [1.4, 8], [3.2, -14]]) - out * 900;
  const blur = out * 95;
  const lay = (depth: number, w = 3200): React.CSSProperties => { const z = 1 + (push - 1) * depth; const s = (W * 1.02) / w; return { position: 'absolute', left: W / 2, top: H * 0.5, width: w, height: (w * 9) / 16, marginLeft: -w / 2, marginTop: -(w * 9) / 32, transform: `translate(${x * depth}px, ${mix(-6, 10, cl(u / 3))}px) scale(${s * z})` }; };
  const dim = outX(u / 0.9);
  return (
    <AbsoluteFill style={{ background: '#0a1a22', filter: blur > 0.3 ? 'url(#lari)' : undefined }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}><filter id="lari" x="-10%" width="120%" y="0" height="100%"><feGaussianBlur stdDeviation={`${blur.toFixed(2)} 0`} edgeMode="duplicate" /></filter></svg>
      <Img src={staticFile('booth/belakang.jpg')} style={{ ...lay(0.72), filter: `blur(${1.6 * dim}px)` }} />
      <AbsoluteFill style={{ background: 'linear-gradient(#4d6672, #7d929a 62%, #a9b3b2)', mixBlendMode: 'multiply', opacity: dim }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `translate(${x * 0.85}px,0) scale(${1 + (push - 1) * 0.62})` }}>
        <Words t={t} w={[['4', a + 0.12], ['Desember', a + 0.2], ['2026', a + 0.32]]} style={{ ...face(250, 540, -0.028), color: '#f7fbf7', left: 0, width: W, top: 100, textAlign: 'center' }} />
      </div>
      <Img src={staticFile('booth/depan.png')} style={lay(1.12)} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ visitors arrive; the greeting is written on the wall */
const slow = (t: number, a: number, len: number, z0 = 1.0, z1 = 1.035) => `scale(${mix(z0, z1, cl((t - a) / len))})`;
const Sambut: React.FC = () => {
  const t = useT();
  const f = Math.round((t - CUT.hai) * FPS);
  const b = CUT.hai;
  return (
    <>
      {show(t, CUT.datang, CUT.hai) ? <AbsoluteFill style={{ transform: slow(t, CUT.datang, 2) }}><Clip n="datang" at={CUT.datang} from={IN.datang} len={CUT.hai - CUT.datang} /></AbsoluteFill> : null}
      {show(t, CUT.hai, CUT.salam) ? (
        <AbsoluteFill>
          <Clip n="hai" at={CUT.hai} from={0} len={CUT.salam - CUT.hai} />
          <Behind n="hai" frame={f} max={323} style={{ mixBlendMode: 'multiply' }}>
            <Stick trk={trkHai} frame={f}>
              <Words t={t} w={[['Selamat', b + 2.28], ['datang', b + 2.62], ['di', b + 2.98], ['booth', b + 3.1], ['8,', b + 3.42]]} style={{ ...face(92, 540, -0.015), color: '#12262f', left: 756, top: 42 }} />
              <Words t={t} w={[['kelompok', b + 3.86], ['9', b + 4.34]]} style={{ ...face(92, 540, -0.015), color: '#12262f', left: 756, top: 138 }} />
            </Stick>
          </Behind>
        </AbsoluteFill>
      ) : null}
    </>
  );
};

/* ------------------------------------------------------------------ poster | monitor | phone: strips that push each other along */
const glide = (k: number) => io(Math.pow(cl(k), 0.62));
const Strip: React.FC<{ x: number; r: number; shift: number; children: React.ReactNode }> = ({ x, r, shift, children }) => (r - x < 1 ? null : <div style={{ position: 'absolute', left: x, top: 0, width: r - x, height: H, overflow: 'hidden' }}><div style={{ position: 'absolute', left: shift, top: 0, width: W, height: H }}>{children}</div></div>);
const Jelaskan: React.FC = () => {
  const t = useT();
  if (!show(t, CUT.salam, CUT.meja)) return null;
  const e1 = mix(W, 0, glide((t - CUT.poster) / 1.0));
  const e2 = mix(W, 742, glide((t - CUT.layar) / 1.05));
  const e3 = mix(W, 0, glide((t - CUT.pindai) / 1.0));
  const gap = 12;
  const qf = Math.round((t - CUT.pindai + IN.pindai) * FPS);
  const q = pindaiMarks(qf / FPS);
  return (
    <AbsoluteFill style={{ background: INK.night }}>
      <div style={{ ...full, transform: `translateX(${-(W + gap) * (1 - e3 / W)}px)` }}>
        <Strip x={0} r={e1 - (e1 < W ? gap : 0)} shift={-(W - e1) * 0.35}><AbsoluteFill style={{ transform: slow(t, CUT.salam, 4.3) }}><Clip n="salam" at={CUT.salam} from={IN.salam} len={4.3} /></AbsoluteFill></Strip>
        <Strip x={e1} r={e2 - (e2 < W ? gap : 0)} shift={-(e1 / W) * 420 - (W - e2) * 0.17}><AbsoluteFill style={{ transform: slow(t, CUT.poster, 4.7) }}><Clip n="poster" at={CUT.poster} from={IN.poster} len={4.7} /></AbsoluteFill></Strip>
        <Strip x={e2} r={W} shift={-420 * (1 - glide((t - CUT.layar) / 1.05))}>
          <Clip n="layar" at={CUT.layar} from={IN.layar} len={3.0} />
        </Strip>
      </div>
      <Strip x={e3} r={W} shift={-(e3 / W) * 420}>
        <Clip n="pindai" at={CUT.pindai} from={IN.pindai} len={CUT.meja - CUT.pindai} />
        {qf >= trkPindai.f0 && qf < trkPindai.f0 + trkPindai.m.length ? <Stick trk={trkPindai} frame={qf}><svg viewBox={`0 0 ${W} ${H}`} style={full}>{q}</svg></Stick> : null}
      </Strip>
    </AbsoluteFill>
  );
};
/** brackets that close on the QR code (clip seconds) */
const pindaiMarks = (s: number) => {
  const k = outX(lin(s, 1.28, 2.0));
  const lock = outX(lin(s, 1.85, 2.3));
  const o = 1 - io(lin(s, 2.75, 3.15));
  const g = mix(mix(150, 26, k), 14, lock);
  const x0 = 1427 - g; const x1 = 1577 + g; const y0 = 604 - g; const y1 = 792 + g; const l = 46;
  if (s < 1.28 || o <= 0) return null;
  const c = lock > 0.05 ? INK.note : '#f6fbf8';
  return (<g fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={cl((s - 1.28) * 12) * o}>
    <path d={`M${x0} ${y0 + l}V${y0 + 16}Q${x0} ${y0} ${x0 + 16} ${y0}H${x0 + l}`} /><path d={`M${x1 - l} ${y0}H${x1 - 16}Q${x1} ${y0} ${x1} ${y0 + 16}V${y0 + l}`} /><path d={`M${x1} ${y1 - l}V${y1 - 16}Q${x1} ${y1} ${x1 - 16} ${y1}H${x1 - l}`} /><path d={`M${x0 + l} ${y1}H${x0 + 16}Q${x0} ${y1} ${x0} ${y1 - 16}V${y1 - l}`} /></g>);
};

/* ------------------------------------------------------------------ the game */
const Main: React.FC = () => {
  const t = useT();
  const f = Math.round((t - CUT.tiga) * FPS);
  const big = (trk: Trk, txt: string, at: number, off: number, x: number, y: number, size: number) => {
    if (t < at - 0.02 || t > off || f < trk.f0 || f >= trk.f0 + trk.m.length) return null;
    const k = outX(lin(t, at, at + 0.7));
    return (<Behind n="tiga" frame={f} min={190} max={419} style={{ mixBlendMode: 'multiply' }}><Stick trk={trk} frame={f}><div style={{ position: 'absolute', left: x, top: y, ...face(size, 560, 0), lineHeight: 0.9, color: '#12262f', clipPath: 'inset(-20% -20% -4% -20%)' }}><div style={{ transform: `translateY(${(1 - k) * 104}%)` }}>{txt}</div></div></Stick></Behind>);
  };
  return (
    <>
      {show(t, CUT.meja, CUT.game) ? <AbsoluteFill style={{ transform: slow(t, CUT.meja, 3.8) }}><Clip n="meja" at={CUT.meja} from={IN.meja} len={CUT.game - CUT.meja} /></AbsoluteFill> : null}
      {show(t, CUT.tiga, CUT.pikir) ? (
        <AbsoluteFill>
          <Clip n="tiga" at={CUT.tiga} from={0} len={CUT.pikir - CUT.tiga} />
          {big(trkSatu as Trk, '1', HIT.satu, HIT.dua - 0.02, 60, 0, 420)}
          {big(trkDua as Trk, '2', HIT.dua, HIT.tiga - 0.02, 1130, -20, 440)}
          {big(trkTiga as Trk, '3', HIT.tiga, HIT.tiga + 0.78, 70, -50, 440)}
        </AbsoluteFill>
      ) : null}
      {show(t, CUT.pikir, CUT.cetak) ? <AbsoluteFill style={{ transform: slow(t, CUT.pikir, 2.6) }}><Clip n="pikir" at={CUT.pikir} from={IN.pikir} len={CUT.cetak - CUT.pikir} /></AbsoluteFill> : null}
    </>
  );
};

/* ------------------------------------------------------------------ "di ufuknya kena skyglow", on the photo they point at */
const Tunjuk: React.FC = () => {
  const t = useT();
  if (!show(t, CUT.tunjuk, CUT.notes)) return null;
  const f = Math.round((t - CUT.tunjuk) * FPS);
  const b = CUT.tunjuk;
  const g = io(lin(t, b + 4.3, b + 5.5));
  return (
    <AbsoluteFill>
      <Clip n="tunjuk" at={CUT.tunjuk} from={0} len={CUT.notes - CUT.tunjuk} />
      {f >= trkTunjuk.f0 ? (
        <Behind n="tunjuk" frame={f} min={200} max={383}>
          <Stick trk={trkTunjuk} frame={f}>
            <svg viewBox={`0 0 ${W} ${H}`} style={{ ...full, overflow: 'visible' }}>
              <defs><mask id="langit" maskUnits="userSpaceOnUse" x={0} y={0} width={2600} height={1600}><path d="M1040 244L1019 349L1113 368L1057 495L1016 551L1035 673L1059 742L1094 721L1227 706L1198 783L1231 997L1274 1109L1272 1106L1931 858L1414 67Z" fill="#fff" style={{ filter: 'blur(1.6px)' }} /></mask></defs>
              <g mask="url(#langit)">{[[420, 90, 0.50, '#9c4020'], [230, 56, 0.72, '#d97434'], [96, 30, 0.75, '#ffbf78']].map(([w, b, o, c], i) => <path key={i} d="M1040 244L1019 349L1113 368L1057 495L1016 551L1035 673L1059 742L1094 721L1227 706L1198 783L1231 997L1274 1109" pathLength={1} strokeDasharray={`${g * 1.02} 2`} fill="none" stroke={c as string} strokeWidth={w as number} strokeLinecap="round" strokeLinejoin="round" opacity={(o as number) * cl(g * 3) * (0.94 + 0.06 * Math.sin(t * 2.6))} style={{ filter: `blur(${b}px)` }} />)}</g>
            </svg>
            <Words t={t} w={[['Di', b + 3.84], ['ufuknya', b + 3.96]]} style={{ ...face(92, 520, -0.015), color: INK.star, left: 1196, top: 330 }} />
            <Words t={t} w={[['kena', b + 4.42], ['skyglow', b + 4.7]]} style={{ ...face(92, 520, -0.015), color: INK.star, left: 1196, top: 428 }} />
          </Stick>
        </Behind>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ the team, then the win on the ceiling */
const POSE: [number, number][] = [[0, 2], [2.9, 1], [3.6, 4], [4.35, 3], [5.05, 0], [5.75, 4], [6.45, 3]];
const Juara: React.FC = () => {
  const t = useT();
  const a = CUT.juara;
  return (
    <>
      {show(t, CUT.tim, a) ? <Clip n="tim" at={CUT.tim} from={IN.tim} len={a - CUT.tim} /> : null}
      {show(t, a, CUT.naik) ? <Atap /> : null}
    </>
  );
};
const Atap: React.FC = () => {
  const t = useT();
  const a = CUT.juara;
  const u = t - a;
  const L = CUT.naik - a;
  const d = io(lin(u, 0.86, 2.14)); // tilt from the ceiling down to the wall over the team
  const e = io(lin(u, wd('s19', 'langit') - a - 0.35, wd('s19', 'langit') - a + 1.6)); // and on to the team
  const pose = POSE.filter((p) => p[0] <= u).pop()![1];
  const PW = 2168; const PH = 4012;
  const z = Math.exp(mix(mix(Math.log(pathLog(u, [[-0.4, 1.30], [0.9, 1.13], [3.2, 1.08]])), Math.log(pathLog(u, [[1, 1.03], [4, 1.06]])), d), Math.log(pathLog(u, [[2, 0.895], [L, 0.93]])), e));
  const cx = mix(mix(path(u, [[0, 1075], [3, 1090]]), 940, d), 1084, e); const cy = mix(mix(path(u, [[0, 640], [3, 670]]), 1900, d), 2146, e); const rot = mix(path(u, [[-0.2, -17], [1.1, -13], [3.2, -11.5]]), 0, d);
  const k = 0.00042;
  const plane = (ox: number, oy: number, sx: number, sy: number) => m3([ceil.x[0] * sx, ceil.y[0] * sy, ox, ceil.x[1] * sx, ceil.y[1] * sy, oy, ceil.x[2] * sx, ceil.y[2] * sy, 1]);
  const ink = { ...face(190, 540, -0.014), color: '#12262f', left: 0 };
  return (
    <AbsoluteFill style={{ background: '#cfd0c8' }}>
      <div style={{ position: 'absolute', left: W / 2, top: H / 2, transform: `rotate(${rot}deg) scale(${z}) translate(${-cx}px, ${-cy}px)`, transformOrigin: '0 0', width: PW, height: PH }}>
        {[0, 1, 2, 3, 4].map((i) => <Img key={i} src={staticFile(`booth/juara-${i}.jpg`)} style={{ position: 'absolute', left: 0, top: 0, width: PW, height: PH, visibility: i === pose ? 'visible' : 'hidden' }} />)}
        <div style={{ position: 'absolute', left: 0, top: 0, width: PW, height: PH, mixBlendMode: 'multiply' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: plane(600, 78, k * 0.74, k) }}><Words t={t} w={[['Juara', a - 0.2], ['1', a - 0.08]]} style={{ ...face(950, 560, -0.012), color: '#12262f', left: 0, top: -60 }} /></div>
          <div style={{ position: 'absolute', left: 112, top: 1604, transform: 'skewY(2.2deg)', transformOrigin: '0 0' }}>
            <Words t={t} w={[['Booth', a + 1.26]]} style={{ ...ink, top: 0 }} />
            <Words t={t} w={[['favorit', a + 1.46]]} style={{ ...ink, top: 178 }} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const BoothPart: React.FC = () => {
  const t = useT();
  if (t < CUT.foto - 0.001 || t >= CUT.naik) return null;
  return <><Foto /><Sambut /><Jelaskan /><Main /><Tunjuk /><Juara /></>;
};
void st; void leave;
