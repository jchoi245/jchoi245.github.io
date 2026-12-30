// "Sign it": make the letter with your own hand; the camera checks it.
// Same method as the TouchDesigner piece's sign_reader.py: Google MediaPipe finds 21 points on the hand,
// position / size / left-right are removed, and the nearest taught examples vote on the letter.
// The examples start as Jaclyn's own (examples.json); "Teach it my hand" adds yours, kept in this browser.
// The video never leaves the browser.

const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const K = 7, HOLD = 600, MIN_CONF = 0.45, TEACH_FRAMES = 40;
const MINE = 'asl-az-mine-v1';
const BONES = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];

let landmarker = null, base = null;
export const tracker = () => landmarker;

export async function loadAll() {
  const [{ FilesetResolver, HandLandmarker }, ex] = await Promise.all([
    import(`${MP}/vision_bundle.mjs`),
    base ? null : fetch('examples.json').then(r => r.json()),
  ]);
  if (ex) base = ex;
  if (!landmarker) {
    const files = await FilesetResolver.forVisionTasks(`${MP}/wasm`);
    const opts = { runningMode: 'VIDEO', numHands: 1, minHandDetectionConfidence: 0.6, minTrackingConfidence: 0.5 };
    try { landmarker = await HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' }, ...opts }); }
    catch (e) { landmarker = await HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL, delegate: 'CPU' }, ...opts }); }
  }
}

// 21 landmarks -> 63 numbers, matching sign_reader.py's hand_shape() on a mirrored 16:9 frame
export function shapeOf(lm, side, aspect) {
  const f = aspect * 9 / 16;                       // make any camera shape match the 1280x720 examples
  const p = lm.map(q => [-(q.x - lm[0].x) * f, q.y - lm[0].y, (q.z - lm[0].z) * f]);   // mirrored, wrist at 0
  if (side === 'Left') p.forEach(v => { v[0] *= -1; });
  const s = Math.hypot(...p[9]) || 1;
  return p.flat().map(v => v / s);
}

export function makeReader(mine) {
  const labels = [], rows = [];
  const add = (L, list) => list.forEach(s => { labels.push(L); rows.push(s); });
  Object.entries(base).forEach(([L, list]) => add(L, list));
  Object.entries(mine).forEach(([L, list]) => add(L, list));
  return shape => {
    const d = rows.map((r, i) => { let t = 0; for (let j = 0; j < 63; j++) { const x = r[j] - shape[j]; t += x * x; } return [Math.sqrt(t), i]; });
    d.sort((a, b) => a[0] - b[0]);
    const votes = {};
    d.slice(0, K).forEach(([, i]) => { votes[labels[i]] = (votes[labels[i]] || 0) + 1; });
    const L = Object.keys(votes).reduce((a, b) => votes[a] >= votes[b] ? a : b);
    return [L, (votes[L] / K) * Math.exp(-d[0][0] / 0.6)];
  };
}

