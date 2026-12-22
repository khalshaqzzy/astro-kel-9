// One frozen bundle for a long render: node tools/bundle.mjs outDir   -> use it with BUNDLE=outDir
import { bundle } from '@remotion/bundler'; import path from 'node:path';
console.log(await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public'), symlinkPublicDir: true, outDir: path.resolve(process.argv[2]), onProgress: () => {} }));
