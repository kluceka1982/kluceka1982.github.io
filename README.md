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
| Eboria, Nebelkarte | private Repos über das angemeldete `gh` |
| CRPG | `CMakeLists.txt` im Nachbarordner `..\CRPG` |

Ist eine Quelle nicht erreichbar, bleibt der alte Wert stehen und das Skript meldet es.

## Ein Spiel ergänzen

1. Bild nach `assets/tiles/` legen: 320×180 Pixel für eine große Kachel, 240×135 für eine kleine.
2. Eintrag in `js/projects.js` ergänzen. Die Felder sind oben in der Datei erklärt.
3. In `tools/update.mjs` unter `SOURCES` angeben, wo die Version steht, und das Skript starten.

Ändert sich ein Projekt von „In Arbeit“ zu spielbar, reicht ein `play:` mit der Adresse in `js/projects.js`.

## Aufbau

| Datei | Inhalt |
|---|---|
| `js/projects.js` | Projekte mit Texten, Links, Farbe und Bild |
| `js/versions.js` | Versionen, automatisch erzeugt |
| `js/i18n.js` | feste Texte der Seite, Wahl der Sprache |
| `js/banner.js` | gezeichnetes Titelbild |
| `js/main.js` | Kacheln und Bedienung |
| `.github/workflows/pages.yml` | Veröffentlichung auf GitHub Pages |

## Lizenzen

Schriften: Press Start 2P und VT323, SIL Open Font License (Texte in `assets/fonts`).
Brot, Controller und Symbol stammen aus Biostorm von GlowishCoding.
