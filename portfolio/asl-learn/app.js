// ASL Alphabet: the letters, a ten-question quiz, and camera practice (sign.js).
// Plain ES modules, no build step. Scores are not saved.
import { LETTERS, BY } from './data.js?v=4';
import { PRINT } from './print.js?v=1';

const app = document.getElementById('app');
const ABC = LETTERS.map(d => d.l);
const hand = L => `hands/${L.toLowerCase()}.webp?v=3`;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// one letter laid out as in the printed handbook; without `letters` only the tile and the hand
function art(L, letters = true) {
  const p = PRINT[L];
  return `<div class="art ${p.half}" style="--hx:${p.hx};--hy:${p.hy};--hw:${p.hw};--cr:${p.cr};--lx:${p.lx};--ly:${p.ly}">
      <div class="tile"></div>
      ${letters ? `<span class="cap"${L === 'J' ? ' style="font-size:calc(278 * var(--u));line-height:calc(200 * var(--u))"' : ''} aria-hidden="true">${L}</span>` : ''}
      <img src="${hand(L)}" alt="${letters ? `Handshape for ${L}` : 'Handshape to identify'}">
      ${letters ? `<span class="low" aria-hidden="true">${L.toLowerCase()}</span>` : ''}
    </div>`;
}
const small = l => `<li><a href="#/learn/${l}"><img src="${hand(l)}" alt=""><span>${l}</span></a></li>`;

// wrong answers favour handshapes that look alike
const LOOKALIKE = { A: 'SETMN', E: 'SAOMN', M: 'NTSAE', N: 'MTSAE', S: 'AETMN', T: 'NMSAE', O: 'CEF', C: 'OD', G: 'HQ', H: 'GUP', K: 'PVR', P: 'KHQ', Q: 'GP', R: 'UVK', U: 'VRH', V: 'UKW', W: 'VF', I: 'JY', J: 'IY', Y: 'IL', D: 'LX', X: 'DI', L: 'DG', B: 'UF', F: 'WB', Z: 'DX' };
function options(L) {
  const near = shuffle(LOOKALIKE[L]).slice(0, 2);
  const rest = shuffle(ABC.filter(l => l !== L && !near.includes(l)));
  return [L, ...near, ...rest].slice(0, 4).sort();
}

let cleanup = null;
function onKey(fn) { addEventListener('keydown', fn); cleanup = () => removeEventListener('keydown', fn); }

const views = {
  // all letters, or one letter: #/learn/A
  learn(arg) {
    const i = ABC.indexOf(arg.toUpperCase());
    if (i < 0) {
      app.innerHTML = `<h1><b>A-Z</b> Reasons to learn ASL</h1><ul class="letters">${ABC.map(small).join('')}</ul>`;
      return 'Letters';
    }
    const d = LETTERS[i], prev = ABC[(i + 25) % 26], next = ABC[(i + 1) % 26];
    const p = PRINT[d.l], step = (l, word) => `<li><a href="#/learn/${l}" aria-label="${word} letter, ${l}"><img src="${hand(l)}" alt=""><span>${l}</span></a></li>`;
    app.innerHTML = `<article class="panel ${p.half}" style="--tx:${p.tx};--ty:${p.ty};--tw:${p.tw};--hx:${p.hx}">
        <div class="reason">
          <h1>${d.title ? `<img src="titles/${d.l.toLowerCase()}.png" alt="${d.l}: ${d.title}">` : `<span class="vh">${d.l}</span>`}</h1>
          <p>${d.reason}</p>
        </div>
        ${art(d.l)}
      </article>
      <p class="shape">${d.shape}</p>
      <ul class="letters pair">${step(prev, 'Previous')}${step(next, 'Next')}</ul>`;
    onKey(e => {
      if (e.key === 'ArrowRight') location.hash = `#/learn/${next}`;
      if (e.key === 'ArrowLeft') location.hash = `#/learn/${prev}`;
    });
    return `Letter ${d.l}`;
  },

  quiz() {
    const letters = shuffle(ABC).slice(0, 10), missed = [];
    let k = 0, done = false;

    function show() {
      done = false;
      app.innerHTML = `<div class="quiz">
        <h1>Which letter is this?</h1>
        <p class="muted">Question ${k + 1} of ${letters.length}</p>
        ${art(letters[k], false)}
        <div class="choices">${options(letters[k]).map(o => `<button type="button" data-v="${o}">${o}</button>`).join('')}</div>
        <div class="answer" aria-live="polite"></div>
      </div>`;
      app.querySelectorAll('.choices button').forEach(b => { b.onclick = () => answer(b); });
    }
    function answer(btn) {
      if (done) return;
      done = true;
      const L = letters[k], ok = btn.dataset.v === L;
      if (!ok) { missed.push(L); btn.classList.add('wrong'); }
      app.querySelectorAll('.choices button').forEach(b => { b.disabled = true; if (b.dataset.v === L) b.classList.add('right'); });
      const box = app.querySelector('.answer');
      box.innerHTML = `<p><b>${ok ? 'Correct.' : `This is ${L}.`}</b> ${BY[L].shape}</p><button class="btn" type="button">${k + 1 < letters.length ? 'Next question' : 'See result'}</button>`;
      const next = box.querySelector('button');
      next.onclick = () => { k++; k < letters.length ? show() : result(); };
      next.focus({ preventScroll: true });
    }
    function result() {
      done = true;
      app.innerHTML = `<div class="quiz">
        <h1>${letters.length - missed.length} of ${letters.length} correct</h1>
        ${missed.length ? `<p>Letters to review:</p><ul class="letters">${missed.map(small).join('')}</ul>` : ''}
        <p class="actions"><button class="btn" type="button">New quiz</button><a href="#/">All letters</a></p>
      </div>`;
      app.querySelector('button').onclick = route;
      app.focus({ preventScroll: true });
      scrollTo(0, 0);
    }
    onKey(e => {   // the letter keys answer too
      if (done || e.metaKey || e.ctrlKey || e.altKey) return;
      const b = [...app.querySelectorAll('.choices button')].find(x => x.dataset.v === e.key.toUpperCase());
      if (b) answer(b);
    });
    show();
    return 'Quiz';
  },

  // camera practice, loaded only when opened
  sign() {
    let left = false;
    cleanup = () => { left = true; };
    import('./sign.js?v=5').then(({ signView }) => { if (!left) cleanup = signView(app, { ABC, BY, art }); });
    app.innerHTML = '<h1>Sign it</h1>';
    return 'Sign it';
  },
};

function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  let [, name = '', arg = ''] = location.hash.split('/');
  if (!views[name]) { name = 'learn'; arg = ''; }
  document.title = `${views[name](arg)} – ASL Alphabet`;
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  app.focus({ preventScroll: true });
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();
