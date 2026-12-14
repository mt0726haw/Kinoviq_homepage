# KINOVIQ – Cinematic Scrolling Website 2.0

**Live:** [mt0726haw.github.io/Kinoviq_homepage](https://mt0726haw.github.io/Kinoviq_homepage/)

Statische Website ohne Build-Schritt und ohne externe Abhängigkeiten. Die Schriften liegen lokal, es gibt kein Framework und kein GSAP.

## Starten

Wegen der relativen Pfade über einen lokalen Webserver öffnen, nicht per Doppelklick:

```bash
cd KINOVIQ
python3 -m http.server 8080
# → http://localhost:8080
```

Alternativ: `npx serve .`

## Deployment

Aktuell über GitHub Pages: Settings → Pages → Source „Deploy from a branch“, Branch `main`, Ordner `/ (root)`. Jeder Push auf `main` aktualisiert die Seite nach ca. 1 Minute.


Den kompletten Ordner auf einen beliebigen statischen Webspace hochladen (Apache, nginx, Netlify, Vercel, GitHub/GitLab Pages, IONOS, Strato …). Alle Pfade sind relativ.
Empfohlen: lange Cache-Dauer für `f/`, `assets/` und `css/`/`js/` (bei Änderungen Dateinamen versionieren).

## Struktur

```
index.html                Inhalt und Kapitelstruktur, Icon-Sprite
css/base.css              Corporate-Design-Tokens, Schriften, Buttons, Navigation, Footer
css/layout.css            Kapitel im statischen Endzustand (gilt auch ohne JS / reduzierte Bewegung)
css/animations.css        scrollgekoppelte Zustände (nur html.m-intro / html.m-full)
css/responsive.css        Tablet, Smartphone, prefers-reduced-motion, ohne JS
js/scroll-engine.js       zentrale Scroll-Engine: lokaler Fortschritt 0…1 je Kapitel, rAF, IntersectionObserver
js/logo-animation.js      Kapitel 1+2: Frame-Animation, Logo → Navigation, Crossfade in den Hero
js/agent-network.js       Kapitel 4: HTML/SVG-Ebene über dem Netzwerkbild (normierte Koordinaten)
js/workflow-demo.js       Kapitel 5: Agenten-Demonstrator, 11 Schritte, Scroll + manuelle Navigation
js/main.js                Konfiguration, Navigation, Kapitel 3 und 6, Leistungen, Formular
assets/images/            optimierte WebP-Bilder + responsive Varianten (-640/-1024/-1600, -mobile)
                          office-work / office-relief: Vorher/Nachher im Kapitel „Problem“ (Überblendung bei der Frage)
assets/fonts/             Unbounded 500, Onest (variabel), lokal
assets/audio/intro.mp3    Intro-Sound (Tonspur des Logo-Videos, normalisiert, ausgeblendet)
f/002.webp … f/127.webp   126 Frames der Logoanimation
```

## Scroll-Architektur

- Ein passiver Scroll-Listener, Updates gebündelt per `requestAnimationFrame`.
- Jedes Kapitel meldet sich mit `KV.register(section, fn)` an und erhält `p = (scrollY − Anfang) / (Höhe − Bühnenhöhe)`.
- Aus `p` werden Teilfortschritte berechnet und als CSS-Variablen gesetzt. CSS verwendet daraus nur `transform`, `opacity`, `clip-path` und `stroke-dashoffset`. Alles ist eine reine Funktion der Scrollposition und deshalb vorwärts wie rückwärts identisch.
- Kapitel außerhalb des Sichtbereichs werden per IntersectionObserver übersprungen.
- Sanfte Nachführung: Der dargestellte Fortschritt folgt dem Scroll gedämpft (zeitbasiert, Desktop 14 %, Touch 24 % je Frame). Übergänge wirken dadurch weich, ohne den Scroll selbst zu verändern. Im Stillstand gilt exakt der Zielzustand.
- Modi (werden im `<head>` vor dem ersten Rendern gesetzt):
  - `m-intro`: Logo-Reveal und Hero animiert (alle Geräte mit erlaubter Bewegung)
  - `m-full`: zusätzlich Sticky-Bühnen für Problem, Netzwerk, Demo und Ergebnis (ab 900 px Breite)
  - `rm`: `prefers-reduced-motion`, vollständig statische Seite
- Auf Smartphones laufen nur Intro und Hero als Sequenz. Alle anderen Kapitel scrollen normal und blenden sanft ein. Die Demo wird dort mit Buttons bedient.

Scroll-Längen (Desktop): Intro + Hero 250svh, Problem 180svh, Netzwerk 340svh (inkl. Finale „Feierabend“: Freigabe vom Sofa, Umsatz, Kalender), Demo 450svh, Ergebnis 130svh, Rest natürliche Höhe.

## Intro-Sound

Ton und Logo-Aufbau starten immer gemeinsam:

- Erlaubt der Browser Ton beim Aufruf (manche Desktop-Browser), laufen Animation und Ton sofort los.
- Safari auf dem iPhone und viele andere Browser blockieren Ton ohne Nutzeraktion. Dann erscheint ein Startbildschirm als Marken-Moment: das pulsierende K, der Slogan und „Einmal tippen – mit Ton erleben“ mit animiertem Klang-Symbol. Das erste Tippen startet Animation und Ton zusammen.
- Wer stattdessen scrollt, baut das Logo per Scroll auf, ohne Ton.

Die Tonspur ist leise und weich abgemischt, mit Ein- und Ausblendung. CSS und JS sind mit `?v=` versioniert, damit Browser nach Updates keine alten Dateien aus dem Cache nehmen.

## Vorschau beim Teilen

`assets/images/og-image.jpg` (1200 × 630) plus Open-Graph- und Twitter-Tags im `<head>`. Beim Teilen auf WhatsApp, Instagram, LinkedIn usw. erscheint damit eine Vorschau mit Logo, Slogan und Berater. Die Tags zeigen auf `https://mt0726haw.github.io/Kinoviq_homepage/`. Bei einer eigenen Domain dort anpassen (og:url, og:image, canonical). Favicon und Home-Bildschirm-Icon: `favicon.png`, `apple-touch-icon.png`.

## Konfiguration und offene Integrationspunkte

| Punkt | Wo | Status |
|---|---|---|
| Formular-Backend | `js/main.js` → `KINOVIQ_CONFIG.formEndpoint` | leer. Das Formular zeigt dann ehrlich „nicht verbunden“ und sendet nichts. Mit gesetzter URL wird JSON per POST gesendet. Erfolg wird nur bei HTTP 2xx angezeigt. |
| Kontakt-E-Mail im Hinweis | `KINOVIQ_CONFIG.contactEmail` | leer |
| Impressum, Datenschutz, E-Mail, Telefon | Footer in `index.html`, markiert mit „Platzhalter“ | vor Veröffentlichung ergänzen |
| Beraterfoto | `assets/images/consultant*.webp` | KI-generiertes Illustrationsmotiv, auf der Seite gekennzeichnet. Zum Austausch die drei Dateien gleichen Namens ersetzen (Hochformat 4:5) und `#consultCaption` entfernen. |
| Bildnachweis | Footer | „KI-generierte Illustrationen“. Bei echten Fotos anpassen. |

Feldnamen des Formulars: `name, company, email, phone, industry, interest, message, consent`.

## Wesentliche Änderungen gegenüber Version 1

- Aufteilung in CSS- und JS-Module. Zentrale Scroll-Engine statt eines einzelnen Scroll-Handlers.
- Logoanimation bleibt erhalten. Sie baut sich beim Öffnen einmal auf, wird dann an den Scroll gekoppelt und wandert in das Navigationslogo.
- Neue Kapitel: Hero mit Bild, Problem mit sich sammelnden Aufgaben, die zu Datenpunkten werden, Agentennetzwerk, Ergebnis mit Übergang von Dunkel zu Hell, Leistungen, Beratung, Kontakt.
- Der Demonstrator ist erweitert: 11 Schritte, Agentenstatus, Auftragsübersicht, Aktivitätsprotokoll, Freigabedialoge, manuelle Navigation.
- „Bis zu 70 % weniger Büroaufwand“ ist entfernt. Es gibt keine erfundenen Referenzen, Zahlen oder Qualifikationen.
- Corporate-Design-Farben laut Vorgabe. Für Text und Icons auf Weiß wird ein dunkleres Lime (#7A9C00) verwendet, weil #C6FF00 auf Weiß nicht lesbar ist.

## Prüfprotokoll (Chromium/Playwright, Dezember 2026)

| Prüfung | Ergebnis |
|---|---|
| Alle 5 Bilder eingebunden, keine defekten Assets | ok (0 fehlgeschlagene Requests) |
| Logoanimation, Übergang zur Navigation | ok |
| Scroll vorwärts/rückwärts identisch (Intro, Problem, Netzwerk, Ergebnis per Screenshot-Hash; Demo per Zustandsvergleich) | ok |
| Demo: Pfeile, Schrittpunkte, Freigabe-Buttons | ok, keine Versandaktionen |
| Netzwerk: Agent anklicken zeigt Aufgabe | ok |
| Formular: Pflichtfelder, kein vorgetäuschter Versand | ok |
| Alle Anker-Links haben ein Ziel | ok |
| Konsolenfehler | keine |
| Desktop 1440×900, Tablet 834×1194, Smartphone 390×844 und 375×667 | geprüft, kein horizontales Scrollen |
| prefers-reduced-motion | statische Seite, vollständig |

Nicht prüfbar in dieser Umgebung: echtes iPhone/Safari (dynamische Browserleisten), echte Bildrate auf schwachen Geräten, Firefox. Bitte auf einem echten iPhone gegenprüfen.
