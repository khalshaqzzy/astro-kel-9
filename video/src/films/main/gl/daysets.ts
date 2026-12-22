// The day part's 3D shots, built in the paper studio. Every pose is a pure function of time (seconds).
import * as THREE from 'three';
import qrData from '../qr.json';
import { arr, cl, en, inX, io, leave, lin, mix, move, outX, path, pathLog, st, wd } from '../time';
import { FACE, loadFonts, setFont } from './boards';
import { tex } from './engine';
import { finaleLake, finaleView, noteUV } from './finalelake';
import { drawLake, type LakeState, type LakeWorld, loadLake } from './lake';
import { CUT } from '../cuts';
import { DAY, NOTES_T } from './daytimes';
import { box, Studio } from './studio';
export { DAY, NOTES_T };
void qrData; void inX; void FACE;

type Txt = { c: HTMLCanvasElement; t: THREE.CanvasTexture; w: number; h: number; key: string };
export type DayWorld = { s: Studio; vm: THREE.CanvasTexture; vr: THREE.CanvasTexture; txt: Record<string, Txt>; lake: LakeWorld; scr: THREE.WebGLRenderTarget; wide: THREE.WebGLRenderTarget; ui: Txt; card: HTMLImageElement; phone: THREE.ShaderMaterial };
export type DayState = { shot: 'pages' | 'table' | 'game' | 'cetak' | 'notes' | 'makro' | 'naik' | 'enam'; t: number; n: number; key?: string };
/** the pictures inside the six moving prints, set by the booth part just before it draws */
export const PRINTS: { m: HTMLImageElement | null; r: HTMLImageElement | null; km: string; kr: string } = { m: null, r: null, km: '', kr: '' };
const INK = '#1c2a22';
const CHALK = '#f1f6ee'; // lettering on the mat
const rnd = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };

const canvas = (w: number, h: number): Txt => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 16; t.premultiplyAlpha = true; return { c, t, w, h, key: '' }; };
const slab = (w: number, h: number, d: number, r: number, b: number) => { const s = new THREE.Shape(); const x = w / 2 - b; const y = h / 2 - b; const q = r - b; s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.absarc(x - q, -y + q, q, -Math.PI / 2, 0, false); s.lineTo(x, y - q); s.absarc(x - q, y - q, q, 0, Math.PI / 2, false); s.lineTo(-x + q, y); s.absarc(-x + q, y - q, q, Math.PI / 2, Math.PI, false); s.lineTo(-x, -y + q); s.absarc(-x + q, -y + q, q, Math.PI, Math.PI * 1.5, false); const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; };

