// ASL page: the "Scroll sideways" strip moves with a little weight, like handling the paper.
// The strip lags behind the wheel/trackpad and eases to a stop, then settles onto the nearest
// panel edge like a fold clicking into place. It can be grabbed and dragged with the mouse.
// Touch screens keep their native swipe (with CSS snapping); reduced-motion users get plain scrolling.
(() => {
  const track = document.querySelector('.reader-track');
  if (!track) return;

  // Fit whole panels: size the panels from the frame's width so a whole number of them
  // (3 on a laptop, 1 on a phone) fills it exactly, with no sliver of the next one at the edge.
  // Any leftover pixel or two goes into the frame's side padding.
  const panels = [...track.children];
  let panelW = 0;
  const frame = track.parentElement;   // the .reader-frame around the strip
  function fit() {
    const phone = matchMedia('(max-width: 680px)').matches;
    const PAD = 0;
    frame.style.paddingLeft = frame.style.paddingRight = `${PAD}px`;
    const inner = track.clientWidth;
    if (inner <= 0) return;
    const wantH = phone ? innerHeight * 0.6 : Math.min(innerHeight * 0.72, 720);
    let n = Math.max(1, Math.round(inner / (wantH * 0.75)));
    while ((inner / n) * 4 / 3 > innerHeight * 0.85 && n < panels.length) n++;   // never taller than the screen
    const w = Math.floor(inner / n), extra = inner - w * n;
    // the leftover pixel or two goes into the frame's side padding, so the panels fill the window exactly
    frame.style.paddingLeft = `${PAD + Math.floor(extra / 2)}px`;
    frame.style.paddingRight = `${PAD + Math.ceil(extra / 2)}px`;
    panels.forEach(img => { img.style.width = `${w}px`; img.style.height = `${Math.round(w * 4 / 3)}px`; });
    panelW = w;
  }
  fit();
  panels.forEach(img => { img.style.scrollSnapStop = 'normal'; });
  let fitTimer = 0;
  addEventListener('resize', () => {
    const at = panelW ? Math.round(track.scrollLeft / panelW) : 0;   // keep the same panel in view
    fit();
    track.scrollLeft = at * panelW;
    clearTimeout(fitTimer); fitTimer = setTimeout(() => track.dispatchEvent(new Event('fitted')), 0);
  });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const FOLLOW = 0.085;    // how quickly the strip catches up (lower = heavier)
  const WHEEL = 0.7;       // how far one wheel/trackpad movement pushes it (resistance)
  const SETTLE = 160;      // ms of stillness before it settles onto a panel
  const DRAG = 0.9;        // drag ratio, a touch less than 1:1 so it feels held back

  track.style.scrollSnapType = 'none';
  track.style.scrollBehavior = 'auto';
  track.style.cursor = 'grab';

  let pos = track.scrollLeft, target = pos, raf = 0, settleTimer = 0, velocity = 0;
  const max = () => track.scrollWidth - track.clientWidth;
  const clamp = v => Math.max(0, Math.min(max(), v));
  // where each panel sits flush with the inside of the frame
  // (scrolling by a panel's distance from the first one puts it right where the first one starts)
  const edges = () => {
    const first = track.children[0] ? track.children[0].offsetLeft : 0;
    return [...track.children].map(el => el.offsetLeft - first);
  };

  function tick() {
    pos += (target - pos) * FOLLOW;
    if (Math.abs(target - pos) < 0.4) pos = target;
    track.scrollLeft = pos;
    raf = pos === target ? 0 : requestAnimationFrame(tick);
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(tick); };

  // settle onto the nearest panel edge, leaning the way it was moving
  function settle() {
    if (target >= max() - 2) return;
    const lean = Math.sign(velocity) * 40;
    const e = edges();
    let best = e[0];
    for (const x of e) if (Math.abs(x - (target + lean)) < Math.abs(best - (target + lean))) best = x;
    target = clamp(best); velocity = 0; go();
  }
  const later = () => { clearTimeout(settleTimer); settleTimer = setTimeout(settle, SETTLE); };

  // wheel and trackpad: only sideways movement (or Shift + wheel) moves the strip,
  // so scrolling up and down the page still works over it
  track.addEventListener('wheel', e => {
    const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
    if (Math.abs(dx) <= Math.abs(e.deltaY) && !e.shiftKey) return;
    const atStart = target <= 0 && dx < 0, atEnd = target >= max() && dx > 0;
    if (atStart || atEnd) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? track.clientWidth : 1;
    target = clamp(target + dx * unit * WHEEL);
    velocity = dx;
    go(); later();
  }, { passive: false });

  // grab and drag with the mouse
  let dragging = false, startX = 0, startTarget = 0, lastX = 0, lastT = 0, moved = false;
  track.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    dragging = true; moved = false; velocity = 0;
    startX = lastX = e.clientX; lastT = performance.now(); startTarget = target;
    track.setPointerCapture(e.pointerId);
    track.style.cursor = 'grabbing'; document.body.style.userSelect = 'none';
    clearTimeout(settleTimer);
  });
  track.addEventListener('pointermove', e => {
    if (!dragging) return;
    const now = performance.now();
    if (Math.abs(e.clientX - startX) > 3) moved = true;
    // smoothed speed in px per frame, so one jumpy event can't fling it
    velocity = velocity * 0.7 + ((lastX - e.clientX) / Math.max(8, now - lastT) * 16) * 0.3;
    lastX = e.clientX; lastT = now;
    target = clamp(startTarget - (e.clientX - startX) * DRAG);
    go();
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    track.style.cursor = 'grab'; document.body.style.userSelect = '';
    // a little throw (never more than about one panel), then it settles
    const panel = track.children[1] ? track.children[1].offsetWidth : 400;
    target = clamp(target + Math.max(-panel * 0.6, Math.min(panel * 0.6, velocity * 8)));
    go(); later();
  };
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);
  track.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  track.addEventListener('dragstart', e => e.preventDefault());

  // arrow keys step one panel at a time
  track.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const e2 = edges(), dir = e.key === 'ArrowRight' ? 1 : -1;
    const next = dir > 0 ? e2.find(x => x > target + 2) : [...e2].reverse().find(x => x < target - 2);
    target = clamp(next ?? (dir > 0 ? max() : 0)); go();
  });

  // keep in step if something else scrolls it (scrollbar drag, find-in-page)
  track.addEventListener('scroll', () => {
    if (!raf && !dragging && Math.abs(track.scrollLeft - pos) > 1) { pos = target = track.scrollLeft; }
  }, { passive: true });
  // after a resize the panels are re-fitted and the strip is put back on a whole panel
  track.addEventListener('fitted', () => { cancelAnimationFrame(raf); raf = 0; pos = target = track.scrollLeft; });
})();
