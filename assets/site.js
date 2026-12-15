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

  // Scroll progress hairline where CSS scroll timelines are not supported
  var bar = document.querySelector('.progress');
  var scrollTL = window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()');
  // Header: transparent over the hero, glass once you scroll, tucked away while you read downwards.
  var head = document.querySelector('header.site');
  var lastY = scrollY, ticking = false;
  var onScroll = function () {
    var y = scrollY;
    if (bar && !scrollTL) {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty('--p', h > 0 ? Math.min(1, y / h) : 0);
    }
    if (head && !document.body.classList.contains('menu-open')) {
      head.classList.toggle('is-scrolled', y > 24);
      var down = y > lastY + 4, up = y < lastY - 4;
      if (down && y > 420) head.classList.add('is-hidden');
      else if (up || y < 120) head.classList.remove('is-hidden');
      if (head.contains(document.activeElement)) head.classList.remove('is-hidden');
    }
    lastY = y;
    ticking = false;
  };
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  if (head) head.addEventListener('focusin', function () { head.classList.remove('is-hidden'); });
  onScroll();

  // Gentle motion: the changing word and the counting numbers. With reduced motion they still run,
  // but the CSS turns the word's slide into a plain fade. Pointer effects and parallax stay off.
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
        setTimeout(function () { cur.classList.remove('out'); }, 800);
        opts[i].classList.add('on');
      }, 2600);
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

    var fine = !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine) {
      // Cards: a soft light follows the pointer.
      $$('[data-spot]').forEach(function (c) {
        c.addEventListener('pointermove', function (e) {
          var r = c.getBoundingClientRect();
          c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
          c.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
      });
      // Main buttons lean a little towards the pointer.
      $$('.btn-lg, .f-cta .btn, .nav-cta').forEach(function (b) {
        b.classList.add('mag');
        b.addEventListener('pointermove', function (e) {
          var r = b.getBoundingClientRect();
          var x = (e.clientX - r.left - r.width / 2) * 0.22, y = (e.clientY - r.top - r.height / 2) * 0.3;
          b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
        });
        b.addEventListener('pointerleave', function () { b.style.transform = ''; });
      });
    }

    // Gentle parallax on marked images: they drift a little slower than the page.
    var par = reduce ? [] : $$('[data-parallax]');
    if (par.length && 'IntersectionObserver' in window) {
      var live = [];
      var po = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var k = live.indexOf(e.target);
          if (e.isIntersecting && k < 0) live.push(e.target);
          if (!e.isIntersecting && k > -1) live.splice(k, 1);
        });
      });
      par.forEach(function (el) { el.style.transform = 'scale(1.12)'; po.observe(el); });
      var pt = false;
      var pupd = function () {
        live.forEach(function (el) {
          var r = el.parentNode.getBoundingClientRect();
          var k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
          el.style.transform = 'translateY(' + (k * -6).toFixed(2) + '%) scale(1.12)';
        });
        pt = false;
      };
      addEventListener('scroll', function () { if (!pt) { pt = true; requestAnimationFrame(pupd); } }, { passive: true });
    }
  }

  // Scroll-linked effects, driven here so they run in every browser (Safari and phones included):
  // the showreel grows into place, work cards recede as the next one slides over, and the footer
  // line lights up word by word. Only elements near the screen are measured on each frame.
  // With reduced motion only the word lighting runs: it is a change of opacity, not movement.
  {
    var reelEl = reduce ? null : document.querySelector('.reel-frame');
    var stackItems = reduce ? [] : $$('.stack-item');
    var wordLines = $$('[data-words]').map(function (el) { var w = $$('.w', el); w.forEach(function (x) { x.classList.add('dim'); }); return { el: el, w: w }; });
    var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var drive = function () {
      var vh = innerHeight;
      if (reelEl) {
        var r = reelEl.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) reelEl.style.setProperty('--sp', clamp((vh - r.top) / (vh * 0.55)).toFixed(3));
      }
      for (var k = 0; k < stackItems.length - 1; k++) {
        var card = stackItems[k].firstElementChild, a = stackItems[k].getBoundingClientRect();
        if (a.bottom < -200 || a.top > vh) continue;
        var next = stackItems[k + 1].getBoundingClientRect();
        card.style.setProperty('--rc', clamp((a.bottom - next.top) / a.height).toFixed(3));
      }
      wordLines.forEach(function (l) {
        var r = l.el.getBoundingClientRect();
        if (r.top > vh || r.bottom < 0) return;
        var p = clamp((vh * 0.92 - r.top) / (vh * 0.45)), n = l.w.length;
        l.w.forEach(function (x, i) { x.classList.toggle('dim', p < (i + 1) / (n + 1)); });
      });
      dTick = false;
    };
    var dTick = false;
    addEventListener('scroll', function () { if (!dTick) { dTick = true; requestAnimationFrame(drive); } }, { passive: true });
    addEventListener('resize', drive);
    drive();
  }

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
