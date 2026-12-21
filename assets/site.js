// Callou Consulting · shared behaviour for every page. No libraries.
(function () {
  var S = window.SITE || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // Site settings
  if (S.bookingUrl) $$('[data-book]').forEach(function (a) { a.href = S.bookingUrl; });

  // Menu
  var btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  // While the menu is open, everything behind it is inert, so Tab stays in the header and the menu.
  var behind = function () { return $$('body > *').filter(function (el) { return el !== menu && !el.matches('header.site, script, dialog'); }); };
  function setMenu(open) {
    if (!btn || !menu) return;
    behind().forEach(function (el) { el.inert = open; });
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.querySelector('.mb-label').textContent = open ? 'Close' : 'Menu';
    menu.hidden = !open;
    menu.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    if (open) { var first = menu.querySelector('a'); if (first) first.focus(); } else { btn.focus(); }
  }
  if (btn) {
    btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
    window.matchMedia('(min-width: 961px)').addEventListener('change', function (m) { if (m.matches && !menu.hidden) setMenu(false); });
  }

  // Reveal on scroll.
  // Everything is visible by default. Only blocks that start below the first screen are hidden
  // (.rv-wait), so content on screen at load never fades in and never depends on this script.
  // Hidden blocks rise in as they come on screen, so the motion is seen on phones too. A scroll
  // check also catches anything a fast scroll, an anchor jump or a restored scroll position carried
  // past without ever intersecting.
  var rv = $$('.rv');
  var show = function (el) { el.classList.remove('rv-wait'); el.classList.add('in'); };
  if ('IntersectionObserver' in window) {
    var fold = innerHeight;
    var pending = rv.filter(function (el) {
      if (el.getBoundingClientRect().top < fold) { el.classList.add('in'); return false; }
      el.classList.add('rv-wait');
      return true;
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    pending.forEach(function (el) { io.observe(el); });
    var sweeping = false, done = !pending.length;
    var sweep = function () {
      sweeping = false;
      if (done) return;
      var limit = innerHeight * 0.96;
      pending = pending.filter(function (el) {
        if (el.getBoundingClientRect().top < limit) { show(el); io.unobserve(el); return false; }
        return true;
      });
      if (!pending.length) done = true;
    };
    addEventListener('scroll', function () { if (!sweeping && !done) { sweeping = true; requestAnimationFrame(sweep); } }, { passive: true });
    addEventListener('hashchange', sweep);
    addEventListener('pageshow', sweep);
    sweep();
  } else {
    rv.forEach(show);
  }

  // Header: it stays where it is. Once the page has scrolled it gets a hairline under it.
  var head = document.querySelector('header.site'), ticking = false;
  var onScroll = function () {
    if (head) head.classList.toggle('is-scrolled', scrollY > 24);
    ticking = false;
  };
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Gentle motion: the changing word and the counting numbers. With reduced motion they still run,
  // but the CSS turns the word's small rise into a plain fade.
  {
    // The changing word in the home headline. The last option is the one in the markup's reading
    // order, so screen readers and no-script visitors get the full sentence; the loop starts on it.
    $$('[data-swap]').forEach(function (sw) {
      var opts = $$('span', sw), i = opts.length - 1;
      setInterval(function () {
        if (document.hidden) return;
        var cur = opts[i];
        i = (i + 1) % opts.length;
        cur.classList.remove('on'); cur.classList.add('out');
        setTimeout(function () { cur.classList.remove('out'); }, 900);
        opts[i].classList.add('on');
      }, 3400);
    });

    // Numbers count up the first time they scroll into view. The real number is in the markup.
    if ('IntersectionObserver' in window) {
      var co = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          co.unobserve(e.target);
          var el = e.target, end = parseInt(el.dataset.count, 10), t0 = null, dur = 1600;
          var step = function (t) {
            if (t0 === null) t0 = t;
            var k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 4);
            el.textContent = Math.round(end * ease);
            if (k < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      }, { threshold: 0.6 });
      $$('[data-count]').forEach(function (el) {
        if (el.getBoundingClientRect().top > innerHeight) { el.textContent = '0'; co.observe(el); }
      });
    }

  }

  // The home question box. An example answer writes itself into the empty box, slowly, one at a
  // time, the way a person would type. Sending goes to the contact page with the words carried over.
  // With reduced motion the first example simply sits there.
  $$('[data-ask]').forEach(function (form) {
    var t = form.querySelector('textarea'), examples = (form.dataset.examples || '').split('|').filter(Boolean);
    var empty = function () { form.classList.toggle('is-empty', !t.value.trim()); };
    t.addEventListener('input', function () { empty(); t.style.height = 'auto'; t.style.height = Math.max(56, t.scrollHeight) + 'px'; });
    t.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.submit(); } });
    form.addEventListener('submit', function (e) { if (!t.value.trim()) { e.preventDefault(); t.focus(); } });
    empty();
    if (!examples.length) return;
    if (reduce) { t.placeholder = examples[0]; return; }
    var i = 0, busy = function () { return document.activeElement === t || t.value || document.hidden; };
    (function next() {
      var text = examples[i % examples.length], n = 0;
      (function type() {
        if (busy()) { t.placeholder = text; return setTimeout(next, 4000); }
        t.placeholder = text.slice(0, ++n);
        if (n < text.length) setTimeout(type, 38); else { i++; setTimeout(next, 2800); }
      })();
    })();
  });

  // Showreel: one live build at a time, cycling on its own while it is on screen.
  $$('[data-reel]').forEach(function (frame) {
    var slides = $$('.reel-slide', frame), urls = $$('.reel-url > span', frame), dots = $$('.reel-dots button', frame);
    var i = 0, timer = null, DUR = 5000, visible = false;
    frame.style.setProperty('--dur', DUR + 'ms');
    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        var on = k === i;
        s.classList.toggle('on', on);
        if (on) { s.removeAttribute('aria-hidden'); s.removeAttribute('tabindex'); } else { s.setAttribute('aria-hidden', 'true'); s.tabIndex = -1; }
        var img = s.querySelector('img'); if (on && img.loading === 'lazy') img.loading = 'eager';
      });
      urls.forEach(function (u, k) { u.classList.toggle('on', k === i); });
      dots.forEach(function (d, k) {
        if (k === i) { d.setAttribute('aria-current', 'true'); var sp = d.firstChild; sp.style.animation = 'none'; void sp.offsetWidth; sp.style.animation = ''; }
        else d.removeAttribute('aria-current');
      });
    }
    function play() { stop(); if (!visible) return; frame.classList.add('playing'); timer = setInterval(function () { if (!document.hidden) go(i + 1); }, DUR); }
    function stop() { clearInterval(timer); timer = null; frame.classList.remove('playing'); }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); play(); }); });
    frame.addEventListener('focusin', stop);
    frame.addEventListener('focusout', function (e) { if (!frame.contains(e.relatedTarget)) play(); });
    // With reduced motion the slides still change, as a slow crossfade with no zoom.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) play(); else stop(); }, { threshold: 0.3 }).observe(frame);
    } else { visible = true; play(); }
  });

  // The hero atom. Three orbits sit 60 degrees apart around a nucleus of thirteen spheres, with an
  // inner orbit and a dotted outer shell. Each orbit is a circle tilted in 3D: the half behind the
  // nucleus is drawn faint and in ink, the half in front in honey, and electrons pass behind and in
  // front of the nucleus as they go round. The orbits turn slowly about the centre, the nucleus
  // turns on its own axis, and everything rests while it is off screen or the tab is hidden.
  // With reduced motion the atom fades in once and stays still.
  $$('[data-atom]').forEach(function (svg) {
    var NS = 'http://www.w3.org/2000/svg', CX = 200, CY = 160, D2R = Math.PI / 180;
    var el = function (tag, attrs, parent) {
      var n = document.createElementNS(NS, tag);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(n);
      return n;
    };
    svg.textContent = '';
    svg.classList.add('is-live');
    var defs = el('defs', {}, svg);
    var grad = function (id, stops) {
      var g = el('radialGradient', { id: id, cx: '35%', cy: '32%', r: '70%' }, defs);
      stops.forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, g); });
    };
    grad('atom-p', [['0', '#f6e6c4'], ['.45', '#b98432'], ['1', '#6e4b14']]);
    grad('atom-n', [['0', '#fffdf8'], ['.5', '#cfc7b6'], ['1', '#7d776c']]);
    var glowG = el('radialGradient', { id: 'atom-glow' }, defs);
    el('stop', { offset: '0', 'stop-color': '#a3721f', 'stop-opacity': '.35' }, glowG);
    el('stop', { offset: '1', 'stop-color': '#a3721f', 'stop-opacity': '0' }, glowG);
    var halo = el('radialGradient', { id: 'atom-halo' }, defs);
    el('stop', { offset: '0', 'stop-color': '#f0dcb4', 'stop-opacity': '.55' }, halo);
    el('stop', { offset: '1', 'stop-color': '#f0dcb4', 'stop-opacity': '0' }, halo);

    el('circle', { class: 'shell', cx: CX, cy: CY, r: 150 }, svg);
    el('circle', { cx: CX, cy: CY, r: 66, fill: 'url(#atom-halo)' }, svg);
    var back = el('g', {}, svg), core = el('g', {}, svg), front = el('g', {}, svg);

    // Orbits: radius, tilt (90 is edge on), starting turn, and the speed of their electrons.
    var orbits = [
      { r: 132, tilt: 72, turn: 0, speed: 0.55, electrons: [0] },
      { r: 132, tilt: 72, turn: 60, speed: 0.47, electrons: [2.1] },
      { r: 132, tilt: 72, turn: 120, speed: 0.51, electrons: [4.2] },
      { r: 76, tilt: 58, turn: 30, speed: 0.9, electrons: [0.6, 0.6 + Math.PI], inner: true },
    ];
    orbits.forEach(function (o) {
      var cls = 'orb' + (o.inner ? ' orb-in' : '');
      o.back = el('path', { class: cls + ' orb-back' }, back);
      o.front = el('path', { class: cls + ' orb-front' }, front);
      o.es = o.electrons.map(function (t0) {
        var g = el('g', {}, front), trail = [];
        for (var k = 5; k > 0; k--) trail.push(el('circle', { class: 'e-trail', r: 0 }, g));
        var glow = el('circle', { class: 'e-glow', r: 12 }, g);
        var dot = el('circle', { class: 'e-core', r: 3.6 }, g);
        return { t0: t0, g: g, trail: trail.reverse(), glow: glow, dot: dot, side: 1 };
      });
    });

    // Nucleus: one sphere in the middle and twelve around it, honey and stone in turn.
    var GR = Math.PI * (3 - Math.sqrt(5)), nucleons = [{ x: 0, y: 0, z: 0, p: true }];
    for (var i = 0; i < 12; i++) {
      var y = 1 - (i + 0.5) / 6, rr = Math.sqrt(1 - y * y), th = GR * i;
      nucleons.push({ x: Math.cos(th) * rr * 13, y: y * 13, z: Math.sin(th) * rr * 13, p: i % 2 === 1 });
    }
    nucleons.forEach(function (n) { n.c = el('circle', { fill: n.p ? 'url(#atom-p)' : 'url(#atom-n)' }, core); });

    // A point on an orbit at angle t, as screen x, y and depth z (positive is towards the viewer).
    function at(o, t, turn) {
      var ci = Math.cos(o.tilt * D2R), si = Math.sin(o.tilt * D2R), cp = Math.cos(turn), sp = Math.sin(turn);
      var x = o.r * Math.cos(t), y = o.r * Math.sin(t) * ci, z = o.r * Math.sin(t) * si;
      return { x: CX + x * cp - y * sp, y: CY + x * sp + y * cp, z: z };
    }
    var f = function (v) { return v.toFixed(2); };
    function draw(time) {
      var s = time / 1000, spin = s * 0.12; // one turn of the orbits about every 52 seconds
      orbits.forEach(function (o, oi) {
        var turn = o.turn * D2R + (o.inner ? -spin * 1.6 : spin);
        var rx = o.r, ry = o.r * Math.cos(o.tilt * D2R), deg = f(turn / D2R);
        var a = at(o, 0, turn), b = at(o, Math.PI, turn);
        o.front.setAttribute('d', 'M' + f(a.x) + ' ' + f(a.y) + 'A' + f(rx) + ' ' + f(ry) + ' ' + deg + ' 0 1 ' + f(b.x) + ' ' + f(b.y));
        o.back.setAttribute('d', 'M' + f(b.x) + ' ' + f(b.y) + 'A' + f(rx) + ' ' + f(ry) + ' ' + deg + ' 0 1 ' + f(a.x) + ' ' + f(a.y));
        o.es.forEach(function (e) {
          var t = e.t0 + s * o.speed, p = at(o, t, turn), depth = p.z / o.r; // -1 far, 1 near
          var side = p.z >= 0 ? 1 : -1;
          if (side !== e.side) { (side > 0 ? front : back).appendChild(e.g); e.side = side; }
          var scale = 1 + depth * 0.28;
          e.g.setAttribute('opacity', f(0.55 + (depth + 1) * 0.225));
          e.dot.setAttribute('cx', f(p.x)); e.dot.setAttribute('cy', f(p.y)); e.dot.setAttribute('r', f(3.6 * scale));
          e.glow.setAttribute('cx', f(p.x)); e.glow.setAttribute('cy', f(p.y)); e.glow.setAttribute('r', f(13 * scale));
          e.trail.forEach(function (c, k) {
            var q = at(o, t - (k + 1) * 0.075, turn);
            c.setAttribute('cx', f(q.x)); c.setAttribute('cy', f(q.y));
            c.setAttribute('r', f(3.6 * scale * (1 - (k + 1) * 0.15)));
            c.setAttribute('opacity', f(0.34 - k * 0.06));
          });
        });
      });
      // The nucleus turns about a tilted axis; spheres are drawn back to front so near ones overlap far ones.
      var ay = s * 0.35, ax = 0.45 + Math.sin(s * 0.2) * 0.12;
      var cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      nucleons.forEach(function (n) {
        var x = n.x * cy + n.z * sy, z = -n.x * sy + n.z * cy, y = n.y * cx - z * sx;
        z = n.y * sx + z * cx;
        n.sx = CX + x; n.sy = CY + y; n.sz = z;
      });
      nucleons.slice().sort(function (p, q) { return p.sz - q.sz; }).forEach(function (n) {
        n.c.setAttribute('cx', f(n.sx)); n.c.setAttribute('cy', f(n.sy)); n.c.setAttribute('r', f(8.6 * (1 + n.sz / 64)));
        core.appendChild(n.c);
      });
    }

    var start = performance.now() - 4000, raf = 0, visible = true, pausedAt = 0;
    function loop(now) { draw(now - start); raf = requestAnimationFrame(loop); }
    function run() {
      if (raf || reduce || !visible || document.hidden) return;
      if (pausedAt) { start += performance.now() - pausedAt; pausedAt = 0; }
      raf = requestAnimationFrame(loop);
    }
    function rest() { if (raf) { cancelAnimationFrame(raf); raf = 0; pausedAt = performance.now(); } }
    draw(4000);
    requestAnimationFrame(function () { svg.classList.add('on'); });
    if (reduce) return;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) run(); else rest(); }).observe(svg);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) rest(); else run(); });
    run();
  });

  // Problem selector (tabs)
  var tabs = $$('.sel-tabs [role="tab"]');
  function select(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      var n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (e.key === 'Home') n = -i; if (e.key === 'End') n = tabs.length - 1 - i;
      if (n !== undefined) { e.preventDefault(); select(tabs[(i + n + tabs.length) % tabs.length], true); }
    });
  });

  // Connection map: draw the threads between services, work and ideas
  $$('[data-cmap]').forEach(function (map) {
    var svg = map.querySelector('.cmap-lines');
    var nodes = $$('.cmap-node', map);
    var byId = {};
    nodes.forEach(function (n) { byId[n.dataset.node] = n; });
    var col = function (n) { return n.dataset.node.charAt(0); };
    var order = { s: 0, w: 1, a: 2 };
    var edges = [];
    nodes.forEach(function (n) {
      (n.dataset.links || '').split(' ').filter(Boolean).forEach(function (id) {
        var m = byId[id];
        if (!m || order[col(n)] >= order[col(m)]) return;
        // Skip service-to-idea threads when the idea already ties to work that uses that service.
        if (col(n) === 's' && col(m) === 'a') {
          var via = (m.dataset.links || '').split(' ').some(function (x) { return x.charAt(0) === 'w' && (byId[x].dataset.links || '').split(' ').indexOf(n.dataset.node) > -1; });
          if (via) return;
        }
        edges.push([n, m]);
      });
    });
    var paths = [];
    function draw() {
      if (getComputedStyle(svg).display === 'none') return;
      var box = map.getBoundingClientRect();
      svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
      svg.innerHTML = '';
      paths = edges.map(function (e, k) {
        var a = e[0].getBoundingClientRect(), b = e[1].getBoundingClientRect();
        var x1 = a.right - box.left, y1 = a.top + a.height / 2 - box.top;
        var x2 = b.left - box.left, y2 = b.top + b.height / 2 - box.top;
        var dx = (x2 - x1) * 0.5;
        var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', 'M' + x1 + ' ' + y1 + ' C' + (x1 + dx) + ' ' + y1 + ' ' + (x2 - dx) + ' ' + y2 + ' ' + x2 + ' ' + y2);
        svg.appendChild(p);
        var len = Math.ceil(p.getTotalLength());
        p.style.setProperty('--len', len);
        p.style.setProperty('--k', k);
        p._a = e[0]; p._b = e[1];
        return p;
      });
    }
    function focus(src) {
      map.classList.toggle('has-focus', !!src);
      nodes.forEach(function (n) { n.classList.remove('on', 'src'); });
      paths.forEach(function (p) { p.classList.remove('on'); });
      if (!src) return;
      var on = {}; on[src.dataset.node] = true;
      (src.dataset.links || '').split(' ').forEach(function (id) { if (id) on[id] = true; });
      // For work, also light the services and ideas; for services, light ideas reached through its work.
      if (col(src) === 's') {
        Object.keys(on).forEach(function (id) { if (id.charAt(0) === 'w') (byId[id].dataset.links || '').split(' ').forEach(function (x) { if (x.charAt(0) === 'a') on[x] = true; }); });
      }
      nodes.forEach(function (n) { if (on[n.dataset.node]) n.classList.add('on'); });
      src.classList.add('src');
      paths.forEach(function (p) {
        var A = p._a.dataset.node, B = p._b.dataset.node;
        if (on[A] && on[B] && (A === src.dataset.node || B === src.dataset.node || col(src) === 's')) p.classList.add('on');
      });
    }
    var touch = window.matchMedia('(hover: none)').matches;
    // Hover highlighting is for a mouse only. Touch browsers fire emulated mouse enter and leave events
    // around a tap in different orders, which would clear the highlight a tap just set.
    var mouse = function (e) { return e.pointerType === 'mouse'; };
    nodes.forEach(function (n) {
      n.addEventListener('pointerenter', function (e) { if (mouse(e)) focus(n); });
      n.addEventListener('focus', function () { focus(n); });
      // On touch, the first tap highlights and the second opens. Whether this node was already selected
      // is read when the finger lands: Android focuses a link before its click, which would otherwise
      // mark it selected and let the first tap navigate.
      if (touch) {
        n.addEventListener('pointerdown', function () { n._armed = n.classList.contains('src'); });
        n.addEventListener('click', function (e) { if (!n._armed) { e.preventDefault(); focus(n); } n._armed = false; });
      }
    });
    map.addEventListener('pointerleave', function (e) { if (mouse(e)) focus(null); });
    map.addEventListener('focusout', function (e) { if (!map.contains(e.relatedTarget)) focus(null); });
    var hint = map.previousElementSibling;
    if (touch && hint && hint.classList.contains('cmap-hint')) hint.textContent = 'Tap + to see what anything connects to. Tap the arrow to open it.';
    draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(draw, 120); });
    if ('IntersectionObserver' in window) {
      var mo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { map.classList.add('drawn'); mo.disconnect(); } }, { threshold: 0.25 });
      mo.observe(map);
    } else map.classList.add('drawn');
  });

  // Contact form: posts to the form endpoint (FormSubmit) and shows the result in place.
  var form = document.getElementById('cform');
  // Words typed into the home question box arrive here, already in the message field.
  var need = document.getElementById('cf-need');
  if (need && !need.value && window.URLSearchParams) {
    var said = new URLSearchParams(location.search).get('message');
    if (said) need.value = said.slice(0, 5000);
  }
  if (form && window.fetch) {
    var status = form.querySelector('.cf-status');
    var submit = form.querySelector('button[type="submit"]');
    var field = function (id) { return document.getElementById(id); };
    var checks = [
      ['cf-name', function (v) { return v.length > 0; }],
      ['cf-email', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }],
      ['cf-need', function (v) { return v.length >= 10; }],
    ];
    var valid = function (id, test) {
      var el = field(id), ok = test(el.value.trim());
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      field(id + '-err').hidden = ok;
      return ok;
    };
    checks.forEach(function (c) {
      field(c[0]).addEventListener('blur', function () { if (this.value.trim()) valid(c[0], c[1]); });
      field(c[0]).addEventListener('input', function () { if (this.getAttribute('aria-invalid') === 'true') valid(c[0], c[1]); });
    });
    var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var say = function (cls, html) { status.className = 'cf-status ' + cls; status.innerHTML = html; status.focus(); };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = checks.filter(function (c) { return !valid(c[0], c[1]); });
      if (bad.length) { field(bad[0][0]).focus(); return; }
      if (field('cf-hp').value) return; // a bot filled the hidden field
      var name = field('cf-name').value.trim(), email = field('cf-email').value.trim(), need = field('cf-need').value.trim();
      submit.disabled = true; submit.textContent = 'Sending…';
      say('', 'Sending your message…');
      var ctl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
      fetch(form.dataset.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: name, email: email, message: need,
          _subject: 'New enquiry for Callou Consulting from ' + name,
          _replyto: email, _template: 'table', _captcha: 'false', _honey: '',
        }),
        signal: ctl ? ctl.signal : undefined,
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; });
      }).then(function (res) {
        if (!res.ok || String(res.d.success) !== 'true') throw new Error(res.d.message || 'Request failed');
        form.classList.add('sent');
        say('ok', '<strong>Thanks, ' + esc(name.split(' ')[0]) + '. Your message is on its way.</strong>I read every note myself and will reply to ' + esc(email) + '. If it is urgent, <a href="' + esc(S.bookingUrl || '#') + '">book a call</a>.');
      }).catch(function () {
        var mail = 'mailto:' + (S.email || '') + '?subject=' + encodeURIComponent('New enquiry for Callou Consulting from ' + name) + '&body=' + encodeURIComponent(need + '\n\n' + name + '\n' + email);
        say('err', '<strong>That did not go through.</strong>Nothing was lost: your message is still in the form. Try again, <a href="' + mail + '">send it by email instead</a>, or <a href="' + esc(S.bookingUrl || '#') + '">book a call</a>.');
      }).then(function () {
        clearTimeout(timer);
        submit.disabled = false; submit.textContent = 'Send message';
      });
    });
  }

  // Get the app sheet
  var sheet = document.getElementById('app-sheet');
  if (sheet && typeof sheet.showModal === 'function') {
    $$('[data-open-app]').forEach(function (b) { b.addEventListener('click', function () { sheet.showModal(); }); });
    $$('[data-close-sheet]', sheet).forEach(function (b) { b.addEventListener('click', function () { sheet.close(); }); });
    sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.close(); });
  }
})();

// Footer credit preview and copy button
(function () {
  var prev = document.getElementById('fpreview');
  var btns = Array.prototype.slice.call(document.querySelectorAll('[data-preview]'));
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      if (prev) prev.dataset.mode = b.dataset.preview;
    });
  });
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var out = b.parentNode.querySelector('.copied');
      var done = function (msg) { if (out) out.textContent = msg; };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(function () { done('Copied'); }, function () { done(b.dataset.copy); });
      else done(b.dataset.copy);
    });
  });
})();
