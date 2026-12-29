// GlowishCoding · Versionen der Spiele einsammeln und in js/versions.js schreiben.
//
// Aufruf (braucht nur Node.js ab 18):
//   node tools/update.mjs            alle Projekte (private Repos über das angemeldete "gh")
//   node tools/update.mjs --online   nur die öffentlich erreichbaren Spiele (so läuft es auf GitHub)
//
// Ist eine Quelle nicht erreichbar, bleibt der alte Eintrag stehen und das Skript meldet es.
// Ein Datum wird nur gespeichert, wenn es sicher zur Version gehört.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = path.join(root, 'js', 'versions.js');
const OWNER = 'kluceka1982';

/* ---------- Lesehilfen ---------- */

/** Öffentliche Textdatei laden (höchstens 15 s warten). */
async function web(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000), cache: 'no-store' });
  if (!res.ok) throw new Error(`${url} antwortet mit ${res.status}`);
  return res.text();
}

/** GitHub-Schnittstelle über das angemeldete gh-Programm (auch für private Repos). */
function gh(route, ...args) {
  return execFileSync('gh', ['api', `repos/${OWNER}/${route}`, ...args], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe']
  });
}

/** Rohinhalt einer Datei aus einem Repo. */
const ghFile = (repo, file) => gh(`${repo}/contents/${file}`, '-H', 'Accept: application/vnd.github.raw');

/** Erste Fundstelle eines Musters, sonst ein verständlicher Fehler. */
function pick(text, pattern, what) {
  const hit = text.match(pattern);
  if (!hit) throw new Error(`${what} nicht gefunden`);
  return hit[1];
}

/** Zeitpunkt (ISO) als Kalendertag in deutscher Zeit, z. B. 2026-12-10. */
const day = iso => new Date(iso).toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });

/* ---------- Quellen: je Projekt eine Funktion, die { version, date } liefert ---------- */

