// Quick stills: node tools/shots.mjs <film> <outdir> <scale> f1,f2,...   (one bundle, one browser, several pages)
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition, openBrowser } from '@remotion/renderer'; import fs from 'node:fs'; import path from 'node:path';
const [, , film, out, scale, list] = process.argv; const t0 = Date.now();
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public'), symlinkPublicDir: true, onProgress: () => {} });
const t1 = Date.now();
const chromiumOptions = { gl: process.env.CINETIC_GL || 'angle' }; const chromeMode = 'chrome-for-testing';
const browser = await openBrowser('chrome', { chromiumOptions, chromeMode: 'chrome-for-testing' });
const composition = await selectComposition({ serveUrl, id: film, puppeteerInstance: browser, timeoutInMilliseconds: 25000, chromeMode, onBrowserLog: (l) => console.log('SEL', l.text.slice(0, 600)) });
const fr = list === 'all' ? [...Array(composition.durationInFrames).keys()] : list.split(',').map(Number);
const q = [...fr]; const one = async () => { while (q.length) { const f = q.shift(); await renderStill({ composition, serveUrl, frame: f, output: path.join(out, `${film}-${String(f).padStart(5, '0')}.jpg`), imageFormat: 'jpeg', jpegQuality: 92, scale: Number(scale), puppeteerInstance: browser, chromiumOptions, chromeMode, timeoutInMilliseconds: 60000, onBrowserLog: (l) => { if (l.type === 'error' || /THREE|WebGL|shader/i.test(l.text)) console.log(f, l.text.slice(0, 900)); } }); } };
await Promise.all([one(), one()]);
await browser.close({ silent: true }).catch(() => {});
fs.rmSync(serveUrl, { recursive: true, force: true });
console.log(`bundle ${((t1 - t0) / 1000).toFixed(1)}s, frames ${((Date.now() - t1) / 1000).toFixed(1)}s`);
