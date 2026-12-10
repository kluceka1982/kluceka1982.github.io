/* GlowishCoding · Banner im Stil eines 16-Bit-Titelbilds.
   Motiv aus dem Studio-Intro von Biostorm: Das Brot geht wie ein Planet hinter den Hügeln auf, ein Lichtpunkt
   umrundet es und endet in einem "Ping". Davor liegt der Controller im Kornfeld.

   Gezeichnet wird in kleinen Szenenpixeln; das Canvas wird um einen ganzzahligen Faktor vergrößert, damit jedes
   Pixel gleich groß und scharf bleibt. Alles Unbewegte entsteht einmal je Fenstergröße auf eigenen Canvases. */
(function () {
  'use strict';

  const canvas = document.getElementById('banner');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Maße und Farben ---------- */

  const TITLE_WORDS = ['GLOWISH', 'CODING'];
  const CELL = 3; // ein Buchstabenfeld = 3×3 Szenenpixel
  const DEPTH = 4; // Tiefe der Buchstaben nach unten
  const FPS = 24; // reicht für den Retro-Look und schont den Akku

  /** Ablauf einer Runde in Sekunden: Lichtpunkt kreist, Ping, Pause. */
  const LAP = { start: 0.8, time: 2.6, fade: 1.3, total: 8 };

  /** Farbrampen von dunkel nach hell. */
  const SKY = ['#070917', '#0b0f26', '#101637', '#171f49', '#1d2f5c', '#22456b', '#2c6272', '#4a8470'];
  const LIME = ['#1c3a12', '#2f6419', '#549a25', '#8ad03a', '#c6ff5e', '#f2ffc9'];
  const CYAN = ['#0e2c4a', '#14517a', '#1c84ad', '#38bfe0', '#7deeff', '#e6fdff'];

  /** Schwellenmuster für geordnetes Dithering (4×4 Bayer). */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

  /** Buchstaben im Raster 7×9; '#' = Fläche. Senkrechte Striche 2 Felder, waagrechte 1 Feld dick. */
  const GLYPH = {
    G: ['.#####.', '##...##', '##.....', '##.....', '##.####', '##...##', '##...##', '##...##', '.#####.'],
    L: ['##....', '##....', '##....', '##....', '##....', '##....', '##....', '##....', '######'],
    O: ['.#####.', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '.#####.'],
    W: ['##....##', '##....##', '##....##', '##....##', '##....##', '##.##.##', '########', '###..###', '##....##'],
    I: ['####', '.##.', '.##.', '.##.', '.##.', '.##.', '.##.', '.##.', '####'],
    S: ['.######', '##.....', '##.....', '##.....', '.#####.', '.....##', '.....##', '.....##', '######.'],
    H: ['##...##', '##...##', '##...##', '##...##', '#######', '##...##', '##...##', '##...##', '##...##'],
    C: ['.#####.', '##...##', '##.....', '##.....', '##.....', '##.....', '##.....', '##...##', '.#####.'],
    D: ['#####..', '##..##.', '##...##', '##...##', '##...##', '##...##', '##...##', '##..##.', '#####..'],
    N: ['##...##', '###..##', '####.##', '##.####', '##..###', '##...##', '##...##', '##...##', '##...##']
  };

  /* ---------- Hilfen ---------- */

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /** Feste Pseudozufallszahl 0…1 zu zwei ganzen Zahlen, damit die Szene immer gleich aussieht. */
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function newCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

  /** Canvas Pixel für Pixel füllen: pick(x, y) liefert [r, g, b, a] oder null für durchsichtig. */
  function paint(w, h, pick) {
    const c = newCanvas(w, h),
      g = c.getContext('2d'),
      img = g.createImageData(w, h);
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        const p = pick(x, y);
        if (!p) continue;
        img.data[i] = p[0];
        img.data[i + 1] = p[1];
        img.data[i + 2] = p[2];
        img.data[i + 3] = p[3] ?? 255;
      }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Einfarbige Silhouette eines Bildes (für das Aufblitzen). */
  function silhouette(img, color) {
    const c = newCanvas(img.width, img.height),
      g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    return c;
  }

  /* ---------- Bauteile der Szene ---------- */

  /** Ein Wort als plastischer Schriftzug: Fase mit Licht von oben links, dunkle Kontur, Tiefe nach unten. */
  function makeWord(word, ramp) {
    const cols = [];
    [...word].forEach((ch, n) => {
      if (n) cols.push(new Array(9).fill(false));
      for (let x = 0; x < GLYPH[ch][0].length; x++) cols.push(GLYPH[ch].map(row => row[x] === '#'));
    });
    const pad = 2,
      w = cols.length * CELL + pad * 2,
      h = 9 * CELL + pad * 2 + DEPTH,
      cell = (cx, cy) => cx >= 0 && cy >= 0 && cx < cols.length && cy < 9 && cols[cx][cy];

    // Fläche je Pixel; freie Außenecken verlieren ihr äußerstes Pixel und wirken dadurch gefast
    const solid = (x, y) => {
      x -= pad;
      y -= pad;
      if (x < 0 || y < 0) return false;
      const cx = Math.floor(x / CELL),
        cy = Math.floor(y / CELL);
      if (!cell(cx, cy)) return false;
      const ix = x % CELL,
        iy = y % CELL,
        sx = ix === 0 ? -1 : ix === CELL - 1 ? 1 : 0,
        sy = iy === 0 ? -1 : iy === CELL - 1 ? 1 : 0;
      return !(sx && sy && !cell(cx + sx, cy) && !cell(cx, cy + sy));
    };
    const colors = ramp.map(rgb),
      outline = rgb('#05060f'),
      side = [rgb(ramp[1]), rgb(ramp[0])];

    const face = paint(w, h, (x, y) => {
      if (solid(x, y)) {
        // Kanten: oben und links hell, unten und rechts dunkel
        if (!solid(x, y - 1) || (!solid(x - 1, y) && solid(x, y - 1))) return colors[5];
        if (!solid(x, y + 1) || !solid(x + 1, y)) return colors[1];
        // Fläche: Verlauf von hell nach dunkel, gedithert, mit einer hellen Kante knapp unter der Mitte
        const t = (y - pad) / (9 * CELL),
          tone = t < 0.52 ? 4.2 - t * 2.4 : 4.6 - (t - 0.52) * 4.4;
        return colors[clamp(Math.floor(tone + bayer(x, y)), 2, 4)];
      }
      // Tiefe unter der Fläche
      for (let d = 1; d <= DEPTH; d++) if (solid(x, y - d)) return d === DEPTH ? outline : side[d > 1 ? 1 : 0];
      // Kontur rundherum
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (solid(x + dx, y + dy)) return outline;
      return null;
    });
    const white = paint(w, h, (x, y) => (solid(x, y) ? [255, 255, 255] : null));
    return { face, white, w, h };
  }

  /** Himmel: waagrechte Farbbänder mit geditherten Übergängen, zum Horizont hin heller. */
  function makeSky(w, h, horizon) {
    const ramp = SKY.map(rgb);
    return paint(w, h, (x, y) => {
      const t = clamp(y / horizon, 0, 1) ** 1.5 * (ramp.length - 1);
      return ramp[clamp(Math.floor(t + bayer(x, y) * 0.9), 0, ramp.length - 1)];
    });
  }

  /** Schein um das Brot: gestufte, geditherte Ellipse. */
  function makeHalo(rx, ry, color, strength) {
    const c = rgb(color);
    return paint(rx * 2, ry * 2, (x, y) => {
      const d = Math.hypot((x + 0.5 - rx) / rx, (y + 0.5 - ry) / ry);
      if (d >= 1) return null;
      const level = Math.floor((1 - d) ** 1.4 * 6 + bayer(x, y)) / 6;
      return level > 0 ? [...c, level * strength * 255] : null;
    });
  }

  /** Hügelkette als nahtlos kachelnder Streifen: Summe ganzzahliger Wellen, oben eine helle Kante. */
  function makeHills(period, h, seed, rough, fill, edge) {
    const f = rgb(fill),
      e = rgb(edge),
      top = [];
    for (let x = 0; x < period; x++) {
      const a = (x / period) * Math.PI * 2;
      let v = 0;
      for (let k = 0; k < 4; k++)
        v += (Math.sin(a * (2 + k * 3 + (seed % 2)) + hash(seed, k) * 6.28) * rough) / (1 + k * 0.9);
      top.push(Math.round(h * 0.42 + v));
    }
    return paint(period, h, (x, y) => (y < top[x] ? null : y === top[x] ? e : y === top[x] + 1 && (x & 1) ? e : f));
  }

  /* ---------- Szene aufbauen ---------- */

  const sprites = { bread: null, flash: null, pad: null };
  const words = [makeWord(TITLE_WORDS[0], LIME), makeWord(TITLE_WORDS[1], CYAN)];
  let scene = null;

  /** Alle Maße und festen Bilder für die aktuelle Fenstergröße. */
  function build() {
    const dpr = window.devicePixelRatio || 1,
      cssW = canvas.parentElement.clientWidth,
      devW = Math.round(cssW * dpr),
      devH = window.innerHeight * dpr,
      stacked = cssW < 700, // schmal: Schriftzug in zwei Zeilen
      baseH = stacked ? 186 : 162,
      need = stacked ? 178 : 322; // so breit muss die Szene für den Schriftzug mindestens sein
    const byWidth = Math.floor(devW / need),
      byHeight = Math.floor((devH * 0.74) / baseH),
      scale = Math.max(1, Math.min(byWidth, Math.max(byHeight, Math.floor(byWidth / 2)))),
      W = Math.ceil(devW / scale);

    // Reicht der Schriftzug bis unter den Sprachumschalter oben rechts, rückt die ganze Szene nach unten
    const gap = 2,
      line = stacked ? words[0].w : words[0].w + gap + words[1].w,
      free = (((W - line) / 2) * scale) / dpr, // freier Rand neben dem Schriftzug in CSS-Pixeln
      titleY = free < 112 ? Math.ceil((54 * dpr) / scale) : 14,
      H = baseH + titleY - 14;

    canvas.width = W;
    canvas.height = H;
    canvas.style.width = (W * scale) / dpr + 'px';
    canvas.style.height = (H * scale) / dpr + 'px';

    const cx = Math.round(W / 2),
      breadY = H - 58, // Mitte des Brots
      horizon = H - 34;

    // Schriftzug mittig, ein- oder zweizeilig
    const title = stacked
        ? [
            { ...words[0], x: cx - (words[0].w >> 1), y: titleY },
            { ...words[1], x: cx - (words[1].w >> 1), y: titleY + words[0].h }
          ]
        : [
            { ...words[0], x: cx - (line >> 1), y: titleY },
            { ...words[1], x: cx - (line >> 1) + words[0].w + gap, y: titleY }
          ];

    // Sterne: je größer die Fläche, desto mehr; ein paar helle funkeln als Kreuz
    const stars = [];
    for (let i = 0; i < (W * horizon) / 420; i++)
      stars.push({
        x: Math.floor(hash(i, 1) * W),
        y: Math.floor(hash(i, 2) ** 1.4 * horizon * 0.85),
        big: hash(i, 3) > 0.93,
        speed: 0.6 + hash(i, 4) * 1.6,
        phase: hash(i, 5) * 6.28,
        color: ['#8fa4d8', '#c9d6f5', '#7deeff', '#e3d2b4'][Math.floor(hash(i, 6) * 4)]
      });

    // Kornfeld: hintere Reihe dunkel, vordere heller; zur Mitte hin vom Brot warm beschienen
    const wheat = [];
    for (let row = 0; row < 2; row++)
      for (let x = -2; x < W + 2; x += 3 + Math.floor(hash(x, 20 + row) * 3)) {
        const near = clamp(1 - Math.abs(x - cx) / 130, 0, 1);
        // Vor dem Controller bleibt das Korn niedrig, damit er gut zu sehen ist
        const low = Math.abs(x - cx) < 66 ? 0.45 : 1;
        wheat.push({
          x,
          row,
          h: Math.round((12 + hash(x, 30 + row) * 9 - row * 3) * low),
          light: near > 0.55 ? 2 : near > 0.15 ? 1 : 0,
          phase: x * 0.07 + hash(x, 40) * 0.8
        });
      }

    scene = {
      W,
      H,
      cx,
      breadY,
      title,
      stars,
      wheat,
      ring: { a: 100, b: 47 },
      sky: makeSky(W, H, horizon),
      halo: makeHalo(150, 86, '#e08a3c', 0.5),
      glow: makeHalo(120, 70, '#c6ff5e', 0.55),
      spark: makeHalo(9, 9, '#c6ff5e', 0.8),
      hills: [
        { img: makeHills(512, 60, 3, 7, '#16254a', '#2f5570'), y: H - 66, speed: 1.6 },
        { img: makeHills(640, 46, 8, 4, '#0e1835', '#27405a'), y: H - 46, speed: 4 }
      ]
    };
  }

  /* ---------- Zeichnen ---------- */

  /** Punkt auf der Leuchtbahn: Superellipse, schmiegt sich enger an den Laib als eine Ellipse. */
  function ringPoint(angle) {
    const c = Math.cos(angle),
      s = Math.sin(angle),
      k = 2 / 3;
    return [
      Math.round(scene.cx + scene.ring.a * Math.sign(c) * Math.abs(c) ** k),
      Math.round(scene.breadY + scene.ring.b * Math.sign(s) * Math.abs(s) ** k)
    ];
  }

  /** Ein Halm mit Ähre; sway verschiebt die Spitze um höchstens zwei Pixel. */
  const WHEAT_COLORS = [
    [['#1c2138', '#2b2d42', '#3a3848'], ['#3d3026', '#6b4a24', '#94682c']],
    [['#262840', '#4a4038', '#7a5c34'], ['#5c4220', '#b07a2c', '#f0bf58']]
  ];
  function drawStalk(s, t) {
    const sway = Math.round(Math.sin(t * 1.1 + s.phase) * 1.3 + Math.sin(t * 0.37 + s.phase * 0.5) * 0.9),
      colors = WHEAT_COLORS[s.row],
      stem = colors[0][s.light],
      ear = colors[1][s.light],
      base = scene.H,
      top = base - s.h,
      mid = top + (s.h >> 1);
    ctx.fillStyle = stem;
    ctx.fillRect(s.x, mid, 1, base - mid);
    ctx.fillRect(s.x + (sway >> 1), top, 1, mid - top);
    if (s.h < 8) return;
    // Ähre: versetzte Körner links und rechts, oben eine Granne
    ctx.fillStyle = ear;
    for (let k = 0; k < 6; k++) ctx.fillRect(s.x + sway + (k & 1 ? 0 : -1), top - 2 + k, 2, 1);
    ctx.fillRect(s.x + sway, top - 4, 1, 2);
  }

  /** Ein Bild der Szene zur Zeit t (Sekunden). */
  function draw(t) {
    const { W, H, cx, breadY } = scene,
      lapT = t % LAP.total,
      lap = (lapT - LAP.start) / LAP.time, // 0…1, solange der Lichtpunkt kreist
      since = lapT - LAP.start - LAP.time, // Sekunden seit dem Ping
      ping = since > 0 ? clamp(1 - since / LAP.fade, 0, 1) : 0;

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(scene.sky, 0, 0);

    // Sterne funkeln in Stufen, beim Ping kurz alle heller
    for (const s of scene.stars) {
      const v = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
      ctx.globalAlpha = clamp(Math.ceil(v * 3) / 3 + ping * 0.5, 0.25, 1);
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x, s.y, 1, 1);
      if (s.big && v > 0.6) {
        ctx.globalAlpha *= 0.5;
        ctx.fillRect(s.x - 1, s.y, 3, 1);
        ctx.fillRect(s.x, s.y - 1, 1, 3);
      }
    }
    ctx.globalAlpha = 1;

    // Schein, dann das Brot: warm im Ruhezustand, grün beim Ping
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(scene.halo, cx - 150, breadY - 86);
    if (ping > 0) {
      ctx.globalAlpha = ping;
      ctx.drawImage(scene.glow, cx - 120, breadY - 70);
      ctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = 'source-over';
    if (sprites.bread) {
      const bx = cx - (sprites.bread.width >> 1),
        by = breadY - (sprites.bread.height >> 1);
      ctx.drawImage(sprites.bread, bx, by);
      if (ping > 0) {
        ctx.globalAlpha = ping * 0.45;
        ctx.drawImage(sprites.flash, bx, by);
        ctx.globalAlpha = 1;
      }
    }

    // Leuchtbahn: kreisender Punkt mit Schweif, beim Ping leuchtet die ganze Bahn
    const start = -Math.PI / 2;
    if (lap > 0 && lap < 1) {
      const head = start + lap * Math.PI * 2;
      for (let k = 90; k >= 0; k--) {
        const a = head - k * 0.014;
        if (a < start) continue;
        const [x, y] = ringPoint(a);
        ctx.globalAlpha = Math.ceil((1 - k / 91) * 5) / 5;
        ctx.fillStyle = k < 8 ? '#ffffff' : '#c6ff5e';
        ctx.fillRect(x, y, k < 30 ? 2 : 1, k < 30 ? 2 : 1);
      }
      ctx.globalAlpha = 1;
      const [hx, hy] = ringPoint(head);
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(scene.spark, hx - 8, hy - 8);
      ctx.globalCompositeOperation = 'source-over';
    } else if (ping > 0) {
      ctx.fillStyle = '#c6ff5e';
      ctx.globalAlpha = Math.ceil(ping * 5) / 5;
      for (let k = 0; k < 520; k++) {
        const [x, y] = ringPoint((k / 520) * Math.PI * 2);
        ctx.fillRect(x, y, 1, 1);
      }
      ctx.globalAlpha = 1;
    }

    // Hügel ziehen verschieden schnell vorbei
    for (const layer of scene.hills) {
      const off = Math.floor(t * layer.speed) % layer.img.width;
      for (let x = -off; x < W; x += layer.img.width) ctx.drawImage(layer.img, x, layer.y);
    }

    // Korn hinten, Controller, Korn vorn
    for (const s of scene.wheat) if (s.row === 0) drawStalk(s, t);
    if (sprites.pad) ctx.drawImage(sprites.pad, cx - (sprites.pad.width >> 1), H - sprites.pad.height - 3);
    for (const s of scene.wheat) if (s.row === 1) drawStalk(s, t);

    // Schriftzug; der Lichtstreifen startet mit dem Ping und läuft über beide Wörter
    const sweep = since > 0 && !calm.matches ? since / 1.1 : -1; // im Standbild kein Streifen
    for (const w of scene.title) ctx.drawImage(w.face, w.x, w.y);
    if (sweep > 0 && sweep < 1) {
      const left = Math.min(...scene.title.map(w => w.x)),
        right = Math.max(...scene.title.map(w => w.x + w.w)),
        x0 = left - 30 + sweep * (right - left + 60);
      for (const w of scene.title)
        for (let y = 0; y < w.h; y++) {
          // Zeilenweise versetzt: ergibt ein schräges Band ohne geglättete Kanten
          const sx = Math.round(x0 - w.x - y * 0.6),
            from = clamp(sx, 0, w.w),
            to = clamp(sx + 14, 0, w.w);
          if (to > from) ctx.drawImage(w.white, from, y, to - from, 1, w.x + from, w.y + y, to - from, 1);
        }
    }
  }

  /* ---------- Ablauf ---------- */

  /** Standbild bei "Bewegung reduzieren": kurz nach dem Ping, Bahn und Schein sind zu sehen. */
  const STILL = LAP.start + LAP.time + 0.45;
  let visible = true,
    last = 0,
    running = false;

  function tick(now) {
    if (!visible || calm.matches || document.hidden) {
      running = false;
      return;
    }
    requestAnimationFrame(tick);
    if (now - last < 1000 / FPS - 2) return;
    last = now;
    draw(now / 1000);
  }

  /** Neu zeichnen und, wenn erlaubt, die Schleife (wieder) starten. */
  function wake() {
    if (!scene) return;
    if (calm.matches) return draw(STILL);
    if (running || !visible || document.hidden) return;
    running = true;
    requestAnimationFrame(tick);
  }

  function rebuild() {
    build();
    draw(calm.matches ? STILL : performance.now() / 1000);
    wake();
  }

  function loadSprite(file, done) {
    const img = new Image();
    img.onload = () => {
      done(img);
      if (scene) draw(calm.matches ? STILL : performance.now() / 1000);
    };
    img.src = 'assets/sprites/' + file;
  }
  loadSprite('bread.png', img => {
    sprites.flash = silhouette(img, '#f2ffc9');
    sprites.bread = img;
  });
  loadSprite('controller.png', img => (sprites.pad = img));

  // Nur bei neuer Breite neu bauen: Auf Handys ändert sich die Höhe beim Scrollen ständig (Adressleiste)
  let builtFor = '';
  function onResize() {
    const key = canvas.parentElement.clientWidth + '@' + window.devicePixelRatio;
    const tall = window.innerWidth >= 700 ? '/' + window.innerHeight : '';
    if (key + tall === builtFor) return;
    builtFor = key + tall;
    rebuild();
  }
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', wake);
  calm.addEventListener('change', wake);
  new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    wake();
  }).observe(canvas);
  onResize();
})();