export const PW = 7.5;
export const PH = 16;
export const loadDay = async (): Promise<DayWorld> => {
  const im = (p: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = p; });
  const names = ['pages', 'page-01', 'page-28', 'page-29', 'page-39', 'page-40', 'dawn', 'booth', 'skies', 'notes', 'board', 'card', 'wood', 'screen', 'sky4', 'papan-asli'];
  const [T, lake] = await Promise.all([Promise.all(names.map((n) => tex(`day/${n}.jpg`, { aniso: 16, repeat: n === 'wood' }))), loadLake(), loadFonts()]);
  const X = Object.fromEntries(names.map((n, i) => [n, T[i]]));
  const s = new Studio();
  // the work table: a cutting mat, one tile = 20 cm
  const mc = document.createElement('canvas'); mc.width = mc.height = 2048;
  const mg = mc.getContext('2d') as CanvasRenderingContext2D;
  mg.fillStyle = '#4d7f79'; mg.fillRect(0, 0, 2048, 2048);
  for (let i = 0; i < 20; i++) { const five = i % 5 === 0; mg.fillStyle = five ? 'rgba(226,240,232,.52)' : 'rgba(226,240,232,.14)'; const w = five ? 5 : 3; const p = (i / 20) * 2048; mg.fillRect(p, 0, w, 2048); mg.fillRect(0, p, 2048, w); }
  const flat = new THREE.CanvasTexture(mc); flat.wrapS = flat.wrapT = THREE.RepeatWrapping; flat.generateMipmaps = true; flat.minFilter = THREE.LinearMipmapLinearFilter; flat.anisotropy = 16; flat.colorSpace = THREE.NoColorSpace;
  s.sheets('ground', flat, 4, { nx: 1, ny: 1 });
  const plain = new THREE.DataTexture(new Uint8Array([240, 242, 232, 255]), 1, 1); plain.needsUpdate = true;
  s.sheets('wall', plain, 2, { nx: 1, ny: 1 });
  s.sheets('pages', X.pages, 60);
  for (const n of ['page-01', 'page-28', 'page-29', 'page-39', 'page-40', 'dawn', 'booth', 'card', 'board', 'sky4', 'papan-asli']) s.sheets(n, X[n], 2);
  s.sheets('skies', X.skies, 8);
  const live = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 16; return t; };
  const vm = live(2008, 1168); const vr = live(2010, 780); s.sheets('v-main', vm, 1); s.sheets('v-rest', vr, 6);
  s.sheets('notes', X.notes, 160, { back: [0.80, 0.70, 0.28] });
  const txt: Record<string, Txt> = {};
  const T2 = (n: string, w: number, h: number) => { txt[n] = canvas(w, h); s.sheets(`t-${n}`, txt[n].t, 1, { alpha: true, order: 5, nx: 1, ny: 1, noShadow: true }); };
  T2('fifty', 1400, 1100); T2('ask', 2060, 740); T2('labels', 3200, 240); T2('kenapa', 1500, 900);
  s.solid('table', box(210, 4, 82, 0.6), { color: [1, 1, 1], map: X.wood, world: 'wood', scale: 64, gloss: 0.16 });
  s.solid('phone', slab(PW, PH, 0.82, 1.25, 0.2), { color: [0.012, 0.014, 0.017], gloss: 0.55 });
  const ui = canvas(900, Math.round((900 * (PH - 0.5)) / (PW - 0.5)));
  const scr = new THREE.WebGLRenderTarget(640, 1416, { type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  const wide = new THREE.WebGLRenderTarget(720, 405, { type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  s.sheets('wide', wide.texture, 1, { nx: 1, ny: 1, noShadow: true });
  s.solid('glass', new THREE.PlaneGeometry(PW - 0.36, PH - 0.36), { color: [0.004, 0.005, 0.006], gloss: 0.7, uniforms: { uScr: { value: scr.texture }, uUi: { value: ui.t }, uWide: { value: wide.texture }, uPort: { value: 1 }, uFrame: { value: new THREE.Vector2(1920, 1080) } },
    frag: `vec2 hs=vec2(${((PW - 0.36) / 2).toFixed(3)},${((PH - 0.36) / 2).toFixed(3)}); vec2 pq=abs((vT-.5)*2.*hs)-hs+1.08; float sd=length(max(pq,0.))-1.08; if(sd>0.) discard; vec3 sc=mix(texture(uScr,vT).rgb,texture(uWide,gl_FragCoord.xy/uFrame).rgb,uPort); vec4 g=texture(uUi,vT,soft(vP)); sc=sc*(1.-g.a)+g.rgb; float ed=smoothstep(-.10,-.13,sd); add=pow(sc,vec3(2.2))*uEm*ed;` });
  (s.solids.glass.mat as THREE.ShaderMaterial).fragmentShader = s.solids.glass.mat.fragmentShader.replace('uniform vec3 uC;', 'uniform vec3 uC; uniform sampler2D uScr,uUi,uWide; uniform float uPort; uniform vec2 uFrame;');
  s.solid('stand', box(23, 0.5, 9, 0.2), { color: [0.62, 0.68, 0.68], gloss: 0.8 });
  s.solid('pad', box(7.6, 1.3, 7.6, 0.06, 2), { color: [0.86, 0.72, 0.26], gloss: 0 });
  const pen = new THREE.CylinderGeometry(0.62, 0.62, 13, 28); pen.rotateZ(Math.PI / 2);
  const cap = new THREE.CylinderGeometry(0.72, 0.66, 4.2, 28); cap.rotateZ(Math.PI / 2); cap.translate(5.6, 0, 0);
  s.solid('pen', pen, { color: [0.72, 0.73, 0.72], gloss: 0.4 });
  s.solid('cap', cap, { color: [0.02, 0.022, 0.025], gloss: 0.5 });
  s.solid('mon', slab(54, 31.5, 1.6, 0.8, 0.3), { color: [0.012, 0.013, 0.015], gloss: 0.4 });
  s.solid('monscr', new THREE.PlaneGeometry(52.6, 29.6), { color: [0.01, 0.01, 0.01], gloss: 0.3, map: X.screen, frag: `add=pow(texture(uTex,vT).rgb,vec3(2.2))*uEm;` });
  s.solid('neck', box(4, 16, 1.6, 0.3), { color: [0.02, 0.022, 0.024], gloss: 0.3 });
  s.solid('foot', box(20, 0.8, 15, 0.3), { color: [0.02, 0.022, 0.024], gloss: 0.3 });
  return { s, vm, vr, txt, lake, scr, wide, ui, card: await im((X.card.image as HTMLImageElement).src), phone: s.solids.glass.mat };
};
const paint = (x: Txt, key: string, f: (g: CanvasRenderingContext2D, w: number, h: number) => void) => { if (x.key === key) return; x.key = key; const g = x.c.getContext('2d') as CanvasRenderingContext2D; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, x.w, x.h); f(g, x.w, x.h); x.t.needsUpdate = true; };
/** words that rise behind their own baseline, drawn on paper */
const words = (g: CanvasRenderingContext2D, str: string, x: number, y: number, size: number, t: number, o: { step?: number; color?: string; weight?: number; track?: number; align?: 'left' | 'center' } = {}) => {
  setFont(g, size, o.weight ?? 540, o.track ?? -0.015);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const full = g.measureText(str).width;
  let cx = o.align === 'center' ? x - full / 2 : x;
  for (const [i, w] of str.split(/(?<= )/).entries()) { const k = outX((t - i * (o.step ?? 0.07)) / 1.2); const ww = g.measureText(w).width; if (k > 0) { g.save(); g.beginPath(); g.rect(cx - size * 0.1, y - size * 0.95, ww + size * 0.2, size * 1.22); g.clip(); g.fillStyle = o.color ?? INK; g.fillText(w, cx, y + (1 - k) * size * 1.2); g.restore(); } cx += ww; }
};

/* ------------------------------------------------------------------ shot 1: fifty pages, four that matter */
const KEEP: [number, string, number, number, string][] = [[29, 'page-29', 0, 0, 'Peta cahaya'], [28, 'page-28', 1, 0, 'Kualitas langit'], [39, 'page-39', 2, 0, 'Skor 2,87'], [40, 'page-40', 3, 0, 'Tiga zona']];
const GX = 33; // the grid sits right of the big number
const cell = (i: number) => ({ x: GX + ((i % 10) - 4.5) * 23.4, z: (Math.floor(i / 10) - 2) * 32.4 });
const pagesShot = (t: number, s: Studio) => {
  const T0 = DAY.paper;
  const wake = io(lin(t, T0 + 0.02, T0 + 1.5));
  s.light = { dir: [-0.62, 0.74, 0.30], key: 1.05 * wake, sky: 0.56 * wake, gobo: 0.86 * io(lin(t, T0 + 0.3, T0 + 2.2)), warm: 0.55, gx: 30 + 6 * Math.sin(t * 0.1), gz: -10 + (t - T0) * 1.1 };
  s.u.uHazeC.value.setRGB(0.24 * wake, 0.40 * wake, 0.38 * wake);
  s.u.uHaze.value = 0.0011;
  // camera: straight above the dawn, up to the whole field, down to the edge of the pages, back above for the choice
  const a = move(t, T0 + 0.05, DAY.fifty - 0.35);
  const b = move(t, wd('s09', 'tantangannya') - 0.55, wd('s09', 'tantangannya') + 1.9);
  const c = move(t, st('s10') - 0.75, wd('s10', 'memilih') + 0.05);
  const d = move(t, DAY.rest - 0.3, DAY.rest + 1.9);
  const e = move(t, DAY.poster - 0.75, DAY.poster + 1.1);
  const drift = t - T0;
  const h1 = Math.exp(mix(Math.log(44.16), Math.log(338), a));
  let pos: [number, number, number] = [mix(0, -9, a), h1, mix(0.01, 30, a)];
  let look: [number, number, number] = [mix(0, -9, a), 0, 0];
  const mixv = (p: [number, number, number], q: [number, number, number], k: number): [number, number, number] => [mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k)];
  const bx = 1.3 * (t - wd('s09', 'tantangannya'));
  pos = mixv(pos, [-13 + bx, 92, 196], b); look = mixv(look, [-1 + bx * 0.6, 0, 88], b);
  pos = mixv(pos, [GX + 2, 236, 30], c); look = mixv(look, [GX + 2, 0, 0], c);
  // down to the pages that are picked up, then along with them to their row, then closer
  const c2 = move(t, DAY.pick - 0.25, DAY.pick + 2.5);
  pos = mixv(pos, [112 + 0.8 * (t - DAY.pick), 128, 52], c2); look = mixv(look, [113 + 0.8 * (t - DAY.pick), 0, 13], c2);
  const d2 = move(t, DAY.rest + 1.5, DAY.poster + 0.9);
  const D0 = mix(4, 19, d2);
  pos = mixv(pos, [D0, mix(137, 104, d2), mix(32, 26, d2)], d); look = mixv(look, [D0, 0, mix(0, 0.5, d2)], d);
  // the booth print: glide down the standing sheet in the picture
  // (photo px at half size -> table: x = 14 + (px - 630) / 10, z = (py - 479) / 10): the map, the zones' part, then the numbers
  const w1 = wd('s11', 'peta'); const w2 = wd('s11', 'skor') - 0.25; const w3 = wd('s12', 'angka');
  const px = path(t, [[DAY.poster + 0.6, 14], [wd('s11', 'melihat') - 0.4, 11], [w1 + 0.05, -10.6], [w1 + 0.7, -10.6], [w2 + 0.45, -20.4], [w2 + 1.1, -21.0], [w3 + 0.35, -20.6], [DAY.table + 0.4, -20.2]]);
  const pz = path(t, [[DAY.poster + 0.6, 0], [wd('s11', 'melihat') - 0.4, 0], [w1 + 0.05, -13.6], [w1 + 0.7, -12.6], [w2 + 0.45, 24.6], [w2 + 1.1, 25.2], [w3 + 0.35, 8.6], [DAY.table + 0.4, 8.4]]);
  const zoom = pathLog(t, [[DAY.poster, 176], [wd('s11', 'melihat') - 0.4, 146], [w1 + 0.05, 45], [w1 + 0.7, 43], [w2 + 0.45, 45], [w2 + 1.1, 44], [w3 + 0.35, 36], [DAY.table + 0.4, 32]]);
  pos = mixv(pos, [px + 1.5, zoom, pz + zoom * 0.14], e); look = mixv(look, [px, 0, pz], e);
  const dist = Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]);
  s.view = { pos, look, up: [0, 0, -1], fov: 34, lens: mix(mix(0, 1.5, a), mix(1.5, 1.1, c), b) * mix(1, 0.45, e), focus: mix(dist, 125, b * (1 - c)) };
  if (b > 0.001 && c < 0.999) s.view.up = [0, Math.max(0.0001, b * (1 - c)), -1];
  void drift;
  s.put('ground', { x: 0, y: 0, z: 0, w: 6000, h: 6000, tint: 0.72, uv: [0, 0, 300, 300], gloss: 0.05 });
  // the dawn is a print; the first gust takes it away
  const off = leave(t, T0 + 1.0, 1.35);
  if (off < 1) s.put('dawn', { x: off * 210, y: 0.12 + 26 * Math.sin(Math.min(1, off * 1.4) * Math.PI) * off, z: off * 120, yaw: -28 * off, rol: -10 * off, w: 48 * 1.06, h: 27 * (1 + 0.06 * (16 / 9)), k: 0.012 * Math.min(1, off * 5) + 0.0001, phi: 30, emit: 1 - wake, tint: 1, gloss: 0.05 });
  // fifty pages
  const landOf = (i: number) => T0 + 1.0 + 1.75 * Math.pow(((i % 10) * 0.55 + Math.floor(i / 10) * 0.9) / 8.55, 0.9) + 0.16 * rnd(i, 3);
  let stackN = 0;
  for (let i = 0; i < 50; i++) {
    const n = i + 1;
    const keep = KEEP.findIndex((q) => q[0] === n);
    const land = landOf(i);
    const t0 = land - 1.55;
    if (t < t0) continue;
    const k = lin(t, t0, land + 0.35);
    const q = cell(i);
    const fl = 1 - outX(Math.pow(k, 1.25)); // 1 in the air, 0 on the table
    const arc = 1 - k;
    let x = q.x - fl * (150 + 60 * rnd(i, 1)) + Math.sin(arc * 5 + i) * 16 * fl;
    let z = q.z + fl * (120 * (rnd(i, 2) - 0.35)) + Math.cos(arc * 4 + i * 2) * 14 * fl;
    let y = 0.1 + 150 * Math.pow(fl, 1.15) * (0.7 + 0.5 * rnd(i, 4));
    let yaw = (rnd(i, 5) - 0.5) * 3.2 + fl * 190 * (rnd(i, 6) - 0.5);
    let pitch = fl * 110 * (rnd(i, 7) - 0.4) * Math.sin(arc * 7 + i);
    let rol = fl * 80 * (rnd(i, 8) - 0.5) * Math.cos(arc * 6 + i * 3);
    let kk = fl * 0.045 * Math.sin(arc * 9 + i * 1.3);
    let lift = (0.5 + 1.8 * rnd(i, 9)) * (1 + 0.35 * Math.sin(t * 1.1 + i * 1.9)) * cl(k * 3 - 2);
    let wave = (keep >= 0 ? 0.03 : 0.10 + 0.14 * rnd(i, 10)) * (1 + 0.4 * Math.sin(t * 0.9 + i));
    const cn = Math.floor(rnd(i, 11) * 4);
    if (keep >= 0) {
      const up = arr(t, DAY.pick + 0.1 + keep * 0.12, 1.3);
      const go = io(lin(t, DAY.rest - 0.1 + keep * 0.07, DAY.rest + 1.35 + keep * 0.07));
      const gone = io(lin(t, DAY.poster - 0.25 + keep * 0.06, DAY.poster + 0.8 + keep * 0.06));
      y += 17 * up * (1 - 0.72 * go) + Math.sin(t * 1.3 + keep) * 0.5 * up;
      const tx = 23 + (keep - 1.5) * 27; const tz = -4.5;
      x = mix(x, tx, go); z = mix(z, tz, go); y += Math.sin(go * Math.PI) * 7;
      x = mix(x, 14, gone); z = mix(z, 0, gone); y = mix(y, 0.6 + keep * 0.1, gone);
      yaw = mix(yaw, [-1.6, 1.1, -0.8, 1.7][keep], go) + 14 * (keep - 1.5) * Math.sin(gone * Math.PI) * 0.4; pitch *= 1 - up; rol *= 1 - up; kk += 0.006 * Math.sin(t * 0.8 + keep * 2) * up; lift *= 1 - 0.8 * up;
      if (e < 0.999) s.put(KEEP[keep][1], { x, y, z, yaw, pitch: pitch + 1.5 * up * Math.sin(t * 0.9 + keep), rol, w: 21, h: 29.7, k: kk, phi: 40, lift, corner: cn, wave, ph: i });
      // a yellow note marks it
      const nt = DAY.pick + 0.3 + keep * 0.17;
      const nk = outX(lin(t, nt, nt + 0.8));
      if (t > nt && e < 0.999) { const r = (yaw * Math.PI) / 180; const ox = 7.6; const oz = -10.6; s.put('notes', { x: x + ox * Math.cos(r) + oz * Math.sin(r), y: y + 0.75 + lift * 0.2 + (1 - nk) * 46, z: z + oz * Math.cos(r) - ox * Math.sin(r), yaw: yaw + 7 - keep * 4 + (1 - nk) * 60, pitch: (1 - nk) * 40, w: 7.6, h: 7.6, uv: noteUV(16), k: 0.012 + 0.05 * (1 - nk), phi: 90, lift: 0.9, corner: 3 }); }
      continue;
    }
    // everything else goes back into one stack, cover on top
    const order = 49 - i;
    const m0 = DAY.rest - 0.15 + 1.15 * Math.pow(order / 50, 0.8) * 0.85;
    const m = io(lin(t, m0, m0 + 0.95));
    const sx = -56; const sz = -4;
    x = mix(x, sx + (rnd(i, 12) - 0.5) * 0.8, m); z = mix(z, sz + (rnd(i, 13) - 0.5) * 0.8, m);
    const lvl = 0.12 + order * 0.075; void stackN; stackN++;
    y = mix(y, lvl, m) + Math.sin(m * Math.PI) * (16 + 14 * rnd(i, 14));
    yaw = mix(yaw, -5 + (rnd(i, 15) - 0.5) * 2.4, m); kk += Math.sin(m * Math.PI) * 0.03; lift = mix(lift, i === 0 ? 0.8 : 0.05, m); wave = mix(wave, 0.02, m); rol += Math.sin(m * Math.PI) * -16;
    if (i === 0) s.put('page-01', { x, y, z, yaw, pitch, rol, w: 21, h: 29.7, k: kk, phi: 20, lift, corner: 0, wave, ph: i });
    else s.put('pages', { x, y, z, yaw, pitch, rol, w: 21, h: 29.7, uv: [(i % 10) / 10, 1 - (Math.floor(i / 10) + 1) / 5, ((i % 10) + 1) / 10, 1 - Math.floor(i / 10) / 5], k: kk, phi: 30 + 40 * rnd(i, 16), lift, corner: cn, wave, ph: i });
  }
  // the booth picture lands over the four pages
  if (t > DAY.poster - 0.1) { const k = lin(t, DAY.poster - 0.1, DAY.poster + 1.15); const f = 1 - outX(Math.pow(k, 1.15)); s.put('booth', { x: 14 + f * 60, y: 1.1 + 120 * Math.pow(f, 1.1), z: -f * 40, yaw: -1.2 - f * 30, pitch: f * 34, rol: f * 16, w: 126, h: 126 * (1917 / 2520), k: 0.0006 + f * 0.010, phi: 60, lift: 1.4, corner: 1, wave: 0.12, ph: 4, gloss: 0.12 }); }
  // words printed on the table
  const f1 = arr(t, DAY.fifty, 0.4) * (1 - leave(t, st('s10') - 0.6, 0.5));
  if (f1 > 0) s.put('t-fifty', { x: GX - 160, y: 0.03, z: 4, w: 78, h: 78 * (1100 / 1400), alpha: f1 });
  const f2 = arr(t, DAY.ask, 0.3) * (1 - leave(t, st('s10') - 0.45, 0.45));
  if (f2 > 0) s.put('t-ask', { x: 0.6, y: 0.03, z: 112, w: 71.56, h: 66 * (740 / 1900) * 1.42, alpha: f2 });
  const f3 = arr(t, DAY.rest + 0.9, 0.3) * (1 - leave(t, DAY.poster - 0.5, 0.45));
  if (f3 > 0) s.put('t-labels', { x: 3, y: 0.03, z: 17.5, w: 160, h: 12, alpha: f3 });
};
const pagesText = (w: DayWorld, t: number) => {
  paint(w.txt.fifty, `f${t < DAY.fifty + 3 ? t.toFixed(3) : 'x'}`, (g) => { words(g, '50', 40, 640, 720, t - DAY.fifty, { track: -0.01, color: CHALK }); words(g, 'halaman', 52, 960, 300, t - DAY.fifty - 0.35, { color: CHALK }); });
  paint(w.txt.ask, `a${t < DAY.ask + 4 ? t.toFixed(3) : 'x'}`, (g, W) => { void W; words(g, 'Bagaimana', 30, 290, 300, t - DAY.ask, { color: CHALK }); words(g, 'menceritakannya?', 30, 600, 300, t - wd('s09', 'menceritakannya') + 0.2, { color: CHALK }); });
  paint(w.txt.labels, `l${t < DAY.rest + 4 ? t.toFixed(3) : 'x'}`, (g, W) => { KEEP.forEach((q, i) => words(g, q[4], ((20 + (i - 1.5) * 27) / 160 + 0.5) * W, 130, 84, t - DAY.rest - 0.85 - i * 0.13, { align: 'center', track: -0.005, weight: 540, color: CHALK })); });
};

