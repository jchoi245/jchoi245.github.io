// Scroll animation: each image or text block fades in and rises a little, once, as it scrolls into view.
// Nothing is hidden in the CSS, so without JavaScript (or with "reduce motion" on) the page is simply all there.
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var RISE = 48;        // px each block travels
  var TIME = 900;       // ms
  var STAGGER = 100;    // ms between blocks that arrive together, left to right
  var EDGE = 60;        // px above the bottom of the window where a block starts to appear

  var blocks = document.querySelectorAll(
    '.works-grid .thumb, .stack img, .stack video, .stack-cap, ' +
    '.case > .fig, .sec-head, .sec-body, .sec-full .fig, .phones, .case-next, .cv-row');

  // only what is still below the window waits; what is already on screen stays put
  var waiting = [].filter.call(blocks, function (el) {
    return el.getBoundingClientRect().top > innerHeight - EDGE;
  });
  waiting.forEach(function (el) { el.style.opacity = 0; });

  var watcher = new IntersectionObserver(function (entries) {
    var arrived = entries.filter(function (e) { return e.isIntersecting; });
    // jumped straight past some blocks (End key, back button): show those without animating
    waiting.forEach(function (el) { if (el.getBoundingClientRect().bottom < 0) show(el); });
    arrived.sort(function (a, b) { return a.boundingClientRect.left - b.boundingClientRect.left; });
    arrived.forEach(function (e, i) {
      show(e.target);
      e.target.animate(
        [{ opacity: 0, translate: '0 ' + RISE + 'px' }, { opacity: 1, translate: '0 0' }],
        { duration: TIME, delay: i * STAGGER, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' });
    });
  }, { rootMargin: '0px 0px -' + EDGE + 'px 0px' });

  function show(el) {
    el.style.opacity = '';
    watcher.unobserve(el);
  }
  waiting.forEach(function (el) { watcher.observe(el); });
  addEventListener('beforeprint', function () { waiting.forEach(show); });
})();
