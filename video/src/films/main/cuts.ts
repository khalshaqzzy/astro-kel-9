// Where each shot of the booth part starts (seconds), and which second of its clip is on screen at that moment.
import { DAY, NOTES_T } from './gl/daytimes';
import { END, st, wd } from './time';

const hai = st('hai') - 2.3;
const tiga = st('tiga') - 3.3; // clip second 0 = source 47.7; the count starts at source 51.0
const sky = st('sky') - 3.9;
export const CUT = {
  foto: DAY.show, datang: st('s14') + 2.425, hai, salam: st('s15') - 0.2, kisah: st('kisah') - 0.5, demo: st('kisah') + 3.85, bortle: wd('s15b', 'skala') - 0.42, objek: wd('s15b', 'dan') - 0.1, pindai: st('s15c') - 0.12,
  meja: st('s16') - 0.42, game: wd('s16', 'dari') - 0.14, runding: wd('s16', 'berunding') - 0.4, tiga: tiga, pikir: wd('s17', 'waktu') - 0.42, cetak: wd('s17', 'ketika') - 0.18, tunjuk: sky, tepuk: st('tepuk') + 0.6, enam: st('tepuk') + 3.6, notes: NOTES_T.a,
  makro: wd('s18', 'ada') - 0.16, tim: wd('s18', 'semeru') + 0.42, juara: wd('s19', 'juara') - 0.02, naik: st('s20') - 1.9, langit: st('s20') + 0.75, end: END,
} as const;
/** clip second shown at the cut */
export const IN = { datang: 0.02, hai: 0, salam: 0.1, kisah: 4.15, demo: 0.05, bortle: 0, objek: 0.55, pindai: 0.45, meja: 0.2, runding: 0.1, tiga: 0, pikir: 0.05, tunjuk: 0, tepuk: 4.4, tim: 1.25 } as const;
/** beats inside shots */
export const HIT = { satu: tiga + 3.72, dua: tiga + 4.8, tiga: tiga + 5.72, tunjuk: tiga + 7.12 };
