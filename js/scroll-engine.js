/* KINOVIQ · scroll-engine.js
   Zentrale Scroll-Engine: jedes Kapitel erhält einen lokalen Fortschritt 0…1.
   - ein einziger passiver Scroll-Listener, Updates gebündelt per requestAnimationFrame
   - IntersectionObserver schaltet Kapitel außerhalb des Sichtbereichs ab
   - Fortschritt = (scrollY − Kapitelanfang) / (Kapitelhöhe − Bühnenhöhe), dadurch vollständig umkehrbar
   - kein Scroll-Hijacking, kein Snapping */
(function () {
  'use strict';
  var KV = (window.KV = window.KV || {});
  var chapters = [];
  var listeners = [];
  var ticking = false;

  var clamp = function (v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return v < a ? a : v > b ? b : v; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a)); };
  var ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  KV.clamp = clamp; KV.seg = seg; KV.ease = ease;

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      for (var i = 0; i < chapters.length; i++) if (chapters[i].el === e.target) chapters[i].visible = e.isIntersecting;
    });
    request();
  }, { rootMargin: '40% 0px 40% 0px' }) : null;

  function measure(c) {
    var r = c.el.getBoundingClientRect();
    c.top = r.top + window.scrollY;
    c.h = c.el.offsetHeight;
    var stageH = c.stage ? c.stage.offsetHeight : window.innerHeight;
    c.range = Math.max(1, c.h - stageH);
  }

  /* Sanfte Nachführung: der dargestellte Fortschritt folgt dem Scroll-Fortschritt gedämpft
     (zeitbasiert, daher gleich schnell bei 60 und 120 Hz). Der Scroll selbst wird nicht verändert,
     und jeder Zustand bleibt eine Funktion der Scrollposition: Stillstand = exakt der Zielzustand. */
  var touch = matchMedia('(hover: none)').matches;
  var RATE = touch ? 0.24 : 0.14;                  // Anteil pro 16,7 ms
  var lastT = 0;
  function frame(now) {
    ticking = false;
    var dt = lastT ? Math.min(64, now - lastT) : 16.7;
    lastT = now;
    var k = 1 - Math.pow(1 - RATE, dt / 16.7);
    var y = window.scrollY, moving = false;
    for (var i = 0; i < chapters.length; i++) {
      var c = chapters[i];
      if (!c.visible && !c.force) { c.cur = -1; continue; }
      var target = clamp((y - c.top) / c.range);
      var p;
      if (c.force || c.cur < 0) p = target;                  // erstes Bild / Sprung aus dem Off: direkt
      else {
        p = c.cur + (target - c.cur) * k;
        if (Math.abs(target - p) < 0.0004) p = target; else moving = true;
      }
      c.cur = p;
      if (p !== c.last || c.force) { c.last = p; c.force = false; c.fn(p, c); }
    }
    for (var j = 0; j < listeners.length; j++) listeners[j](y);
    if (moving) request(); else lastT = 0;
  }

  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  /* Kapitel anmelden: el = <section>, fn(p, kapitel) */
  KV.register = function (el, fn) {
    if (!el) return null;
    var c = { el: el, fn: fn, stage: el.querySelector('.stage'), visible: true, last: -1, cur: -1, force: true };
    measure(c);
    chapters.push(c);
    if (io) io.observe(el);
    request();
    return c;
  };
  KV.onScroll = function (fn) { listeners.push(fn); request(); };
  KV.progressOf = function (el) { for (var i = 0; i < chapters.length; i++) if (chapters[i].el === el) return chapters[i].last; return -1; };
  KV.scrollToProgress = function (el, p) {
    for (var i = 0; i < chapters.length; i++) {
      var c = chapters[i];
      if (c.el !== el) continue;
      measure(c);
      var smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: Math.round(c.top + clamp(p) * c.range), behavior: smooth ? 'smooth' : 'auto' });
    }
  };
  KV.refresh = function () {
    for (var i = 0; i < chapters.length; i++) { measure(chapters[i]); chapters[i].force = true; }
    request();
  };
  KV.request = request;

  window.addEventListener('scroll', request, { passive: true });
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(KV.refresh, 120); });
  window.addEventListener('load', KV.refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(KV.refresh);
})();
