/* The navigation bar: opens the menu panel on small screens and marks the section on screen. */
(function () {
  'use strict';
  var bar = document.querySelector('.sitenav');
  var panel = document.getElementById('sitenav-panel');
  if (!bar || !panel) return;
  var button = bar.querySelector('.sitenav__menu');
  var root = document.documentElement;
  var t = function (s) { return window.alexT ? window.alexT(s) : s; };

  function put(open) {
    button.setAttribute('aria-expanded', String(open));
    button.textContent = t(open ? 'Fechar' : 'Menu');
    panel.hidden = !open;
    root.classList.toggle('sitenav-open', open);
  }
  button.addEventListener('click', function () { put(panel.hidden); });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) put(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { put(false); button.focus(); } });
  addEventListener('resize', function () { if (innerWidth >= 1100 && !panel.hidden) put(false); });

  /* the main site marks its own sections (its sheets overlap), so it opts out */
  if (bar.getAttribute('data-spy') === 'off') return;
  var links = Array.prototype.slice.call(document.querySelectorAll('.sitenav__sections a, .sitenav-panel [data-sections] a'));
  var target = function (a) { return a.hash && a.pathname === location.pathname ? document.getElementById(a.hash.slice(1)) : null; };
  function spy() {
    var current = null, best = -Infinity;
    links.forEach(function (a) {
      var el = target(a);
      if (!el) return;
      var top = el.getBoundingClientRect().top;
      if (top <= innerHeight * 0.4 && top > best) { best = top; current = a.hash; }
    });
    links.forEach(function (a) {
      if (current && a.hash === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', spy, { passive: true });
  spy();
})();
