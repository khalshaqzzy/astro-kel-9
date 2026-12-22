// Scorpius, from the catalogue: the guide points at it in the night, the group's names hang on it at the end.
import { toFrame, type View } from './sky';

/** right ascension, declination (degrees): beta delta pi sigma Antares tau epsilon mu zeta eta theta iota kappa lambda */
export const SCO: [number, number][] = [[241.36, -19.8], [240.08, -22.62], [239.71, -26.11], [245.3, -25.59], [247.35, -26.43], [248.97, -28.22], [252.54, -34.29], [252.97, -38.05], [253.65, -42.36], [258.04, -43.24], [264.33, -43.0], [266.9, -40.13], [265.62, -39.03], [263.4, -37.1]];
export const LINKS = [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13]];
/** where a star stands over the lake (azimuth, altitude in degrees) at a sidereal time in hours */
export const horizon = (ra: number, de: number, lst: number): [number, number] => {
  const la = -0.140435; const H = ((lst * 15 - ra) * Math.PI) / 180; const d = (de * Math.PI) / 180;
  const al = Math.asin(Math.sin(la) * Math.sin(d) + Math.cos(la) * Math.cos(d) * Math.cos(H));
  return [(Math.atan2(-Math.sin(H) * Math.cos(d), Math.sin(d) * Math.cos(la) - Math.cos(d) * Math.sin(la) * Math.cos(H)) * 180) / Math.PI, (al * 180) / Math.PI];
};
/** the constellation in frame px */
export const scorpius = (v: View, lst: number) => SCO.map(([ra, de]) => { const q = toFrame(v, ...horizon(ra, de, lst)); return q ? { x: q.x * 1920, y: q.y * 1080 } : { x: -9999, y: -9999 }; });
