// Callou Consulting · the home page only: the four threads beside the headline, and the rotating answers.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The question box offers one common answer at a time. It moves on by itself until someone
  // points at it, focuses it, or starts typing. The round button shows the next one straight away.
  Array.prototype.forEach.call(document.querySelectorAll('[data-answers]'), function (box) {
    var items = Array.prototype.slice.call(box.querySelectorAll('.ans')), next = box.querySelector('.ans-next');
    var field = box.closest('form').querySelector('textarea'), i = 0, hold = false;
    function go(n) {
      items[i].classList.remove('on');
      i = (n + items.length) % items.length;
      items[i].classList.add('on');
    }
    box.addEventListener('pointerenter', function () { hold = true; });
    box.addEventListener('pointerleave', function () { hold = false; });
    next.addEventListener('click', function () { go(i + 1); });
    setInterval(function () {
      if (hold || document.hidden || field.value || box.contains(document.activeElement)) return;
      go(i + 1);
    }, 3800);
  });

  // The four threads. One per service (honey, teal, indigo, clay), each drawn as nine fine strands.
  // They take the shape of whatever the headline says: a route map for the plan, turning rings for the
  // systems, stacked screens for the software, and an opening flower for what comes next. The pearl is
  // the visitor's business: it sits where each shape leads. site.js announces every headline change.
  // Rests off screen and in hidden tabs. With reduced motion it keeps moving at half speed, like the atom.
  var cv = document.querySelector('[data-threads]');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d'), HUES = [[154, 104, 30], [36, 118, 122], [78, 92, 160], [176, 86, 60]];
  var INK = [150, 144, 132], K = 4, S = 9, N = 150, LEVELS = 7, TAU = Math.PI * 2;
  var W = 0, H = 0, scale = 1, dpr = 1;
  var smooth = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  var rot = function (p, ax, ay) { // tilt towards the viewer, then turn
    var c = Math.cos(ax), s = Math.sin(ax), y = p[1] * c - p[2] * s, z = p[1] * s + p[2] * c;
    c = Math.cos(ay); s = Math.sin(ay);
    return [p[0] * c + z * s, y, -p[0] * s + z * c];
  };

  // Walks once around a rounded rectangle, u from 0 to 1.
  function rect(u, w, h, r) {
    var a = 2 * w - 2 * r, b = 2 * h - 2 * r, q = Math.PI * r / 2, L = 2 * a + 2 * b + 4 * q, d = u * L, t;
    var part = [[a, -w + r, -h, 1, 0], [q, w - r, -h + r, -1], [b, w, -h + r, 0, 1], [q, w - r, h - r, 0], [a, w - r, h, -1, 0], [q, -w + r, h - r, 1], [b, -w, h - r, 0, -1], [q, -w + r, -h + r, 2]];
    for (var i = 0; i < 8; i++) {
      var g = part[i];
      if (d <= g[0] || i === 7) {
        if (i % 2 === 0) return [g[1] + g[3] * d, g[2] + g[4] * d];
        t = (g[3] + Math.min(1, d / g[0])) * Math.PI / 2;
        return [g[1] + Math.cos(t) * r, g[2] + Math.sin(t) * r];
      }
      d -= g[0];
    }
  }

  // What sits inside each screen: strands 2 to 6 become a title bar and rows. x from, x to, y.
  var ROWS = [
    [[-1, 1, -.62], [-.78, -.1, -.3], [-.78, .3, -.05], [-.78, .1, .2], [-.78, -.3, .45]],
    [[-1, 1, -.62], [-.78, .78, -.3], [-.78, .78, 0], [-.78, .78, .3], [-.78, .78, .6]],
    [[-1, 1, -.62], [-.78, -.2, -.3], [-.78, -.2, .1], [.05, .78, -.3], [.05, .78, .1]],
    [[-1, 1, -.62], [-.78, 0, -.34], [-.78, .4, -.12], [-.78, .78, .62], [-.78, .78, .3]],
  ];
  var shapes = [
    function plan(k, j, u, s) {
      var x = -1 + 2 * u, o = (j - 4) * .021;
      var start = [-.86, -.3, .3, .86][k], mid = [.34, .5, -.5, -.34][k];
      var y = start + (mid - start) * smooth(.06 + k * .02, .46, u);
      y += ((k - 1.5) * .13 - mid) * smooth(.46, .82, u);
      y += -(k - 1.5) * .13 * smooth(.86, 1, u);
      return rot([x * .9 + .04, y + o * (1 - .8 * smooth(.86, 1, u)), Math.sin(u * 5 + k + s * .5) * .035], .8, -.2 + Math.sin(s * .22) * .16);
    },
    function systems(k, j, u, s) {
      var r = [.98, .78, .59, .41][k], a = u * TAU, dir = k % 2 ? -1 : 1;
      var p = [Math.cos(a) * r, Math.sin(a) * r, (j - 4) * .017 * (1 + r * .6)];
      return rot(rot(p, 1.15 + k * .75 + s * .16 * dir, k * .95), .35, s * .13 * dir + k * .6);
    },
    function software(k, j, u, s) {
      var w = .74, h = .52, p;
      if (j < 2) p = rect(u, w - j * .018, h - j * .018, .11);
      else {
        var g = ROWS[k][Math.min(4, j - 2)], y = g[2] * h;
        // The front screen carries a rising chart.
        if (k === 3 && j === 5) y = (.62 - .55 * Math.pow(u, 1.5) - .1 * Math.sin(u * 9) * (1 - u)) * h;
        p = [(g[0] + (g[1] - g[0]) * u) * w * (j === 2 ? .99 : 1), y];
      }
      var z = (k - 1.5) * .42;
      return rot([p[0], p[1] + Math.sin(s * .5 + k * .9) * .02, z], -.36, -.62 + Math.sin(s * .24) * .2);
    },
    function next(k, j, u, s) {
      var r = .05 + .92 * Math.pow(u, 1.45), a = k * TAU / 4 + u * 4.1 + (j - 4) * .15 * Math.pow(Math.sin(Math.PI * Math.min(1, .06 + u * .94)), .8) + s * .15;
      return rot([Math.cos(a) * r, .92 - 1.62 * Math.pow(u, .82) + Math.sin(a * 2 + s * .4) * .05 * u, Math.sin(a) * r], -.42, 0);
    },
  ];
  // Where the pearl rests in each shape.
  var pearlAt = [
    function (s) { return shapes[0](1, 4, 1, s); },
    function () { return [0, 0, 0]; },
    function (s) { return shapes[2](3, 5, 1, s); },
    function (s) { return [0, -.62 + Math.sin(s * .7) * .035, 0]; },
  ];

  var tint = function (hue, t) { return 'rgb(' + INK.map(function (c, i) { return Math.round(c + (hue[i] - c) * t); }).join(',') + ')'; };
  var COLOURS = HUES.map(function (h) { var a = []; for (var l = 0; l < LEVELS; l++) a.push(tint(h, .25 + .75 * l / (LEVELS - 1))); return a; });
  // A lit sphere, drawn once per colour and reused.
  function sphere(hue) {
    var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 64; g.scale(2 / 3, 2 / 3);
    var lift = function (t) { return 'rgb(' + hue.map(function (v) { return Math.round(t > 0 ? v + (255 - v) * t : v * (1 + t)); }).join(',') + ')'; };
    var f = g.createRadialGradient(34, 30, 2, 48, 48, 47);
    f.addColorStop(0, lift(.92)); f.addColorStop(.22, lift(.5)); f.addColorStop(.62, lift(0)); f.addColorStop(1, lift(-.45));
    g.fillStyle = f; g.beginPath(); g.arc(48, 48, 46, 0, TAU); g.fill();
    return c;
  }
  var BALLS = HUES.map(sphere), PEARL = sphere([196, 140, 52]);

  var from = 3, to = 3, m = 1, clock = 14, last = 0, raf = 0, seen = true, px = 0, py = 0, tx = 0, ty = 0;
  var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  function at(k, j, u) {
    var b = shapes[to](k, j, u, clock);
    if (m >= 1) return b;
    // Each thread lets go at one end first, so the shape is drawn across rather than all at once.
    var t = ease(Math.max(0, Math.min(1, m * 1.5 - u * .34 - k * .05))), a = shapes[from](k, j, u, clock), puff = 1 + Math.sin(t * Math.PI) * .1;
    return [(a[0] + (b[0] - a[0]) * t) * puff, (a[1] + (b[1] - a[1]) * t) * puff, (a[2] + (b[2] - a[2]) * t) * puff];
  }
  function project(p) {
    var q = rot(p, py * .16, px * .22), d = 3.6 / (3.6 - q[2]);
    return [W / 2 + q[0] * scale * d, H / 2 + q[1] * scale * d, q[2], d];
  }
  var level = function (z) { return Math.max(0, Math.min(LEVELS - 1, Math.round((z + .95) / 1.9 * (LEVELS - 1)))); };

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, scale * 1.15);
    g.addColorStop(0, 'rgba(243,223,182,.42)'); g.addColorStop(.55, 'rgba(243,223,182,.14)'); g.addColorStop(1, 'rgba(243,223,182,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // Collect every short piece by depth and colour, then stroke from the back to the front.
    var paths = [], k, j, i, l;
    for (l = 0; l < LEVELS; l++) { paths.push([]); for (k = 0; k < K; k++) paths[l].push(null); }
    for (k = 0; k < K; k++) for (j = 0; j < S; j++) {
      var prev = project(at(k, j, 0)), open = -1;
      for (i = 1; i <= N; i++) {
        var p = project(at(k, j, i / N));
        l = level((prev[2] + p[2]) / 2);
        var path = paths[l][k] || (paths[l][k] = new Path2D());
        if (l !== open) { path.moveTo(prev[0], prev[1]); open = l; }
        path.lineTo(p[0], p[1]);
        prev = p;
      }
    }
    var balls = [];
    var pa = pearlAt[from](clock), pb = pearlAt[to](clock), pt = ease(m);
    var pearl = project([0, 1, 2].map(function (n) { return pa[n] + (pb[n] - pa[n]) * pt; }));
    balls.push({ l: level(pearl[2]), p: pearl, r: scale * .062, img: PEARL, k: 3, a: 1 });
    for (k = 0; k < K; k++) for (i = 0; i < 2; i++) {
      var u = (clock * (.05 + k * .006) + i * .5 + k * .21) % 1, fade = Math.min(1, u * 12, (1 - u) * 12);
      for (var q = 16; q >= 0; q--) {
        var v = u - q * .0045;
        if (v < 0) continue;
        var b = project(at(k, i ? 0 : 1, v));
        balls.push({ l: level(b[2]), p: b, r: scale * .022 * b[3] * (q ? .8 - q * .035 : 1), img: q ? null : BALLS[k], k: k, a: fade * (q ? .22 * (1 - q / 17) : 1) });
      }
    }
    ctx.lineJoin = 'round'; ctx.lineCap = 'butt'; ctx.imageSmoothingQuality = 'high';
    var layer = function (l, only) {
      var d = l / (LEVELS - 1);
      ctx.lineWidth = .7 + d * .8;
      for (var k = 0; k < K; k++) if (paths[l][k] && (only < 0 || only === k)) { ctx.globalAlpha = .24 + d * .68; ctx.strokeStyle = COLOURS[k][l]; ctx.stroke(paths[l][k]); }
      balls.forEach(function (o) {
        if (o.l !== l || (only >= 0 && only !== o.k)) return;
        ctx.globalAlpha = o.a;
        if (o.img) ctx.drawImage(o.img, o.p[0] - o.r, o.p[1] - o.r, o.r * 2, o.r * 2);
        else { ctx.fillStyle = COLOURS[o.k][LEVELS - 1]; ctx.beginPath(); ctx.arc(o.p[0], o.p[1], o.r, 0, TAU); ctx.fill(); }
      });
    };
    // Screens are solid: each one is filled with paper and hides what is behind it.
    var solid = to === 2 ? pt : from === 2 ? 1 - pt : 0;
    if (solid > .5) for (k = 0; k < K; k++) {
      ctx.beginPath();
      for (i = 0; i <= N; i++) { var e = project(at(k, 0, i / N)); ctx.lineTo(e[0], e[1]); }
      ctx.globalAlpha = (solid - .5) * 1.84; ctx.fillStyle = '#fffdf8'; ctx.fill();
      for (l = 0; l < LEVELS; l++) layer(l, k);
    } else for (l = 0; l < LEVELS; l++) layer(l, -1);
    ctx.globalAlpha = 1;
  }
  function frame(t) {
    raf = 0;
    var dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    clock += dt * (reduce ? .5 : 1);
    if (m < 1) m = Math.min(1, m + dt / (reduce ? 2.4 : 1.7));
    px += (tx - px) * .05; py += (ty - py) * .05;
    draw();
    run();
  }
  function run() { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(frame); }
  function size() {
    var b = cv.getBoundingClientRect();
    W = b.width; H = b.height; dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    scale = Math.min(W * .4, H * .47);
    N = W < 600 ? 110 : 150; // fewer pieces on a small drawing, for the battery
    draw();
  }
  size();
  cv.classList.add('on');
  addEventListener('resize', size);
  document.addEventListener('visibilitychange', run);
  document.addEventListener('headline', function (e) { from = to; to = e.detail; m = 0; });
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; }, { passive: true });
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; run(); }).observe(cv);
  run();
})();
