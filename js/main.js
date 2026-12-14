/* KINOVIQ · main.js — Konfiguration, Navigation, Kapitel 3 und 6, Leistungen, Formular */

/* ── Konfiguration für die spätere Backend-Anbindung ───────────────────────
   formEndpoint: URL, die per POST (JSON) die Anfrage annimmt, z. B. eine eigene API,
                 Formspree, Netlify Forms o. Ä. Leer = kein Versand, ehrlicher Hinweis.
   contactEmail: wird im Hinweis angezeigt, solange kein Endpoint gesetzt ist. */
window.KINOVIQ_CONFIG = window.KINOVIQ_CONFIG || {
  formEndpoint: '',
  contactEmail: ''
};

(function () {
  'use strict';
  var KV = window.KV, root = document.documentElement;
  var full = root.classList.contains('m-full');
  var seg = KV.seg, ease = KV.ease;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var ico = function (n) { return '<svg class="ico" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };

  /* ── Leistungen ─────────────────────────────────── */
  var SERVICES = [
    ['bulb', 'Individuelle KI-Beratung', 'Wir schauen gemeinsam auf eure Abläufe und finden, wo KI wirklich hilft.'],
    ['chip', 'KI-Agentensysteme', 'Spezialisierte Agenten, koordiniert von einem Orchestrator, mit eurer Freigabe.'],
    ['docs', 'Angebots\u00ADautomatisierung', 'Angebotsentwürfe aus euren Leistungen und Preisen, fertig zur Prüfung.'],
    ['euro', 'Rechnungs\u00ADautomatisierung', 'Rechnungsentwürfe aus Angebot und Arbeitsbericht, inklusive Nachverfolgung.'],
    ['people', 'Kundenkommunikation', 'Anfragen, Rückfragen und Bestätigungen per E-Mail, WhatsApp und Website.'],
    ['cal', 'Termin- und Einsatzplanung', 'Termine passend zu Team, Baustellen und Auslastung.'],
    ['db', 'Dokumenten\u00ADverarbeitung', 'Belege, Fotos und Berichte erkennen, zuordnen und ablegen.'],
    ['gear', 'Prozess\u00ADautomatisierung', 'Wiederkehrende Abläufe vom Eingang bis zur Abrechnung digital abbilden.'],
    ['plug', 'Integration bestehender Software', 'Anbindung an die Programme, mit denen ihr heute schon arbeitet.'],
    ['school', 'Schulungen und KI-Einführung', 'Euer Team lernt, die neuen Werkzeuge sicher im Alltag zu nutzen.']
  ];
  var svc = $('#svcList');
  if (svc) svc.innerHTML = SERVICES.map(function (s) { return '<li><span class="tile">' + ico(s[0]) + '</span><h3>' + s[1] + '</h3><p>' + s[2] + '</p></li>'; }).join('');

  /* ── Lichtlinien: Geometrie in Pixeln, damit pathLength und Strichmuster exakt bleiben ── */
  function sizeSweeps() {
    $$('.sweep').forEach(function (svg) {
      var w = svg.clientWidth || 1, h = svg.clientHeight || 1, path = svg.querySelector('path');
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      var P = function (x, y) { return (x * w).toFixed(1) + ' ' + (y * h).toFixed(1); };
      path.setAttribute('d', 'M' + P(-0.04, 1.12) + ' C' + P(0.22, 0.88) + ' ' + P(0.52, 0.58) + ' ' + P(0.70, 0.30) + ' S' + P(0.96, -0.06) + ' ' + P(1.04, -0.12));
    });
  }
  sizeSweeps();
  window.addEventListener('resize', sizeSweeps);

  /* ── Navigation ─────────────────────────────────── */
  var nav = $('#nav'), menuBtn = $('#menuBtn');
  menuBtn.addEventListener('click', function () {
    var open = !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  $$('#navLinks a, .nav .wrap > .btn').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }); });
  if (!root.classList.contains('m-intro')) root.style.setProperty('--navlogo', '1');

  var links = $$('#navLinks a');
  var sections = $$('main > section');
  var spine = $('.spine i');
  var resultSec = $('#ergebnis');
  KV.onScroll(function (y) {
    var navH = nav.offsetHeight, probe = y + navH * 0.6, current = null;
    for (var i = 0; i < sections.length; i++) if (sections[i].offsetTop <= probe) current = sections[i];
    var light = !!(current && current.classList.contains('on-light'));
    if (current === resultSec && full) light = KV.progressOf(resultSec) > 0.3;
    nav.classList.toggle('light', light);
    nav.classList.toggle('solid', !light && y > window.innerHeight * 0.5);
    var id = current ? current.id : '';
    links.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'true' : 'false'); });
    var max = document.documentElement.scrollHeight - window.innerHeight;
    spine.style.transform = 'scaleY(' + (max > 0 ? y / max : 0).toFixed(4) + ')';
  });

  /* ── Kapitel 3 · Problem ────────────────────────── */
  var prob = $('#problem');
  if (full && prob) {
    var pst = prob.style, lis = $$('#tasks li'), list = $('#tasks'), inner = $('.prob-content .inner', prob), ptitle = $('.prob-title', prob);
    var dots = $$('#dots i'), stage = $('.stage', prob), start = [];
    var measureDots = function () {
      var s = stage.getBoundingClientRect();
      start = lis.map(function (li) {
        var ic = $('.tk-ico', li), x = 0, y = 0, el = ic;
        while (el && el !== stage) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
        return { x: x + ic.offsetWidth / 2, y: y + ic.offsetHeight / 2 };
      });
      return s;
    };
    var target = function () { return { x: stage.clientWidth * 0.66, y: stage.offsetHeight * 0.5 }; };
    var measured = false;
    window.addEventListener('resize', function () { measured = false; });
    KV.register(prob, function (p) {
      if (!measured) { measureDots(); measured = true; }
      pst.setProperty('--p', p.toFixed(4));
      lis.forEach(function (li, i) { li.style.setProperty('--t', ease(seg(p, 0.06 + i * 0.1, 0.14 + i * 0.1)).toFixed(3)); });
      pst.setProperty('--rel', ease(seg(p, 0.56, 0.7)).toFixed(3));
      var q = ease(seg(p, 0.6, 0.7));
      pst.setProperty('--q', q.toFixed(3));
      list.style.setProperty('--dim', (1 - 0.5 * q).toFixed(3));
      list.style.setProperty('--shrink', ease(seg(p, 0.76, 0.86)).toFixed(3));
      var out = ease(seg(p, 0.8, 0.9)).toFixed(3);
      inner.style.setProperty('--out', out); ptitle.style.setProperty('--out', out);
      var d = ease(seg(p, 0.8, 0.97)), tg = target(), vis = ease(seg(p, 0.75, 0.8)) * (1 - ease(seg(p, 0.95, 1)));
      dots.forEach(function (dot, i) {
        var a = (i / dots.length) * Math.PI * 2, r = 34 * (1 - d) + 18 * d;
        var tx = tg.x + Math.cos(a) * r, ty = tg.y + Math.sin(a) * r;
        var x = start[i].x + (tx - start[i].x) * d, y = start[i].y + (ty - start[i].y) * d;
        dot.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
        dot.style.setProperty('--dot', vis.toFixed(3));
      });
      pst.setProperty('--sw', (0.22 - 1.24 * seg(p, 0.66, 0.92)).toFixed(4));
      pst.setProperty('--pi', (1 - 0.85 * ease(seg(p, 0.8, 1))).toFixed(3));
    });
  }

  /* ── Kapitel 5 → 6 · Ergebnis ───────────────────── */
  if (full && resultSec) {
    var rst = resultSec.style, bens = $$('#benefits li');
    KV.register(resultSec, function (p) {
      rst.setProperty('--dk', (1 - ease(seg(p, 0, 0.24))).toFixed(3));
      rst.setProperty('--ri', ease(seg(p, 0, 0.4)).toFixed(3));
      rst.setProperty('--rh', ease(seg(p, 0.16, 0.3)).toFixed(3));
      bens.forEach(function (li, i) { li.style.setProperty('--t', ease(seg(p, 0.28 + i * 0.065, 0.36 + i * 0.065)).toFixed(3)); });
      rst.setProperty('--rw', ease(seg(p, 0.86, 1)).toFixed(3));
    });
  }

  /* ── sanftes Einblenden ohne Sticky-Bühne ───────── */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !root.classList.contains('rm')) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); rio.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    reveals.forEach(function (el) { rio.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add('seen'); });

  /* mobile/statisch: Ergebnis-Benefits ebenfalls weich einblenden */
  if (!full) { $$('#benefits li, #tasks li').forEach(function (el) { el.classList.add('reveal'); if (rio) rio.observe(el); else el.classList.add('seen'); }); }

  /* ── Kontaktformular ────────────────────────────── */
  var form = $('#kf'), status = $('#kfStatus'), btn = $('#kfBtn');
  function say(kind, text) { status.className = 'kf-status show ' + kind; status.textContent = text; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var missing = $$('[required]', form).filter(function (f) { return f.type === 'checkbox' ? !f.checked : !f.value.trim(); });
    var email = form.elements.email;
    if (missing.length) { say('err', 'Bitte füllt alle Pflichtfelder aus und bestätigt die Einwilligung.'); missing[0].focus(); return; }
    if (email.validity && !email.validity.valid) { say('err', 'Bitte prüft die E-Mail-Adresse.'); email.focus(); return; }

    var cfg = window.KINOVIQ_CONFIG || {};
    if (!cfg.formEndpoint) {
      say('warn', 'Das Formular ist noch nicht mit einem Server verbunden. Eure Angaben wurden nicht gesendet.' +
        (cfg.contactEmail ? ' Schreibt uns bitte vorerst direkt an ' + cfg.contactEmail + '.' : ''));
      return;
    }
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    btn.disabled = true; say('warn', 'Wird gesendet …');
    fetch(cfg.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        say('ok', 'Danke! Eure Anfrage ist bei uns eingegangen. Wir melden uns zeitnah.');
        form.reset();
      })
      .catch(function () { say('err', 'Die Anfrage konnte nicht gesendet werden. Bitte versucht es später erneut.'); })
      .then(function () { btn.disabled = false; });
  });
})();
