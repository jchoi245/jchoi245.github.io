// Landing page star menu: tap to open on touch screens (mouse users get it on hover, see home-classic.css).
// Tapping elsewhere or pressing Escape closes it.
document.querySelectorAll('.nav').forEach(function (nav) {
  var toggle = nav.querySelector('.nav-toggle');
  function close() {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) close(); });
  nav.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      close();
      if (nav.contains(document.activeElement)) document.activeElement.blur();
    }
  });
  addEventListener('pageshow', close);   // coming back with the Back button: start closed
});
