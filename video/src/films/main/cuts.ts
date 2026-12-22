// Where each shot of the booth part starts (seconds), and which second of its clip is on screen at that moment.
import { DAY, NOTES_T } from './gl/daytimes';
import { en, st, wd } from './time';

const hai = st('hai') - 2.3;
const tiga = st('tiga') - 3.3; // clip second 0 = source 47.7; the count starts at source 51.0
const sky = st('sky') - 3.9;
export const CUT = {
  foto: DAY.show, datang: 157.92, hai, salam: st('s15') - 0.2, poster: wd('s15', 'kami') - 0.5, layar: wd('s15', 'layar') - 0.42, pindai: wd('s15', 'mereka') - 0.12,
  meja: st('s16') - 0.42, game: wd('s16', 'dari') - 0.14, tiga: tiga, pikir: wd('s17', 'waktu') - 0.42, cetak: wd('s17', 'ketika') - 0.18, tunjuk: sky, notes: NOTES_T.a,
  makro: wd('s18', 'ada') - 0.16, tim: wd('s18', 'semeru') + 0.42, juara: wd('s19', 'juara') - 0.02, naik: st('s20') - 1.9, langit: st('s20') + 0.75, end: en('s20') + 8.2,
} as const;
/** clip second shown at the cut */
export const IN = { datang: 0.02, hai: 0, salam: 0.1, poster: 0.1, layar: 0.35, pindai: 0.45, meja: 0.2, tiga: 0, pikir: 0.05, tunjuk: 0, tim: 1.25 } as const;
/** beats inside shots */
export const HIT = { satu: tiga + 3.72, dua: tiga + 4.8, tiga: tiga + 5.72, tunjuk: tiga + 7.12 };
