// Final picture as an image sequence, resumable: node tools/seq.mjs outDir fromFrame toFrame scale [concurrency, keep 1] [jpegQuality]   (env REMOTION_SAMPLES, BUNDLE)
// Frames that already exist are skipped, so a stopped run goes on where it was and a bad frame is redone by deleting it.
import { bundle } from '@remotion/bundler'; import { renderFrames, selectComposition, openBrowser } from '@remotion/renderer'; import fs from 'node:fs'; import path from 'node:path';
const [, , out, a, b, scale, conc = '1', jq = '96'] = process.argv; const t0 = Date.now(); const env = {}; if (process.env.REMOTION_SAMPLES) env.REMOTION_SAMPLES = process.env.REMOTION_SAMPLES;
const serveUrl = process.env.BUNDLE || (await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public'), symlinkPublicDir: true, onProgress: () => {} }));
const chromiumOptions = { gl: process.env.CINETIC_GL || 'angle' }; const chromeMode = 'chrome-for-testing'; fs.mkdirSync(out, { recursive: true });
const browserExecutable = process.env.CHROME_PLAIN ? null : path.resolve('tools/chrome.sh'); // waits for every tile, see there
const browser = await openBrowser('chrome', { browserExecutable, chromiumOptions, chromeMode });
const composition = await selectComposition({ serveUrl, id: 'main', puppeteerInstance: browser, chromiumOptions, chromeMode, envVariables: env, timeoutInMilliseconds: 60000 });
const name = (f) => path.join(out, `${String(f).padStart(5, '0')}.jpg`); const B = Math.min(Number(b), composition.durationInFrames - 1); const CH = 240;
for (let s = Number(a); s <= B; s += CH) {
  const e = Math.min(B, s + CH - 1); let f0 = s; while (f0 <= e && fs.existsSync(name(f0))) f0++; let f1 = e; while (f1 >= f0 && fs.existsSync(name(f1))) f1--; if (f0 > f1) continue;
  await renderFrames({ composition, serveUrl, inputProps: {}, frameRange: [f0, f1], scale: Number(scale), concurrency: Number(conc), imageFormat: 'jpeg', jpegQuality: Number(jq), muted: true, outputDir: null, puppeteerInstance: browser, chromiumOptions, chromeMode, envVariables: env, timeoutInMilliseconds: 120000, offthreadVideoCacheSizeInBytes: 1.5e9, onStart: () => {}, onFrameUpdate: () => {}, onFrameBuffer: (buf, f) => { const p = name(f); fs.writeFileSync(p + '.tmp', buf); fs.renameSync(p + '.tmp', p); } });
  console.log(out, `${f0}-${f1}`, ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
await browser.close({ silent: true }).catch(() => {}); console.log('done', a, B, ((Date.now() - t0) / 1000).toFixed(0) + 's');
