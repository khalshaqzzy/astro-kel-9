// The lake of the last scene, shared by the finale and by the table that opens onto it.
import { CUT } from '../cuts';
import { cl, en, io, lin, mix, path, wd } from '../time';
import { CAMP_CAM, type LakeState } from './lake';
import type { View } from './sky';

const A = CUT.langit;
export const T_TITLE = en('s20') + 0.35;
export const finaleView = (t: number): View => ({
  az: path(t, [[A - 1, 86], [wd('s20', 'lewat'), 83.5], [T_TITLE + 8, 79]]),
  alt: path(t, [[A - 1.2, -9], [A, -4], [wd('s20', 'sulit'), 12.5], [wd('s20', 'lewat') + 1, 14.4], [T_TITLE + 1, 15.6], [T_TITLE + 8, 14.8]]),
  fov: path(t, [[A - 1, 47], [wd('s20', 'lewat'), 50], [T_TITLE, 52], [T_TITLE + 8, 50]]),
  pos: [path(t, [[A - 0.5, CAMP_CAM[0] - 0.4], [wd('s20', 'lewat'), CAMP_CAM[0] + 1.4], [T_TITLE + 1, 3], [T_TITLE + 8, 12]]), CAMP_CAM[1], 0],
});
export const finaleLake = (t: number, view = finaleView(t)): LakeState => {
  const lost = io(lin(t, wd('s20', 'mudah') - 0.2, wd('s20', 'hilang') + 0.7));
  const back = io(lin(t, wd('s20', 'obrolan') + 0.3, wd('s20', 'menjaganya') + 0.9));
  const glow = mix(mix(0.5, 2.7, lost), 0.26, back);
  return {
    sky: { lst: 14.72 + 0.0055 * (t - A) + 0.30 * io(lin(t, wd('s20', 'kami'), T_TITLE + 3)), t, glow, mw: mix(mix(0.9, 0.5, lost), 1.08, back), lim: mix(mix(6.2, 4.3, lost), 6.7, back), exposure: mix(2.1 / Math.pow(1 + glow * 0.16, 0.9), 2.15, back) },
    view, mist: 0.4, wind: 0.8, land: 1.85,
    boards: [{ id: 'title', az: 80, alt: 21.6, wide: 45, px: [1560, 340], op: t > T_TITLE - 0.05 ? 1 : 0, gain: 0.40, p: { t: cl(t - T_TITLE, 0, 3.2) } }],
  };
};
/** the notes' picture: 4 x 5 cells; 0-15 carry real handwriting, 16-19 are blank */
export const noteUV = (id: number): [number, number, number, number] => { const c = id % 4; const r = Math.floor(id / 4); return [c / 4 + 0.004, 1 - (r + 1) / 5 + 0.0032, (c + 1) / 4 - 0.004, 1 - r / 5 - 0.0032]; };
