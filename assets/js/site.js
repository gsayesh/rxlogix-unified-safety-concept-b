/* Shared behaviour: menus, search, filters, explorer, AI example, calculators, forms, consent. No libraries, no third-party requests. */
(function () {
  'use strict';
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); }, body = d.body, B = body.dataset.base, JA = body.dataset.l === '1', PATH = body.dataset.path;
  var home = B + (JA ? 'ja/' : ''), url = new URL(location.href), store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } } }, ses = { get: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  try { store.set('rx-root', new URL(B, location.href).pathname); } catch (e) { }
  /* opened from disk: folders need their index file */
  function many(n, w) { return n + ' ' + (n === 1 && !JA ? w.replace(/s\b/, '') : w); }
  function fix(root) { if (location.protocol !== 'file:') return; $$('a[href],form[action]', root).forEach(function (a) { var k = a.href !== undefined && a.tagName === 'A' ? 'href' : 'action', h = a.getAttribute(k); if (/^(https?:|mailto:|#)/.test(h)) return; a.setAttribute(k, h.replace(/(^|\/)(?=([?#]|$))/, function (m) { return (m || '') + 'index.html'; })); }); }
  fix();
  function go(p) { var a = d.createElement('a'); a.href = p; body.appendChild(a); fix(a.parentNode); location.href = a.href; }

  /* consent: nothing is counted until a visitor allows it */
  window.RxTrack = function (n, x) { if (store.get('rx-consent') !== 'yes') return; (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: n }, x || {})); };
  var cs = $('[data-consent]'); if (cs) { var paint = function () { var v = store.get('rx-consent'), s = $('[data-state]', cs); s.textContent = v === 'yes' ? s.dataset.yes : s.dataset.no; }; $$('[data-c]', cs).forEach(function (b) { b.addEventListener('click', function () { store.set('rx-consent', b.dataset.c === 'clear' ? null : b.dataset.c); if (b.dataset.c !== 'yes') window.dataLayer = []; paint(); }); }); paint(); }
  var pm = PATH.match(/^\/platform\/(pv-[a-z-]+)\//); if (pm) RxTrack('product_view', { product: pm[1] });

  /* header and menus */
  var top = $('.top'), clear = top.classList.contains('clear'), nav = $('.nav'), burger = $('.burger'), scrim = $('.scrim'), items = $$('.nav-i'), open = null;
  function bar() { var y = scrollY > 12; top.classList.toggle('line', y); if (clear) top.classList.toggle('clear', !y && !open && !nav.classList.contains('open')); }
  function shut(focus) { if (!open) return; var b = $('.nav-b', open); open.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); if (focus) b.focus(); open = null; scrim.classList.remove('on'); bar(); }
  items.forEach(function (it) { $('.nav-b', it).addEventListener('click', function () { var was = open === it; shut(); if (!was) { it.classList.add('open'); this.setAttribute('aria-expanded', 'true'); open = it; scrim.classList.add('on'); bar(); } }); });
  function sheet(v) { nav.classList.toggle('open', v); burger.setAttribute('aria-expanded', v); d.documentElement.style.overflow = v ? 'hidden' : ''; bar(); }
  burger.addEventListener('click', function () { sheet(!nav.classList.contains('open')); });
  scrim.addEventListener('click', function () { shut(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (open) shut(true); else if (nav.classList.contains('open')) { sheet(false); burger.focus(); } } });
  d.addEventListener('focusin', function (e) { if (open && !open.contains(e.target)) shut(); });
  matchMedia('(min-width:1041px)').addEventListener('change', function () { sheet(false); shut(); }); addEventListener('scroll', bar, { passive: true }); bar();
  $$('[data-lang]').forEach(function (a) { a.addEventListener('click', function () { a.href = a.href.split(/[?#]/)[0] + location.search + location.hash; }); });
  $$('dialog').forEach(function (g) { g.addEventListener('click', function (e) { if (e.target === g) g.close(); }); $$('[data-close]', g).forEach(function (b) { b.addEventListener('click', function () { g.close(); }); }); });

  /* pictures */
  if (window.RxDots) RxDots.soon(function () {
    var inv = [[27, 21, 15], [255, 255, 255], [255, 255, 255], [255, 244, 227], [255, 255, 255]];
    $$('[data-art]').forEach(function (c) { if (!window.RX_ART) return; var s = new RxDots.Stage(c, { w: RX_ART.w, h: RX_ART.h, fit: 'contain', pal: c.hasAttribute('data-inv') ? inv : null }); s.go(RxDots.decode(RX_ART.f[0]), { dur: 1500, mix: .6, instant: !!window.RX_CAPTURE }); });
    $$('[data-story2]').forEach(function (c) { if (!window.RX_STORY) return; var f = RX_STORY.f.map(RxDots.decode), s = new RxDots.Stage(c, { w: 640, h: 640, fit: 'contain' }), done = 0; s.go(f[0], { instant: true }); if (window.RX_CAPTURE) return; new IntersectionObserver(function (e) { if (e[0].isIntersecting && !done) { done = 1; setTimeout(function () { s.go(f[1], { dur: 1900, mix: .1 }); }, 700); } }, { threshold: .55 }).observe(c); });
  });
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (e) { e.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { threshold: .25 }); $$('.rv').forEach(function (x) { io.observe(x); }); } else $$('.rv').forEach(function (x) { x.classList.add('in'); });

  /* 14 modules: pick a task, the others shrink to small dots */
  $$('[data-xp]').forEach(function (x) {
    var btns = $$('[data-pick]', x), cir = $$('.hex a,.hub', x), out = $('[data-count]', x), keep = PATH === '/platform/';
    function pick(g, quiet) { var n = 0; cir.forEach(function (c) { var on = g === 'all' || (g === 'core' ? c.hasAttribute('data-core') : c.dataset.g === g); c.classList.toggle('off', !on); c.tabIndex = on ? 0 : -1; if (on) { c.removeAttribute('aria-hidden'); n++; } else c.setAttribute('aria-hidden', 'true'); }); btns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.pick === g ? 'true' : 'false'); }); if (!quiet) out.textContent = many(n, out.dataset.w); if (keep && !quiet) { url.searchParams.set('group', g); history.replaceState(null, '', url); } }
    btns.forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.pick); }); });
    var g0 = keep && url.searchParams.get('group'); if (g0 && btns.some(function (b) { return b.dataset.pick === g0; })) pick(g0, true); else if (!keep && innerWidth <= 760) pick('cases', true);
  });
  var orb = $('[data-orbit]'); if (orb) $$('[data-orb]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-orb]').forEach(function (z) { z.setAttribute('aria-pressed', z === b); }); $$('[data-g]', orb).forEach(function (a) { var on = b.dataset.orb === 'all' || a.dataset.g === b.dataset.orb; a.classList.toggle('off', !on); if (a.href && a.tagName === 'A') a.tabIndex = on ? 0 : -1; }); }); });

  /* AI suggests, a person decides */
  $$('[data-ai]').forEach(function (x) { var dc = $('.dc', x), box = $('.dc-b', x), html = box.innerHTML; function done(t) { dc.classList.add('done'); box.innerHTML = '<p></p><p class="sm"></p>'; box.children[0].textContent = t; box.children[1].textContent = x.dataset.ok + '. ' + x.dataset.by; var b = d.createElement('button'); b.textContent = JA ? 'もう一度' : 'Try Again'; b.addEventListener('click', function () { dc.classList.remove('done'); box.innerHTML = html; wire(); $('button', box).focus(); }); box.appendChild(b); } function wire() { $('[data-yes]', box).addEventListener('click', function () { done($('[data-term]', x).textContent); }); $('[data-no]', box).addEventListener('click', function () { done(this.dataset.alt); }); } wire(); });

  /* agents */
  var ag = $('[data-agents]'); if (ag) { var bs = $$('[data-ag]', ag), show = function (b) { bs.forEach(function (z) { var on = z === b; z.setAttribute('aria-expanded', on); d.getElementById(z.getAttribute('aria-controls')).hidden = !on; }); }; bs.forEach(function (b) { b.addEventListener('click', function () { show(b); if (innerWidth <= 760) d.getElementById(b.getAttribute('aria-controls')).scrollIntoView({ block: 'nearest' }); }); }); $$('[data-wf]', ag).forEach(function (w) { w.addEventListener('click', function () { $$('[data-wf]', ag).forEach(function (z) { z.setAttribute('aria-pressed', z === w); }); var first = null; bs.forEach(function (b) { var on = !w.dataset.wf || b.dataset.g === w.dataset.wf; b.hidden = !on; if (on && !first) first = b; }); show(first); }); }); }

  /* dates: an event that has passed moves to the archive by itself */
  var now = new Date(); $$('[data-end]').forEach(function (x) { if (now < new Date(x.dataset.end + 'T23:59:59')) return; if (x.classList.contains('it')) { var p = $('[data-pastlist]'), b = $('[data-past]', x); if (b) b.textContent = b.dataset.past; if (p) p.insertBefore(x, p.firstChild); } else x.hidden = true; });

  /* lists: filters live in the address, so Back brings them back */
  $$('[data-list]').forEach(function (x) {
    var key = x.dataset.key, sel = $$('select[data-f]', x), types = $$('[data-type]', x).filter(function (b) { return b.tagName === 'BUTTON'; }), its = $$('[data-items] > *', x), cnt = $('.cnt', x), empty = $('[data-empty]', x), type = url.searchParams.get('type') || '';
    sel.forEach(function (s) { var v = url.searchParams.get(s.dataset.f); if (v && $$('option', s).some(function (o) { return o.value === v; })) s.value = v; });
    function run(first) {
      var n = 0; its.forEach(function (i) { var ok = !type || i.dataset.type === type; sel.forEach(function (s) { if (s.value && (' ' + (i.dataset[s.dataset.f] || '') + ' ').indexOf(' ' + s.value + ' ') < 0) ok = false; }); i.hidden = !ok; if (ok) n++; });
      types.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.type === type); }); cnt.textContent = many(n, cnt.dataset.n); if (empty) empty.hidden = n > 0;
      if (!first) { sel.forEach(function (s) { s.value ? url.searchParams.set(s.dataset.f, s.value) : url.searchParams.delete(s.dataset.f); }); type ? url.searchParams.set('type', type) : url.searchParams.delete('type'); history.replaceState(null, '', url); }
    }
    sel.forEach(function (s) { s.addEventListener('change', function () { run(); }); }); types.forEach(function (b) { b.addEventListener('click', function () { type = b.dataset.type; run(); }); });
    $$('[data-reset]', x).forEach(function (b) { b.addEventListener('click', function () { sel.forEach(function (s) { s.value = ''; }); type = ''; run(); }); }); run(true); addEventListener('pageshow', function (e) { if (e.persisted) run(true); });
  });
  var pl = $('[data-places]'); if (pl) $$('[data-reg]', pl).forEach(function (b) { b.addEventListener('click', function () { $$('[data-reg]', pl).forEach(function (z) { z.setAttribute('aria-pressed', z === b); }); $$('[data-r]', pl).forEach(function (r) { var on = !b.dataset.reg || r.dataset.r === b.dataset.reg; if (r.classList.contains('row')) r.hidden = !on; else r.classList.toggle('off', !on); }); }); });
  var per = $('[data-person]'); if (per) $$('.team button').forEach(function (b) { b.addEventListener('click', function () { $('[data-i]', per).textContent = b.dataset.in; $('h2', per).textContent = b.dataset.name; $('[data-r]', per).textContent = b.dataset.role; $('[data-b]', per).textContent = b.dataset.bio; per.showModal(); per.addEventListener('close', function () { b.focus(); }, { once: true }); }); });

  /* search: plain words, abbreviations and small typing errors */
  var IX = (window.RX_INDEX || []).map(function (r) { return { p: r[0], t: r[1], s: r[2], T: norm(r[1]), K: norm(r[3]), S: norm(r[2]) }; }), VOC = null;
  function norm(s) { return (s || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); }
  function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { var q = p.slice(), l = i; p[0] = i; for (j = 1; j <= b.length; j++) { var c = Math.min(q[j] + 1, p[j - 1] + 1, q[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c = Math.min(c, (l2[j - 2] || 0) + 1); p[j] = c; } var l2 = q; } return p[b.length]; }
  function find(q) {
    var n = norm(q); if (!n) return []; var w = n.split(' ').filter(function (t) { return JA || t.length > 1; }), res = [];
    var stopw = { the: 1, to: 1, 'for': 1, of: 1, and: 1, 'in': 1, my: 1, i: 1, how: 1, 'do': 1, is: 1, a: 1, an: 1, we: 1, can: 1 }; w = w.filter(function (t) { return !stopw[t]; }); if (!w.length) w = [n];
    IX.forEach(function (r) { var s = 0, hit = 0, Tw = ' ' + r.T + ' ', Kw = ' ' + r.K + ' '; if (Kw.indexOf(' ' + n + ' ') > -1) s += 60; if (r.T.indexOf(n) === 0) s += 60; else if (r.T.indexOf(n) > -1) s += 34; w.forEach(function (t) { var v = Tw.indexOf(' ' + t + ' ') > -1 ? 12 : r.T.indexOf(t) > -1 ? 8 : Kw.indexOf(' ' + t + ' ') > -1 ? 8 : (t.length > 3 || JA) && r.K.indexOf(t) > -1 ? 6 : t.length > 3 && r.S.indexOf(t) > -1 ? 2 : 0; if (v) { hit++; s += v; } }); if (hit < Math.ceil(w.length * .6) && s < 34) return; if (s && /^\/platform\/pv-/.test(r.p)) s += (r.T + ' ').indexOf(n + ' ') === 0 ? 96 : 26; else if (s && !/^\/(case-studies|webinars|podcasts|events|insights|publications|news)\/./.test(r.p)) s += 12; if (s) res.push([s, r]); });
    if (JA && !res.length && n.length > 2) IX.forEach(function (r) { var c = 0, i; for (i = 0; i < n.length - 1; i++) if ((r.T + ' ' + r.K + ' ' + r.S).indexOf(n.substr(i, 2)) > -1) c++; if (c >= (n.length - 1) * .5) res.push([c, r]); });
    return res.sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; });
  }
  function near(q) { if (!VOC) { VOC = {}; IX.forEach(function (r) { (r.T + ' ' + r.K).split(' ').forEach(function (w) { if (w.length > 3) VOC[w] = 1; }); }); VOC = Object.keys(VOC); } var ch = false, out = norm(q).split(' ').map(function (w) { if (w.length < 4 || VOC.indexOf(w) > -1) return w; var best = null, bd = 3; VOC.forEach(function (v) { var x = lev(w, v); if (x < bd) { bd = x; best = v; } }); if (best) { ch = true; return best; } return w; }).join(' '); if (!ch) return null; var r = find(out); return r.length ? { q: out, r: r } : null; }
  function row(r) { var a = d.createElement('a'), b = d.createElement('b'), s = d.createElement('span'); a.className = 'ml'; a.href = home + r.p.replace(/^\//, ''); b.textContent = r.t; s.textContent = r.s; a.appendChild(b); a.appendChild(s); return a; }
  var sd = $('.srch'), si = sd && $('input', sd), sr = sd && $('[data-results]', sd), last;
  $$('[data-search]').forEach(function (b) { b.addEventListener('click', function () { last = b; shut(); sheet(false); sd.showModal(); si.focus(); fill(); }); }); if (sd) sd.addEventListener('close', function () { if (last && last.offsetParent) last.focus(); else burger.focus(); });
  function fill() { sr.textContent = ''; var q = si.value, r = q ? find(q) : ['/platform/pv-reports/', '/platform/pv-signal/', '/platform/pv-case-management/', '/webinars/', '/roi/', '/contact/'].map(function (p) { return IX.filter(function (x) { return x.p === p; })[0]; }).filter(Boolean); if (q && !r.length) { var n = near(q); if (n) r = n.r; } r.slice(0, 6).forEach(function (x) { sr.appendChild(row(x)); }); fix(sr); }
  if (si) { si.addEventListener('input', fill); si.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); sd.close(); } }); }
  var pr = $('[data-page-results]'); if (pr) {
    var q1 = $('#q1'), paintS = function () { var q = q1.value.trim(), r = find(q), n = q && (r.length < 3 ? near(q) : null); pr.textContent = ''; if (n && n.q !== norm(q) && !r.some(function (x) { return x.T === n.q; })) { var p = d.createElement('p'), a = d.createElement('a'), t = n.r[0]; p.className = 'dym'; p.textContent = pr.dataset.dym + ' '; a.textContent = t.t; a.href = home + t.p.replace(/^\//, ''); p.appendChild(a); p.appendChild(d.createTextNode('?')); pr.appendChild(p); if (!r.length) r = n.r; } var g = d.createElement('div'); g.className = 'sr'; if (q && !r.length) { var h = d.createElement('p'); h.className = 'dym'; h.textContent = pr.dataset.none; pr.appendChild(h); } if (!r.length) g.appendChild($('[data-help]').content.cloneNode(true)); r.slice(0, 14).forEach(function (x) { g.appendChild(row(x)); }); pr.appendChild(g); fix(pr); };
    q1.value = url.searchParams.get('q') || ''; paintS(); q1.addEventListener('input', function () { q1.value ? url.searchParams.set('q', q1.value) : url.searchParams.delete('q'); history.replaceState(null, '', url); paintS(); }); $('[data-sf]').addEventListener('submit', function (e) { e.preventDefault(); paintS(); });
  }

  /* calculators */
  function valid(f) { var ok = true; $$('input', f).forEach(function (i) { var bad = i.value === '' || isNaN(+i.value) || +i.value < 0; i.closest('.fld').classList.toggle('bad', bad); i.setAttribute('aria-invalid', bad); if (bad) ok = false; }); return ok; }
  var usd = function (v) { return new Intl.NumberFormat(JA ? 'ja-JP' : 'en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v); };
  var tco = $('[data-tco]'); if (tco) {
    var yrs = 3, tf = $('form', tco), calc = function () {
      var lead = $('[data-lead]', tco), df = $('[data-diff]', tco); if (!valid(tf)) { lead.textContent = lead.dataset.bad; df.textContent = ''; return; }
      var v = function (n) { return +tf.elements[n].value; }, A = v('b1') + v('b2') * yrs, S = v('s1') + v('s2') * yrs, x = A - S, m = Math.max(A, S), un = m ? Math.pow(10, Math.floor(Math.log10(m / 12))) : 1; [1, 2, 5, 10].some(function (k) { if (m / (un * k) <= 64) { un *= k; return true; } });
      lead.textContent = x === 0 ? lead.dataset.same : x > 0 ? lead.dataset.less : lead.dataset.more; df.textContent = usd(Math.abs(x)); $('[data-ta]', tco).textContent = usd(A); $('[data-tb]', tco).textContent = usd(S); var py = JA ? '年平均 ' : 'Average per year: '; $('[data-ya]', tco).textContent = py + usd(A / yrs); $('[data-yb]', tco).textContent = py + usd(S / yrs);
      var pile = function (e, n) { e.innerHTML = new Array(Math.round(n) + 1).join('<i></i>'); }; pile($('[data-pa]', tco), A / un); pile($('[data-pb]', tco), S / un); var u = $('[data-unit]', tco); u.textContent = u.dataset.t.replace('{n}', usd(un));
    }; tf.addEventListener('input', calc); tf.addEventListener('submit', function (e) { e.preventDefault(); }); $$('[data-y]', tco).forEach(function (b) { b.addEventListener('click', function () { yrs = +b.dataset.y; $$('[data-y]', tco).forEach(function (z) { z.setAttribute('aria-pressed', z === b); }); calc(); }); }); calc();
  }
  var ro = $('[data-roi]'); if (ro) { var rf = $('form', ro), rc = function () { var o = $('[data-roi-out]', ro), y = $('[data-roi-why]', ro), b = +rf.elements.ben.value, c = +rf.elements.cost.value; if (!valid(rf) || c === 0) { o.textContent = o.dataset.na; y.textContent = c === 0 ? y.dataset.zero : ''; return; } o.textContent = Math.round((b - c) / c * 1000) / 10 + '%'; y.textContent = ''; }; rf.addEventListener('input', rc); rf.addEventListener('submit', function (e) { e.preventDefault(); }); rc(); }

  /* forms: checked in the browser, saved once, one reference. Set window.RX_ENDPOINT to post to the server that writes to Salesforce. */
  var utm = ses.get('rx-utm') || {}; ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) { var v = url.searchParams.get(k); if (v) utm[k] = v; }); if (Object.keys(utm).length) ses.set('rx-utm', utm);
  $$('[data-form]').forEach(function (f) {
    var kind = f.dataset.form, fail = $('[data-fail]', f), busy = false, begun = false, key = 'RX-' + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).toUpperCase().slice(2, 5);
    if (kind === 'demo') { var p = url.searchParams.get('product'), dm = url.searchParams.get('domain'), c = $('[data-ctx]', f); if (p && $$('option', f.elements.product).some(function (o) { return o.value === p; })) f.elements.product.value = p; f.elements.source.value = url.searchParams.get('source') || p || ''; if (dm) { f.elements.domain.value = dm; var r = IX.filter(function (x) { return x.p === '/solutions/' + dm + '/'; })[0]; if (r) { c.hidden = false; c.textContent = c.dataset.t + r.t; } } }
    function bad(i) { return i.type === 'email' ? !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.value.trim()) : i.required && !i.value.trim(); }
    function mark(i) { var x = bad(i), w = i.closest('.fld'); if (w) w.classList.toggle('bad', x); i.setAttribute('aria-invalid', x); return x; }
    var fs = $$('input:not([type=hidden]):not([type=checkbox]),select', f); fs.forEach(function (i) { i.addEventListener('input', function () { if (!begun) { begun = true; if (kind === 'demo') RxTrack('demo_start'); } if (i.getAttribute('aria-invalid') === 'true') mark(i); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (busy) return; var first = null; fs.forEach(function (i) { if (mark(i) && !first) first = i; }); if (first) { first.focus(); return; } busy = true; fail.hidden = true;
      var data = { ref: key, kind: kind, at: new Date().toISOString(), lang: JA ? 'ja' : 'en', page: PATH, utm: utm }; new FormData(f).forEach(function (v, k) { data[k] = v; }); data.consent = !!data.consent;
      var send = window.RX_ENDPOINT ? fetch(window.RX_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key }, body: JSON.stringify(data) }).then(function (r) { if (!r.ok) throw 0; }) : Promise.resolve();
      send.then(function () { ses.set('rx-last', { ref: key, kind: kind }); if (kind === 'demo') RxTrack('demo_submit'); go(home + 'confirmation/'); }).catch(function () { busy = false; fail.hidden = false; $('button', fail).focus(); });
    });
  });
  var cf = $('[data-confirm]'); if (cf) { var l = ses.get('rx-last'); if (l) { $('[data-ref]', cf).textContent = l.ref; $('[data-next]', cf).textContent = $('[data-next]', cf).dataset[l.kind] || ''; } else { $('[data-ok]', cf).hidden = true; $('[data-none]', cf).hidden = false; } }
})();
