// Renders the film in the /vox paper style.   node render.mjs                -> out/film.mp4 (with sound from sound.py)
//                                             node render.mjs --snap 3,12.5  -> out/snap_*.jpg
// The page is the /vox skill's style kit, made widescreen, followed by scene.js.
// Needs ffmpeg, python3 + numpy, Playwright, and three.js (npm ci --ignore-scripts in .claude/kit).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), KIT = path.resolve(HERE, '../../.claude/kit'), VOX = path.resolve(HERE, '../../.claude/skills/vox'), OUT = path.join(HERE, 'out');
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }                       // the machine's own Playwright first, then the kit's
catch { try { ({ chromium } = require(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright'))); } catch { ({ chromium } = require(path.join(KIT, 'node_modules/playwright'))); } }
fs.mkdirSync(OUT, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
function page() {
  let h = fs.readFileSync(path.join(VOX, 'template.html'), 'utf8'); const cut = h.lastIndexOf('/* ███', h.indexOf('SCENE: why planes')), rep = (a, b) => { if (!h.includes(a)) throw new Error('the /vox template changed: ' + a); h = h.replaceAll(a, b); };
  h = h.slice(0, cut) + fs.readFileSync(path.join(HERE, 'scene.js'), 'utf8') + '\n</script></div></body></html>';
  rep('width:1080px;height:1920px', 'width:1920px;height:1080px'); rep('width="1080" height="1920"', 'width="1920" height="1080"'); rep('const W = 1080, H = 1920', 'const W = 1920, H = 1080'); rep('const SS = 2', 'const SS = 1'); rep('for(int i=0;i<24;i++)', 'for(int i=0;i<10;i++)'); rep('vVog(i,24.,f)', 'vVog(i,10.,f)'); rep('for(int i=0;i<36;i++)', 'for(int i=0;i<16;i++)'); rep('vVog(i,36.,f+1.7)', 'vVog(i,16.,f+1.7)'); rep('return lit/36.', 'return lit/16.'); rep('for(int i=0;i<40;i++){ float r=sqrt((float(i)+.5)/40.)', 'for(int i=0;i<16;i++){ float r=sqrt((float(i)+.5)/16.)');    // fewer samples: software rendering
  rep('./vendor/three/addons/', '/kit/node_modules/three/examples/jsm/'); rep('./vendor/three/three.module.js', '/kit/node_modules/three/build/three.module.js'); rep('url(fonts/', 'url(/kit/fonts/');
  const spec = { film: JSON.parse(fs.readFileSync(path.join(HERE, 'film.json'))), world: JSON.parse(fs.readFileSync(path.join(VOX, 'world.json'))) };
  return h.replace('__SPEC__', () => JSON.stringify(spec).replaceAll('</', '<\\/'));
}
const server = http.createServer((q, r) => {
  if (q.url === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(page()); }
  const p = decodeURIComponent(q.url.split('?')[0]), kit = p.startsWith('/kit/'), root = kit ? KIT : HERE;
  const f = path.join(root, kit ? p.slice(4) : p);
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const URL_ = `http://127.0.0.1:${server.address().port}/`;
const fps = JSON.parse(fs.readFileSync(path.join(HERE, 'film.json'))).fps;

async function open() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await browser.newPage();
  page.on('pageerror', (e) => { console.error(e); process.exit(1); });
  page.on('console', (m) => { if (m.type() === 'error') console.error(m.text()); });
  await page.goto(URL_); await page.waitForFunction('window.READY', null, { timeout: 300000 });
  return { browser, page };
}
const grab = async (page, t) => Buffer.from((await page.evaluate((x) => { renderAt(x); return document.getElementById('c').toDataURL('image/jpeg', 0.95); }, t)).split(',')[1], 'base64');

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
  execFileSync('python3', [path.join(HERE, 'sound.py')], { stdio: 'inherit' });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'parts.txt'), '-i', path.join(OUT, 'sound.wav'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.join(OUT, 'film.mp4')], { stdio: 'inherit' });
  for (const p of parts) fs.unlinkSync(p);
  console.log('done: ' + path.join(OUT, 'film.mp4'));
}
server.close();
