/* RxLogix dots: one small particle engine for the whole site. Every dot stands for one safety report.
   WebGL points with a 2D-canvas fallback; draws only while something moves; honours reduced motion. */
(function () {
  'use strict';
  var COL = [[248, 152, 28], [27, 21, 15], [122, 193, 66], [251, 215, 163], [255, 255, 255]];
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  /* without a graphics chip WebGL is emulated and slow; plain 2D drawing is faster there */
  var soft = null;
  function emulated() {
    if (soft !== null) return soft; soft = false;
    try { var g = document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true }), x = g && g.getExtension('WEBGL_debug_renderer_info'), l; if (g) { soft = /swiftshader|llvmpipe|software|basic render/i.test(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } } catch (e) { }
    return soft;
  }
  function decode(b64) {
    var s = atob(b64), n = s.length / 6 | 0, u = new Uint8Array(s.length), i;
    for (i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    var v = new DataView(u.buffer), f = { n: n, x: new Float32Array(n), y: new Float32Array(n), r: new Float32Array(n), c: new Uint8Array(n) };
    for (i = 0; i < n; i++) { f.x[i] = v.getInt16(i * 6, true) / 10; f.y[i] = v.getInt16(i * 6 + 2, true) / 10; f.r[i] = v.getUint8(i * 6 + 4) / 4; f.c[i] = v.getUint8(i * 6 + 5); }
    return f;
  }
  var VS = 'attribute vec2 p;attribute float r;attribute vec3 c;uniform vec2 res;uniform vec3 map;uniform vec3 lens;uniform float px;varying vec3 vc;varying float vr;' +
    'void main(){vec2 q=p*map.z+map.xy;float s=r*map.z;if(lens.z>0.){float d=distance(q,lens.xy)-lens.z;s*=smoothstep(-2.,14.,d)*(1.+.10*exp(-d*d/2600.));}' +
    'vec2 k=q/res*2.-1.;gl_Position=vec4(k.x,-k.y,0.,1.);vr=s*px;gl_PointSize=s<.15?0.:vr*2.+2.;vc=c;}';
  var FS = 'precision mediump float;varying vec3 vc;varying float vr;void main(){float d=length(gl_PointCoord-.5)*(vr*2.+2.);float a=clamp(vr-d+.5,0.,1.);if(a<=0.)discard;gl_FragColor=vec4(vc*a,a);}';

  function Stage(cv, o) {
    this.cv = cv; this.o = o; this.pal = o.pal || COL; this.N = 0; this.lens = null; this.busy = false; this.vis = true; this.max = o.dpr || 2;
    var gl = null; try { if (!emulated()) gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, failIfMajorPerformanceCaveat: true, preserveDrawingBuffer: !!window.RX_CAPTURE }); } catch (e) { }
    if (gl) this.initGL(gl); else this.c2 = cv.getContext('2d');
    var self = this;
    if (window.ResizeObserver) new ResizeObserver(function () { self.size(); }).observe(cv); else addEventListener('resize', function () { self.size(); });
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { self.vis = e[0].isIntersecting; if (self.vis) self.wake(); }).observe(cv);
    this.size();
  }
  Stage.prototype = {
    initGL: function (gl) {
      function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }
      var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { this.c2 = this.cv.getContext('2d'); return; }
      gl.useProgram(p); this.gl = gl; this.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
      var a = [['p', 2, 0], ['r', 1, 8], ['c', 3, 12]];
      a.forEach(function (k) { var l = gl.getAttribLocation(p, k[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k[1], gl.FLOAT, false, 24, k[2]); });
      this.u = {}; ['res', 'map', 'lens', 'px'].forEach(function (n) { this.u[n] = gl.getUniformLocation(p, n); }, this);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    },
    size: function () {
      var b = this.cv.getBoundingClientRect(), w = this.cv.clientWidth || b.width, h = this.cv.clientHeight || b.height; if (!w || !h) return;
      var d = this.dpr = Math.min(window.devicePixelRatio || 1, window.RX_DPR || this.max), o = this.o;
      this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); this.W = w; this.H = h;
      var s = o.fit === 'contain' ? Math.min(w / o.w, h / o.h) : Math.max(w / o.w, h / o.h), an = o.anchor || [.5, .5];
      this.s = s; this.ox = (w - o.w * s) * an[0]; this.oy = (h - o.h * s) * an[1];
      if (o.onsize) o.onsize(this); this.draw();
    },
    toPx: function (x, y) { return [this.ox + x * this.s, this.oy + y * this.s]; },
    grow: function (n) {
      if (n <= this.N) return; var k = ['x', 'y', 'r', 'cr', 'cg', 'cb'], self = this, old = this.N;
      k.forEach(function (a) { ['', '0', '1'].forEach(function (t) { var q = new Float32Array(n), p = self[a + t]; if (p) q.set(p); self[a + t] = q; }); });
      for (var i = old; i < n; i++) { var j = old ? Math.random() * old | 0 : -1; this.x[i] = j < 0 ? this.o.w * Math.random() : this.x[j]; this.y[i] = j < 0 ? this.o.h * Math.random() : this.y[j]; this.r[i] = 0; var k0 = this.pal[0]; this.cr[i] = k0[0] / 255; this.cg[i] = k0[1] / 255; this.cb[i] = k0[2] / 255; }
      this.dl = new Float32Array(n); this.N = n; this.data = new Float32Array(n * 6);
    },
    /* move every dot to its place in the next picture; spare dots merge into a neighbour */
    go: function (f, q) {
      q = q || {}; this.grow(f.n); var N = this.N, i, a = new Array(N), b = new Array(N), mix = q.mix == null ? .18 : q.mix, W = this.o.w, key = q.key || 'x';
      for (i = 0; i < N; i++) { a[i] = [i, this[key][i] + (Math.random() - .5) * W * mix]; var t = i < f.n ? i : (Math.random() * f.n | 0); b[i] = [t, f[key][t] + (Math.random() - .5) * W * mix, i < f.n]; }
      var by = function (m, n) { return m[1] - n[1]; }; a.sort(by); b.sort(by);
      for (i = 0; i < N; i++) {
        var s = a[i][0], t2 = b[i][0], c = this.pal[f.c[t2]];
        this.x0[s] = this.x[s]; this.y0[s] = this.y[s]; this.r0[s] = this.r[s]; this.cr0[s] = this.cr[s]; this.cg0[s] = this.cg[s]; this.cb0[s] = this.cb[s];
        this.x1[s] = f.x[t2]; this.y1[s] = f.y[t2]; this.r1[s] = b[i][2] ? f.r[t2] : 0; this.cr1[s] = c[0] / 255; this.cg1[s] = c[1] / 255; this.cb1[s] = c[2] / 255;
        this.dl[s] = Math.random() * .55 + .45 * (f.x[t2] / W);
      }
      this.t0 = performance.now() + (q.delay || 0); this.dur = q.dur || 1100; this.done = q.done;
      if (q.instant || (calm && calm.matches)) { this.t0 = -1e6; this.step(performance.now()); this.busy = false; this.draw(); return; }
      this.busy = true; this.wake();
    },
    step: function (now) {
      var t = Math.max(0, Math.min(1, (now - this.t0) / this.dur)), N = this.N, sp = .45, i;
      for (i = 0; i < N; i++) {
        var p = (t * (1 + sp) - this.dl[i] * sp); p = p < 0 ? 0 : p > 1 ? 1 : p; var e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        var dx = this.x1[i] - this.x0[i], dy = this.y1[i] - this.y0[i], bow = Math.sin(Math.PI * p) * .10;
        this.x[i] = this.x0[i] + dx * e - dy * bow; this.y[i] = this.y0[i] + dy * e + dx * bow; this.r[i] = this.r0[i] + (this.r1[i] - this.r0[i]) * e;
        this.cr[i] = this.cr0[i] + (this.cr1[i] - this.cr0[i]) * e; this.cg[i] = this.cg0[i] + (this.cg1[i] - this.cg0[i]) * e; this.cb[i] = this.cb0[i] + (this.cb1[i] - this.cb0[i]) * e;
      }
      return t >= 1;
    },
    wake: function () {
      if (this.raf || !this.vis) return; var self = this;
      this.raf = requestAnimationFrame(function f(now) {
        self.raf = 0; if (self.busy) { if (self.step(now)) { self.busy = false; if (self.done) { var d = self.done; self.done = null; d(); } } }
        self.draw(); if (self.busy && self.vis) self.raf = requestAnimationFrame(f);
      });
    },
    draw: function () {
      if (!this.N || !this.W) return; var i, N = this.N, D = this.data, L = this.lens, gl = this.gl;
      if (gl) {
        for (i = 0; i < N; i++) { var k = i * 6; D[k] = this.x[i]; D[k + 1] = this.y[i]; D[k + 2] = this.r[i]; D[k + 3] = this.cr[i]; D[k + 4] = this.cg[i]; D[k + 5] = this.cb[i]; }
        gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(this.u.res, this.W, this.H); gl.uniform3f(this.u.map, this.ox, this.oy, this.s); gl.uniform1f(this.u.px, this.dpr);
        gl.uniform3f(this.u.lens, L ? L.x : 0, L ? L.y : 0, L ? L.r : 0); gl.bufferData(gl.ARRAY_BUFFER, D, gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, N); return;
      }
      var c = this.c2, d = this.dpr; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.W, this.H);
      for (i = 0; i < N; i++) {
        var r = this.r[i] * this.s; if (r < .2) continue; var x = this.ox + this.x[i] * this.s, y = this.oy + this.y[i] * this.s;
        if (L) { var q = Math.hypot(x - L.x, y - L.y) - L.r; if (q < -2) continue; var m = Math.min(1, (q + 2) / 16); r *= m * m * (3 - 2 * m) * (1 + .1 * Math.exp(-q * q / 2600)); if (r < .2) continue; }
        c.fillStyle = 'rgb(' + (this.cr[i] * 255 | 0) + ',' + (this.cg[i] * 255 | 0) + ',' + (this.cb[i] * 255 | 0) + ')'; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
      }
    }
  };
  /* text first: pictures start after the first paint */
  function soon(f) { if (window.RX_CAPTURE) f(); else requestAnimationFrame(function () { setTimeout(f, 0); }); }
  window.RxDots = { Stage: Stage, decode: decode, soon: soon, calm: function () { return !!(calm && calm.matches); } };
})();
