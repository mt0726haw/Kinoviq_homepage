/* KINOVIQ · workflow-demo.js
   Kapitel 5: Interaktiver Agenten-Demonstrator. Ein fiktiver Auftrag eines Heizungs- und Sanitärbetriebs
   läuft durch 11 Schritte. Der Zustand hängt nur von der Schrittnummer ab, daher ist er vorwärts wie
   rückwärts konsistent. Steuerung per Scroll (Desktop) oder per Pfeiltasten/Buttons (alle Geräte).
   Es wird nichts versendet: alle Buttons in der Oberfläche schalten nur die Demonstration weiter. */
(function () {
  'use strict';
  var KV = window.KV;
  var section = document.getElementById('demo');
  if (!section) return;

  var ico = function (n) { return '<svg class="ico" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var ROSTER = ['orchestrator', 'anfrage', 'angebot', 'termin', 'kommunikation', 'dokumente', 'rechnung', 'analyse', 'prozess'];
  var ICON = { orchestrator: 'chip', anfrage: 'question', angebot: 'docs', rechnung: 'euro', termin: 'cal', kommunikation: 'people', dokumente: 'db', analyse: 'chart', prozess: 'gear' };
  var NAME = { orchestrator: 'Orchestrator', anfrage: 'Anfrage-Agent', angebot: 'Angebots-Agent', rechnung: 'Rechnungs-Agent', termin: 'Termin-Agent', kommunikation: 'Kommunikations-Agent', dokumente: 'Dokumenten-Agent', analyse: 'Analyse-Agent', prozess: 'Prozess-Agent' };

  var MSG_IN = '<p class="msg in"><small>Sabine Berger, WhatsApp, Mo 07:42</small>Guten Morgen! Unsere Heizung macht seit gestern Geräusche, und im Bad wird der Heizkörper nicht mehr richtig warm. Die Wartung wäre auch wieder fällig. Könnt ihr vorbeikommen?</p>';
  var OFFER_ROWS = '<tr><td>Wartung Gas-Brennwerttherme, pauschal</td><td>189,00 €</td></tr><tr><td>Thermostatventil Bad tauschen, inkl. Material</td><td>96,00 €</td></tr><tr><td>Heizkörper entlüften, Anlagendruck prüfen</td><td>38,00 €</td></tr><tr><td>Anfahrt</td><td>35,00 €</td></tr><tr><td>Summe netto</td><td>358,00 €</td></tr><tr><td>MwSt. 19 %</td><td>68,02 €</td></tr><tr class="sum"><td>Gesamt</td><td>426,02 €</td></tr>';
  var CAL = function (mode) {
    var slot = mode === 'conf' ? '<span class="conf">Berger, Wartung 08:00</span>' : '<span class="prop">Vorschlag 1: 08:00</span>';
    var alt = mode === 'conf' ? '<span>Werkstatt</span>' : '<span class="prop">Vorschlag 2: 13:00</span>';
    return '<div class="cal" role="img" aria-label="Wochenplan KW 7"><div><b>Mo</b><span>Neubau Kerner</span><span>Neubau Kerner</span></div><div><b>Di</b><span>Bad Lindner</span><span>Kundendienst</span></div><div><b>Mi</b><span>Bad Lindner</span><span>Bad Lindner</span></div><div><b>Do</b>' + slot + '<span>Kundendienst</span></div><div><b>Fr</b><span>Wärmepumpe Vogt</span>' + alt + '</div></div>';
  };

  /* 11 Schritte: agent = aktiver Agent, human = menschliche Freigabe */
  var STEPS = [
    { agent: 'anfrage', title: 'Kunde sendet eine Anfrage', time: '07:42', log: 'Neue Anfrage per WhatsApp eingegangen',
      order: { Kunde: 'Sabine Berger', Kanal: 'WhatsApp', Status: 'Neu' },
      view: MSG_IN },
    { agent: 'anfrage', title: 'Anfrage-Agent analysiert die Nachricht', time: '07:42', log: 'Anliegen erkannt: Wartung und Störung',
      order: { Leistung: 'Wartung, Heizkörper Bad', Status: 'In Bearbeitung' },
      view: MSG_IN + '<div class="chips"><span class="chip"><b>Anliegen</b> Wartung Gastherme</span><span class="chip"><b>Störung</b> Geräusche, Heizkörper Bad kalt</span><span class="chip"><b>Dringlichkeit</b> mittel</span><span class="chip"><b>Kunde</b> Bestandskunde, Musterstadt</span></div>' },
    { agent: 'anfrage', title: 'Fehlende Informationen werden identifiziert', time: '07:43', log: 'Rückfrage zu Therme und Typenschild',
      order: {},
      view: '<div class="chips"><span class="chip miss">Hersteller und Modell der Therme</span><span class="chip miss">Foto vom Typenschild</span></div><p class="msg out"><small>Anfrage-Agent, 07:43</small>Danke für Ihre Nachricht! Damit wir das passende Material mitbringen: Können Sie uns ein Foto vom Typenschild Ihrer Therme schicken?</p><p class="msg in"><small>Sabine Berger, 08:05</small>Klar, hier ist das Foto. Die Therme ist von 2016.</p>' },
    { agent: 'angebot', title: 'Angebots-Agent erstellt einen Entwurf', time: '08:06', log: 'Entwurf AN-0147 erstellt',
      order: { Angebot: '426,02 €, Entwurf' },
      view: '<div class="doc"><div class="doc-h">Angebot AN-0147 <span>Entwurf</span></div><table>' + OFFER_ROWS + '</table></div>' },
    { human: true, agent: 'orchestrator', title: 'Ihr prüft und gebt das Angebot frei', time: '08:20', log: 'Inhaber hat das Angebot freigegeben',
      order: { Angebot: '426,02 €, freigegeben', Status: 'Angebot versendet' },
      view: '<div class="approve"><div class="approve-h">' + ico('human') + 'Freigabe erforderlich: Angebot AN-0147</div><p>Gesamt 426,02 € für Wartung, Thermostatventil Bad und Entlüften. Erst nach eurer Freigabe geht das Angebot an Frau Berger.</p><div class="row"><button class="btn" type="button" data-next>Angebot freigeben</button><button class="btn ghost" type="button" data-next>Bearbeiten</button></div></div><p class="note">Demo: Es wird nichts versendet.</p>' },
    { agent: 'termin', title: 'Termin-Agent schlägt einen Termin vor', time: '08:21', log: 'Zwei freie Zeitfenster vorgeschlagen',
      order: { Termin: 'Vorschlag Do 08:00' },
      view: CAL('prop') + '<p class="msg out"><small>Kommunikations-Agent, 08:21</small>Wir hätten Donnerstag um 8 Uhr oder Freitag um 13 Uhr Zeit. Was passt Ihnen besser?</p>' },
    { agent: 'kommunikation', title: 'Kunde bestätigt den Termin', time: '09:14', log: 'Termin bestätigt, Erinnerung für Mittwoch geplant',
      order: { Termin: 'Do 08:00, bestätigt', Status: 'Termin geplant' },
      view: CAL('conf') + '<p class="msg in"><small>Sabine Berger, 09:14</small>Donnerstag 8 Uhr passt super, danke!</p>' },
    { agent: 'dokumente', title: 'Euer Team führt den Auftrag aus', time: 'Do 10:05', log: 'Arbeitsbericht mit Fotos und Messwerten abgelegt',
      order: { Ausführung: 'Do, 1,5 h', Status: 'Ausgeführt' },
      view: '<ul class="todo"><li class="ok"><i></i>Wartung der Therme durchgeführt</li><li class="ok"><i></i>Thermostatventil im Bad getauscht</li><li class="ok"><i></i>Heizkörper entlüftet, Anlagendruck geprüft</li><li class="ok"><i></i>Fotos und Messwerte dokumentiert</li><li class="ok"><i></i>Arbeitszeit erfasst: 1,5 Stunden</li></ul><p class="note">Der Dokumenten-Agent ordnet Bericht und Fotos dem Auftrag zu.</p>' },
    { agent: 'rechnung', title: 'Rechnungs-Agent erstellt einen Entwurf', time: 'Do 10:06', log: 'Entwurf RE-0147 aus Angebot und Bericht',
      order: { Rechnung: '426,02 €, Entwurf' },
      view: '<div class="doc"><div class="doc-h">Rechnung RE-0147 <span>Entwurf</span></div><table>' + OFFER_ROWS + '</table></div>' },
    { human: true, agent: 'orchestrator', title: 'Ihr prüft und gebt die Rechnung frei', time: 'Do 17:30', log: 'Inhaber hat die Rechnung freigegeben',
      order: { Rechnung: '426,02 €, freigegeben', Status: 'Rechnung versendet' },
      view: '<div class="approve"><div class="approve-h">' + ico('human') + 'Freigabe erforderlich: Rechnung RE-0147</div><p>Positionen stimmen mit Angebot und Arbeitsbericht überein. Erst nach eurer Freigabe wird die Rechnung versendet.</p><div class="row"><button class="btn" type="button" data-next>Rechnung freigeben</button><button class="btn ghost" type="button" data-next>Bearbeiten</button></div></div><p class="note">Demo: Es wird nichts versendet.</p>' },
    { agent: 'analyse', title: 'Zahlungseingang wird überwacht', time: '+ 9 Tage', log: 'Zahlung eingegangen, Auftrag abgeschlossen',
      order: { Zahlung: 'bezahlt', Status: 'Abgeschlossen' },
      view: '<div class="pay"><div><span>Rechnung RE-0147 versendet</span><em>Do</em></div><div><span>Zahlungsziel 14 Tage</span><em>überwacht</em></div><div class="ok"><span>Zahlung eingegangen, 426,02 €</span><em>bezahlt</em></div></div><p class="note">Ohne Zahlung hätte der Prozess-Agent eine freundliche Erinnerung vorbereitet, ebenfalls zur Freigabe.</p>' }
  ];
  var FIELDS = ['Kunde', 'Kanal', 'Leistung', 'Angebot', 'Termin', 'Ausführung', 'Rechnung', 'Zahlung', 'Status'];

  var els = {
    views: document.getElementById('views'), head: document.getElementById('viewHead'),
    ag: document.getElementById('agList'), order: document.getElementById('order'), log: document.getElementById('log'),
    out: document.getElementById('stepOut'), dots: document.getElementById('stepDots'),
    prev: document.getElementById('stepPrev'), next: document.getElementById('stepNext'), cube: document.getElementById('appCube')
  };

  /* einmalig rendern */
  els.views.innerHTML = STEPS.map(function (s, i) { return '<div class="view" data-i="' + i + '" aria-hidden="true">' + s.view + '</div>'; }).join('');
  els.dots.innerHTML = STEPS.map(function (s, i) { return '<button type="button" class="' + (s.human ? 'human' : '') + '" aria-label="Schritt ' + (i + 1) + ': ' + s.title + '"></button>'; }).join('');
  els.ag.innerHTML = ROSTER.map(function (id) { return '<li data-a="' + id + '">' + ico(ICON[id]) + '<span>' + NAME[id] + '</span><em></em></li>'; }).join('');
  var views = [].slice.call(els.views.children), dots = [].slice.call(els.dots.children), agLis = [].slice.call(els.ag.children);

  var cur = -1;
  function render(i) {
    if (i === cur) return;
    cur = i;
    var s = STEPS[i];
    views.forEach(function (v, k) { v.classList.toggle('on', k === i); v.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
    dots.forEach(function (d, k) { d.classList.toggle('on', k === i); d.classList.toggle('done', k < i); });
    els.out.textContent = 'Schritt ' + (i + 1) + ' von ' + STEPS.length;
    els.prev.disabled = i === 0; els.next.disabled = i === STEPS.length - 1;
    els.head.innerHTML = (s.human
      ? '<span class="who human">' + ico('human') + 'Ihr entscheidet</span>'
      : '<span class="who">' + ico(ICON[s.agent]) + NAME[s.agent] + '</span>') + '<h3></h3>';
    els.head.querySelector('h3').textContent = s.title;

    var used = {};
    for (var k = 0; k < i; k++) used[STEPS[k].agent] = true;
    agLis.forEach(function (li) {
      var id = li.getAttribute('data-a'), em = li.querySelector('em');
      var active = (!s.human && id === s.agent) || (id === 'orchestrator' && !s.human);
      li.className = active && id !== 'orchestrator' ? 'active' : (used[id] ? 'done' : '');
      if (id === 'orchestrator') { li.className = 'active'; em.textContent = s.human ? 'wartet auf euch' : 'koordiniert'; }
      else em.textContent = active ? 'aktiv' : (used[id] ? 'erledigt' : 'bereit');
    });
    if (s.human) agLis[0].classList.remove('active');
    els.cube.classList.toggle('busy', !s.human && i < STEPS.length - 1);

    var o = {};
    for (k = 0; k <= i; k++) for (var f in STEPS[k].order) o[f] = STEPS[k].order[f];
    els.order.innerHTML = FIELDS.map(function (f) {
      var v = o[f], cls = v ? (f === 'Status' || /freigegeben|bestätigt|bezahlt/.test(v) ? 'lime' : '') : 'wait';
      return '<div><dt>' + f + '</dt><dd class="' + cls + '">' + (v || 'offen') + '</dd></div>';
    }).join('');
    var logs = [];
    for (k = i; k >= 0 && logs.length < 6; k--) logs.push('<li class="' + (STEPS[k].human ? 'h' : '') + '"><time>' + STEPS[k].time + '</time><span>' + STEPS[k].log + '</span></li>');
    els.log.innerHTML = logs.join('');
  }

  var full = document.documentElement.classList.contains('m-full');
  var N = STEPS.length, A = 0.02, B = 0.96;
  function goTo(i) {
    i = Math.max(0, Math.min(N - 1, i));
    if (full) KV.scrollToProgress(section, A + ((i + 0.5) / N) * (B - A));
    else render(i);
  }
  els.prev.addEventListener('click', function () { goTo(cur - 1); });
  els.next.addEventListener('click', function () { goTo(cur + 1); });
  dots.forEach(function (d, k) { d.addEventListener('click', function () { goTo(k); }); });
  els.views.addEventListener('click', function (e) { if (e.target.closest('[data-next]')) goTo(cur + 1); });
  section.addEventListener('keydown', function (e) {
    if (e.target.closest('input,textarea,select')) return;
    if (e.key === 'ArrowRight') { goTo(cur + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { goTo(cur - 1); e.preventDefault(); }
  });

  render(0);
  if (!full) return;

  var seg = KV.seg, ease = KV.ease, st = section.style;
  KV.register(section, function (p) {
    render(Math.min(N - 1, Math.floor(seg(p, A, B) * N)));
    st.setProperty('--out', ease(seg(p, 0.93, 1)).toFixed(3));
  });
})();
