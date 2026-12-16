/* Hajóút – szigetnyitó és visszatérő animáció (Matek-kaland, v1.10.1)
   A díszlet közös (tenger-térkép, hajó, köd); szigetenként csak az ISLANDS-bejegyzés
   és egy érkezési kép kell. Az útvonalat a lejátszó számolja ki bármely két sziget között.

   Használat:
     Hajout.play({ from: 'alkimistak', to: 'tervezok', mode: 'nyitany',
                   open: ['alkimistak', 'tervezok'], heroSrc, kicker, title, sub, onDone })
   Képek: Képek/tenger-terkep.webp, Képek/hajo.webp, Képek/erkezes-<sziget>.webp.
   Ha egy szigetnek még nincs érkezési képe, a jelenet a térképen ér véget (cím a térkép fölött).
     mode: 'nyitany'   – első érkezés egy új szigetre (áttekintés, köd felszáll, feliratok)
           'visszateres' – már ismert szigetre (rövid: hajóút, érkezés, cím) */
(function () {
  'use strict';

  const MAP_SIZE = 2048;
  const SEA = '#48809d';
  // tengeri körút a térkép közepén (ellipszis): ezen kerülnek a hajók egyik szigetről a másikra
  const RING = { x: 1030, y: 1080, rx: 210, ry: 330 };

  // Szigetek a tenger-térképen (2048 px-es térkép koordinátái).
  // port: ahol a hajó áll; out: a kikötőből a körút felé vezető pontok (kifelé sorrendben)
  const ISLANDS = {
    alkimistak: {
      x: 480, y: 1440, r: 440, port: [640, 1600], out: [[700, 1700], [840, 1670]],
      kicker: 'II.', title: 'Alkimisták szigete', sub: 'Racionális számok · betűs kifejezések',
      arrival: {
        src: 'Képek/erkezes-alkimistak.webp', w: 1080, h: 1109, viewX: 560,
        heroH: y => Math.max(34, 40 + (y - 640) * 0.722),
        start: [540, 545],
        moves: [
          { to: [566, 668], dur: 0.55, lift: 55, kind: 'jump' },       // le a fedélzetről a móló végére
          { to: [560, 1000], dur: 1.35, lift: 0, kind: 'run' }         // végigfut a mólón felénk
        ]
      }
    },
    tervezok: {
      x: 500, y: 500, r: 430, port: [515, 875], out: [[700, 910]],
      kicker: 'III.', title: 'Tervezők szigete', sub: 'Geometriai transzformációk · szerkesztések',
      arrival: {
        src: 'Képek/erkezes-tervezok.webp', w: 1400, h: 1751, viewX: 640,
        heroH: y => 100 + (y - 1150) * (200 / 330),
        start: [598, 1092],
        moves: [
          { to: [655, 1168], dur: 1.3, lift: 0, kind: 'walk', noShadow: true }, // le a lejárón
          { to: [700, 1600], dur: 0.7, lift: 170, kind: 'jump' }                // kiugrik a mólóra
        ]
      }
    },
    oriasok:       { x: 1460, y: 430, r: 380, port: [1250, 720], out: [[1150, 820]] },
    epitomesterek: { x: 1620, y: 960, r: 350, port: [1275, 1000], out: [[1210, 1010]] },
    kereskedok:    { x: 1530, y: 1630, r: 470, port: [1300, 1810], out: [[1150, 1650]] },
    rejtvenyek:    { x: 980, y: 280, r: 140 },   // kis sziget, fent középen (ködben)
    josiatok:      { x: 300, y: 990, r: 140 },   // kis sziget, bal középen (ködben)
    tartalek:      { x: 900, y: 1780, r: 140 }   // kis sziget, lent középen (ködben)
  };

  // A nyitányok feliratai (szigetenként; a visszatérésnél nincs felirat)
  const NYITANY_SZOVEG = {
    tervezok: [
      'Az Alkimisták szigetén megtanultad a betűk nyelvét.',
      'A Kapitány hajója visszatért. Ezúttal téged is visz.',
      'Útközben más szigetek is feltűnnek. Egyelőre köd takarja őket.',
      'Előtted felszáll a köd: egy sziget, amelyet mintha körzővel és vonalzóval rajzoltak volna.'
    ]
  };

  // ---- segédfüggvények ----
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeSine = t => -(Math.cos(Math.PI * t) - 1) / 2;
  const prog = (t, a, b) => b <= a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a), 0, 1);
  function rand(seed) { let s = seed % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  function loadImg(src) {
    return new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });
  }

  // útvonal: kikötő → ki a körútra → a rövidebb irányban körbe → be a célkikötőbe
  function routePoints(fromId, toId) {
    const a = ISLANDS[fromId], b = ISLANDS[toId];
    const pts = [a.port, ...a.out];
    const ang = p => Math.atan2((p[1] - RING.y) / RING.ry, (p[0] - RING.x) / RING.rx);
    const a0 = ang(a.out[a.out.length - 1]), a1 = ang(b.out[b.out.length - 1]);
    let d = a1 - a0;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    const steps = Math.max(1, Math.round(Math.abs(d) / (Math.PI / 5)));
    for (let i = 1; i < steps; i++) {
      const t = a0 + d * i / steps;
      pts.push([RING.x + Math.cos(t) * RING.rx, RING.y + Math.sin(t) * RING.ry]);
    }
    pts.push(...b.out.slice().reverse(), b.port);
    return pts;
  }

  // Catmull-Rom görbe, ívhossz szerint
  function buildPath(pts) {
    const P = (i) => pts[clamp(i, 0, pts.length - 1)];
    const samples = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      for (let k = 0; k < 40; k++) {
        const t = k / 40, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        samples.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    samples.push(pts[pts.length - 1]);
    const len = [0];
    for (let i = 1; i < samples.length; i++) len.push(len[i - 1] + Math.hypot(samples[i][0] - samples[i - 1][0], samples[i][1] - samples[i - 1][1]));
    const total = len[len.length - 1];
    const at = function (u) {
      const d = clamp(u, 0, 1) * total;
      let lo = 0, hi = len.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] < d) lo = m; else hi = m; }
      const f = (d - len[lo]) / Math.max(1e-6, len[hi] - len[lo]);
      return [lerp(samples[lo][0], samples[hi][0], f), lerp(samples[lo][1], samples[hi][1], f)];
    };
    at.total = total;
    return at;
  }

  function makePuff() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(238,244,248,1)');
    gr.addColorStop(0.45, 'rgba(232,240,246,0.75)');
    gr.addColorStop(1, 'rgba(225,235,242,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    return c;
  }

  // idővonal a módtól és az út hosszától függően
  function timing(mode, pathLen, movesDur, hasArr) {
    const full = mode === 'nyitany';
    const T = {};
    T.overviewEnd = full ? 4.0 : 0;
    T.harborEnd = full ? 6.6 : 0.5;
    T.sail = full ? clamp(pathLen / 225, 7, 11) : clamp(pathLen / 400, 3.2, 5.5);
    T.sailEnd = T.harborEnd + T.sail;
    T.fogLift = [T.sailEnd - 3.8, T.sailEnd - 0.4];
    T.islandEnd = T.sailEnd + (full ? 2.0 : 1.1);
    T.fade = hasArr ? (full ? 0.9 : 0.7) : 0;
    T.arr0 = T.islandEnd + T.fade * 0.5;
    T.heroStart = T.arr0 + (full ? 0.4 : 0.2);
    T.heroEnd = T.heroStart + movesDur;
    T.titleIn = hasArr ? T.heroEnd + 0.25 : T.islandEnd + 0.2;
    T.titleDur = full ? 1.0 : 0.6;
    T.end = T.titleIn + T.titleDur + (full ? 2.5 : 1.4);
    T.autoClose = !full;   // a visszatérés magától záródik
    return T;
  }

  // ---- stílus (egyszer kerül az oldalra) ----
  function ensureCss() {
    if (document.getElementById('hajout-css')) return;
    const st = document.createElement('style'); st.id = 'hajout-css';
    st.textContent = `
.hajout{position:fixed;inset:0;z-index:9000;background:#0b1218;overflow:hidden;transition:opacity .45s;font-family:'Nunito',system-ui,sans-serif}
.hajout.out{opacity:0}
.hajout canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.hj-cap{position:absolute;bottom:max(7vh,56px);left:calc(50% - min(44vw,280px));width:min(88vw,560px);box-sizing:border-box;padding:12px 18px;border-radius:12px;
 background:rgba(14,22,28,.72);border:1px solid rgba(240,207,122,.35);font-size:clamp(16px,4.3vw,20px);line-height:1.4;text-align:center;color:#f6ead0;opacity:0;pointer-events:none}
.hj-title{position:absolute;top:max(3vh,20px);left:calc(50% - min(48vw,360px));width:min(96vw,720px);box-sizing:border-box;text-align:center;opacity:0;pointer-events:none;padding:14px 16px 18px;
 background:radial-gradient(ellipse at 50% 50%,rgba(250,234,200,.88) 0%,rgba(250,234,200,.6) 50%,rgba(250,234,200,0) 74%)}
.hj-kicker{font-family:'Cinzel',Georgia,serif;font-size:clamp(16px,4.5vw,22px);letter-spacing:.3em;color:#7a4a12;font-weight:700}
.hj-name{font-family:'Cinzel',Georgia,serif;font-weight:700;font-size:clamp(30px,9.5vw,60px);line-height:1.05;color:#5a3410;text-shadow:0 1px 0 rgba(255,240,200,.9),0 0 18px rgba(255,236,190,.9)}
.hj-sub{margin-top:6px;font-size:clamp(14px,3.9vw,19px);color:#6b4416;font-style:italic}
.hj-skip{position:absolute;top:max(env(safe-area-inset-top),12px);right:12px;font:inherit;font-size:14px;color:#f6ead0;background:rgba(14,22,28,.55);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:7px 15px;cursor:pointer}
.hj-go{position:absolute;left:50%;bottom:max(6vh,40px);transform:translateX(-50%) translateY(10px);font:inherit;font-weight:800;font-size:19px;border:2px solid #d9a93b;background:#c8952a;color:#1b1206;padding:12px 30px;border-radius:999px;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .4s,transform .4s}
.hj-go.on{opacity:1;pointer-events:auto;transform:translateX(-50%)}`;
    document.head.appendChild(st);
  }

  // ---- a lejátszó ----
  async function play(o) {
    const base = o.base || '';
    const mode = o.mode || 'nyitany';
    const full = mode === 'nyitany';
    ensureCss();
    const from = ISLANDS[o.from], to = ISLANDS[o.to];
    let A = to.arrival || null;
    const open = new Set(o.open || [o.from, o.to]);
    const fogged = Object.keys(ISLANDS).filter(id => id !== o.to && !open.has(id));
    const lifting = full ? o.to : null;       // a nyitányban a cél szigetről száll fel a köd
    const pathAt = buildPath(routePoints(o.from, o.to));

    const root = document.createElement('div');
    root.className = 'hajout' + (full ? '' : ' rovid');
    root.innerHTML =
      '<canvas></canvas>' +
      '<div class="hj-cap"></div>' +
      '<div class="hj-title"><div class="hj-kicker"></div><div class="hj-name"></div><div class="hj-sub"></div></div>' +
      '<button class="hj-skip" type="button">Kihagyás ›</button>' +
      '<button class="hj-go" type="button">' + (full ? 'Indulás ›' : 'Tovább ›') + '</button>';
    (o.parent || document.body).appendChild(root);
    const cv = root.querySelector('canvas'), ctx = cv.getContext('2d');
    const capEl = root.querySelector('.hj-cap'), titleEl = root.querySelector('.hj-title');
    const goBtn = root.querySelector('.hj-go');
    titleEl.querySelector('.hj-kicker').textContent = o.kicker || to.kicker || '';
    titleEl.querySelector('.hj-name').textContent = o.title || to.title || '';
    titleEl.querySelector('.hj-sub').textContent = full ? (o.sub || to.sub || '') : 'Visszatérés';

    const [map, ship, arr, hero] = await Promise.all([
      loadImg(base + 'Képek/tenger-terkep.webp'), loadImg(base + 'Képek/hajo.webp'),
      A ? loadImg(base + A.src).catch(() => null) : null, o.heroSrc ? loadImg(o.heroSrc).catch(() => null) : null
    ]);
    const puff = makePuff();
    if (!arr) A = null;
    const movesDur = A ? A.moves.reduce((s, m) => s + m.dur, 0) : 0;
    const T = timing(mode, pathAt.total, movesDur, !!A);
    const texts = full ? (NYITANY_SZOVEG[o.to] || []) : [];
    const capTimes = [[1.0, T.overviewEnd - 0.1], [T.harborEnd - 2.0, T.harborEnd + 1.4], [T.harborEnd + 1.7, T.fogLift[0] + 1.2], [T.fogLift[0] + 1.5, T.islandEnd - 0.3]];
    const captions = texts.map((text, i) => ({ text, from: capTimes[i][0], to: capTimes[i][1] }));

    // ködfoltok (determinisztikus)
    const fogBlobs = {};
    for (const id of fogged.concat(lifting ? [lifting] : [])) {
      const isl = ISLANDS[id], R = rand(id.length * 7919 + isl.x);
      const n = isl.r > 200 ? 16 : 6, list = [];
      for (let i = 0; i < n; i++) {
        const ang = R() * Math.PI * 2, dist = Math.sqrt(R()) * isl.r * 0.75;
        list.push({ x: isl.x + Math.cos(ang) * dist, y: isl.y + Math.sin(ang) * dist, s: isl.r * (0.55 + R() * 0.45) * 2, ph: R() * 6.28, ang });
      }
      fogBlobs[id] = list;
    }

    // széles kijelzőn az érkezési kép két oldalára homályos kitöltés
    const arrBlur = document.createElement('canvas');
    if (A) {
      arrBlur.width = 140; arrBlur.height = Math.round(140 * A.h / A.w);
      const g = arrBlur.getContext('2d'); g.filter = 'blur(6px)'; g.drawImage(arr, -10, -10, 160, arrBlur.height + 20);
    }

    let W = 0, H = 0, DPR = 1;
    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = root.clientWidth; H = root.clientHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    }
    resize(); window.addEventListener('resize', resize);

    const shipU = t => easeSine(prog(t, T.harborEnd, T.sailEnd));
    const harbor = { x: from.port[0], y: from.port[1] - 60, ext: full ? 720 : 860 };
    const over = t => ({ x: 940, y: 1080, ext: lerp(1600, 1450, prog(t, 0, T.overviewEnd)) });
    function follow(t) {
      const u = shipU(t), p = pathAt(u), q = pathAt(Math.min(1, u + 0.12));
      return { x: p[0] * 0.7 + q[0] * 0.3, y: p[1] * 0.7 + q[1] * 0.3 - 40,
        ext: lerp(harbor.ext, 1000, ease(prog(t, T.harborEnd, T.harborEnd + (full ? 2.5 : 1.2)))) };
    }
    function camAt(t) {
      if (full && t <= T.overviewEnd) return over(t);
      if (t <= T.harborEnd) {
        if (!full) return harbor;
        const k = ease(prog(t, T.overviewEnd, T.harborEnd)), ov = over(T.overviewEnd);
        return { x: lerp(ov.x, harbor.x, k), y: lerp(ov.y, harbor.y, k), ext: lerp(ov.ext, harbor.ext, k) };
      }
      if (t <= T.sailEnd) {
        const f = follow(t), k = ease(prog(t, T.harborEnd, T.harborEnd + (full ? 1.4 : 0.8)));
        return { x: lerp(harbor.x, f.x, k), y: lerp(harbor.y, f.y, k), ext: f.ext };
      }
      const f = follow(T.sailEnd), k = ease(prog(t, T.sailEnd, T.islandEnd));
      return { x: lerp(f.x, to.x, k), y: lerp(f.y, to.y + 60, k),
        ext: lerp(f.ext, to.r * 2.5, k) * (1 - 0.06 * prog(t, T.islandEnd, T.islandEnd + T.fade)) };
    }

    let facing = 1, lastT = -1, wake = [], lastWake = -1;
    function shipState(t) {
      const u = shipU(t), p = pathAt(u), q = pathAt(Math.min(1, u + 0.01)), r = pathAt(Math.max(0, u - 0.01));
      return { x: p[0], y: p[1], dx: q[0] - r[0], dy: q[1] - r[1], moving: t > T.harborEnd && t < T.sailEnd };
    }
    // a hajó kezdő iránya: az első szakasz iránya
    { const s = pathAt(0.02), s0 = pathAt(0); facing = s[0] >= s0[0] ? 1 : -1; }
    const facing0 = facing;

    function drawMap(t) {
      const c = camAt(t);
      const z = Math.min(W, H) / c.ext;
      const vw = W / z, vh = H / z;
      const cx = vw >= MAP_SIZE ? MAP_SIZE / 2 : clamp(c.x, vw / 2, MAP_SIZE - vw / 2);
      const cy = vh >= MAP_SIZE ? MAP_SIZE / 2 : clamp(c.y, vh / 2, MAP_SIZE - vh / 2);
      ctx.fillStyle = SEA; ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy);
      ctx.drawImage(map, 0, 0);
      for (const [y0, y1] of [[0, 60], [MAP_SIZE, MAP_SIZE - 60]]) {
        const g = ctx.createLinearGradient(0, y0, 0, y1);
        g.addColorStop(0, SEA); g.addColorStop(1, 'rgba(72,128,157,0)');
        ctx.fillStyle = g; ctx.fillRect(-2000, Math.min(y0, y1), MAP_SIZE + 4000, 60);
      }

      // nyomvonal
      const s = shipState(t);
      if (s.moving && t - lastWake > 0.07) {
        lastWake = t;
        const back = Math.hypot(s.dx, s.dy) || 1;
        wake.push({ x: s.x - s.dx / back * 55, y: s.y + 6 - s.dy / back * 20, t0: t });
      }
      wake = wake.filter(w => t - w.t0 < 2.6 && t >= w.t0);
      ctx.strokeStyle = '#eef6fa'; ctx.lineWidth = 3;
      for (const w of wake) {
        const a = t - w.t0;
        ctx.globalAlpha = 0.45 * (1 - a / 2.6);
        ctx.beginPath(); ctx.ellipse(w.x, w.y, 10 + a * 26, 4 + a * 9, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // hajó
      const shipIn = full ? prog(t, T.overviewEnd + 1.2, T.harborEnd - 0.4) : 1;
      if (shipIn > 0) {
        const dt = lastT < 0 ? 0 : clamp(t - lastT, 0, 0.1);
        if (Math.abs(s.dx) > 0.3 && s.moving) facing = clamp(facing + Math.sign(s.dx) * dt * 2.2, -1, 1);
        const sw = 165, sh = sw * ship.height / ship.width;
        const bob = Math.sin(t * 2.1) * 3, roll = Math.sin(t * 1.7) * 0.025;
        const tilt = clamp(-s.dy / (Math.abs(s.dx) + Math.abs(s.dy) + 1e-3), -1, 1) * 0.06 * Math.sign(facing || 1);
        ctx.save();
        ctx.globalAlpha = shipIn;
        ctx.translate(s.x, s.y + bob);
        ctx.fillStyle = 'rgba(236,246,250,0.55)';
        ctx.beginPath(); ctx.ellipse(0, 2, sw * 0.42, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.rotate(roll + (s.moving ? tilt : 0));
        ctx.scale(Math.abs(facing) < 0.08 ? 0.08 * Math.sign(facing || 1) : facing, 1);
        ctx.drawImage(ship, -sw / 2, -sh * 0.96, sw, sh);
        ctx.restore();
      }

      // köd
      for (const id of Object.keys(fogBlobs)) {
        const isl = ISLANDS[id];
        let a = 1, spread = 0;
        if (id === lifting) { const k = prog(t, T.fogLift[0], T.fogLift[1]); a = 1 - ease(k); spread = ease(k) * 0.7; }
        if (a <= 0.01) continue;
        for (const b of fogBlobs[id]) {
          const x = b.x + Math.sin(t * 0.35 + b.ph) * 18 + Math.cos(b.ang) * isl.r * spread;
          const y = b.y + Math.cos(t * 0.3 + b.ph) * 10 + Math.sin(b.ang) * isl.r * spread;
          ctx.globalAlpha = 0.22 * a;
          ctx.drawImage(puff, x - b.s / 2, y - b.s / 2, b.s, b.s);
        }
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // átrepülés a felhőkön (csak a nyitányban)
      if (full) {
        const k = prog(t, T.overviewEnd - 0.3, T.harborEnd - 0.2);
        if (k > 0 && k < 1) {
          const R = rand(42);
          for (let i = 0; i < 9; i++) {
            const sx = R(), sy = R(), sz = 0.6 + R(), grow = 1 + k * 2.2;
            const x = W / 2 + (sx - 0.5) * W * 1.6 * grow, y = H / 2 + (sy - 0.5) * H * 1.3 * grow;
            const size = Math.max(W, H) * 0.55 * sz * grow;
            ctx.globalAlpha = Math.sin(k * Math.PI) * 0.55;
            ctx.drawImage(puff, x - size / 2, y - size / 2, size, size);
          }
          ctx.globalAlpha = 1;
        }
      }
    }

    // a hős helyzete az érkezési képen: szakaszok (séta, futás, ugrás)
    function heroPose(t) {
      if (t < T.heroStart) return null;
      let tt = t - T.heroStart, p = A.start, i = 0;
      for (; i < A.moves.length; i++) {
        const m = A.moves[i];
        if (tt < m.dur) {
          const k = tt / m.dur, e = m.kind === 'jump' ? easeSine(k) : m.kind === 'run' ? ease(k) * 0.3 + k * 0.7 : k;
          const bx = lerp(p[0], m.to[0], e), by = lerp(p[1], m.to[1], e);
          let y = by - Math.sin(k * Math.PI) * m.lift, sx = 1, sy = 1;
          if (m.kind === 'walk') y -= Math.abs(Math.sin(k * Math.PI * 4)) * 5;
          if (m.kind === 'run') y -= Math.abs(Math.sin(k * Math.PI * 6)) * A.heroH(by) * 0.04;
          if (m.kind === 'jump' && k < 0.15) { sy = 1 - (0.15 - k) * 0.8; sx = 1 + (0.15 - k) * 0.6; }
          const alpha = i === 0 ? clamp(tt / 0.3, 0, 1) : 1;
          return { x: bx, y, bx, by, h: A.heroH(by), sx, sy, alpha, shadow: m.noShadow ? 0 : 1, landT: null };
        }
        tt -= m.dur; p = m.to;
      }
      const last = A.moves[A.moves.length - 1];
      const k = prog(tt, 0, 0.22); let sx = 1, sy = 1;
      if (k < 1) { const s = Math.sin(k * Math.PI); sy = 1 - s * (last.kind === 'jump' ? 0.12 : 0.06); sx = 1 + s * 0.08; }
      return { x: p[0], y: p[1], bx: p[0], by: p[1], h: A.heroH(p[1]), sx, sy, alpha: 1, shadow: 1, landT: tt };
    }

    function drawArrival(t) {
      const ta = t - T.arr0;
      const z0 = H / A.h, kb = 1 + 0.05 * clamp(ta / 7, 0, 1), z = z0 * kb;
      if (W > A.w * z0) { ctx.drawImage(arrBlur, 0, 0, W, H); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, H); }
      const vw = W / z;
      const cx = vw >= A.w ? A.w / 2 : clamp(A.viewX, vw / 2, A.w - vw / 2);
      const cy = A.h / 2 + (kb - 1) * A.h * 0.23;
      ctx.save();
      ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy);
      ctx.drawImage(arr, 0, 0, A.w, A.h);
      const hp = hero ? heroPose(t) : null;
      if (hp) {
        if (hp.shadow) {
          ctx.fillStyle = 'rgba(60,40,20,0.28)';
          ctx.beginPath(); ctx.ellipse(hp.bx, hp.by, hp.h * 0.26, hp.h * 0.05, 0, 0, Math.PI * 2); ctx.fill();
        }
        if (hp.landT !== null && hp.landT < 0.8) {
          const dk = hp.landT / 0.8;
          for (let i = 0; i < 7; i++) {
            const ang = Math.PI + (i / 6) * Math.PI, d = hp.h * (0.18 + dk * 0.32);
            const px = hp.bx + Math.cos(ang) * d * 1.3, py = hp.by + Math.sin(ang) * d * 0.25 - dk * 10;
            const s = hp.h * (0.08 + dk * 0.1);
            ctx.globalAlpha = 0.5 * (1 - dk);
            ctx.drawImage(puff, px - s, py - s, s * 2, s * 2);
          }
          ctx.globalAlpha = 1;
        }
        const hw = hp.h * hero.width / hero.height;
        ctx.save();
        ctx.globalAlpha = hp.alpha;
        ctx.translate(hp.x, hp.y); ctx.scale(hp.sx, hp.sy);
        ctx.drawImage(hero, -hw / 2, -hp.h, hw, hp.h);
        ctx.restore();
      }
      ctx.restore();
    }

    function render(t) {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const fa = A ? prog(t, T.islandEnd, T.islandEnd + T.fade) : 0;
      if (fa < 1) drawMap(t);
      if (fa > 0) {
        ctx.save();
        if (fa < 1) {
          ctx.globalAlpha = fa < 0.5 ? fa * 2 : 1;
          ctx.fillStyle = '#f3dfb4'; ctx.fillRect(0, 0, W, H);
          ctx.globalAlpha = fa < 0.5 ? 0 : (fa - 0.5) * 2;
        }
        if (fa >= 0.5) drawArrival(t);
        ctx.restore();
      }
      const fin = prog(t, 0, full ? 0.9 : 0.4);
      if (fin < 1) { ctx.fillStyle = `rgba(8,14,20,${1 - fin})`; ctx.fillRect(0, 0, W, H); }

      const cap = captions.find(c => t >= c.from && t <= c.to);
      if (cap) {
        if (capEl.textContent !== cap.text) capEl.textContent = cap.text;
        const a = Math.min(prog(t, cap.from, cap.from + 0.5), 1 - prog(t, cap.to - 0.5, cap.to));
        capEl.style.opacity = a; capEl.style.transform = `translateY(${(1 - a) * 8}px)`;
      } else capEl.style.opacity = 0;
      const tt = prog(t, T.titleIn, T.titleIn + T.titleDur);
      titleEl.style.opacity = tt;
      titleEl.style.transform = `translateY(${(1 - ease(tt)) * -14}px) scale(${0.96 + 0.04 * ease(tt)})`;
      goBtn.classList.toggle('on', tt >= 1);
      lastT = t;
    }

    return new Promise((done) => {
      let t0 = null, raf = 0, stopped = false;
      const finish = () => {
        if (stopped) return; stopped = true;
        cancelAnimationFrame(raf); window.removeEventListener('resize', resize);
        root.classList.add('out');
        setTimeout(() => { root.remove(); (o.onDone || (() => {}))(); done(); }, 450);
      };
      root.querySelector('.hj-skip').onclick = finish;
      goBtn.onclick = finish;
      function frame(now) {
        if (t0 === null) t0 = now - (o.startAt || 0) * 1000;
        const t = Math.min((now - t0) / 1000, T.end);
        render(t);
        if (t < T.end) raf = requestAnimationFrame(frame);
        else if (T.autoClose) finish();
      }
      // teszteléshez: adott időpont kirajzolása
      if (o.manual) window.__hajoutSeek = (t) => {
        cancelAnimationFrame(raf); wake = []; lastT = -1; lastWake = -1; facing = facing0;
        for (let s = 0; s < t; s += 1 / 30) render(s);
        render(t);
      };
      if (o.manual) window.__hajoutT = T;
      if (o.manual) return;
      raf = requestAnimationFrame(frame);
    });
  }

  window.Hajout = { play, ISLANDS, routePoints };
})();
