// writes the film's clock for the sound mix: node tools/clock.mjs -> data/clock.json
import { build } from 'esbuild'; import path from 'node:path'; import fs from 'node:fs';
const o = path.resolve('out/_c.mjs'); fs.mkdirSync('out', { recursive: true });
await build({ stdin: { contents: "export * from './src/films/main/time'; export {DAY,NOTES_T} from './src/films/main/gl/daytimes'; export {CUT,HIT,IN} from './src/films/main/cuts';", resolveDir: process.cwd(), loader: 'ts' }, bundle: true, format: 'esm', outfile: o, logLevel: 'error' });
const m = await import(o); fs.rmSync(o);
const seg = Object.fromEntries([...m.VO_IDS, 'hai', 'kisah', 'tiga', 'sky', 'tepuk'].map((i) => [i, [m.st(i), m.en(i)]]));
const vo = JSON.parse(fs.readFileSync('src/films/main/vo.json', 'utf8'));
const words = Object.fromEntries(m.VO_IDS.map((i) => [i, vo[i].words.map(([w, a, b]) => [w, +(m.st(i) + a).toFixed(3), +(m.st(i) + b).toFixed(3)])]));
fs.writeFileSync('data/clock.json', JSON.stringify({ seg, words, DAY: m.DAY, NOTES_T: m.NOTES_T, CUT: m.CUT, HIT: m.HIT, IN: m.IN, END: m.END, text: Object.fromEntries(m.VO_IDS.map((i) => [i, vo[i].text])) }, null, 1));
console.log(m.DAY, m.NOTES_T, m.CUT, m.HIT, m.END);