export const SOURCES = {
  biostorm: {
    online: true,
    async read() {
      const text = await web(`https://${OWNER}.github.io/biostorm/js/core.js`);
      const version = pick(text, /const VERSION = '([\d.]+)'/, 'VERSION');
      // Das Datum steht im Changelog direkt hinter der Versionsnummer
      const date = text.match(new RegExp(`v: '${version.replaceAll('.', '\\.')}',\\s*date: '([\\d-]+)'`));
      return { version, date: date ? date[1] : null };
    }
  },

  baalbarian: {
    online: true,
    async read(old, onlineOnly) {
      const text = await web(`https://${OWNER}.github.io/Baalbarian/js/config.js`);
      const version = pick(text, /const GAME_VERSION = '([\d.]+)'/, 'GAME_VERSION');
      if (old?.version === version && old.date) return old;
      if (onlineOnly) return { version, date: null };
      // Datum: erster Commit, der diese Version nennt. Vom neuesten rückwärts nur bis zur nächsten anderen
      // Version suchen: Die Zählung wurde mehrmals umgestellt, dieselbe Nummer gibt es weiter hinten noch einmal.
      const commits = JSON.parse(gh('Baalbarian/commits?path=js/config.js&per_page=50'));
      let first = null;
      for (const c of commits) {
        const named = c.commit.message.split('\n')[0].match(/\(v([\d.]+)\)/);
        if (named && named[1] !== version) break;
        if (named) first = c;
      }
      return { version, date: first ? day(first.commit.author.date) : null };
    }
  },

  alone: {
    online: true,
    async read(old) {
      // Das veröffentlichte Spiel ist gebündelt, die Versionsnummer steht lesbar nur in der package.json
      const text = await web(`https://raw.githubusercontent.com/${OWNER}/Alone-Idler/main/package.json`);
      const { version } = JSON.parse(text);
      if (!version) throw new Error('version nicht gefunden');
      if (old?.version === version && old.date) return old;
      // Datum: ältester Commit, der schon diese Version enthält. Vom neuesten rückwärts bis zur nächsten anderen.
      // Das Repo ist öffentlich, deshalb klappt das auch auf GitHub. Scheitert es, gilt die neue Version ohne Datum.
      let first = null;
      try {
        const commits = JSON.parse(gh('Alone-Idler/commits?path=package.json&per_page=50'));
        for (const c of commits) {
          if (JSON.parse(ghFile('Alone-Idler', `package.json?ref=${c.sha}`)).version !== version) break;
          first = c;
        }
      } catch (error) {
        first = null;
        console.warn(`alone       Datum nicht gefunden: ${error.message.split('\n')[0]}`);
      }
      return { version, date: first ? day(first.commit.author.date) : null };
    }
  },

  knallermann: {
    online: true,
    async read() {
      // Das veröffentlichte Spiel ist gebündelt. Im öffentlichen Repo steht die neueste Version samt Datum
      // ganz oben im Changelog, daraus nimmt auch das Spiel selbst seine Versionsnummer.
      const text = await web(`https://raw.githubusercontent.com/${OWNER}/knallermann/main/src/config/changelog.js`);
      const version = pick(text, /version: '([\d.]+)'/, 'version');
      const date = text.match(/version: '[\d.]+',\s*date: '([\d-]+)'/);
      return { version, date: date ? date[1] : null };
    }
  },

  eboria: {
    // Eboria hat noch keine Versionsnummer: nur der Tag der letzten Änderung
    async read() {
      const [last] = JSON.parse(gh('Eboria-RPG/commits?per_page=1'));
      return { version: null, date: day(last.commit.author.date) };
    }
  },

  crpg: {
    // Liegt nur auf diesem Rechner, im Ordner neben der Webseite
    async read() {
      const text = fs.readFileSync(path.resolve(root, '..', 'CRPG', 'CMakeLists.txt'), 'utf8');
      return { version: pick(text, /project\(\s*CRPG\s+VERSION\s+([\d.]+)/, 'Projektversion'), date: null };
    }
  },

  nebelkarte: {
    async read() {
      const version = pick(ghFile('nebelkarte', 'js/core.js'), /const APP_VERSION = '([\d.]+)'/, 'APP_VERSION');
      const log = ghFile('nebelkarte', 'js/changelog.js');
      const date = log.match(new RegExp(`v: '${version.replaceAll('.', '\\.')}', date: '(\\d+)\\.(\\d+)\\.(\\d+)'`));
      return { version, date: date ? `${date[3]}-${date[2]}-${date[1]}` : null };
    }
  }
};

/* ---------- Ablauf ---------- */

/** Bisherige Einträge aus js/versions.js (leer, wenn es die Datei noch nicht gibt). */
export function readOld(file = target) {
  if (!fs.existsSync(file)) return {};
  return JSON.parse(pick(fs.readFileSync(file, 'utf8'), /const VERSIONS = (\{[\s\S]*\});/, 'VERSIONS'));
}

/** Alle Quellen lesen. Gibt die neuen Einträge und die Zahl der Fehler zurück. */
export async function collect(old, onlineOnly, sources = SOURCES) {
  const next = {};
  let failed = 0;
  for (const [id, source] of Object.entries(sources)) {
    const before = old[id] ?? { version: null, date: null };
    next[id] = before;
    if (onlineOnly && !source.online) continue;
    try {
      next[id] = await source.read(old[id], onlineOnly);
      const show = e => (e.version ? 'v' + e.version : 'ohne Nummer') + (e.date ? ` (${e.date})` : '');
      const same = JSON.stringify(before) === JSON.stringify(next[id]);
      console.log(`${id.padEnd(11)} ${same ? show(before) + ', unverändert' : show(before) + ' -> ' + show(next[id])}`);
    } catch (error) {
      failed++;
      console.warn(`${id.padEnd(11)} NICHT ERREICHBAR, alter Wert bleibt: ${error.message.split('\n')[0]}`);
    }
  }
  return { next, failed };
}

// Nur beim direkten Aufruf schreiben, nicht beim Einbinden
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { next, failed } = await collect(readOld(), process.argv.includes('--online'));
  fs.writeFileSync(
    target,
    '/* Automatisch erzeugt von tools/update.mjs, nicht von Hand ändern. */\n' +
      `const VERSIONS = ${JSON.stringify(next, null, 2)};\n`
  );
  if (failed) console.warn(`\n${failed} Projekt(e) nicht aktualisiert.`);
}