/* ------------------------------------------------------------------ shot 2: the card, the phone, six skies, the board */
export const YEAR = (t: number) => path(t, [[wd('s12', 'untuk') + 0.05, 2012], [wd('s12', 'dari') + 0.1, 2016.5], [wd('s12', 'sampai') - 0.1, 2032], [wd('s12', '2045') + 0.3, 2045]]);
/** 0 = the phone in the room, 1 = its screen fills the picture */
export const PORTAL = (t: number) => move(t, DAY.open + 0.02, DAY.open + 1.75) * (1 - move(t, DAY.deal - 1.52, DAY.deal - 0.3));
const tableShot = (t: number, s: Studio) => {
  const T0 = DAY.table;
  const dim = 0.8 * io(lin(t, DAY.open + 0.05, DAY.open + 1.5)) * (1 - io(lin(t, DAY.deal - 0.9, DAY.deal + 0.4)));
  s.light = { dir: [-0.62, 0.66, 0.42], key: mix(1.15, 0.0, dim), sky: mix(0.54, 0.03, dim), gobo: 0.86, warm: 0.65, gx: 40, gz: -60 + (t - T0) * 1.2, night: dim };
  s.u.uHazeC.value.setRGB(mix(0.84, 0.006, dim), mix(0.84, 0.012, dim), mix(0.78, 0.017, dim));
  s.u.uHaze.value = 0.0016;
  s.place('table', 45, -2, 6);
  s.put('wall', { x: 0, y: -75, z: 0, w: 4000, h: 4000, tint: 0.80 });
  s.put('wall', { x: 0, y: 60, z: -230, pitch: 90, w: 2600, h: 520, tint: 0.86, emit: 0.10 * (1 - dim) });
  // the card in its holder
  const cd = move(t, DAY.deal - 1.2, DAY.deal + 0.6);
  s.put('card', { x: mix(0, -47, cd), y: mix(0.6, 0.12, cd), z: mix(0, 19, cd), pitch: mix(80, 0.3, cd), yaw: mix(0, 8, cd), oy: -0.5, w: 21, h: 29.7, gloss: 0.5, k: 0.0001 });
  if (cd < 0.02) s.place('stand', 0, 0.25, 1.2);
  // phone: up from below the frame, scans, opens, turns to us; later it lies on the table
  const up = outX(lin(t, DAY.scan, DAY.scan + 1.5));
  const near = PORTAL(t);
  const turn = move(t, DAY.open - 0.1, DAY.open + 1.1);
  const lay = move(t, DAY.deal - 0.62, DAY.deal + 0.62);
  if (t > DAY.scan - 0.05) {
    const br = Math.sin(t * 0.9) * 0.18 * (1 - turn);
    const x = mix(2.4, -39, lay); const y = mix(mix(-14, 17.4, up) + br, 0.5, lay) + 6 * Math.sin(lay * Math.PI); const z = mix(mix(25, 30, turn), 30, lay);
    const pitch = mix(mix(-4, 0, turn), -90, lay); const yaw = mix((4 + Math.sin(t * 0.55) * 1.4) * (1 - turn), 12, lay); const rol = mix((-5 * (1 - up) - 1.5) * (1 - turn), 0, lay);
    s.place('phone', x, y, z, yaw, pitch, rol);
    // screen plane 0.42 in front of the body
    const e = new THREE.Euler((pitch * Math.PI) / 180, (yaw * Math.PI) / 180, (rol * Math.PI) / 180, 'YXZ'); const nn = new THREE.Vector3(0, 0, 1).applyEuler(e);
    s.place('glass', x + nn.x * 0.425, y + nn.y * 0.425, z + nn.z * 0.425, yaw, pitch, rol);
    const gu = s.solids.glass.mat.uniforms;
    gu.uEm.value = 0.93 * (1 - 0.35 * lay);
    gu.uPort.value = 1 - io(lin(lay, 0.02, 0.5));
    const yr = YEAR(t); const w = cl((yr - 2012) / 33);
    const sp = 5.2 * dim; s.lamp([x + nn.x, y + nn.y, z + nn.z], [nn.x, nn.y, nn.z], 95, [mix(0.16, 1.0, w) * sp, mix(0.24, 0.62, w) * sp, mix(0.34, 0.34, w) * sp]);
  } else s.lampOff();
  // six prints, dealt in two rows
  for (let i = 0; i < 6; i++) {
    const a = DAY.deal - 0.12 + i * 0.19;
    if (t < a) continue;
    const k = lin(t, a, a + 1.15); const f = 1 - outX(Math.pow(k, 1.12));
    const c = i % 3; const r = Math.floor(i / 3);
    s.put('skies', { x: 2 + (c - 1) * 31.5 + 12 + f * 130, y: 0.12 + i * 0.03 + 44 * Math.pow(f, 1.2), z: -9 + r * 23.4 + f * 40 + (rnd(i, 41) - 0.5) * 1.4, yaw: (rnd(i, 42) - 0.5) * 7 - f * 70, rol: f * 26, pitch: -f * 14, w: 30, h: 20.75, uv: [c / 3, r === 0 ? 0.5 : 0, (c + 1) / 3, r === 0 ? 1 : 0.5], k: 0.0022 + f * 0.018, phi: 90 * rnd(i, 43), lift: 0.7 + 0.9 * rnd(i, 44), corner: Math.floor(rnd(i, 45) * 4), wave: 0.10, ph: i, gloss: 0.10 });
  }
  // the voting board beside them
  const bk = lin(t, DAY.vote - 0.35, DAY.vote + 0.95); const bf = 1 - outX(Math.pow(bk, 1.1));
  if (bk > 0) {
    s.put('board', { x: 112 + bf * 40, y: 0.3 + bf * 40, z: 2 - bf * 30, yaw: -3 - bf * 24, rol: bf * 20, w: 66, h: 66 * 0.6667, k: 0.0001 + bf * 0.004, phi: 0, wave: 0.03, gloss: 0.03 });
    s.place('pad', 69.5, 0.65, 26, 9); s.place('pen', 69.5, 0.62, 7, 78); s.place('cap', 69.5, 0.62, 7, 78);
    const nn = [[8, 0.0, -13, 4, 0], [9, 0.55, 7, 7, 4], [5, 1.1, 24, 3, 1]] as const;
    nn.forEach(([, d, dx, dz, id], i) => { const a = wd('s13', 'menulis') - 0.35 + d; if (t < a) return; const k = lin(t, a, a + 0.95); const f = 1 - outX(k); s.put('notes', { x: mix(112 + dx, 69.5, f), y: 0.62 + 20 * Math.sin(f * Math.PI) + f * 1.2, z: mix(4 + dz * 0.6, 26, f), yaw: [-6, 5, -2][i] + f * 40, rol: -24 * Math.sin(f * Math.PI), w: 7.6, h: 7.6, uv: noteUV(id), k: 0.02 + 0.05 * Math.sin(f * Math.PI), phi: 90, lift: 1.1, corner: 2 }); });
  }
  // camera
  const p1 = move(t, T0 - 0.3, DAY.scan + 0.6);
  const p3 = move(t, DAY.deal - 0.72, DAY.deal + 1.0);
  const p4 = move(t, DAY.vote - 0.7, DAY.vote + 1.2);
  const p5 = move(t, wd('s13', 'catatan') - 0.1, DAY.show + 1.0);
  type V = [number, number, number];
  const mv = (a: V, b: V, k: number): V => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  let pos = mv([-15, 24, 62], [0.5, 19.5, 57], p1); let look = mv([1, 14.4, 0], [0.6, 16.6, 0], p1);
  if (near > 0) { const q = Math.min(1, near * 1.35); pos = [mix(pos[0], 2.4, q), mix(pos[1], 17.4, q), 30.43 + Math.exp(mix(Math.log(pos[2] - 30.43), Math.log(5.9), near))]; look = mv(look, [2.4, 17.4, 0], q); }
  pos = mv(pos, [13 + 0.6 * (t - DAY.deal), 104, 36], p3); look = mv(look, [13 + 0.6 * (t - DAY.deal), 0, 3], p3);
  pos = mv(pos, [103 + 0.5 * (t - DAY.vote), 84, 40], p4); look = mv(look, [103 + 0.5 * (t - DAY.vote), 0, 6], p4);
  pos = mv(pos, [58, 118, 120], p5); look = mv(look, [48, 0, 6], p5);
  const dist = Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]);
  const card = Math.hypot(pos[0], pos[1] - 15, pos[2] - 1.6);
  s.view = { pos, look, fov: 34, lens: mix(mix(0.52, 0.05, near), 0.9, p3), focus: mix(mix(card, Math.max(3, pos[2] - 30.43), t < DAY.open ? up * 0.92 : 1), dist, p3), up: [0, 1, 0] };
};
const phoneUi = (w: DayWorld, t: number) => {
  const yr = YEAR(t);
  paint(w.ui, t.toFixed(3), (g, W, H) => {
    const open = lin(t, DAY.open, DAY.open + 0.75);
    const o = io(open);
    if (o < 1) {
      // camera preview of the card in front of the phone
      g.save(); if (o > 0) { g.beginPath(); g.rect(0, 0, W, H * (1 - o)); g.clip(); }
      const z = mix(0.86, 1.12, outX(lin(t, DAY.scan + 0.3, DAY.open))); const iw = 1684; const cw = (iw * 0.62) / z; const ch = (cw * H) / W; g.drawImage(w.card, iw / 2 - cw / 2, 1412 - ch * 0.5, cw, ch, 0, 0, W, H);
      g.fillStyle = 'rgba(4,10,13,.34)'; g.fillRect(0, 0, W, H);
      const k = outX(lin(t, DAY.scan + 0.75, DAY.scan + 1.5)); const lock = outX(lin(t, DAY.open - 0.55, DAY.open - 0.1)); const q = 291.5 * z + mix(mix(150, 62, k), 34, lock); const cx = W / 2; const cy = H * 0.5; g.save(); g.beginPath(); g.roundRect(cx - q, cy - q, q * 2, q * 2, 54); g.clip(); g.drawImage(w.card, iw / 2 - cw / 2, 1412 - ch * 0.5, cw, ch, 0, 0, W, H); g.restore();
      g.strokeStyle = lock > 0.02 ? '#f3e27c' : '#eef5f0'; g.lineWidth = 11; g.lineCap = 'round'; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = cx + sx * q; const y = cy + sy * q; g.beginPath(); g.moveTo(x - sx * 120, y); g.lineTo(x - sx * 54, y); g.quadraticCurveTo(x, y, x, y - sy * 54); g.lineTo(x, y - sy * 120); g.stroke(); }
      if (lock > 0) { g.globalAlpha = lock; g.fillStyle = '#f3e27c'; g.beginPath(); g.roundRect(W / 2 - 330, cy + q + 70 - 20 * (1 - lock), 660, 92, 46); g.fill(); setFont(g, 46, 520, -0.02); g.fillStyle = '#17262b'; g.textAlign = 'center'; g.fillText('ranu-kumbolo.vercel.app', W / 2, cy + q + 131 - 20 * (1 - lock)); g.globalAlpha = 1; }
      g.restore();
    }
    if (open > 0) {
      const a = io(lin(t, DAY.deal - 1.75, DAY.deal - 1.45)); g.globalAlpha = a;
      const gr = g.createLinearGradient(0, H * 0.66, 0, H); gr.addColorStop(0, 'rgba(6,17,23,0)'); gr.addColorStop(0.45, 'rgba(6,17,23,.55)'); gr.addColorStop(1, 'rgba(6,17,23,.82)'); g.fillStyle = gr; g.fillRect(0, H * 0.66, W, H * 0.34);
      g.fillStyle = '#eef5f0'; g.textAlign = 'left'; setFont(g, 58, 540, -0.01); g.fillText('Langit Ranu Kumbolo', 70, 218);
      setFont(g, 240, 540, 0); g.fillText(String(Math.round(yr)), 62, H - 372);
      const x0 = 74; const x1 = W - 74; const y = H - 250; const p = cl((yr - 2012) / 33); const x = mix(x0, x1, p);
      g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = 'rgba(238,245,240,.28)'; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.strokeStyle = '#f0a456'; if (p > 0.001) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x, y); g.stroke(); }
      const press = 0; g.fillStyle = 'rgba(238,245,240,.22)'; g.beginPath(); g.arc(x, y, 34 + 34 * press, 0, 7); g.fill(); g.fillStyle = '#f7fbf7'; g.beginPath(); g.arc(x, y, 34, 0, 7); g.fill();
      setFont(g, 42, 470, -0.01); g.fillStyle = 'rgba(238,245,240,.78)'; g.fillText('2012', x0 - 6, y + 98); g.textAlign = 'right'; g.fillText('2045', x1 + 6, y + 98);
      // share of artificial light against natural: 57.8 -> 282 of 171 (report 4.4)
      g.globalAlpha = 1;
    }
    // speaker pill
    g.fillStyle = '#030506'; g.beginPath(); g.roundRect(W / 2 - 130, 34, 260, 74, 37); g.fill();
  });
};
const phoneSky = (t: number): LakeState => {
  const yr = YEAR(t); const B = 108 * Math.pow(1.0492, yr - 2025); const glow = 0.32 * Math.pow(B / 57.8, 1.65);
  return { sky: { lst: 14.75 + 0.01 * (t - DAY.open), t, glow, mw: mix(1.05, 0.62, cl((yr - 2020) / 25)), lim: 6.5 - 1.6 * cl((yr - 2020) / 25), exposure: 2.2 / Math.pow(1 + glow * 0.16, 0.9) }, view: { az: 84, alt: 17, fov: 66, pos: [3, 2.2, 0] }, mist: 0.4, wind: 0.8, land: 1.8 };
};

