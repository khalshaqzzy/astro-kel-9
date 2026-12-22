// prints the film's clock: node tools/times.mjs
import { build } from 'esbuild'; import path from 'node:path'; import fs from 'node:fs';
const o = path.resolve('out/_t.mjs'); await build({ stdin: { contents: "export * from './src/films/main/time'; export {DAY,NOTES_T} from './src/films/main/gl/daytimes';", resolveDir: process.cwd(), loader: 'ts' }, bundle: true, format: 'esm', outfile: o, logLevel: 'error' });
const m = await import(o); fs.rmSync(o); for (const i of m.VO_IDS) console.log(i, m.st(i).toFixed(2), m.en(i).toFixed(2)); for (const i of ['hai', 'tiga', 'sky']) console.log(i, m.st(i).toFixed(2), m.en(i).toFixed(2)); console.log(Object.entries(m.DAY).map(([k, v]) => `${k} ${v.toFixed(2)}`).join('  ')); console.log(JSON.stringify(m.NOTES_T), 'END', m.END);
