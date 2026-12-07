// Headless playtest + screenshot capture via CDP (v2).
// Drives the real game with mouse events through the whole puzzle chain — including
// the toolbox code panel, the manual gate, cloth+lens combination, and the flare —
// asserts state transitions, collects console errors, captures staged shots.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const BASE = process.argv[2] || 'http://127.0.0.1:8937';
const OUT = process.argv[3] || 'screenshots-raw';
mkdirSync(OUT, { recursive: true });

const chrome = spawn(process.env.CHROME_BIN || '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell', [
  '--headless=new', '--disable-gpu', '--no-sandbox',
  '--remote-debugging-port=9342', '--window-size=1280,720',
  '--user-data-dir=/tmp/pc2-profile',
  '--hide-scrollbars', 'about:blank',
], { stdio: 'inherit' });
chrome.on('error', (e) => console.log('chrome spawn error', e.message));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function connect() {
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch('http://127.0.0.1:9342/json');
      const targets = await res.json();
      const page = targets.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error('chrome did not start');
}

const ws = new WebSocket(await connect());
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let msgId = 0;
const pending = new Map();
const errors = [];
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.text || 'exception');
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console.error');
});
function send(method, params = {}) {
  const id = ++msgId;
  return new Promise((resolve) => { pending.set(id, resolve); ws.send(JSON.stringify({ id, method, params })); });
}
async function evalJs(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
  return r.result?.result?.value;
}
async function click(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await sleep(120);
}
async function shot(name) {
  await sleep(900);
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.result.data, 'base64'));
  console.log('shot', name);
}

await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });

// --- Staged screenshots (real game states via ?shot=) ---
for (const [name, q] of [['1-cover', 'cover'], ['2-shore', 'shore'], ['3-study', 'study'], ['4-ending', 'ending']]) {
  await send('Page.navigate', { url: `${BASE}/index.html?shot=${q}` });
  await sleep(1500);
  await shot(name);
}

// --- Full playthrough with real clicks (state-polled, timing-proof) ---
let failures = 0;
async function waitFor(expr, label, timeout = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    if (await evalJs(expr)) return true;
    await sleep(250);
  }
  console.log('TIMEOUT waiting for', label);
  failures += 1;
  return false;
}
async function clearDialogue() {
  for (let i = 0; i < 8; i++) { await click(640, 620); await sleep(150); }
}
async function act(x, y, expr, label) {
  await click(x, y);
  const ok = await waitFor(expr, label);
  await clearDialogue();
  return ok;
}
async function selectItem(id) {
  const idx = await evalJs(`window.__gull.state.inventory.indexOf("${id}")`);
  if (idx < 0) { console.log('MISSING ITEM', id); failures += 1; return; }
  await click(330 + idx * 76 + 33, 670);
  await sleep(250);
}

await send('Page.navigate', { url: `${BASE}/index.html` });
await sleep(1200);
await click(640, 500); // BEGIN THE NIGHT
await waitFor('window.__gull.mode === "play"', 'mode play');
await clearDialogue();
await act(528, 330, 'window.__gull.state.flags.readLog', 'readLog');
await act(190, 240, 'window.__gull.state.inventory.includes("oilcan")', 'oilcan');
await act(758, 237, 'window.__gull.state.inventory.includes("brasskey")', 'brasskey');
await act(837, 160, 'window.__gull.state.inventory.includes("matches")', 'matches');
await act(1110, 292, 'window.__gull.state.inventory.includes("cloth")', 'cloth');
await act(1000, 330, 'window.__gull.state.inventory.includes("kettle")', 'kettle');
await act(1000, 330, 'window.__gull.state.flags.kettleFilled', 'kettleFilled');
await selectItem('matches');
await act(780, 330, 'window.__gull.state.flags.stoveLit', 'stoveLit');
await selectItem('kettle');
await act(780, 330, 'window.__gull.state.inventory.includes("tea")', 'tea');
await act(72, 340, 'window.__gull.state.room === "shore"', 'to shore');
await act(245, 320, 'window.__gull.state.inventory.includes("scissors")', 'scissors');
await act(862, 360, 'window.__gull.state.flags.bramHelped', 'bramHelped');
console.log('inv after bram:', await evalJs('window.__gull.state.inventory.join(",")'));
await act(80, 300, 'window.__gull.state.room === "kitchen"', 'to kitchen');
await act(1190, 320, 'window.__gull.state.room === "stairs"', 'to stairs');
await act(320, 200, 'window.__gull.state.flags.sawPortraitYear', 'portrait');
// Toolbox code panel: click toolbox, set wheels 8-7-4 with the up arrows, press OPEN
await click(886, 430);
await waitFor('window.__gull.state.codeOpen === true', 'code panel open');
await clearDialogue();
for (const [wheel, target] of [[0, 8], [1, 7], [2, 4]]) {
  const cx = 440 + 92 + wheel * 92;
  for (let i = 0; i < target; i++) { await click(cx, 150 + 81); await sleep(90); }
}
console.log('code digits:', await evalJs('window.__gull.state.codeDigits.join("-")'));
await click(640, 150 + 206); // OPEN
await waitFor('window.__gull.state.flags.toolboxOpen && window.__gull.state.inventory.includes("manual")', 'toolbox open + manual');
await clearDialogue();
await act(1070, 320, 'window.__gull.state.room === "study"', 'to study');
await selectItem('brasskey');
await act(695, 360, 'window.__gull.state.flags.drawerOpen', 'drawerOpen');
await act(695, 360, 'window.__gull.state.inventory.includes("lens")', 'lens');
// Combine cloth + lens
await selectItem('cloth');
await selectItem('lens');
await waitFor('window.__gull.state.flags.lensPolished', 'lens polished');
await clearDialogue();
// Read the manual (select, then click again to examine)
await selectItem('manual');
await selectItem('manual');
await waitFor('window.__gull.state.flags.readManual', 'manual read');
await clearDialogue();
await act(1210, 320, 'window.__gull.state.room === "stairs"', 'back stairs');
await act(140, 200, 'window.__gull.state.room === "lamp"', 'to lamp');
await selectItem('oilcan');
await act(640, 260, 'window.__gull.state.flags.lampOiled', 'lampOiled');
await selectItem('scissors');
await act(640, 260, 'window.__gull.state.flags.wickTrimmed', 'wickTrimmed');
await selectItem('lens');
await act(640, 260, 'window.__gull.state.flags.lensFitted', 'lensFitted');
await selectItem('crank');
await act(812, 368, 'window.__gull.state.flags.crankFitted', 'crankFitted');
await selectItem('matches');
await act(640, 260, 'window.__gull.state.flags.lampLit', 'lampLit');
// Flare from the gallery, then click the lamp to close the night
await selectItem('flare');
await act(200, 230, 'window.__gull.state.flags.flareFired', 'flareFired');
await click(640, 260);
await waitFor('window.__gull.mode === "ending"', 'ending mode');
console.log('final mode:', await evalJs('window.__gull.mode'), 'lampLit:', await evalJs('window.__gull.state.flags.lampLit'), 'flare:', await evalJs('window.__gull.state.flags.flareFired'));
await shot('5-playthrough-end');

console.log('playthrough failures:', failures);
console.log('JS errors:', errors.length ? errors.slice(0, 5) : 'none');
ws.close(); chrome.kill();
process.exit(errors.length || failures ? 1 : 0);
