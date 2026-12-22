// The lake of the last scene, shared by the finale and by the table that opens onto it.
import { CUT } from '../cuts';
import { cl, en, io, lin, mix, path, pathLog, wd } from '../time';
import { CAMP_CAM, type LakeState } from './lake';
import type { View } from './sky';

const A = CUT.langit;
const Z = en('s20');
/** the closing music's beats: the night theme ends with the film (see tools/mix.py) */
const BEAT = 60 / 97.15;
const T0 = CUT.end - 106.55 + 0.138;
/** first beat at or after a moment */
export const beat = (t: number) => T0 + Math.ceil((t - T0) / BEAT - 1e-6) * BEAT;
/** the end, in order: small tent, big tent, the camera looks up into the clean dark, eleven stars come down into a column and each opens a name;
 *  the names close, the stars turn like star trails into one level line, and the title rises from it with its reflection */
export const FIN = (() => {
  const small = beat(Z + 0.02); const big = small + BEAT; const names = beat(Z + 3.3); const step = BEAT / 2; const last = names + 10 * step; const out = beat(last + 3.2); const turn = out + 0.35; const line = beat(turn + 1.75);
  return { small, big, climb: big + 0.4, names, step, last, out, turn, line, title: line - 0.25, group: line + 2 * BEAT, course: line + 2 * BEAT + 0.22 };
})();
export const finaleView = (t: number): View => {
  const k = io(lin(t, FIN.climb, FIN.names + 0.5));
  const d = cl(t - FIN.climb, 0, 20); // the sky never stops
  const az = path(t, [[A - 1, 86], [wd('s20', 'lewat'), 83.5], [Z, 81.5]]); const alt = path(t, [[A - 1.2, -9], [A, -4], [wd('s20', 'sulit'), 8.6], [Z, 6.8]]); const fov = path(t, [[A - 1, 47], [wd('s20', 'lewat'), 50], [Z, 48]]);
  return { az: mix(az, SKYWARD.az, k) - 0.10 * d * k, alt: mix(alt, SKYWARD.alt, k) + 0.06 * d * k, fov: mix(fov, SKYWARD.fov, k), pos: [path(t, [[A - 0.5, CAMP_CAM[0] - 0.4], [Z, CAMP_CAM[0] + 1.2]]), CAMP_CAM[1], 0] };
};
/** the plain part of the sky behind the names */
const SKYWARD = { az: Number(process.env.REMOTION_AZ ?? 24), alt: Number(process.env.REMOTION_ALT ?? 62), fov: Number(process.env.REMOTION_FOV ?? 52) };
export const finaleLake = (t: number, view = finaleView(t)): LakeState => {
  const lost = io(lin(t, wd('s20', 'mudah') - 0.2, wd('s20', 'hilang') + 0.7));
  const back = io(lin(t, wd('s20', 'obrolan') + 0.3, wd('s20', 'menjaganya') + 0.9));
  const off = (a: number) => 1 - pathLog(t, [[a, 0.001], [a + 0.10, 0.8], [a + 0.55, 1]]);
  const dark = io(lin(t, FIN.small, FIN.big + 1.6)); // both lamps are out: the eye opens
  const calm = io(lin(t, FIN.climb + 0.6, FIN.names + 0.8)); // then only the names matter
  const glow = mix(mix(mix(0.5, 2.7, lost), 0.26, back), 0.10, dark);
  return {
    sky: { lst: 14.72 + 0.0055 * (t - A), t, glow, mw: mix(mix(mix(mix(0.9, 0.5, lost), 1.02, back), 1.16, dark), 0.5, calm), lim: mix(mix(mix(mix(6.2, 4.3, lost), 6.5, back), 7.1, dark), 4.5, calm), exposure: mix(mix(mix(2.1 / Math.pow(1 + glow * 0.16, 0.9), 2.05, back), 2.3, dark), 1.25, calm) },
    view, mist: 0.4, wind: 0.8, land: mix(1.85, 1.6, dark), lamp: [off(FIN.big), off(FIN.small)],
  };
};
/** the notes' picture: 4 x 5 cells; 0-15 carry real handwriting, 16-19 are blank */
export const noteUV = (id: number): [number, number, number, number] => { const c = id % 4; const r = Math.floor(id / 4); return [c / 4 + 0.004, 1 - (r + 1) / 5 + 0.0032, (c + 1) / 4 - 0.004, 1 - r / 5 - 0.0032]; };
