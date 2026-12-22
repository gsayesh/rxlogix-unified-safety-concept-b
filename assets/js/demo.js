/* Product example (dots + round lens) and photo lens on field pages. */
window.RxDots && RxDots.soon(function () {
  'use strict';
  var calm = RxDots.calm() || window.RX_CAPTURE, small = matchMedia('(max-width:760px)');
  var box = document.querySelector('[data-demo]');
  if (box && window.RX_DEMO) {
    var F = RX_DEMO.f.map(RxDots.decode), cards = [].slice.call(box.querySelectorAll('.dl')), tabs = [].slice.call(box.querySelectorAll('.dsteps button')), ring = box.querySelector('.dring'), labs = [].slice.call(box.querySelectorAll('.dlab')), cur = 0, timer = 0, st;
    var pos = function () {
      if (!st || !st.s) return; var k = cards[cur], c = k.style, x = +c.getPropertyValue('--x'), y = +c.getPropertyValue('--y'), d = +c.getPropertyValue('--d'), q = st.toPx(x, y), g = (k.dataset.ring || '').split(',').map(Number);
      /* the ring marks the dots the caption talks about: always on a phone, on a desktop where the caption stands beside them */
      if (g.length === 3) { var p = st.toPx(g[0], g[1]), w = g[2] * st.s; ring.style.left = p[0] + 'px'; ring.style.top = p[1] + 'px'; ring.style.width = ring.style.height = w + 'px'; }
      var free = k.classList.contains('free'); ring.classList.toggle('on', g.length === 3 && (small.matches || free));
      labs.forEach(function (l) { var a = l.dataset.at.split(','), z = st.toPx(+a[0], +a[1]); l.style.left = z[0] + 'px'; l.style.top = z[1] + 'px'; });
      st.lens = small.matches || free ? null : { x: q[0], y: q[1], r: d / 2 * st.s * 1.075 };
    };
    st = new RxDots.Stage(box.querySelector('canvas'), { w: 840, h: 660, fit: 'contain', onsize: pos });
    var show = function (i, now) {
      cur = i; cards.forEach(function (c, n) { c.classList.toggle('on', n === i); }); tabs.forEach(function (b, n) { b.setAttribute('aria-pressed', n === i ? 'true' : 'false'); });
      [].forEach.call(box.querySelectorAll('[data-only]'), function (l) { l.hidden = +l.dataset.only !== i; });
      pos(); st.go(F[i], { instant: now, dur: 1000 }); pos(); if (now) st.draw();
    };
    var play = function () { clearTimeout(timer); show(0); var i = 0; (function next() { timer = setTimeout(function () { if (++i < F.length) { show(i); next(); } }, 3400); })(); };
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { clearTimeout(timer); show(i); }); });
    var again = document.querySelector('[data-replay]'); if (again) again.addEventListener('click', function () { box.scrollIntoView({ block: 'nearest' }); if (RxDots.calm()) { show((cur + 1) % F.length, true); return; } play(); });
    var q = new URLSearchParams(location.search).get('step');
    if (calm) show(q ? +q : 0, true); else play();
  }
  var ph = document.querySelector('[data-photo]');
  if (ph && window.RX_PHOTO) {
    var P = RX_PHOTO, lens = ph.querySelector('.plens'), im = lens.querySelector('img'), H = { x: P.lens[0], y: P.lens[1], d: P.lens[2] }, L = { x: H.x, y: H.y }, T = { x: H.x, y: H.y }, raf = 0, s2, stage = ph.querySelector('.pst');
    var place = function () {
      if (!s2 || !s2.s) return; var s = s2.s, d = H.d * s, c = s2.toPx(L.x, L.y), o = s2.toPx(P.photo[0], P.photo[1]);
      lens.style.width = lens.style.height = d + 'px'; lens.style.transform = 'translate(' + (c[0] - d / 2) + 'px,' + (c[1] - d / 2) + 'px)';
      im.style.width = P.photo[2] * s + 'px'; im.style.transform = 'translate(' + (o[0] - c[0] + d / 2) + 'px,' + (o[1] - c[1] + d / 2) + 'px)'; s2.lens = { x: c[0], y: c[1], r: d / 2 + 12 };
    };
    s2 = new RxDots.Stage(ph.querySelector('canvas'), { w: 900, h: 900, anchor: [1, .4], fit: 'cover', onsize: place }); place();
    s2.go(RxDots.decode(P.f), { instant: calm, dur: 1300, mix: .5 }); place(); s2.draw();
    var glide = function () { raf = 0; L.x += (T.x - L.x) * .14; L.y += (T.y - L.y) * .14; place(); if (!s2.busy) s2.draw(); if (Math.abs(T.x - L.x) + Math.abs(T.y - L.y) > .5) raf = requestAnimationFrame(glide); };
    var to = function (x, y) { T.x = Math.max(P.photo[0] + H.d * .42, Math.min(P.photo[0] + P.photo[2] - H.d * .42, x)); T.y = Math.max(H.d * .42, Math.min(900 - H.d * .4, y)); if (!raf) raf = requestAnimationFrame(glide); };
    var ptr = function (e) { var b = stage.getBoundingClientRect(); to((e.clientX - b.left - s2.ox) / s2.s, (e.clientY - b.top - s2.oy) / s2.s); };
    if (!RxDots.calm()) { stage.addEventListener('pointermove', ptr); stage.addEventListener('pointerleave', function () { to(H.x, H.y); }); }
  }
});
