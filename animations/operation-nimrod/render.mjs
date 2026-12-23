// Renders film.html to video.   node render.mjs                 -> out/film.mp4 (with sound from sound.py)
//                               node render.mjs --snap 3,12.5   -> out/snap_*.jpg
//                               node render.mjs --film raid     -> out/raid/film.mp4 (raid.json + raid.js)
// Needs ffmpeg, python3 + numpy, Playwright, and three.js (npm ci --ignore-scripts in .claude/kit).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), KIT = path.resolve(HERE, '../../.claude/kit'), fi = process.argv.indexOf('--film'), FILM = fi > 0 ? process.argv[fi + 1] : 'film', OUT = path.join(HERE, 'out', FILM === 'film' ? '' : FILM);
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }                       // the machine's own Playwright first, then the kit's
catch { try { ({ chromium } = require(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright'))); } catch { ({ chromium } = require(path.join(KIT, 'node_modules/playwright'))); } }
fs.mkdirSync(OUT, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]), kit = p.startsWith('/kit/'), root = kit ? KIT : HERE;
  const f = path.join(root, kit ? p.slice(4) : p);
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const URL_ = `http://127.0.0.1:${server.address().port}/film.html?film=${FILM}`;
const fps = JSON.parse(fs.readFileSync(path.join(HERE, FILM + '.json'))).fps;

async function open() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await browser.newPage();
  page.on('pageerror', (e) => { console.error(e); process.exit(1); });
  page.on('console', (m) => { if (m.type() === 'error') console.error(m.text()); });
  await page.goto(URL_); await page.waitForFunction('window.READY', null, { timeout: 120000 });
  return { browser, page };
}
const grab = async (page, t) => Buffer.from((await page.evaluate((x) => { renderAt(x); return document.getElementById('out').toDataURL('image/jpeg', 0.95); }, t)).split(',')[1], 'base64');

const si = process.argv.indexOf('--snap');
if (si > 0) {
  const { browser, page } = await open();
  for (const t of process.argv[si + 1].split(',').map(Number)) fs.writeFileSync(path.join(OUT, `snap_${t.toFixed(2).padStart(6, '0')}.jpg`), await grab(page, t));
  await browser.close();
} else {
  const N = Number(process.env.WORKERS || 4), parts = [];
  await Promise.all([...Array(N).keys()].map(async (w) => {
    const { browser, page } = await open(), total = Math.round(await page.evaluate('FILM_DUR') * fps);
    const a = Math.floor(total * w / N), b = Math.floor(total * (w + 1) / N), f = parts[w] = path.join(OUT, `part${w}.mp4`);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', fps, '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-threads', '1', f].map(String), { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((ok, no) => ff.on('close', (c) => c ? no(new Error('ffmpeg ' + c)) : ok()));
    for (let i = a; i < b; i++) { if (!ff.stdin.write(await grab(page, i / fps))) await new Promise((r) => ff.stdin.once('drain', r)); if ((i - a) % 100 === 0) console.log(`worker ${w}: ${i - a}/${b - a}`); }
    ff.stdin.end(); await done; await browser.close();
  }));
  fs.writeFileSync(path.join(OUT, 'parts.txt'), parts.map((p) => `file '${p}'\n`).join(''));
  execFileSync('python3', [path.join(HERE, 'sound.py'), FILM], { stdio: 'inherit' });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'parts.txt'), '-i', path.join(OUT, 'sound.wav'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.join(OUT, 'film.mp4')], { stdio: 'inherit' });
  for (const p of parts) fs.unlinkSync(p);
  console.log('done: ' + path.join(OUT, 'film.mp4'));
}
server.close();
