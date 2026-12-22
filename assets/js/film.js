/* The film and the sample recording: a real opening shot, then the same dots, a caption track, a transcript. No sound, nothing starts or loads by itself. */
(function () {
  'use strict';
  if (!window.RxDots) return; var D = RxDots, OR = 0, IN = 1, GR = 2, TI = 3;
  function mk(a) { var f = { n: a.length, x: new Float32Array(a.length), y: new Float32Array(a.length), r: new Float32Array(a.length), c: new Uint8Array(a.length) }; a.forEach(function (d, i) { f.x[i] = d[0]; f.y[i] = d[1]; f.r[i] = d[2]; f.c[i] = d[3] || 0; }); return f; }
  function swirl(n, cx, cy, sp, r, c, ink) { var a = [], g = 2.39996; for (var k = 0; k < n; k++) a.push([cx + sp * Math.sqrt(k + .5) * Math.cos(k * g), cy + sp * Math.sqrt(k + .5) * Math.sin(k * g), r * (ink && ink.indexOf(k) > -1 ? 1.5 : 1), ink && ink.indexOf(k) > -1 ? IN : c]); return a; }
  function grid(cols, rows, p, r, x0, y0, c) { var a = []; for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) a.push([x0 + i * p, y0 + j * p, r, c || 0]); return a; }
  function noise(n, seed, x0, y0, x1, y1, r0, r1) { var a = [], s = seed; function R() { s = (s * 16807) % 2147483647; return s / 2147483647; } for (var t = 0; a.length < n && t < 9000; t++) { var r = r0 + (r1 - r0) * R() * R(), x = x0 + (x1 - x0) * R(), y = y0 + (y1 - y0) * R(); if (a.every(function (d) { return Math.hypot(d[0] - x, d[1] - y) > d[2] + r + 5; })) a.push([x, y, r, 0]); } return a; }
  function ticks() { var a = []; for (var x = 0; x < 1600; x += 21) for (var y = 0; y < 900; y += 21) { var d1 = seg(x, y, 860, 440, 1010, 590), d2 = seg(x, y, 1010, 590, 1320, 250), d = Math.min(d1, d2); if (d < 56) a.push([x, y, 9.6, GR]); } return a; }
  function seg(x, y, a, b, c, d) { var t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) * (c - a) + (d - b) * (d - b)))); return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); }
  function bars() { var B = [2, 3, 4, 4, 6, 8, 9], a = []; B.forEach(function (n, m) { for (var k = 0; k < n; k++) a.push([800 + m * 96, 740 - k * 74, 31, k < Math.ceil(n / 4) ? IN : 0]); }); return a; }
  function clus() { return noise(210, 77, 40, 40, 1560, 860, 3, 11).filter(function (d) { return Math.hypot(d[0] - 1150, d[1] - 380) > 210; }).concat([[1090, 330, 46, IN], [1190, 300, 38, IN], [1230, 400, 50, IN], [1120, 440, 40, IN], [1170, 510, 30, IN], [1040, 420, 28, IN]]); }
  function lit() { var f = D.decode(window.RX_LIT), a = []; for (var i = 0; i < f.n; i++) a.push([700 + f.x[i], f.y[i], f.r[i], f.c[i]]); return mk(a); }
  var SETS = {
    film: { f: [[[1340, 262, 54, 0]], [[1120, 430, 74, 0]].concat(swirl(120, 1120, 430, 26, 7, 0).filter(function (d) { return Math.hypot(d[0] - 1120, d[1] - 430) > 104; })), swirl(1500, 900, 450, 22, 8, 0), grid(13, 11, 64, 21, 770, 120, 0).map(function (d, i) { return i === 58 ? [d[0], d[1], 30, IN] : d; }), bars(), clus(), ticks(), ticks(), ticks()], lit: 7,
      big: ['', '', '10M+', 'PV Case Management', 'PV Reports', 'PV Signal', '', '', ''], logo: 8 },
    rec: { f: [[[1120, 430, 74, IN]], noise(260, 21, 60, 60, 1540, 700, 4, 16), clus(), [0, 1, 2, 3, 4].map(function (k) { return [760 + k * 170, 380, 66, k === 1 || k === 4 ? TI : IN]; }), swirl(360, 1120, 400, 17, 8, 0, [0, 1, 2, 3, 4]), swirl(360, 1120, 400, 17, 8, GR), ticks()], big: ['', '', '', '', '', '', ''], logo: -1 }
  };
  function Player(root) {
    var cues = JSON.parse(root.dataset.cues), S = SETS[root.dataset.scenes], cv = root.querySelector('canvas'), st = null, F, t = 0, last = 0, on = false, cur = -1, raf = 0, sent = false, self = this, wait = 0,
      pp = root.querySelector('[data-fp]'), rg = root.querySelector('input[type=range]'), out = root.querySelector('output'), cap = root.querySelector('[data-cap]'), big = root.querySelector('[data-big]'), cc = root.querySelector('[data-cc]'), tx = root.querySelector('[data-tx]'), txt = root.querySelector('.ftx'), logo = root.querySelector('.logo-e'), start = root.querySelector('[data-start]'), clip = root.querySelector('video'), shot = cues.cues.length > 1 ? cues.cues[1][0] : 0, end = cues.end;
    rg.max = end;
    function put() { F[S.lit] = F[S.lit + 1] = lit(); if (cur >= S.lit && st) st.go(F[cur], { dur: 900 }); }
    function setup() { if (st) return; F = S.f.map(mk); if (clip) { clip.addEventListener('loadedmetadata', function () { reel(true); }); clip.src = clip.dataset.src; clip.load(); } if (S.lit) { if (window.RX_LIT) put(); else { var sc = document.createElement('script'); sc.src = document.body.dataset.base + 'assets/art/film-face.js'; sc.onload = put; document.head.appendChild(sc); } } try { st = new D.Stage(cv, { w: 1600, h: 900, fit: 'cover', anchor: [.82, .5], pal: [[248, 152, 28], [255, 255, 255], [122, 193, 66], [110, 98, 84], [255, 255, 255]] }); } catch (e) { txt.hidden = false; } }
    /* the filmed shot: pause and the slider work on it too; it is only moved after a jump, never while it plays */
    function reel(jump) { if (!clip) return; var show = t < shot - .4; clip.parentNode.classList.toggle('shot', show); if (show) { if ((jump || !on) && clip.readyState && clip.seekable.length && clip.seekable.end(0) > t && Math.abs(clip.currentTime - t) > .1) clip.currentTime = t; if (on && clip.paused) { var q = clip.play(); if (q && q.catch) q.catch(function () { }); } if (!on && !clip.paused) clip.pause(); } else if (!clip.paused) clip.pause(); }
    function draw(jump) {
      var i = 0; cues.cues.forEach(function (c, n) { if (t >= c[0]) i = n; }); rg.value = t; reel(jump); out.textContent = Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2);
      if (i !== cur) { cur = i; cap.textContent = cues.cues[i][1]; var bt = S.big[i] || (i ? '' : root.dataset.title || ''); if (bt) big.textContent = bt; big.classList.toggle('on', !!bt); logo.classList.toggle('on', i === S.logo); if (st) st.go(F[i], { dur: jump || D.calm() ? 0 : 1900, instant: jump || D.calm(), mix: .35, delay: i === 0 && clip && !jump ? 2600 : 0 }); }
    }
    /* while the filmed shot plays, the clip leads the clock; if it cannot play within 3 seconds, the clock runs alone */
    function loop(n) {
      if (!on) return; var d = Math.max(0, Math.min(.25, (n - last) / 1000)); last = n;
      if (clip && t < shot - .4 && !clip.error && wait < 3) { if (clip.readyState > 1 && !clip.paused && !clip.seeking) { if (clip.currentTime > t) { t = clip.currentTime; wait = 0; } else wait += d; } else wait += d; } else t += d;
      if (t >= end) { t = end; self.stop(); if (!sent && window.RxTrack) { sent = true; RxTrack('film_complete'); } } draw(); if (on) raf = requestAnimationFrame(loop); }
    this.play = function () { setup(); if (start) start.hidden = true; cap.parentNode.classList.remove('wait'); if (t >= end) t = 0; on = true; wait = 0; last = performance.now(); pp.textContent = pp.dataset.pause; draw(); if (window.RxTrack) RxTrack('film_start'); raf = requestAnimationFrame(loop); };
    this.stop = function () { on = false; cancelAnimationFrame(raf); pp.textContent = pp.dataset.play; reel(); };
    this.at = function (x) { setup(); if (start) start.hidden = true; t = x; wait = 0; draw(true); };
    this.still = function () { setup(); if (st) st.go(F[2], { instant: true }); cap.parentNode.classList.add('wait'); }; this.reset = function () { self.stop(); t = 0; cur = -1; };
    pp.addEventListener('click', function () { on ? self.stop() : self.play(); }); rg.addEventListener('input', function () { t = +rg.value; wait = 0; if (!st) setup(); cap.parentNode.classList.remove('wait'); draw(true); if (start) start.hidden = true; });
    cc.addEventListener('click', function () { var v = cc.getAttribute('aria-pressed') !== 'true'; cc.setAttribute('aria-pressed', v); cap.parentNode.hidden = !v; });
    tx.addEventListener('click', function () { txt.hidden = !txt.hidden; tx.setAttribute('aria-pressed', !txt.hidden); });
    if (start) start.addEventListener('click', self.play);
  }
  var dlg = document.querySelector('[data-filmbox]'), p1;
  document.querySelectorAll('[data-film]').forEach(function (b) { b.addEventListener('click', function () { p1 = p1 || new Player(dlg); dlg.showModal(); document.documentElement.style.overflow = 'hidden'; p1.play(); }); });
  if (dlg) dlg.addEventListener('close', function () { document.documentElement.style.overflow = ''; if (p1) p1.reset(); var b = document.querySelector('[data-film]'); if (b) b.focus(); });
  document.querySelectorAll('[data-player]').forEach(function (r) { var p = new Player(r); p.still(); r.rxPlayer = p; });
  if (dlg) dlg.rxOpen = function (t) { p1 = p1 || new Player(dlg); dlg.showModal(); p1.at(t); };
})();
