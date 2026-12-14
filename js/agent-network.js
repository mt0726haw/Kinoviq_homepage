/* KINOVIQ · agent-network.js
   Kapitel 4: Das gerenderte Netzwerkbild bleibt unverändert. Darüber liegt eine HTML/SVG-Ebene,
   deren Elemente über normierte Bildkoordinaten (0…1) exakt auf den Kacheln des Bildes sitzen.
   Scroll-Sequenz: 0–15 % Orchestrator · 15–35 % erste Agenten · 35–60 % weitere Agenten und Verbindungen
   · 60–80 % Lichtimpulse · 80–95 % vollständiges Netzwerk · 95–100 % Übergang zur Live-Demo. */
(function () {
  'use strict';
  var KV = window.KV;
  var W = 1672, H = 941;

  /* x/y = Mittelpunkt der Kachel im Bild (normiert), Reihenfolge = Aktivierungsreihenfolge */
  var AGENTS = [
    { id: 'orchestrator', name: 'KI-Orchestrator', icon: 'chip', x: 0.560, y: 0.425, core: true,
      task: 'Verteilt Aufgaben an die passenden Agenten, behält jeden Auftrag im Blick und legt euch alles Wichtige zur Freigabe vor.' },
    { id: 'anfrage', name: 'Anfrage-Agent', icon: 'question', x: 0.377, y: 0.228,
      task: 'Liest Anfragen aus E-Mail, WhatsApp und Website, erkennt das Anliegen und fragt fehlende Angaben nach.' },
    { id: 'angebot', name: 'Angebots-Agent', icon: 'docs', x: 0.275, y: 0.446,
      task: 'Erstellt Angebotsentwürfe aus euren Leistungen, Preisen und den Angaben der Anfrage.' },
    { id: 'termin', name: 'Terminplanungs-Agent', icon: 'cal', x: 0.572, y: 0.143,
      task: 'Schlägt Termine passend zu Auslastung, Team und Einsatzplanung vor.' },
    { id: 'kommunikation', name: 'Kommunikations-Agent', icon: 'people', x: 0.778, y: 0.234,
      task: 'Hält Kunden auf dem Laufenden: Bestätigungen, Erinnerungen und Rückfragen.' },
    { id: 'analyse', name: 'Analyse-Agent', icon: 'chart', x: 0.861, y: 0.452,
      task: 'Zeigt offene Angebote, Auslastung und Zahlungseingänge auf einen Blick.' },
    { id: 'dokumente', name: 'Dokumenten-Agent', icon: 'db', x: 0.798, y: 0.691,
      task: 'Legt Angebote, Fotos, Berichte und Rechnungen geordnet zum Auftrag ab.' },
    { id: 'prozess', name: 'Prozess-Agent', icon: 'gear', x: 0.560, y: 0.797,
      task: 'Stößt wiederkehrende Abläufe an, etwa Erinnerungen, Nachfassen und Übergaben.' },
    { id: 'rechnung', name: 'Rechnungs-Agent', icon: 'euro', x: 0.329, y: 0.691,
      task: 'Erstellt Rechnungsentwürfe aus Angebot, Arbeitsbericht und Material.' }
  ];
  KV.AGENTS = AGENTS;
  KV.agentById = function (id) { for (var i = 0; i < AGENTS.length; i++) if (AGENTS[i].id === id) return AGENTS[i]; return null; };

  var section = document.getElementById('agentensystem');
  var fig = document.getElementById('netFig');
  var layer = document.getElementById('netLayer');
  var svg = document.getElementById('netSvg');
  var list = document.getElementById('netList');
  var detail = document.getElementById('netDetail');
  if (!section || !fig) return;

  var NS = 'http://www.w3.org/2000/svg';
  var ico = function (n) { return '<svg class="ico" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var core = AGENTS[0];
  var nodes = [];

  AGENTS.forEach(function (a, i) {
    var glow = document.createElement('i');
    glow.className = 'glow' + (a.core ? ' core' : '');
    glow.style.left = a.x * 100 + '%'; glow.style.top = a.y * 100 + '%';
    layer.appendChild(glow);

    var pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'agent-pin' + (a.core ? ' core' : '');
    pin.innerHTML = ico(a.icon) + '<span>' + a.name + '</span>';
    pin.style.left = a.x * 100 + '%';
    pin.style.top = (a.core ? a.y + 0.2 : a.y + 0.1) * 100 + '%';
    pin.setAttribute('aria-pressed', a.core ? 'true' : 'false');
    pin.addEventListener('click', function () { select(i); });
    layer.appendChild(pin);

    var li = document.createElement('li');
    li.innerHTML = '<button type="button" aria-pressed="' + (a.core ? 'true' : 'false') + '">' + ico(a.icon) + '<span>' + a.name + '</span></button>';
    li.firstChild.addEventListener('click', function () { select(i); });
    list.appendChild(li);

    var path = null, dot = null;
    if (!a.core) {
      var x0 = core.x * W, y0 = core.y * H, x1 = a.x * W, y1 = a.y * H;
      var mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      var cx = mx + (y1 - y0) * 0.08, cy = my - (x1 - x0) * 0.08;
      path = document.createElementNS(NS, 'path');
      path.setAttribute('d', 'M' + x0 + ' ' + y0 + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + x1 + ' ' + y1);
      path.setAttribute('pathLength', '1');
      svg.appendChild(path);
      dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('r', '6');
      svg.appendChild(dot);
    }
    nodes.push({ a: a, glow: glow, pin: pin, li: li.firstChild, path: path, dot: dot, len: 0 });
  });

  function select(i) {
    var a = AGENTS[i];
    nodes.forEach(function (n, k) { n.pin.setAttribute('aria-pressed', k === i ? 'true' : 'false'); n.li.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    detail.innerHTML = '';
    var b = document.createElement('b'); b.textContent = a.name;
    var s = document.createElement('span'); s.textContent = a.task + (a.core ? '' : ' Wichtige Entscheidungen gebt ihr frei.');
    detail.appendChild(b); detail.appendChild(s);
  }
  select(0);

  /* ── Finale: Freigabe vom Sofa, Umsatz, Kalender ─────────────── */
  var finale = document.getElementById('netFinale');
  var revEl = document.getElementById('finRevenue');
  var REV = 48260, revRaf = 0;
  var fmt = function (n) { return Math.round(n).toLocaleString('de-DE'); };
  function setLive(on) {
    if (!finale || finale.classList.contains('live') === on) return;
    finale.classList.toggle('live', on);
    cancelAnimationFrame(revRaf);
    if (!on) { revEl.textContent = fmt(0); return; }
    var t0 = performance.now();
    (function step(now) {
      var t = Math.min(1, (now - t0) / 1400), e = 1 - Math.pow(1 - t, 3);
      revEl.textContent = fmt(REV * e);
      if (t < 1) revRaf = requestAnimationFrame(step);
    })(t0);
  }
  if (revEl && !document.documentElement.classList.contains('rm')) revEl.textContent = fmt(0);
  if (document.documentElement.classList.contains('rm')) { if (finale) finale.classList.add('live'); }

  if (!document.documentElement.classList.contains('m-full')) {
    if (finale && 'IntersectionObserver' in window && !document.documentElement.classList.contains('rm')) {
      var fio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { setLive(true); fio.disconnect(); } }); }, { threshold: 0.35 });
      fio.observe(finale);
    } else if (finale) finale.classList.add('live');
    return;
  }

  var seg = KV.seg, ease = KV.ease, st = section.style;
  /* Aktivierungsfenster je Knoten (Index wie AGENTS) */
  var WIN = [[0, 0.12], [0.15, 0.22], [0.20, 0.28], [0.26, 0.34], [0.35, 0.42], [0.40, 0.47], [0.45, 0.52], [0.50, 0.57], [0.54, 0.61]];

  var NET = 0.72;   // Anteil des Netzwerks am Kapitel, danach Finale
  KV.register(section, function (P) {
    var p = Math.min(1, P / NET);
    var fin = ease(seg(P, 0.74, 0.86));
    st.setProperty('--fin', fin.toFixed(3));
    st.setProperty('--finv', fin > 0.01 ? 'visible' : 'hidden');
    if (fin > 0.9) setLive(true); else if (fin < 0.35) setLive(false);
    st.setProperty('--img', (0.16 + 0.84 * ease(seg(p, 0.5, 0.85))).toFixed(3));
    st.setProperty('--settle', seg(p, 0.8, 0.95).toFixed(3));
    var ex = Math.max(ease(seg(p, 0.92, 1)), fin);
    st.setProperty('--ex', ex.toFixed(3));
    st.setProperty('--nh', (1 - ex).toFixed(3));
    var pulse = seg(p, 0.58, 0.64) * (1 - seg(p, 0.86, 0.93));
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var on = ease(seg(p, WIN[i][0], WIN[i][1]));
      n.glow.style.setProperty('--on', (n.a.core ? on : on * (1 - 0.5 * seg(p, 0.85, 0.95))).toFixed(3));
      n.pin.style.setProperty('--on', on.toFixed(3));
      if (n.path) {
        n.path.style.setProperty('--on', on.toFixed(3));
        if (pulse > 0.001) {
          var t = (p * 6 + i * 0.137) % 1;
          if (i % 2) t = 1 - t;
          var pt = n.path.getPointAtLength(t * n.path.getTotalLength());
          n.dot.setAttribute('cx', pt.x.toFixed(1)); n.dot.setAttribute('cy', pt.y.toFixed(1));
        }
        n.dot.style.setProperty('--pulse', pulse.toFixed(3));
      }
    }
  });
})();
