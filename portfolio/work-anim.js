// Animated thumbnails on the Work page.
// Each runs only while on screen, and stays on its first frame for "reduce motion".
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function whenVisible(el, start, stop) {
  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.2 }).observe(el);
}

// --- Globe Type: the name set in globe letters, changing palette ---
async function globeType(el) {
  const box = el.querySelector('.globe-letters');
  const word = [...box.dataset.word];
  const sets = [];
  for (const palette of ['original', 'rainbow', 'pastel']) {
    const svgs = await Promise.all(word.map(async (ch) =>
      (await fetch(`globe-type/letters/${palette}/grid/${ch}.svg`)).text()));
    sets.push(svgs.join('').replaceAll('stroke="#5c5e66"', 'stroke="currentColor"'));   // grid in the page's text colour: black, or white in dark mode
    if (sets.length === 1) box.innerHTML = sets[0];
  }
  if (still) return;
  let i = 0, timer = null;
  whenVisible(el, () => {
    if (!timer) timer = setInterval(() => { i = (i + 1) % sets.length; box.innerHTML = sets[i]; }, 2200);
  }, () => { clearInterval(timer); timer = null; });
}

// --- Year of the Rabbit: the pieces fading one into the next ---
function crossfade(el) {
  const frames = [...el.querySelectorAll('img')];
  let i = 0, timer = null;
  frames[0].classList.add('on');
  if (still) return;
  whenVisible(el, () => {
    if (!timer) timer = setInterval(() => {
      frames[i].classList.remove('on');
      i = (i + 1) % frames.length;
      frames[i].classList.add('on');
    }, 2200);
  }, () => { clearInterval(timer); timer = null; });
}

// --- ASL handbook: CSS pans the strip; this only runs it while it is on screen ---
function pan(el) {
  if (still) return;
  whenVisible(el, () => el.classList.add('is-playing'), () => el.classList.remove('is-playing'));
}

// --- video tiles: play only while on screen; a still poster for "reduce motion" ---
function video(el) {
  if (still) return;
  whenVisible(el, () => { el.play().catch(() => {}); }, () => el.pause());
}

document.querySelectorAll('[data-anim="globe"]').forEach(globeType);
document.querySelectorAll('video[data-anim="video"]').forEach(video);
document.querySelectorAll('[data-anim="pan"]').forEach(pan);
document.querySelectorAll('[data-anim="fade"]').forEach(crossfade);
