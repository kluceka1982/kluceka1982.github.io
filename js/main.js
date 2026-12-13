/* GlowishCoding · Kacheln aufbauen, Sprache umschalten, Bedienung mit Pfeiltasten. */
(function () {
  'use strict';

  const grid = document.getElementById('games');
  let lang = startLanguage();

  /** Element mit Klasse, Attributen und Inhalt bauen (Text wird nie als HTML gelesen). */
  function el(tag, cls, attrs = {}, ...children) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    node.append(...children);
    return node;
  }

  /** Kalendertag (2026-12-10) in der Schreibweise der Sprache, unabhängig von der Zeitzone. */
  function formatDate(iso) {
    return new Date(iso + 'T12:00:00Z').toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', {
      day: lang === 'de' ? '2-digit' : 'numeric',
      month: lang === 'de' ? '2-digit' : 'short',
      year: 'numeric',
      timeZone: 'UTC'
    });
  }

  /* ---------- Kacheln ---------- */

  /** Versionsschild: Nummer (oder Entwicklungsstand) und, falls bekannt, das Datum. */
  function versionPlate(project) {
    const t = TEXTS[lang],
      info = VERSIONS[project.id] || {},
      plate = el('p', 'version');
    if (info.version) plate.append(el('span', 'vh', {}, t.version + ' '), el('b', '', {}, 'v' + info.version));
    else plate.append(el('b', '', {}, project[lang].stage || t.wip));
    if (info.date) plate.append(' ', el('time', '', { datetime: info.date }, t.updated + ' ' + formatDate(info.date)));
    return plate;
  }

  /** Zeile mit den Technologien; geschützte Leerzeichen halten Namen wie "Web Audio" beim Umbruch zusammen. */
  function techLine(tech) {
    const names = tech.map(name => name.replaceAll(' ', '\u00a0')).join(', ');
    return el('p', 'tech', {}, el('b', '', {}, TEXTS[lang].tech + ': '), names);
  }

  /** Schild auf dem Bild: Das Spiel läuft auch auf dem Smartphone. */
  function mobileBadge() {
    return el('p', 'mobile', {}, el('span', 'phone', { 'aria-hidden': 'true' }), TEXTS[lang].mobile);
  }

  function makeTile(project) {
    const t = TEXTS[lang],
      text = project[lang],
      titleId = 'title-' + project.id,
      shot = el('canvas', '', { role: 'img', 'aria-label': text.alt, 'data-id': project.id });

    const actions = el('div', 'actions');
    if (project.play)
      actions.append(
        el('a', 'button', { href: project.play, 'aria-label': t.playName.replace('{name}', project.name) }, t.play)
      );
    else actions.append(el('span', 'wip', {}, t.wip));
    if (project.source)
      actions.append(
        el('a', 'source', { href: project.source, 'aria-label': t.sourceName.replace('{name}', project.name) }, t.source)
      );

    const tile = el(
      'article',
      'tile' + (project.big ? ' big' : '') + (project.play ? ' playable' : ''),
      { tabindex: '-1', 'aria-labelledby': titleId, 'data-id': project.id },
      el('div', 'shot', {}, shot, ...(project.mobile ? [mobileBadge()] : [])),
      el(
        'div',
        'body',
        {},
        el('h3', '', { id: titleId }, project.name),
        el('p', 'genre', {}, text.genre),
        versionPlate(project),
        el('p', 'text', {}, text.text),
        ...(project.tech ? [techLine(project.tech)] : []),
        actions
      )
    );
    tile.style.setProperty('--accent', project.color);
    return tile;
  }

  /** Geladene Szenen je Projekt; bleiben beim Sprachwechsel erhalten. */
  const images = {};
  for (const project of PROJECTS) {
    const image = new Image();
    image.onload = () => fitAll();
    image.src = project.image;
    images[project.id] = { image, focus: project.focus || [0.5, 0.5] };
  }

  /** So viel der Bildbreite darf abgeschnitten werden, damit die Pixel ganzzahlig und damit scharf bleiben. */
  const MAX_CROP = 0.12;

  /**
   * Szene in die Kachel zeichnen. Zuerst um einen ganzzahligen Faktor vergrößern, damit alle Pixel gleich groß sind.
   * Steht dann nur wenig über, wird es abgeschnitten ("focus" bestimmt, welcher Teil bleibt). Sonst verkleinert der
   * Browser das vergrößerte Bild weich auf die Kachel: Das Bild bleibt vollständig und bekommt kein Streifenmuster.
   */
  function fitShot(canvas) {
    const { image, focus } = images[canvas.dataset.id],
      box = canvas.parentElement;
    // "complete" abwarten: Die Maße sind schon bekannt, während das Bild noch lädt, gezeichnet würde dann nichts
    if (!image.complete || !image.naturalWidth || !box.clientWidth) return;
    const dpr = window.devicePixelRatio || 1,
      cover = Math.max(box.clientWidth / image.naturalWidth, box.clientHeight / image.naturalHeight) * dpr,
      factor = Math.max(1, Math.ceil(cover - 0.01)),
      shown = (1 - cover / factor <= MAX_CROP ? factor : cover) / dpr,
      w = image.naturalWidth * shown,
      h = image.naturalHeight * shown,
      snap = v => Math.round(v * dpr) / dpr;
    if (canvas.width !== image.naturalWidth * factor || !canvas.dataset.drawn) {
      canvas.width = image.naturalWidth * factor;
      canvas.height = image.naturalHeight * factor;
      const g = canvas.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.dataset.drawn = '1';
    }
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    canvas.style.left = snap((box.clientWidth - w) * focus[0]) + 'px';
    canvas.style.top = snap((box.clientHeight - h) * focus[1]) + 'px';
  }
  function fitAll() {
    grid.querySelectorAll('.shot canvas').forEach(fitShot);
  }

  /* ---------- Sprache ---------- */

  function render() {
    const t = TEXTS[lang],
      selected = document.activeElement && document.activeElement.closest('.tile');
    document.documentElement.lang = lang;
    document.title = t.title;
    document.querySelectorAll('[data-t]').forEach(node => (node.textContent = t[node.dataset.t]));
    document.querySelectorAll('[data-t-label]').forEach(node => node.setAttribute('aria-label', t[node.dataset.tLabel]));
    document.querySelectorAll('[data-t-alt]').forEach(node => (node.alt = t[node.dataset.tAlt]));
    document
      .querySelectorAll('[data-lang]')
      .forEach(node => node.setAttribute('aria-pressed', String(node.dataset.lang === lang)));
    grid.replaceChildren(...PROJECTS.map(makeTile));
    if (selected) grid.querySelector(`[data-id="${selected.dataset.id}"]`).focus({ preventScroll: true });
    fitAll();
  }

  document.querySelectorAll('[data-lang]').forEach(node =>
    node.addEventListener('click', () => {
      lang = node.dataset.lang;
      saveLanguage(lang);
      render();
    })
  );

  /* ---------- Bedienung ---------- */

  /** Nächste Kachel in einer Richtung: kleinster Abstand, quer zur Richtung zählt doppelt. */
  function neighbour(from, dx, dy) {
    const a = from.getBoundingClientRect(),
      center = r => [r.left + r.width / 2, r.top + r.height / 2],
      [ax, ay] = center(a);
    let best = null,
      bestScore = Infinity;
    for (const tile of grid.children) {
      if (tile === from) continue;
      const [bx, by] = center(tile.getBoundingClientRect()),
        along = (bx - ax) * dx + (by - ay) * dy,
        across = Math.abs((bx - ax) * dy) + Math.abs((by - ay) * dx);
      // Links/rechts bleibt in der Reihe
      if (along < 8 || (dx && across > a.height / 2)) continue;
      const score = along + across * 2;
      if (score < bestScore) {
        best = tile;
        bestScore = score;
      }
    }
    if (best || !dx) return best;
    // Am Ende der Reihe geht es in der nächsten weiter
    return dx > 0 ? from.nextElementSibling : from.previousElementSibling;
  }

  function select(tile) {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    tile.focus({ preventScroll: true });
    tile.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }

  const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  // Nur solange die Auswahl in den Kacheln steht; sonst scrollen die Pfeiltasten wie gewohnt
  grid.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    const tile = event.target.closest('.tile');
    if (!tile) return;
    if (ARROWS[event.key]) {
      const next = neighbour(tile, ...ARROWS[event.key]);
      if (!next) return; // am Rand: normales Scrollen
      event.preventDefault();
      select(next);
    } else if (event.key === 'Enter' && event.target === tile) {
      const link = tile.querySelector('.button');
      if (link) link.click();
    }
  });

  document.getElementById('start').addEventListener('click', event => {
    event.preventDefault();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    grid.firstElementChild.focus({ preventScroll: true });
    document.getElementById('choose').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  });

  render();
  new ResizeObserver(fitAll).observe(grid);
})();
