// Run from the repo root. A single file:// document needs no server or CDN.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'vite';

const out = resolve('output/semester-report');
await mkdir(out, { recursive: true });
const [{ output }] = await build({
  logLevel: 'warn',
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    write: false,
    copyPublicDir: false,
    lib: { entry: resolve('decks/semester-report/offline.tsx'), name: 'SemesterReport', formats: ['iife'] },
    cssCodeSplit: false,
  },
});
const js = output.find((item) => item.type === 'chunk').code;
const css = output.find((item) => item.fileName.endsWith('.css')).source;
const notices = await Promise.all(
  [
    'node_modules/@ibm/plex-sans/LICENSE.txt',
    'node_modules/@ibm/plex-sans-tc/LICENSE.txt',
    ...['react', 'react-dom', 'scheduler', 'lucide-react', 'katex'].map((name) => 'node_modules/' + name + '/LICENSE'),
    ...['motion', 'framer-motion', 'motion-dom', 'motion-utils'].map((name) => 'node_modules/' + name + '/LICENSE.md'),
  ].map(async (file) => file + '\n' + (await readFile(file, 'utf8'))),
);
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Semester Report</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:sans-serif}a{color:inherit}button{font:inherit}
.presentation-player a[aria-label="Home"]{display:none}
.sr-print .sr{break-after:page;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.sr-print .sr:last-child{break-after:auto}
@page{size:1600px 900px;margin:0}
${css}
</style></head><body><div id="root"></div>
<script>${js.replaceAll('</script', '<\\/script')}</script>
<script type="text/plain" id="licenses">${notices.join('\n\n')}</script></body></html>`;
const file = resolve(out, 'MobileMoE.html');
await writeFile(file, html);
console.log(file);
