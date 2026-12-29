# GlowishCoding

Webseite mit allen Spielen von GlowishCoding im 16-Bit-Stil, auf Deutsch und Englisch.
Reines HTML, CSS und JavaScript ohne Build. Zum Ansehen genügt ein Doppelklick auf `index.html`.

## Versionen aktualisieren

```powershell
node tools/update.mjs
```

Das Skript liest die Versionen aller Projekte und schreibt sie nach `js/versions.js`. Danach committen und pushen.

| Projekt | Quelle |
|---|---|
| Biostorm, Baalbarian | öffentliche Adresse des Spiels. Auf GitHub läuft das zusätzlich jeden Tag von selbst |
| Alone | `package.json` im öffentlichen Repo, ebenfalls jeden Tag von selbst, samt Datum |
| Knallermann | `src/config/changelog.js` im öffentlichen Repo, ebenfalls jeden Tag von selbst, samt Datum |
| Eboria, Nebelkarte | private Repos über das angemeldete `gh` |
| CRPG | `CMakeLists.txt` im Nachbarordner `..\CRPG` |

Ist eine Quelle nicht erreichbar, bleibt der alte Wert stehen und das Skript meldet es.

## Ein Spiel ergänzen

1. Bild nach `assets/tiles/` legen: im Format 16:9, ab 320×180 Pixel für die obere Reihe (`big: true`), ab 240×135 für die untere.
2. Eintrag in `js/projects.js` ergänzen. Die Felder sind oben in der Datei erklärt.
3. In `tools/update.mjs` unter `SOURCES` angeben, wo die Version steht, und das Skript starten.

Ändert sich ein Projekt von „In Arbeit“ zu spielbar, reicht ein `play:` mit der Adresse in `js/projects.js`.
Läuft ein Spiel auch auf dem Smartphone, zeigt `mobile: true` ein Schild auf dem Bild.

## Aufbau

| Datei | Inhalt |
|---|---|
| `js/projects.js` | Projekte mit Texten, Links, Farbe und Bild |
| `js/versions.js` | Versionen, automatisch erzeugt |
| `js/i18n.js` | feste Texte der Seite, Wahl der Sprache |
| `js/banner.js` | gezeichnetes Titelbild |
| `js/main.js` | Kacheln und Bedienung |
| `tools/intro-art.mjs`, `tools/workshop-art.mjs` | zeichnen die Pixelbilder der beiden Kästen, gemeinsames Werkzeug in `tools/pixel-kit.mjs` |
| `.github/workflows/pages.yml` | Veröffentlichung auf GitHub Pages |

## Lizenz

**Copyright (c) 2026 Philipp Kluck. Alle Rechte vorbehalten.** Siehe [`LICENSE`](LICENSE).

- Der Quellcode ist öffentlich, damit man ihn lesen kann, aber er ist **nicht Open Source**.
- Code, Grafiken, Pixelbilder, Screenshots und Texte dürfen ohne schriftliche Erlaubnis nicht verwendet, kopiert, verändert oder weitergegeben werden.
- Brot, Controller und Symbol stammen aus Biostorm, ebenfalls von Philipp Kluck.
- **Schriften** in `assets/fonts` behalten ihre eigene Lizenz: Press Start 2P und VT323 stehen unter der SIL Open Font License (Texte in `assets/fonts`).
