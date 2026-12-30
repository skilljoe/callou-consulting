// Callou Consulting · shared behaviour for every page. No libraries.
(function () {
  var S = window.SITE || {};
  // One message body for whichever form service the site uses: Web3Forms when a key is set, otherwise FormSubmit.
  // fields are the visible answers; tools.js uses this too.
  S.formBody = function (fields, subject, replyTo) {
    var body = {}, k;
    for (k in fields) body[k] = fields[k];
    if (S.formKey) {
      body.access_key = S.formKey; body.subject = subject; body.from_name = 'joelcallou.com'; if (replyTo) body.replyto = replyTo;
    } else {
      body._subject = subject; body._replyto = replyTo; body._template = 'table'; body._captcha = 'false'; body._honey = '';
    }
    return JSON.stringify(body);
  };
  // Form feedback, shared with tools.js: one short shake for a field or message that needs attention, and the
  // honey tick that draws in above a sent note. site.css skips the movement with reduced motion.
  S.shake = function (els) {
    (els || []).forEach(function (el) {
      if (!el) return;
      el.classList.remove('is-shaking');
      void el.offsetWidth;
      el.classList.add('is-shaking');
      el.addEventListener('animationend', function () { el.classList.remove('is-shaking'); }, { once: true });
    });
  };
  S.doneMark = '<svg class="done-mark" viewBox="0 0 52 52" aria-hidden="true" focusable="false"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>';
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
        document.dispatchEvent(new CustomEvent('headline', { detail: i })); // home.js reshapes the threads to match
      }, +sw.dataset.swap || 3400);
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
            el.textContent = Math.round(end * ease).toLocaleString('en-CA');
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

  // Sends one message to the form service. Resolves when it is accepted, rejects when it is not or takes too long.
  S.send = function (fields, subject, replyTo) {
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 45000);
    return fetch(S.formEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: S.formBody(fields, subject, replyTo),
      signal: ctl ? ctl.signal : undefined,
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok || String(d.success) !== 'true') throw new Error(d.message || 'Request failed');
      });
    }).then(function () { clearTimeout(timer); }, function (e) { clearTimeout(timer); throw e; });
  };

  // The home question box. Sending emails the words to us, answers on the spot and asks where to reply.
  // Nothing leaves the page, and if a send fails the words are one tap away on the contact form.
  $$('[data-ask]').forEach(function (box) {
    var form = box.querySelector('.ask-form'), t = form.querySelector('textarea'), chat = box.querySelector('.ask-chat');
    var mail = box.querySelector('.ask-mail'), email = mail.querySelector('input'), status = box.querySelector('.ask-status');
    var replies = JSON.parse(box.dataset.replies), words = '';
    var pick = function (text) {
      var best = replies[replies.length - 1], most = 0;
      replies.forEach(function (r) {
        var n = r.words ? (text.match(new RegExp('\\b(' + r.words + ')', 'gi')) || []).length : 0;
        if (n > most) { most = n; best = r; }
      });
      return best;
    };
    var say = function (text) { status.textContent = text; };
    var failed = function () {
      status.textContent = 'That did not send. ';
      var a = document.createElement('a');
      a.href = box.dataset.contact + '?message=' + encodeURIComponent(words);
      a.textContent = 'Use the contact form';
      status.appendChild(a);
    };
    var empty = function () { box.classList.toggle('is-empty', !t.value.trim()); };
    var fit = function () { empty(); t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
    t.addEventListener('input', fit);
    $$('.ans', form).forEach(function (b) { b.addEventListener('click', function () { t.value = b.textContent; fit(); form.querySelector('.ask-go').focus(); }); });
    t.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.querySelector('.ask-go').click(); } });
    form.addEventListener('submit', function (e) {
      words = t.value.trim();
      if (!words) { e.preventDefault(); t.focus(); return; }
      if (!window.fetch || !S.formEndpoint) return; // very old browsers go to the contact form instead
      e.preventDefault();
      if (form.querySelector('.cf-hp input').value) return; // a bot filled the hidden field
      var r = pick(words), reply = chat.querySelector('.ask-reply'), link = reply.querySelector('a');
      chat.querySelector('.ask-said').textContent = words;
      reply.querySelector('p').textContent = r.reply;
      link.href = r.href; link.textContent = r.link;
      form.hidden = true; chat.hidden = false;
      reply.focus({ preventScroll: true });
      say('Sending to Joel…');
      S.send({ message: words, page: 'Home page question box' }, 'Website question: ' + words.replace(/\s+/g, ' ').slice(0, 70)).then(function () {
        if (!mail.dataset.used) say('Joel has your message.');
      }, function () { if (!mail.dataset.used) failed(); });
    });
    mail.addEventListener('submit', function (e) {
      e.preventDefault();
      var to = email.value.trim(), btn = mail.querySelector('button');
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to);
      email.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok) { say('Please add an email address we can reply to.'); S.shake([email]); email.focus(); return; }
      mail.dataset.used = '1'; btn.disabled = true;
      say('Sending…');
      S.send({ email: to, message: words, page: 'Home page question box' }, 'Reply requested by ' + to, to).then(function () {
        mail.hidden = true;
        say('Thanks. Joel will reply to ' + to + '.');
      }, function () { btn.disabled = false; failed(); });
    });
    empty();
  });

  // The hero atom. Three orbits sit 60 degrees apart around a nucleus of nineteen spheres (clay and slate,
  // honey in the middle), with an
  // inner orbit, two dotted shells and a few faint motes. Each orbit is a circle tilted in 3D and
  // drawn in short pieces, each in its own colour: a piece shades from faint, thin ink at the back to
  // its full, thicker colour at the front, so the depth reads smoothly. Electrons leave a tapering trail and pass behind and in
  // front of the nucleus. The orbits turn and gently rock, the nucleus turns on its own axis, and
  // everything rests while it is off screen or the tab is hidden. With reduced motion it still turns,
  // at half speed, because it is the site's one signature motion.
  $$('[data-atom]').forEach(function (svg) {
    var NS = 'http://www.w3.org/2000/svg', CX = 200, CY = 160, D2R = Math.PI / 180, SEG = 96;
    var INK = [58, 56, 52];
    var el = function (tag, attrs, parent) {
      var n = document.createElementNS(NS, tag);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(n);
      return n;
    };
    var f = function (v) { return v.toFixed(2); };
    var mix = function (hue, t) { return 'rgb(' + INK.map(function (c, i) { return Math.round(c + (hue[i] - c) * t); }).join(',') + ')'; };
    svg.textContent = '';
    svg.classList.add('is-live');
    var defs = el('defs', {}, svg);
    var grad = function (id, stops, at) {
      var g = el('radialGradient', at || { id: id, cx: '34%', cy: '30%', r: '72%' }, defs);
      g.setAttribute('id', id);
      stops.forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, g); });
    };
    grad('atom-p', [['0', '#fdf0e4'], ['.18', '#e9a98a'], ['.55', '#b4583c'], ['1', '#5f2415']]);
    grad('atom-n', [['0', '#ffffff'], ['.2', '#e3e8ef'], ['.6', '#93a1b8'], ['1', '#3c4860']]);
    grad('atom-h', [['0', '#fbf1db'], ['.18', '#e6c17f'], ['.55', '#a8742a'], ['1', '#5e3f10']]);
    // Each orbit has its own colour: honey, teal, indigo and, inside, clay.
    var HUES = [[154, 104, 30], [36, 118, 122], [78, 92, 160], [176, 86, 60]];
    HUES.forEach(function (h, k) { grad('atom-g' + k, [['0', mix(h, 1), '.45'], ['.45', mix(h, 1), '.12'], ['1', mix(h, 1), '0']], {}); });
    grad('atom-halo', [['0', '#f3dfb6', '.75'], ['.5', '#f3dfb6', '.25'], ['1', '#f3dfb6', '0']], {});
    grad('atom-halo2', [['0', '#cfe3e1', '.0'], ['.55', '#cfe3e1', '.45'], ['1', '#dfe3f1', '0']], {});

    el('circle', { cx: CX, cy: CY, r: 140, fill: 'url(#atom-halo2)' }, svg);
    var halo = el('circle', { cx: CX, cy: CY, r: 70, fill: 'url(#atom-halo)' }, svg);
    var shells = [el('circle', { class: 'shell', cx: CX, cy: CY, r: 150 }, svg), el('circle', { class: 'shell shell-2', cx: CX, cy: CY, r: 166 }, svg)];
    var back = el('g', {}, svg), core = el('g', {}, svg), front = el('g', {}, svg);

    // Faint motes scattered on a sphere around the atom, for depth.
    var motes = [];
    for (var m = 0; m < 16; m++) {
      var my = 1 - (m + 0.5) / 8, mr = Math.sqrt(1 - my * my), mt = m * 2.39996, rad = 108 + (m * 37 % 50);
      motes.push({ x: Math.cos(mt) * mr * rad, y: my * rad * 0.8, z: Math.sin(mt) * mr * rad, c: el('circle', { class: 'mote' }, back), side: -1 });
    }

    // Orbits: radius, tilt (90 is edge on), starting turn, and the speed of their electrons.
    var orbits = [
      { r: 132, tilt: 72, turn: 0, speed: 0.55, electrons: [0] },
      { r: 132, tilt: 72, turn: 60, speed: 0.47, electrons: [2.1] },
      { r: 132, tilt: 72, turn: 120, speed: 0.51, electrons: [4.2] },
      { r: 76, tilt: 58, turn: 30, speed: 0.9, electrons: [0.6, 0.6 + Math.PI], inner: true },
    ];
    orbits.forEach(function (o, oi) {
      o.phase = oi * 1.7; o.hue = HUES[oi];
      o.segs = [];
      for (var k = 0; k < SEG; k++) o.segs.push({ p: el('path', { class: 'orb' }, back), side: -1 });
      o.es = o.electrons.map(function (t0) {
        var g = el('g', {}, front), trail = [];
        for (var k = 0; k < 16; k++) trail.push(el('circle', { class: 'e-trail' }, g));
        trail.forEach(function (c) { c.setAttribute('fill', mix(HUES[oi], 1)); });
        return { t0: t0, g: g, trail: trail.reverse(), glow: el('circle', { fill: 'url(#atom-g' + oi + ')' }, g), dot: el('circle', { fill: mix(HUES[oi], 0.85) }, g), shine: el('circle', { class: 'e-shine' }, g), side: 1 };
      });
    });

    // Nucleus: one sphere in the middle and eighteen around it, honey and stone in turn.
    var GR = Math.PI * (3 - Math.sqrt(5)), nucleons = [{ x: 0, y: 0, z: 0, h: true }];
    for (var i = 0; i < 18; i++) {
      var y = 1 - (i + 0.5) / 9, rr = Math.sqrt(1 - y * y), th = GR * i, R = 14.5;
      nucleons.push({ x: Math.cos(th) * rr * R, y: y * R, z: Math.sin(th) * rr * R, p: i % 2 === 1 });
    }
    nucleons.forEach(function (n) { n.c = el('circle', { fill: n.h ? 'url(#atom-h)' : n.p ? 'url(#atom-p)' : 'url(#atom-n)' }, core); });

    // Moves a node to the back or front layer when it crosses the nucleus plane.
    var place = function (o, z, node) { var side = z >= 0 ? 1 : -1; if (side !== o.side) { (side > 0 ? front : back).appendChild(node); o.side = side; } };

    function draw(time) {
      var s = time / 1000, spin = s * 0.12; // one turn of the orbits about every 52 seconds
      orbits.forEach(function (o) {
        var turn = o.turn * D2R + (o.inner ? -spin * 1.6 : spin);
        var tilt = (o.tilt + Math.sin(s * 0.16 + o.phase) * 7) * D2R;
        var ci = Math.cos(tilt), si = Math.sin(tilt), cp = Math.cos(turn), sp = Math.sin(turn);
        var at = function (t) {
          var x = o.r * Math.cos(t), y = o.r * Math.sin(t) * ci;
          return { x: CX + x * cp - y * sp, y: CY + x * sp + y * cp, z: Math.sin(t) * si }; // z from -1 (far) to 1 (near)
        };
        var prev = at(0);
        o.segs.forEach(function (sg, k) {
          var next = at((k + 1) / SEG * 2 * Math.PI), z = (prev.z + next.z) / 2, d = (z + 1) / 2;
          sg.p.setAttribute('d', 'M' + f(prev.x) + ' ' + f(prev.y) + 'L' + f(next.x) + ' ' + f(next.y));
          sg.p.setAttribute('stroke', mix(o.hue, Math.pow(d, 1.2)));
          sg.p.setAttribute('stroke-opacity', f((o.inner ? 0.06 : 0.09) + Math.pow(d, 1.6) * (o.inner ? 0.5 : 0.7)));
          sg.p.setAttribute('stroke-width', f(0.7 + d * (o.inner ? 0.7 : 1.1)));
          place(sg, z, sg.p);
          prev = next;
        });
        o.es.forEach(function (e) {
          var t = e.t0 + s * o.speed, p = at(t), sc = 1 + p.z * 0.3;
          place(e, p.z, e.g);
          e.g.setAttribute('opacity', f(0.5 + (p.z + 1) * 0.25));
          e.dot.setAttribute('cx', f(p.x)); e.dot.setAttribute('cy', f(p.y)); e.dot.setAttribute('r', f(4.4 * sc));
          e.shine.setAttribute('cx', f(p.x - 1.1 * sc)); e.shine.setAttribute('cy', f(p.y - 1.1 * sc)); e.shine.setAttribute('r', f(1.2 * sc));
          e.glow.setAttribute('cx', f(p.x)); e.glow.setAttribute('cy', f(p.y)); e.glow.setAttribute('r', f(19 * sc));
          e.trail.forEach(function (c, k) {
            var q = at(t - (k + 1) * 0.034 * (o.inner ? 1.3 : 1)), u = 1 - (k + 1) / (e.trail.length + 1);
            c.setAttribute('cx', f(q.x)); c.setAttribute('cy', f(q.y));
            c.setAttribute('r', f(3.6 * sc * (0.25 + u * 0.75)));
            c.setAttribute('opacity', f(0.5 * u * u));
          });
        });
      });
      // The nucleus turns about a tilted axis; spheres are drawn back to front so near ones overlap far ones.
      var ay = s * 0.35, ax = 0.45 + Math.sin(s * 0.2) * 0.12;
      var cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      nucleons.forEach(function (n) {
        var x = n.x * cy + n.z * sy, z = -n.x * sy + n.z * cy;
        n.sx = CX + x; n.sy = CY + n.y * cx - z * sx; n.sz = n.y * sx + z * cx;
      });
      nucleons.slice().sort(function (p, q) { return p.sz - q.sz; }).forEach(function (n) {
        n.c.setAttribute('cx', f(n.sx)); n.c.setAttribute('cy', f(n.sy)); n.c.setAttribute('r', f(8.4 * (1 + n.sz / 70)));
        core.appendChild(n.c);
      });
      // Motes drift with the slow turn; the halo breathes; the shells' dots creep round in opposite directions.
      var mc = Math.cos(spin * 0.6), ms = Math.sin(spin * 0.6);
      motes.forEach(function (mo) {
        var x = mo.x * mc + mo.z * ms, z = -mo.x * ms + mo.z * mc, d = (z / 160 + 1) / 2;
        mo.c.setAttribute('cx', f(CX + x)); mo.c.setAttribute('cy', f(CY + mo.y)); mo.c.setAttribute('r', f(0.6 + d * 1.3));
        mo.c.setAttribute('opacity', f(0.12 + d * 0.35));
        place(mo, z, mo.c);
      });
      halo.setAttribute('r', f(70 + Math.sin(s * 0.9) * 5));
      shells[0].setAttribute('transform', 'rotate(' + f(s * 3) + ' ' + CX + ' ' + CY + ')');
      shells[1].setAttribute('transform', 'rotate(' + f(-s * 2) + ' ' + CX + ' ' + CY + ')');
    }

    var start = performance.now() - 4000, raf = 0, visible = true, pausedAt = 0;
    // With Reduce Motion on it still turns, at half speed (Joey's call, Dec 21 2026: everyone should see it move).
    var rate = reduce ? 0.5 : 1;
    function loop(now) { draw(4000 + (now - start - 4000) * rate); raf = requestAnimationFrame(loop); }
    function run() {
      if (raf || !visible || document.hidden) return;
      if (pausedAt) { start += performance.now() - pausedAt; pausedAt = 0; }
      raf = requestAnimationFrame(loop);
    }
    function rest() { if (raf) { cancelAnimationFrame(raf); raf = 0; pausedAt = performance.now(); } }
    draw(4000);
    requestAnimationFrame(function () { svg.classList.add('on'); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) run(); else rest(); }).observe(svg);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) rest(); else run(); });
    run();
  });

  // Problem selector (tabs)
  var tabs = $$('.sel-tabs [role="tab"]');
  // On a phone the tabs are a row of cards: swiping to one picks it, and the dots and arrows follow.
  var strip = document.querySelector('.sel-tabs'), nav = document.querySelector('.sel-nav');
  var slides = function () { return strip.scrollWidth > strip.clientWidth + 4; };
  var spot = function (t) { return Math.min(t.offsetLeft - tabs[0].offsetLeft, strip.scrollWidth - strip.clientWidth); };
  function select(t, focus, stay) {
    if (nav) {
      $$('.sel-dots i', nav).forEach(function (d, i) { d.classList.toggle('on', tabs[i] === t); });
      $$('[data-step]', nav).forEach(function (b) { b.disabled = !tabs[tabs.indexOf(t) + (+b.dataset.step)]; });
    }
    if (!stay && slides()) strip.scrollTo({ left: spot(t), behavior: reduce ? 'auto' : 'smooth' });
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus({ preventScroll: slides() });
  }
  if (strip && nav && tabs.length) {
    var current = function () { return tabs.filter(function (x) { return x.getAttribute('aria-selected') === 'true'; })[0]; };
    var settle;
    strip.addEventListener('scroll', function () {
      clearTimeout(settle);
      settle = setTimeout(function () {
        if (!slides()) return;
        var near = tabs.reduce(function (a, b) { return Math.abs(spot(b) - strip.scrollLeft) < Math.abs(spot(a) - strip.scrollLeft) ? b : a; });
        if (near !== current()) select(near, false, true);
      }, 120);
    }, { passive: true });
    $$('[data-step]', nav).forEach(function (b) { b.addEventListener('click', function () { var n = tabs[tabs.indexOf(current()) + (+b.dataset.step)]; if (n) select(n); }); });
    nav.querySelector('[data-step="-1"]').disabled = true;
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

  // Contact form: posts to the form service (see S.formBody) and shows the result in place.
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
      if (bad.length) { S.shake(bad.map(function (c) { return field(c[0]); })); field(bad[0][0]).focus(); return; }
      if (field('cf-hp').value) return; // a bot filled the hidden field
      var name = field('cf-name').value.trim(), email = field('cf-email').value.trim(), need = field('cf-need').value.trim();
      submit.disabled = true; submit.textContent = 'Sending…'; submit.classList.add('is-sending');
      say('', 'Sending your message…');
      var ctl = window.AbortController ? new AbortController() : null;
      // The form service can take up to a minute to answer, so wait for it and tell the visitor why.
      var timedOut = false;
      var wait = setTimeout(function () { status.innerHTML = 'Still sending. Please keep this page open.'; }, 8000);
      var timer = setTimeout(function () { timedOut = true; if (ctl) ctl.abort(); }, 45000);
      fetch(form.dataset.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: S.formBody({ name: name, email: email, message: need }, 'New enquiry for Callou Consulting from ' + name, email),
        signal: ctl ? ctl.signal : undefined,
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; });
      }).then(function (res) {
        if (!res.ok || String(res.d.success) !== 'true') throw new Error(res.d.message || 'Request failed');
        form.classList.add('sent');
        say('ok', S.doneMark + '<strong>Thanks, ' + esc(name.split(' ')[0]) + '. Your message is on its way.</strong>I read every note myself and will reply to ' + esc(email) + '. If it is urgent, <a href="' + esc(S.bookingUrl || '#') + '">book a call</a>.');
      }).catch(function () {
        var mail = 'mailto:' + (S.email || '') + '?subject=' + encodeURIComponent('New enquiry for Callou Consulting from ' + name) + '&body=' + encodeURIComponent(need + '\n\n' + name + '\n' + email);
        say('err', timedOut
          ? '<strong>This is taking longer than it should.</strong>Your message may still arrive, and it is still in the form. To be sure it reaches us, <a href="' + mail + '">send it by email instead</a>, or <a href="' + esc(S.bookingUrl || '#') + '">book a call</a>.'
          : '<strong>That did not go through.</strong>Nothing was lost: your message is still in the form. Try again, <a href="' + mail + '">send it by email instead</a>, or <a href="' + esc(S.bookingUrl || '#') + '">book a call</a>.');
        S.shake([status]);
      }).then(function () {
        clearTimeout(timer); clearTimeout(wait);
        submit.disabled = false; submit.textContent = 'Send message'; submit.classList.remove('is-sending');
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