export function signView(app, { ABC, BY, art }) {
  let mine = {}; try { mine = JSON.parse(localStorage.getItem(MINE)) || {}; } catch (e) {}
  let read = null, stream = null, raf = 0, alive = true;
  let target = '', since = 0, pause = 0, teaching = null, lastT = -1;

  app.innerHTML = `<div class="split">
    <div>
      <div class="cam">
        <video playsinline muted></video><canvas></canvas>
        <div class="cam-msg"><button class="btn" type="button" data-start>Turn on camera</button></div>
      </div>
      <div class="hold" aria-hidden="true"><i></i></div>
      <p class="muted" data-status aria-live="polite">The video stays in this browser.</p>
    </div>
    <div class="target"></div>
  </div>`;

  const $ = s => app.querySelector(s);
  const video = $('video'), canvas = $('canvas'), ctx = canvas.getContext('2d');
  const say = t => { const n = $('[data-status]'); if (n.textContent !== t) n.textContent = t; };
  const setHold = t => { $('.hold i').style.width = `${Math.min(1, t) * 100}%`; };

  function nextTarget() {
    const pool = ABC.filter(l => l !== target);
    target = pool[Math.floor(Math.random() * pool.length)];
    since = 0; teaching = null; setHold(0);
    $('.target').innerHTML = `
      <h1>Sign the letter ${target}</h1>
      ${art(target)}
      <p>${BY[target].shape}${BY[target].moves ? ' Hold the last position.' : ''}</p>
      <p class="actions"><button class="btn" type="button" data-skip>Next letter</button><button class="link" type="button" data-teach>Teach it my hand</button></p>`;
    $('[data-skip]').onclick = nextTarget;
    $('[data-teach]').onclick = () => { if (!read) return say('Turn on the camera first.'); teaching = { L: target, list: [] }; };
  }

  async function start() {
    const msg = $('.cam-msg');
    msg.innerHTML = '<p>Loading the hand tracker…</p>';
    try {
      [stream] = await Promise.all([
        navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false }),
        loadAll(),
      ]);
    } catch (e) {
      msg.innerHTML = `<p>${e && e.name === 'NotAllowedError' ? 'Camera access is blocked. Allow it in the browser settings and reload.' : 'The camera or hand tracker did not start. Check the camera and internet connection, then reload.'}</p>`;
      return;
    }
    if (!alive) { stream.getTracks().forEach(t => t.stop()); return; }
    read = makeReader(mine);
    video.srcObject = stream; await video.play();
    msg.remove();
    loop();
  }

  function loop() {
    if (!alive) return;
    raf = requestAnimationFrame(loop);
    if (video.readyState < 2 || video.currentTime === lastT) return;
    lastT = video.currentTime;
    const vw = video.videoWidth, vh = video.videoHeight;
    if (canvas.width !== vw) { canvas.width = vw; canvas.height = vh; }
    const res = landmarker.detectForVideo(video, performance.now());
    ctx.clearRect(0, 0, vw, vh);
    const lm = res.landmarks && res.landmarks[0];
    if (performance.now() < pause) return;          // leave "Correct" on screen for a moment
    if (!lm) { say('Show one hand to the camera.'); setHold(0); since = 0; return; }
    // draw the hand
    ctx.lineWidth = Math.max(2, vw / 320); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.fillStyle = '#fff';
    BONES.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(lm[a].x * vw, lm[a].y * vh); ctx.lineTo(lm[b].x * vw, lm[b].y * vh); ctx.stroke(); });
    lm.forEach(p => { ctx.beginPath(); ctx.arc(p.x * vw, p.y * vh, Math.max(3, vw / 220), 0, 7); ctx.fill(); });

    const hd = (res.handednesses || res.handedness || [])[0];
    const side = hd && hd[0] ? hd[0].categoryName : 'Right';
    const shape = shapeOf(lm, side, vw / vh);

    if (teaching) {
      teaching.list.push(shape.map(v => Math.round(v * 1000) / 1000));
      say(`Hold ${teaching.L}: ${Math.round(teaching.list.length / TEACH_FRAMES * 100)}%`);
      if (teaching.list.length >= TEACH_FRAMES) {
        mine[teaching.L] = teaching.list;
        try { localStorage.setItem(MINE, JSON.stringify(mine)); } catch (e) {}
        read = makeReader(mine); say(`Saved your ${teaching.L}.`); teaching = null; pause = performance.now() + 1200;
      }
      return;
    }

    const [L, conf] = read(shape);
    say(conf >= MIN_CONF ? `The camera reads ${L}.` : 'The camera cannot read this handshape.');
    const now = performance.now();
    if (L === target && conf >= MIN_CONF) {
      if (!since) since = now;
      setHold((now - since) / HOLD);
      if (now - since >= HOLD) win();
    } else { since = 0; setHold(0); }
  }
  function win() {
    const L = target;
    nextTarget(); say(`Correct: ${L}.`); pause = performance.now() + 1200;
  }

  nextTarget();
  $('[data-start]').onclick = start;

  return () => {
    alive = false; cancelAnimationFrame(raf);
    if (stream) stream.getTracks().forEach(t => t.stop());
  };
}
