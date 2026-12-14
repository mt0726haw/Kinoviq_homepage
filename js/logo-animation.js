/* KINOVIQ · logo-animation.js
   Kapitel 1+2: Logo-Reveal (126 WebP-Frames f/002–f/127) und Übergang in den Hero.
   Ablauf über den Intro-Fortschritt P (Logo-Teil a = 0…1, Hero-Teil b = 0…1):
     a 0–0.10  Logo und Markenidentität sichtbar (beim Laden läuft der Aufbau einmal automatisch bis Frame 56)
     a 0.10–0.65 restliche Frame-Animation, an den Scroll gekoppelt
     a 0.65–0.85 Logo verkleinert sich und wandert zum Navigationslogo
     a 0.85–1   schwarzer Crossfade zum Hero-Bild
     b           Hero-Texte zeilenweise, Bild 1,00 → 1,06 mit leichtem Parallax, Lichtlinie als Übergang */
(function () {
  'use strict';
  var KV = window.KV, root = document.documentElement;
  var canvas = document.getElementById('logoCanvas');
  var section = document.getElementById('top');
  if (!canvas || !section) return;

  var N = 126, FIRST = 2, AUTO_END = 56, LOGO_SHARE = 0.45;
  var BOX = { cx: 0.507, cy: 0.495, w: 0.596 };   // Lage des Logos im Frame (normiert)
  var ctx = canvas.getContext('2d');
  var frames = new Array(N), shown = -1, want = AUTO_END;
  var auto = { on: false, start: 0, dur: (56 / 12) * 1000 };   // Videotakt, damit der Ton passt

  function ready(i) { var im = frames[i]; return im && im.complete && im.naturalWidth > 0; }
  function draw(i) {
    var k = i;
    while (k > 0 && !ready(k)) k--;
    if (!ready(k) || k === shown) return;
    ctx.clearRect(0, 0, 1280, 480);
    ctx.drawImage(frames[k], 0, 0, 1280, 480);
    shown = k;
  }
  function load(i) {
    var im = new Image();
    im.decoding = 'async';
    im.onload = function () { if (i <= want && i >= shown) draw(want); };
    im.src = 'f/' + String(i + FIRST).padStart(3, '0') + '.webp';
    frames[i] = im;
  }

  if (!root.classList.contains('m-intro')) return;   // reduzierte Bewegung: Logo steht in der Navigation

  /* Frames in Reihenfolge laden: zuerst der automatische Aufbau, danach der Rest */
  for (var i = 0; i <= AUTO_END; i++) load(i);
  var restLoaded = false;
  function loadRest() { if (restLoaded) return; restLoaded = true; for (var j = AUTO_END + 1; j < N; j++) load(j); }
  if ('requestIdleCallback' in window) requestIdleCallback(loadRest, { timeout: 1200 }); else setTimeout(loadRest, 600);

  /* einmaliger Aufbau beim Öffnen, nur wenn die Seite oben steht */
  if (window.scrollY < 8) {
    auto.on = true; auto.start = performance.now(); want = 0;
    (function tick(now) {
      if (!auto.on) return;
      var t = Math.min(1, (now - auto.start) / auto.dur);
      want = Math.round(t * AUTO_END);
      draw(want);
      if (t < 1) requestAnimationFrame(tick); else auto.on = false;
    })(auto.start);
  } else { want = AUTO_END; draw(want); }

  var navLogo = document.getElementById('navLogo');
  var heroCopy = document.getElementById('heroCopy');
  var seg = KV.seg, ease = KV.ease;
  var st = section.style;
  var geo = null;

  function measure() {
    var n = navLogo.getBoundingClientRect();
    var cw = canvas.offsetWidth, ch = canvas.offsetHeight;
    var s = n.width / (cw * BOX.w);
    var offX = (BOX.cx - 0.5) * cw * s, offY = (BOX.cy - 0.5) * ch * s;
    var stage = section.querySelector('.stage');
    var stageCx = stage.clientWidth / 2, stageCy = stage.offsetHeight / 2;
    geo = { s: s, tx: n.left + n.width / 2 - stageCx - offX, ty: n.top + n.height / 2 - stageCy - offY };
  }
  window.addEventListener('resize', function () { geo = null; });

  KV.register(section, function (P) {
    if (!geo) measure();
    var a = Math.min(1, P / LOGO_SHARE);
    var b = Math.max(0, (P - LOGO_SHARE) / (1 - LOGO_SHARE));

    if (a > 0.02 && auto.on) auto.on = false;          // Scrollen übernimmt
    if (!auto.on) {
      want = Math.round(AUTO_END + seg(a, 0.10, 0.65) * (N - 1 - AUTO_END));
      if (a > 0.1) loadRest();
      draw(want);
    }

    var m = ease(seg(a, 0.65, 0.85));
    st.setProperty('--cs', (1 + (geo.s - 1) * m).toFixed(4));
    st.setProperty('--cx', (geo.tx * m).toFixed(1) + 'px');
    st.setProperty('--cy', (geo.ty * m).toFixed(1) + 'px');
    st.setProperty('--cv', (1 - seg(a, 0.8, 0.9)).toFixed(3));
    st.setProperty('--cue', (1 - seg(a, 0.03, 0.12)).toFixed(3));
    root.style.setProperty('--navlogo', seg(a, 0.8, 0.9).toFixed(3));
    st.setProperty('--hi', ease(seg(a, 0.85, 1)).toFixed(3));

    st.setProperty('--b', b.toFixed(4));
    var t1 = ease(seg(b, 0.02, 0.2)), t2 = ease(seg(b, 0.1, 0.28)), t3 = ease(seg(b, 0.2, 0.36)), t4 = ease(seg(b, 0.28, 0.44));
    var tx = seg(b, 0.9, 1);
    st.setProperty('--t1', t1.toFixed(3)); st.setProperty('--t2', t2.toFixed(3));
    st.setProperty('--t3', t3.toFixed(3)); st.setProperty('--t4', t4.toFixed(3));
    st.setProperty('--tx', tx.toFixed(3));
    st.setProperty('--sw', (0.22 - 1.24 * seg(b, 0.72, 1)).toFixed(4));
    heroCopy.classList.toggle('live', t4 > 0.6 && tx < 0.5);
  });

  /* ── Intro-Ton ──────────────────────────────────────────────
     Browser starten Ton erst nach einer echten Nutzeraktion (Tippen, Klicken, Taste).
     Reines Scrollen zählt nicht. Darum startet der Ton automatisch bei der ersten
     Berührung bzw. dem ersten Klick, solange das Intro noch sichtbar ist, und zwar
     an der Stelle, an der die Logo-Animation gerade steht (12 fps = Videotakt). */
  var audio = document.getElementById('introAudio');
  var started = false, lastA = 0;
  function startSound() {
    if (started || !audio) return;
    started = true;
    off();
    if (lastA > 0.65) return;                       // Intro schon vorbei: kein Ton mehr
    audio.preload = 'auto';
    audio.volume = 0.6;
    try { audio.currentTime = Math.min(9, Math.max(0, (shown < 0 ? 0 : shown) / 12)); } catch (e) {}
    var pr = audio.play();
    if (pr && pr.catch) pr.catch(function () { started = false; on(); });
  }
  var EV = ['pointerdown', 'touchend', 'keydown', 'click'];
  function on() { EV.forEach(function (e) { window.addEventListener(e, startSound, { passive: true, capture: true }); }); }
  function off() { EV.forEach(function (e) { window.removeEventListener(e, startSound, { capture: true }); }); }
  if (audio) {
    on();
    /* Sofort beim Aufruf versuchen. Desktop-Browser erlauben das teils (z. B. bei wiederholten Besuchen),
       Safari auf dem iPhone blockiert es. Dann greift die erste Berührung. */
    if (window.scrollY < 8) {
      audio.preload = 'auto';
      audio.volume = 0.6;
      var first = audio.play();
      if (first && first.then) first.then(function () { started = true; off(); }).catch(function () {});
    }
  }
  KV.onScroll(function () { var P = KV.progressOf(section); if (P >= 0) lastA = Math.min(1, P / LOGO_SHARE); });

  KV.intro = { measure: function () { geo = null; } };
})();
