// Silent picture part: node tools/render.mjs out.mp4 fromFrame toFrame scale [everyNth] [concurrency] [crf]
import { bundle } from '@remotion/bundler'; import { renderMedia, selectComposition } from '@remotion/renderer'; import fs from 'node:fs'; import path from 'node:path';
const [, , out, a, b, scale, nth = '1', conc = '2', crf = '16'] = process.argv; const t0 = Date.now();
const env = {}; if (process.env.REMOTION_SAMPLES) env.REMOTION_SAMPLES = process.env.REMOTION_SAMPLES;
const serveUrl = process.env.BUNDLE || (await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public'), symlinkPublicDir: true, onProgress: () => {} }));
const chromiumOptions = { gl: process.env.CINETIC_GL || 'angle' }; const chromeMode = 'chrome-for-testing';
const composition = await selectComposition({ serveUrl, id: 'main', chromiumOptions, chromeMode, envVariables: env, timeoutInMilliseconds: 60000 });
fs.mkdirSync(path.dirname(out), { recursive: true }); let last = 0;
await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: out, frameRange: [Number(a), Math.min(Number(b), composition.durationInFrames - 1)], everyNthFrame: Number(nth), scale: Number(scale), concurrency: Number(conc), crf: Number(crf), imageFormat: 'jpeg', jpegQuality: process.env.JQ ? Number(process.env.JQ) : 92, muted: true, chromiumOptions, chromeMode, envVariables: env, timeoutInMilliseconds: 90000, pixelFormat: 'yuv420p', colorSpace: 'bt709', x264Preset: process.env.PRESET || 'veryfast', offthreadVideoCacheSizeInBytes: 1.5e9,
  onProgress: ({ renderedFrames }) => { if (Date.now() - last > 20000) { last = Date.now(); console.log(out, renderedFrames, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } } });
console.log('done', out, ((Date.now() - t0) / 1000).toFixed(0) + 's');
