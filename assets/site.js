// Callou Consulting · shared behaviour for every page. No libraries.
(function () {
  var S = window.SITE || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // Site settings
  if (S.bookingUrl) $$('[data-book]').forEach(function (a) { a.href = S.bookingUrl; });
  if (S.linkedinUrl) $$('[data-linkedin]').forEach(function (a) { a.href = S.linkedinUrl; a.hidden = false; });

  // Menu
  var btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  function setMenu(open) {
    if (!btn || !menu) return;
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

  // Reveal on scroll, and light up the thread's nodes as they pass
  var rv = $$('.rv'), ks = $$('.kicker');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }
  if ('IntersectionObserver' in window) {
    var ko = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('lit'); });
    }, { rootMargin: '0px 0px -40% 0px' });
    ks.forEach(function (k) { ko.observe(k); });
  }

  // Thread progress where CSS scroll timelines are not supported
  var fill = document.querySelector('.thread-fill');
  if (fill && !(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'))) {
    var ticking = false;
    var upd = function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      fill.style.setProperty('--p', h > 0 ? Math.max(0.04, Math.min(1, scrollY / h)) : 1);
      ticking = false;
    };
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd);
    upd();
  }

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
    nodes.forEach(function (n) {
      n.addEventListener('mouseenter', function () { focus(n); });
      n.addEventListener('focus', function () { focus(n); });
      if (touch) n.addEventListener('click', function (e) { if (!n.classList.contains('src')) { e.preventDefault(); focus(n); } });
    });
    map.addEventListener('mouseleave', function () { focus(null); });
    map.addEventListener('focusout', function (e) { if (!map.contains(e.relatedTarget)) focus(null); });
    var hint = map.nextElementSibling;
    if (touch && hint && hint.classList.contains('cmap-hint')) hint.textContent = 'Tap anything once to see what it connects to, and again to open it.';
    draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(draw, 120); });
    if ('IntersectionObserver' in window) {
      var mo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { map.classList.add('drawn'); mo.disconnect(); } }, { threshold: 0.25 });
      mo.observe(map);
    } else map.classList.add('drawn');
  });

  // Contact form: compose an email, nothing is sent or stored by the page
  var form = document.getElementById('cform');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (id) { return document.getElementById(id).value.trim(); };
    var name = v('cf-name');
    var subject = 'New enquiry for Callou Consulting' + (name ? ' from ' + name : '');
    var body = 'Name: ' + name + '\nEmail: ' + v('cf-email') + '\n\nWhat I need help with:\n' + v('cf-need');
    location.href = 'mailto:' + (S.email || '') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });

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
