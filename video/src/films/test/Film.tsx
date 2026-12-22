// Bench: clean plates of our own sets, used as prints inside the film (poster, QR card, dawn print).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Set3D } from '../main/gl/engine';
import { drawLake, loadLake, type LakeState } from '../main/gl/lake';
import { drawMap, loadMap, type MapState } from '../main/gl/map';
const base = { t: 3, glow: 0.34, lim: 6.6, mw: 1, lst: 14.6, exposure: 2.15 };
const LAKE: LakeState[] = [
  { sky: base, view: { az: 80, alt: 9, fov: 50, pos: [6, 2.4, 0] }, mist: 0.35, land: 1.9 },
  { sky: { ...base, sun: 14, lst: 20, glow: 0.2, exposure: 0.42 }, view: { az: 80, alt: 6, fov: 50, pos: [6, 2.4, 0] }, mist: 0.15, land: 1 },
  { sky: { ...base, glow: 2.1, mw: 1.05, exposure: 2.05, hot: [0.8, 0.8, 0.8, 0.8, 0.8] }, view: { az: 90, alt: 90, fov: 198, a: 0.02 }, mist: 0, land: 1.5, disc: 1 },
  { sky: { ...base, lst: 15.6 }, view: { az: 96, alt: 38, fov: 62, pos: [6, 2.4, 0] }, mist: 0.35, land: 1.9 },
];
const MAP: MapState[] = [
  { t: 3, view: { x: 2, z: -2, dist: 215, tilt: 0, rot: 0, fov: 34 }, lights: 1, relief: 1, exposure: 1.9 },
  { t: 3, view: { x: 0, z: -1, dist: 178, tilt: 0, rot: 0, fov: 34 }, lights: 1, relief: 1, exposure: 1.9, rings: [[1.35, 1], [7, 1], [48, 0.85]], ringFill: 1, shield: 1 },
];
export const Film: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: '#000' }}>{f < 4 ? <Set3D id="lake" load={loadLake} draw={drawLake} state={LAKE[f]} /> : <Set3D id="map" load={loadMap} draw={drawMap} state={MAP[Math.min(1, f - 4)]} />}</AbsoluteFill>;
};
export const duration = 6;
