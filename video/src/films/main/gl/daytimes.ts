// The day part's cues (seconds), shared by picture and sound.
import { en, st, wd } from '../time';

export const DAY = {
  paper: st('s09') - 0.62, fifty: wd('s09', '50') - 0.1, ask: wd('s09', 'bagaimana') - 0.25, pick: wd('s10', 'memilih') - 0.1, rest: wd('s10', 'rincian') - 0.05,
  poster: wd('s11', 'rangkum') - 0.35, table: wd('s12', 'kami') - 0.28, scan: wd('s12', 'lewat') - 0.55, open: wd('s12', 'qr') + 0.42, deal: wd('s13', 'mencetak') - 0.3, vote: wd('s13', 'papan') - 0.75, show: st('s14') - 0.55,
};
export const NOTES_T = { a: st('s18') - 1.0, full: wd('s18', 'bertumpuk') + 0.2, b: en('s18') };