/* ------------------------------------------------------------------ the game: six prints, two are chosen */
type V3 = [number, number, number];
const mv3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const ORDER = [0, 1, 5, 3, 2, 4];
const PICKED: Record<number, number> = { 1: 0, 5: 1 };
const gameShot = (t: number, s: Studio) => {
  const T0 = CUT.game;
  s.light = { dir: [-0.6, 0.70, 0.38], key: 1.2, sky: 0.60, gobo: 0.86, warm: 0.6, gx: 30, gz: -30 + (t - T0) * 1.5 };
  s.u.uHazeC.value.setRGB(0.7, 0.71, 0.67); s.u.uHaze.value = 0.0008; s.lampOff();
  s.place('table', 0, -2, 0);
  const tp = wd('s16', 'memilih') - 0.12;
  const sel = move(t, tp, tp + 1.5);
  for (let p = 0; p < 6; p++) {
    const id = ORDER[p]; const c = p % 3; const r = Math.floor(p / 3); const q = PICKED[p];
    const settle = 1 - outX(lin(t, T0 - 0.5 + p * 0.05, T0 + 0.9 + p * 0.05));
    let x = (c - 1) * 32.2 + (rnd(p, 71) - 0.5) * 1.2 + settle * (c - 1) * 5; let z = -13 + r * 23.4 + (rnd(p, 72) - 0.5) * 1.0; let y = 0.12 + p * 0.03; let yaw = (rnd(p, 73) - 0.5) * 6; let tint = 1;
    if (q !== undefined) { const k = move(t, tp + q * 0.34, tp + 1.35 + q * 0.34); x = mix(x, q ? 21.6 : -21.6, k); z = mix(z, -3, k); y = mix(y, 15, k) + 5 * Math.sin(k * Math.PI) + 0.35 * Math.sin(t * 1.4 + q * 2) * k; yaw = mix(yaw, q ? 2.4 : -2.4, k); s.put('skies', { x, y, z, yaw, pitch: 2.2 * Math.sin(t * 0.9 + q) * k, rol: 1.2 * Math.sin(t * 0.8 + q * 1.7) * k, w: mix(30, 38, k), h: mix(20.75, 26.3, k), uv: [(id % 3) / 3, id < 3 ? 0.5 : 0, ((id % 3) + 1) / 3, id < 3 ? 1 : 0.5], k: 0.0022, phi: 60, lift: 0.8, corner: q ? 1 : 3, wave: 0.10, ph: p, gloss: 0.10, emit: 0.16 * k }); continue; }
    x += Math.sign(x || (r ? 1 : -1)) * 5 * sel; tint = mix(1, 0.62, sel);
    s.put('skies', { x, y, z, yaw, w: 30, h: 20.75, uv: [(id % 3) / 3, id < 3 ? 0.5 : 0, ((id % 3) + 1) / 3, id < 3 ? 1 : 0.5], k: 0.0022, phi: 90 * rnd(p, 74), lift: 0.7 + 0.9 * rnd(p, 75), corner: Math.floor(rnd(p, 76) * 4), wave: 0.10, ph: p, gloss: 0.10, tint });
  }
  const a = path(t, [[T0 - 0.7, 0], [T0 + 1.5, 0.93], [CUT.runding + 0.6, 1]]);
  const pos = mv3([-34, 44, 58], [0, 96, 33], a); const look = mv3([-13, 0, -2], [0, 0, -0.4], a);
  s.view = { pos, look, fov: 34, lens: 1.0, focus: Math.hypot(pos[0] - look[0], pos[1] - look[1] - 12 * sel, pos[2] - look[2]), up: [0, 1, 0] };
};
/* ------------------------------------------------------------------ the print they did not choose */
const cetakShot = (t: number, s: Studio) => {
  const T0 = CUT.cetak;
  s.light = { dir: [-0.6, 0.66, 0.42], key: 1.15, sky: 0.58, gobo: 0.84, warm: 0.62, gx: 12, gz: -22 + (t - T0) * 1.6 };
  s.u.uHazeC.value.setRGB(0.7, 0.71, 0.67); s.u.uHaze.value = 0.0008; s.lampOff();
  s.place('table', 0, -2, 0);
  const f = 1 - outX(lin(t, T0 - 0.42, T0 + 0.75));
  s.put('sky4', { x: 17 + f * 46, y: 0.2 + 26 * Math.pow(f, 1.1), z: -2 - f * 8, yaw: -3 - f * 26, rol: f * 20, pitch: -f * 10, w: 54, h: 54 * 0.6917, k: 0.0012 + f * 0.012, phi: 70, lift: 1.1, corner: 1, wave: 0.12, ph: 3, gloss: 0.10, emit: 0.10 });
  s.put('t-kenapa', { x: -31.6, y: 0.03, z: 1, w: 39, h: 39 * 0.6 });
  const star = wd('s17', 'bintangnya') - 0.62;
  const k = move(t, star, star + 1.5);
  const d = t - T0;
  let pos = mv3([-5, 101 - 1.8 * d, 40], [16 + 1.1 * (t - star), 40, 13], k); let look = mv3([-5, 0, 0.5], [15 + 1.1 * (t - star), 0, -5.5], k);
  s.view = { pos, look, fov: 34, lens: mix(0.8, 1.0, k), up: [0, 1, 0] }; void look; void pos;
};

