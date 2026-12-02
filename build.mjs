// Build: bundle React app with esbuild, compile Tailwind v4, inline both into one HTML file.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';

const NM = '/opt/npm-tools/node_modules';
const require = createRequire(NM + '/');
const esbuild = require('esbuild');
const tw = require(NM + '/tailwindcss/dist/lib.js');

const js = await esbuild.build({
  entryPoints: ['src/main.jsx'], bundle: true, minify: true, write: false, format: 'iife',
  nodePaths: [NM], jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' },
  target: 'es2020', legalComments: 'none', loader: { '.png': 'dataurl' },
});
const code = js.outputFiles[0].text;

const cssIn = await fs.readFile('src/styles.css', 'utf8');
const compiler = await tw.compile(cssIn, {
  base: process.cwd(),
  loadStylesheet: async (id, base) => {
    const file = id === 'tailwindcss' ? path.join(NM, 'tailwindcss/index.css')
      : id.startsWith('./') && base.includes('tailwindcss') ? path.join(base, id)
      : path.join(NM, id.endsWith('.css') ? id : id + '.css');
    return { path: file, base: path.dirname(file), content: await fs.readFile(file, 'utf8') };
  },
});
const src = (await fs.readFile('src/App.jsx', 'utf8'));
const candidates = new Set(src.split(/[\s"'`]+/).filter(Boolean));
const css = compiler.build([...candidates]);

const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>بلدية بتوراتيج – المنصة الرقمية</title>
<link rel="icon" type="image/png" href="data:image/png;base64,${(await fs.readFile('src/logo.png')).toString('base64')}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&family=Noto+Kufi+Arabic:wght@700&display=swap">
<style>${css}</style>
</head>
<body>
<div id="root"><p style="padding:24px;font-family:Tahoma,sans-serif">جارٍ تحميل منصة بلدية بتوراتيج…</p></div>
<script>${code.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>`;
await fs.mkdir('dist', { recursive: true });
await fs.writeFile('dist/index.html', html);
console.log('built', (html.length / 1024).toFixed(0) + ' KB', 'css', (css.length / 1024).toFixed(0) + ' KB');
