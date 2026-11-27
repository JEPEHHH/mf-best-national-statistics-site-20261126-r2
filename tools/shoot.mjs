// Screenshot tool: drives the cached headless Chromium over CDP using Node's
// built-in WebSocket. Not part of the handed-in app; only used by the maker.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const CHROME = '/home/ubuntu/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const PORT = 9333;
const url = (p) => `http://localhost:9334/#/${p}`;
const shots = [
  { name: '1-overview.jpg', path: 'overview', w: 1280, h: 800, scroll: 0 },
  { name: '2-economy.jpg', path: 'economy', w: 1280, h: 800, scroll: 480 },
  { name: '3-regions.jpg', path: 'regions', w: 1280, h: 800, scroll: 430 },
  { name: '4-phone-overview.jpg', path: 'overview', w: 390, h: 844, scroll: 600 }
];

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/nusa-cdp-profile',
  '--window-size=1280,800', 'about:blank'
], { stdio: 'ignore' });
await sleep(1500);

const list = await fetch(`http://127.0.0.1:${PORT}/json/list`).then(r => r.json());
const page = list.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
const pageErrors = [];
ws.addEventListener('message', ev => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method === 'Runtime.exceptionThrown') {
    const d = msg.params.exceptionDetails;
    pageErrors.push('exception: ' + (d.exception?.description || d.text));
  }
  if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
    pageErrors.push('log: ' + msg.params.entry.text + ' (' + msg.params.entry.url + ')');
  }
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    pageErrors.push('console: ' + msg.params.args.map(a => a.value ?? a.description ?? '').join(' '));
  }
});
function send(method, params = {}) {
  const n = ++id;
  ws.send(JSON.stringify({ id: n, method, params }));
  return new Promise(r => pending.set(n, r));
}
async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
mkdirSync('screenshots', { recursive: true });
const problems = [];
for (const shot of shots) {
  pageErrors.length = 0;
  await send('Emulation.setDeviceMetricsOverride', { width: shot.w, height: shot.h, deviceScaleFactor: 1, mobile: shot.w < 500 });
  await send('Page.navigate', { url: url(shot.path) });
  await sleep(1400);
  await send('Runtime.evaluate', { expression: `window.scrollTo(0,${shot.scroll})` });
  await sleep(400);
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82, captureBeyondViewport: false });
  const buf = Buffer.from(r.result.data, 'base64');
  writeFileSync(`screenshots/${shot.name}`, buf);
  const longSide = Math.max(shot.w, shot.h), shortSide = Math.min(shot.w, shot.h);
  const errs = [...new Set(pageErrors)];
  const flags = [];
  if (buf.length > 262144) flags.push('OVER 256KiB');
  if (longSide > 1280) flags.push('long side >1280');
  if (shortSide < 360) flags.push('short side <360');
  console.log(`${shot.name} ${buf.length} bytes ${shot.w}x${shot.h}${flags.length ? ' !! ' + flags.join(', ') : ''}`);
  if (errs.length) {
    console.log(`  PAGE ERRORS on ${shot.path}:`);
    errs.forEach(e => console.log('   - ' + e));
    problems.push(shot.name);
  }
  if (flags.length) problems.push(shot.name);
}
console.log(problems.length ? `FAILED: ${problems.join(', ')}` : 'OK: 4 shots, no page errors, all within size bounds');
ws.close();
chrome.kill();
process.exit(problems.length ? 1 : 0);