/* ------------------------------------------------------------------ the board fills up */
const HAND = [1, 3, 14, 5, 8, 13, 16, 9, 0, 17, 4, 12, 7, 18, 2, 10, 19, 15, 11, 16, 6, 18, 17, 19, 16, 17, 18, 19, 17, 16];
const notePose = (i: number) => {
  // five rows from under the title to the lower edge, each covering the empty half of the one above; columns wander like the real board's
  const n = NN - 1 - i; const top = n < 30; const j = top ? 29 - n : (i * 7) % 30; const col = j % 6; const row = Math.floor(j / 6);
  const id = top ? HAND[(j * 11 + 4) % 30] : 16 + (i % 4);
  // only the lowest row is free to curl; a note under another one lies nearly flat
  const free = top && row === 4;
  return { x: -26.8 + col * 10.7 + (rnd(i, 51) - 0.5) * 5.0 + (rnd(col, 50) - 0.5) * 2.4, z: -2.9 + row * 5.6 + (rnd(col, 49) - 0.5) * 4.2 + (rnd(i, 52) - 0.5) * 2.6, yaw: (rnd(i, 55) - 0.5) * 21 + (rnd(col, 48) - 0.5) * 7, k: free ? 0.012 + 0.014 * rnd(i, 59) : 0.002 + 0.007 * rnd(i, 59), lift: free ? 0.45 + rnd(i, 60) * 0.7 : top ? 0.10 + rnd(i, 60) * 0.20 : 0.05, uv: noteUV(id) };
};
const NN = 64;
/** each note rests on the ones below it: its height is the highest point of every earlier note it covers */
const POSE = (() => {
  const q = Array.from({ length: NN }, (_, i) => ({ ...notePose(i), y: 0.4 }));
  for (let i = 1; i < NN; i++) for (let j = 0; j < i; j++) if (Math.abs(q[i].x - q[j].x) < 8.3 && Math.abs(q[i].z - q[j].z) < 8.3) q[i].y = Math.max(q[i].y, q[j].y + 0.05 + q[j].lift * 0.9 + q[j].k * 7.2);
  return q;
})();
const notesCam = (t: number) => { const p = move(t, NOTES_T.a - 0.4, NOTES_T.full + 1.4); const pos: V3 = [mix(-14, 5, p), mix(54, 72, p), mix(46, 27, p)]; const look: V3 = [mix(-4, 0, p), 0, mix(5, 1.5, p)]; return { pos, look }; };
const notesShot = (t: number, s: Studio) => {
  boardOnTable(t, s);
  s.place('table', 0, -2, 0);
  s.view = { ...notesCam(t), fov: 34, lens: 0.9, up: [0, 1, 0] };
};
const boardOnTable = (t: number, s: Studio) => {
  s.light = { dir: [-0.6, 0.72, 0.36], key: 1.12, sky: 0.58, gobo: 0.86, warm: 0.6, gx: 10, gz: -20 + (t - NOTES_T.a) * 1.4 };
  s.u.uHazeC.value.setRGB(0.7, 0.71, 0.67); s.u.uHaze.value = 0.0008; s.lampOff();
  s.put('board', { x: 0, y: 0.3, z: 0, w: 66, h: 44, wave: 0.03, k: 0.0001 });
  for (let i = 0; i < NN; i++) {
    const a = NOTES_T.a + 0.05 + (NOTES_T.full - NOTES_T.a) * Math.pow(i / NN, 0.62) * 0.96;
    if (t < a - 0.95) continue;
    const f = 1 - outX(lin(t, a - 0.95, a + 0.1));
    const q = POSE[i];
    s.put('notes', { x: q.x + f * 46 * (rnd(i, 53) - 0.5), y: q.y + 40 * Math.pow(f, 1.1), z: q.z + f * 50 * (rnd(i, 54) - 0.2), yaw: q.yaw + f * 120 * (rnd(i, 56) - 0.5), rol: f * 50 * (rnd(i, 57) - 0.5), pitch: f * 46 * (rnd(i, 58) - 0.5), w: 7.6, h: 7.6, uv: q.uv, k: q.k + f * 0.06, phi: 90, lift: q.lift, corner: 2 + (i % 2) });
  }
};
/* ------------------------------------------------------------------ the applause is one of six prints, all of them moving; then along the table to the board */
const enamShot = (t: number, s: Studio) => {
  const T0 = CUT.enam;
  boardOnTable(t, s);
  s.place('table', -46, -2, 0);
  const u = t - T0;
  const a = io(lin(u, 0, 1.45)); const b = io(lin(u, 1.75, CUT.notes - T0 + 0.05));
  const wake = io(lin(u, 0.0, 0.55)); // the picture was a screen; now it is paper in the room's light
  const X0 = -97; const PW2 = 31.2; const HH = (PW2 * 1168) / 2008;
  const spot = (c: number, r: number, i: number): [number, number, number] => [X0 + (c - 1) * 34.2 + (rnd(i, 91) - 0.5) * 1.4, -11.2 + r * 21.4 + (rnd(i, 92) - 0.5) * 1.2, (rnd(i, 93) - 0.5) * 5.6];
  const [mx, mz] = spot(2, 1, 5);
  s.put('v-main', { x: mx, y: 0.32 + 1.2 * (1 - wake), z: mz, yaw: 1.3 * a, w: PW2, h: HH, k: 0.0016 * wake + 0.0001, phi: 60, lift: 0.8 * wake, corner: 1, wave: 0.08 * wake, ph: 5, gloss: 0.10 * wake, tint: wake, emit: 1 - wake * 0.9 });
  for (let i = 0; i < 5; i++) { const [x, z, yaw] = spot(i % 3, Math.floor(i / 3), i); s.put('v-rest', { x, y: 0.16 + i * 0.03, z, yaw, w: PW2, h: HH, uv: [(i % 3) / 3, i < 3 ? 0.5 : 0, ((i % 3) + 1) / 3, i < 3 ? 1 : 0.5], k: 0.0018, phi: 90 * rnd(i, 94), lift: 0.7 + 0.8 * rnd(i, 95), corner: Math.floor(rnd(i, 96) * 4), wave: 0.10, ph: i, gloss: 0.10, emit: 0.10 }); }
  const h0 = (PW2 * (1920 / 2008)) / 2 / (Math.tan((17 * Math.PI) / 180) * (16 / 9)); // the print fills the frame exactly
  const y0 = 0.32 + 1.2 + h0;
  let pos: V3 = [mix(mx, X0 + 1.5 * u, a), Math.exp(mix(Math.log(y0), Math.log(102), a)), mix(mz + 0.0001, 15, a)]; let look: V3 = [mix(mx, X0 + 1.5 * u, a), 0, mix(mz, 1.2, a)];
  const n = notesCam(t); pos = mv3(pos, n.pos, b); look = mv3(look, n.look, b); pos[1] += 9 * Math.sin(b * Math.PI);
  s.view = { pos, look, fov: 34, lens: 0.9 * wake, up: [0, Math.max(0.0001, a), -Math.max(0, 1 - a)] };
};
/* ------------------------------------------------------------------ the real board, close: what people wrote */
const makroShot = (t: number, s: Studio) => {
  const T0 = CUT.makro;
  s.light = { dir: [-0.5, 0.8, 0.3], key: 0.0, sky: 0.02, gobo: 0, warm: 0.5 };
  s.u.uHazeC.value.setRGB(0.3, 0.3, 0.28); s.u.uHaze.value = 0; s.lampOff();
  s.put('papan-asli', { x: 0, y: 0, z: 0, w: 100, h: 56.25, tint: 0, emit: 1.06 });
  const at = (px: number, py: number): [number, number] => [(px / 2400 - 0.5) * 100, (py / 1350 - 0.5) * 56.25];
  const A = at(1125, 420); const B = at(1500, 812); const C = at(1893, 372);
  const k1 = move(t, wd('s18', 'dan') - 0.35, wd('s18', 'situsnya') + 0.5); const k2 = move(t, wd('s18', 'ada', 1) - 0.25, wd('s18', 'menulis') + 0.75);
  const d = t - T0;
  const cx = mix(mix(A[0] + 0.5 * d, B[0] + 0.4 * d - 0.8, k1), C[0] + 0.25 * (d - 4), k2); const cz = mix(mix(A[1], B[1], k1), C[1] + 0.3, k2);
  const h = 29 + 5 * Math.sin(k1 * Math.PI) + 4 * Math.sin(k2 * Math.PI) - 0.8 * d + 1.4 * k1 + 1.2 * k2;
  const pos: V3 = [cx - 0.5 + 0.16 * d, h * 0.95, cz + h * 0.32]; const look: V3 = [cx, 0, cz];
  s.view = { pos, look, fov: 34, lens: 1.15, up: [0, 1, 0], roll: mix(mix(-2.2, 1.2, k1), -0.6, k2) };
};
/* ------------------------------------------------------------------ evening: the notes let go of the board */
export const RISE = (i: number) => CUT.naik + 0.55 + 1.5 * rnd(i, 81);
const naikShot = (t: number, s: Studio) => {
  const T0 = CUT.naik;
  const n = io(lin(t, T0 - 0.35, T0 + 1.5));
  s.light = { dir: [mix(-0.6, -0.8, n), mix(0.72, 0.42, n), mix(0.36, 0.42, n)], key: mix(1.0, 0.44, n), sky: mix(0.55, 0.10, n), gobo: mix(0.86, 0.25, n), warm: mix(0.6, 4.4, n), gx: 10, gz: -8 + (t - T0) * 5, night: n };
  s.u.uHazeC.value.setRGB(mix(0.7, 0.004, n), mix(0.71, 0.009, n), mix(0.67, 0.014, n)); s.u.uHaze.value = mix(0.0008, 0.0002, n);
  // the board keeps a warm light that shines on the notes from below
  s.lamp([0, -10, 4], [0, 1, -0.12], 2600, [1.1 * n, 0.66 * n, 0.28 * n]);
  s.place('table', 0, -2, 0);
  s.put('board', { x: 0, y: 0.3, z: 0, w: 66, h: 44, wave: 0.03, k: 0.0001, emit: 0.10 * n });
  for (let i = 0; i < NN; i++) {
    const q = POSE[i]; const u = Math.max(0, t - RISE(i)); const up = 9 * u * u + 6 * u * (1 - Math.exp(-u * 3)); const sw = 1 - Math.exp(-u * 1.6);
    s.put('notes', { x: q.x * (1 + 0.22 * u) + Math.sin(u * 1.7 + i) * 4 * sw, y: q.y + up, z: q.z + Math.cos(u * 1.4 + i * 1.7) * 4 * sw - 5 * u, yaw: q.yaw + 60 * (rnd(i, 82) - 0.5) * u, pitch: 40 * Math.sin(u * 2.0 + i) * sw, rol: 38 * Math.sin(u * 1.6 + i * 2.1) * sw, w: 7.6, h: 7.6, uv: q.uv, k: q.k + 0.045 * sw * Math.sin(u * 3 + i), phi: 90, lift: q.lift, corner: 2 + (i % 2), emit: n * mix(0.10, 0.16, sw) });
  }
  const { pos, look, c } = naikCam(t);
  s.view = { pos, look, fov: mix(34, 46, c), lens: 0.8, focus: Math.hypot(pos[0], pos[1] - look[1], pos[2]), up: [0, 1, 0] };
  // the lake at dusk stands behind the table, always square to the camera
  const f = new THREE.Vector3(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]).normalize(); const R = 900; const hh = 2 * R * Math.tan((s.view.fov * Math.PI) / 360) * 1.03;
  s.put('wide', { x: pos[0] + f.x * R, y: pos[1] + f.y * R, z: pos[2] + f.z * R, pitch: 90 + (Math.asin(f.y) * 180) / Math.PI, yaw: (Math.atan2(-f.x, -f.z) * 180) / Math.PI, w: (hh * 16) / 9, h: hh, tint: 0.0001, emit: 0.93 * n });
};
const naikCam = (t: number) => {
  const c = path(t, [[CUT.naik - 0.4, 0], [CUT.naik + 1.1, 0.16], [CUT.naik + 2.9, 1]]);
  const pos: V3 = [mix(4, 0, c), mix(66, 30, c), mix(34, 74, c)]; const look: V3 = [0, mix(0, 34, c), mix(1.5, 0, c)];
  return { pos, look, c, tilt: (Math.asin((look[1] - pos[1]) / Math.hypot(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2])) * 180) / Math.PI };
};
const cetakText = (w: DayWorld, t: number) => {
  paint(w.txt.kenapa, `k${t.toFixed(3)}`, (g) => { words(g, 'Kenapa bukan', 20, 330, 240, t - wd('s17', 'kenapa') + 0.26); words(g, 'yang ini?', 20, 600, 240, t - wd('s17', 'kenapa') - 0.18); });
};

