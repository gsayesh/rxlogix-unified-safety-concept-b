/* Home: the 10-second story. One lens stays on the one thing that matters while the dots become patient, cases, report, signal, decision. */
window.RxDots && RxDots.soon(function () {
  'use strict';
  var root = document.querySelector('[data-hero]'); if (!root || !window.RxDots || !window.RX_HERO) return;
  var cv = root.querySelector('canvas'), lens = root.querySelector('.lens'), inner = root.querySelector('.lens-in'), pat = root.querySelector('.lv-photo img'),
    views = [].slice.call(root.querySelectorAll('.lv')), arc = root.querySelector('.go-r'),
    bar = document.querySelector('[data-story]'), steps = bar ? [].slice.call(bar.querySelectorAll('[data-step]')) : [], pp = bar && bar.querySelector('[data-pp]'),
    F = window.RX_HERO.f.map(RxDots.decode), P = window.RX_HERO.photo, calm = RxDots.calm();
  /* scene: formation, lens centre and diameter in the 900 x 900 picture, view inside the lens */
  var S = [{ f: 0, x: 535, y: 450, d: 400, v: 0 }, { f: 1, x: 535, y: 400, d: 440, v: 1 }, { f: 2, x: 480, y: 345, d: 440, v: 2 }, { f: 3, x: 560, y: 385, d: 440, v: 3 }, { f: 4, x: 535, y: 385, d: 440, v: 4 }];
  var cur = 0, L = { x: 535, y: 450, d: 400 }, T = { x: 535, y: 450, d: 400 }, raf = 0, playing = false, t0 = 0, held = 0, TOTAL = 10000, over = false, ended = false;
  var st; st = new RxDots.Stage(cv, { w: 900, h: 900, anchor: [1, 0], fit: 'cover', onsize: function () { var g = seat(S[cur]); L.x = T.x = g.x; L.y = T.y = g.y; L.d = T.d = g.d; place(true); } });
  /* on low screens the lens moves up a little, then shrinks a little, so it never runs under the story bar */
  function seat(s) {
    if (!bar || !st || !st.s) return s; var low = (bar.offsetTop - cv.parentNode.offsetTop - 14 - st.oy) / st.s, need = s.y + s.d * .54 - low; if (need <= 0) return s;
    var up = Math.min(need, 18), d = Math.max(320, s.d - (need - up) / .54); return { x: s.x, y: Math.min(s.y - up, low - d * .54), d: d };
  }
  function place(quiet) {
    var s = st && st.s; if (!s) return; var c = st.toPx(L.x, L.y), d = L.d * s;
    lens.style.width = lens.style.height = d + 'px'; lens.style.transform = 'translate(' + (c[0] - d / 2) + 'px,' + (c[1] - d / 2) + 'px)';
    lens.style.setProperty('--u', s * L.d / 512);
    var o = st.toPx(P[0], P[1]); pat.style.width = P[2] * s + 'px'; pat.style.transform = 'translate(' + (o[0] - c[0] + d / 2) + 'px,' + (o[1] - c[1] + d / 2) + 'px)';
    st.lens = { x: c[0], y: c[1], r: d / 2 }; if (bar) bar.style.left = Math.min(st.toPx(535, 0)[0] + cv.parentNode.offsetLeft, document.documentElement.clientWidth - bar.offsetWidth / 2 - 14) + 'px'; if (!quiet && !st.busy) st.draw();
  }
  place(true);
  function glide() {
    raf = 0; var k = .13, dx = T.x - L.x, dy = T.y - L.y, dd = T.d - L.d; L.x += dx * k; L.y += dy * k; L.d += dd * k; place();
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(dd) > .4) raf = requestAnimationFrame(glide); else { L.x = T.x; L.y = T.y; L.d = T.d; place(); }
  }
  function aim(x, y, d) { T.x = x; T.y = y; T.d = d; if (calm) { L.x = x; L.y = y; L.d = d; place(); } else if (!raf) raf = requestAnimationFrame(glide); }
  function show(i, instant) {
    var s = S[i]; cur = i; views.forEach(function (v, n) { v.classList.toggle('on', n === s.v); });
    steps.forEach(function (b, n) { b.setAttribute('aria-pressed', n === i ? 'true' : 'false'); });
    st.go(F[s.f], { dur: instant ? 0 : 1000, instant: instant }); var g = seat(s); aim(g.x, g.y, g.d); root.dataset.scene = i;
  }
  function ring(p) { arc.setAttribute('stroke-dasharray', (p * 100).toFixed(2) + ' 100'); arc.classList.toggle('on', p > .004); }
  function tick(now) {
    if (!playing) return; var t = Math.max(0, now - t0); ring(Math.min(1, t / TOTAL)); var i = Math.min(4, Math.floor(t / 2000)); if (t < TOTAL && i !== cur) show(i);
    if (t >= TOTAL) { stop(); ended = true; ring(1); show(0); return; } requestAnimationFrame(tick);
  }
  function play() { if (playing) return; if (ended || held >= TOTAL) { held = 0; ended = false; show(0); } playing = true; t0 = performance.now() - held; label(); requestAnimationFrame(tick); }
  function stop() { if (!playing) return; held = performance.now() - t0; playing = false; label(); }
  function label() { if (!pp) return; pp.setAttribute('aria-label', playing ? pp.dataset.pause : pp.dataset.play); pp.classList.toggle('is-play', !playing); }
  steps.forEach(function (b, i) { b.addEventListener('click', function () { stop(); held = i * 2000; ended = false; ring(i / 5); show(i); }); });
  if (pp) pp.addEventListener('click', function () { playing ? stop() : play(); });
  /* in the patient picture the lens follows the pointer: move over the dots and see the person */
  root.addEventListener('pointermove', function (e) {
    if (cur !== 0 || e.pointerType === 'touch') return; var b = cv.getBoundingClientRect(), x = (e.clientX - b.left - st.ox) / st.s, y = (e.clientY - b.top - st.oy) / st.s;
    if (x < 130) { if (over) { over = false; rest(); } return; } over = true; if (playing && performance.now() - t0 < 1900) { t0 = performance.now(); }
    aim(Math.max(260, Math.min(800, x * .6 + S[0].x * .4)), Math.max(230, Math.min(720, y * .6 + S[0].y * .4)), 350);
  });
  root.addEventListener('pointerleave', function () { if (over && cur === 0) { over = false; rest(); } });
  function rest() { var g = seat(S[0]); aim(g.x, g.y, g.d); }
  var q = new URLSearchParams(location.search).get('scene'); lens.classList.add('ready'); label();
  if (q !== null || calm || window.RX_CAPTURE) { show(q ? +q : 0, true); L.x = T.x; L.y = T.y; L.d = T.d; place(); ring(q ? +q / 5 : 0); }
  else {
    show(0); st.dur = 1300; setTimeout(play, 1300);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { if (!e[0].isIntersecting && playing) stop(); }, { threshold: .15 }).observe(root);
  }
});
