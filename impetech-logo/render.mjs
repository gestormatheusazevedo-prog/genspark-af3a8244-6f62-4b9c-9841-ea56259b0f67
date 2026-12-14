// node render.mjs <w> <h> <fps> <outdir> [t1 t2 ...]  -> PNG frames (or only the given times)
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [w, h, fps, out, ...only] = process.argv.slice(2);
const root = path.dirname(new URL(import.meta.url).pathname);
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.png') ? 'image/png' : 'text/html' }); r.end(d); } }); }).listen(0);
const port = srv.address().port; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', e => console.error('PAGEERR', e.message));
await p.goto(`http://127.0.0.1:${port}/index.html?w=${w}&h=${h}&${process.env.QS || ""}`); await p.evaluate(() => window.ready);
const dur = await p.evaluate(() => window.DUR);
const times = only.length ? only.map(Number) : [...Array(Math.round(dur * fps)).keys()].map(i => i / fps);
for (const [i, t] of times.entries()) {
  const d = await p.evaluate(t => { render(t); return document.getElementById('c').toDataURL('image/png'); }, t);
  fs.writeFileSync(path.join(out, only.length ? `t_${t}.png` : `f_${String(i).padStart(4, '0')}.png`), Buffer.from(d.split(',')[1], 'base64'));
}
await b.close(); srv.close(); console.log('frames', times.length);