export const drawDay = (w: DayWorld, q: DayState, r: THREE.WebGLRenderer, pw: number, ph: number) => {
  const { s } = w; const t = q.t;
  let fb: [number, number, number, number] = [0, 0, 0, 120];
  const full = () => { if (w.wide.width !== pw || w.wide.height !== ph) w.wide.setSize(pw, ph); (w.s.solids.glass.mat.uniforms.uFrame.value as THREE.Vector2).set(pw, ph); };
  if (q.shot === 'pages') { pagesText(w, t); fb = [10, 10, 10, 235]; s.lampOff(); }
  if (q.shot === 'table') { if (t > DAY.scan - 0.1) { if (t > DAY.open - 0.05) { if (t > DAY.deal - 0.7) drawLake(w.lake, phoneSky(t), r, w.scr.width, w.scr.height, w.scr); if (t < DAY.deal + 0.2) { full(); drawLake(w.lake, { ...phoneSky(t), view: { az: 83 - 0.35 * (t - DAY.open), alt: 17.5, fov: 60 - 0.8 * (t - DAY.open), pos: [3, 2.2, 0] } }, r, pw, ph, w.wide); } } phoneUi(w, t); } fb = t < DAY.deal - 0.6 ? [0, 8, 10, 62] : [45, 0, 5, 125]; }
  if (q.shot === 'notes' || q.shot === 'makro') fb = [0, 2, 0, 62];
  if (q.shot === 'enam') {
    fb = [-66, 2, 0, 128];
    const put = (x: THREE.CanvasTexture, i: HTMLImageElement | null) => { if (!i) return; const c = x.image as HTMLCanvasElement; (c.getContext('2d') as CanvasRenderingContext2D).drawImage(i, 0, 0, c.width, c.height); x.needsUpdate = true; };
    put(w.vm, PRINTS.m); put(w.vr, PRINTS.r);
  }
  if (q.shot === 'naik') { fb = [0, 20, 0, 80]; full(); drawLake(w.lake, finaleLake(t, { ...finaleView(CUT.langit), alt: naikCam(t).tilt * 0.5 - 5.5, fov: 46, az: 86 }), r, pw, ph, w.wide); }
  if (q.shot === 'game') fb = [0, 6, 2, 74];
  if (q.shot === 'cetak') { cetakText(w, t); fb = [0, 4, 0, 74]; }
  s.render(r, pw, ph, t, ({ pages: pagesShot, table: tableShot, game: gameShot, cetak: cetakShot, notes: notesShot, makro: makroShot, naik: naikShot, enam: enamShot })[q.shot], { samples: q.n, focusBox: fb, exposure: 1.1, bloom: q.shot === 'table' ? 0.10 : 0.04 });
};
