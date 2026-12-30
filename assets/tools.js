// Callou Consulting · free tools. Runs every [data-tool] block on the page. No libraries.
// The questions are plain form controls in the HTML. This script steps through them one at a time,
// works out the result in the browser, and only sends anything if the visitor asks for a follow-up.
(function () {
  var S = window.SITE || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (n) { return n >= 100 ? Math.round(n).toLocaleString('en-CA') : String(Math.round(n * 10) / 10); };
  var plural = function (n, one, many) { return fmt(n) + ' ' + (Math.round(n * 10) / 10 === 1 ? one : many); };

  function countUp(el, to, suffix) {
    if (reduce || !window.requestAnimationFrame) { el.textContent = fmt(to) + (suffix || ''); return; }
    var t0 = null, dur = 900;
    (function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(to * e) + (suffix || '');
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  $$('[data-tool]').forEach(function (root) {
    var data;
    try { data = JSON.parse(root.querySelector('.tool-data').textContent); } catch (e) { return; }
    var body = root.querySelector('.tool-body');
    var out = root.querySelector('.tool-result');
    var cap = root.querySelector('.tool-cap');
    var summary = '', noun = data.noun || 'result';
    root.classList.add('is-live');

    function showCapture(on) {
      cap.hidden = !on;
      if (on) setSelf();
    }
    function setSelf() {
      var self = cap.querySelector('[data-self]');
      if (!self) return; // the policy draft is too long for an email link; it has Copy and Word instead
      var email = cap.querySelector('input[type="email"]').value.trim();
      self.href = 'mailto:' + encodeURIComponent(email).replace(/%40/g, '@') + '?subject=' + encodeURIComponent('My ' + data.name + ' result') +
        '&body=' + encodeURIComponent(summary + '\n\nRun it again: ' + location.href.split('#')[0]);
    }

    // ---------- Checks: one question at a time ----------
    if (data.kind === 'check') {
      var items = $$('.tq', body), n = items.length, idx = 0, pointer = false, timer;
      var back = body.querySelector('[data-back]'), done = body.querySelector('[data-done]');
      var ptext = body.querySelector('.tp-text'), pbar = body.querySelector('.tp-bar span');
      var val = function (i) { var r = items[i].querySelector('input:checked'); return r ? +r.value : null; };
      var answered = function () { return items.filter(function (_, i) { return val(i) !== null; }).length; };

      body.classList.add('stepper');
      function go(i, focus) {
        idx = Math.max(0, Math.min(n - 1, i));
        items.forEach(function (li, j) { li.classList.toggle('on', j === idx); li.hidden = j !== idx; });
        back.hidden = idx === 0;
        done.textContent = idx === n - 1 ? 'See my result' : 'Next';
        done.disabled = val(idx) === null;
        ptext.textContent = 'Question ' + (idx + 1) + ' of ' + n;
        pbar.style.transform = 'scaleX(' + (answered() / n) + ')';
        if (focus) { var lg = items[idx].querySelector('legend'); lg.setAttribute('tabindex', '-1'); lg.focus({ preventScroll: true }); }
      }
      body.addEventListener('pointerdown', function () { pointer = true; });
      body.addEventListener('keydown', function () { pointer = false; });
      body.addEventListener('change', function () {
        done.disabled = false;
        pbar.style.transform = 'scaleX(' + (answered() / n) + ')';
        // A tap or click moves on by itself. Keyboard users move on with Next, so arrowing through
        // the options never skips a question.
        if (pointer) {
          clearTimeout(timer);
          timer = setTimeout(function () { if (idx < n - 1) go(idx + 1, true); else finish(); }, reduce ? 150 : 320);
        }
      });
      back.addEventListener('click', function () { clearTimeout(timer); go(idx - 1, true); });
      body.addEventListener('submit', function (e) {
        e.preventDefault();
        if (val(idx) === null) return;
        if (idx < n - 1) go(idx + 1, true); else finish();
      });

      function finish() {
        var first = items.findIndex(function (_, i) { return val(i) === null; });
        if (first > -1) { go(first, true); return; }
        var max = 0, sum = 0;
        data.answers.forEach(function (a) { max = Math.max(max, a[1]); });
        var scored = items.map(function (_, i) { var v = val(i); sum += v; return { i: i, v: v }; });
        var score = Math.round((sum / (max * n)) * 100);
        var band = data.bands.filter(function (b) { return score >= b[0]; })[0] || data.bands[data.bands.length - 1];
        var weak = scored.filter(function (q) { return q.v < max; }).sort(function (a, b) { return a.v - b.v || a.i - b.i; }).slice(0, 3);
        var label = function (v) { return data.answers.filter(function (a) { return a[1] === v; })[0][0]; };

        summary = data.name + ': ' + score + ' out of 100, ' + band[1] + '.\n' + band[2] + '\n\n' +
          (weak.length ? 'Where to start:\n' + weak.map(function (q, k) { return (k + 1) + '. ' + data.questions[q.i][0] + ' (' + label(q.v) + ')\n   ' + data.questions[q.i][1]; }).join('\n') + '\n\n' : '') +
          'All answers:\n' + scored.map(function (q) { return '- ' + data.questions[q.i][0] + ' ' + label(q.v); }).join('\n');

        out.innerHTML =
          '<div class="res-top"><p class="res-k">Your result</p>' +
          '<p class="res-score"><span class="res-num">0</span><span class="res-of">/ 100</span></p>' +
          '<h4 class="res-band">' + esc(band[1]) + '</h4><p class="res-text">' + esc(band[2]) + '</p>' +
          '<div class="res-meter" aria-hidden="true"><span style="--v:' + (score / 100) + '"></span></div></div>' +
          (weak.length
            ? '<div class="res-fixes-wrap"><p class="res-k">Where we would start</p><ol class="res-fixes">' + weak.map(function (q) {
              return '<li><p class="rf-q">' + esc(data.questions[q.i][0]) + ' <span class="rf-a">You said ' + esc(label(q.v).toLowerCase()) + '</span></p><p class="rf-fix">' + esc(data.questions[q.i][1]) + '</p></li>';
            }).join('') + '</ol></div>'
            : '<div class="res-fixes-wrap"><p class="res-k">Where we would start</p><p class="res-text">You answered yes across the board. The next step is checking the details with someone outside the business, because the gaps that are hardest to see are the ones you live with every day.</p></div>') +
          '<p class="res-again"><button type="button" class="btn btn-line on-panel btn-sm" data-again>Start over</button></p>';
        body.hidden = true;
        root.classList.add('has-result');
        countUp(out.querySelector('.res-num'), score);
        requestAnimationFrame(function () { out.querySelector('.res-meter span').classList.add('in'); });
        out.querySelector('[data-again]').addEventListener('click', function () {
          items.forEach(function (li) { $$('input', li).forEach(function (r) { r.checked = false; }); });
          out.innerHTML = ''; body.hidden = false; root.classList.remove('has-result'); showCapture(false); go(0, true);
        });
        showCapture(true);
        out.focus({ preventScroll: true });
        out.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
      go(0, false);
    }

    // ---------- Hours back: live as you type ----------
    if (data.kind === 'hours') {
      var rows = $$('.hr', body), t, live = root.querySelector('.tool-live');
      var num = function (el, cap2) { var v = parseFloat(el.value); return isFinite(v) && v > 0 ? Math.min(v, cap2) : 0; };
      function calc() {
        var list = rows.map(function (li, i) {
          var ins = $$('input', li);
          var mins = num(ins[0], 600), freq = num(ins[1], 500), ppl = ins[2].value === '' ? 1 : num(ins[2], 200);
          return { i: i, week: (mins * freq * ppl) / 60 };
        });
        var week = list.reduce(function (a, r) { return a + r.week; }, 0);
        if (!week) { live.textContent = ''; out.innerHTML = ''; root.classList.remove('has-result'); showCapture(false); summary = ''; return; }
        var year = week * 48, weeks = year / 40;
        var top = list.filter(function (r) { return r.week > 0; }).sort(function (a, b) { return b.week - a.week; }).slice(0, 3);
        summary = data.name + ': about ' + plural(week, 'hour', 'hours') + ' a week, ' + plural(year, 'hour', 'hours') + ' a year (48 working weeks), or ' + plural(weeks, 'full working week', 'full working weeks') + ' of 40 hours.\n\nBiggest tasks:\n' +
          top.map(function (r, k) { return (k + 1) + '. ' + data.tasks[r.i][0] + ': ' + plural(r.week * 48, 'hour', 'hours') + ' a year. ' + data.tasks[r.i][1]; }).join('\n') +
          '\n\nAll tasks:\n' + list.filter(function (r) { return r.week > 0; }).map(function (r) {
            var ins = $$('input', rows[r.i]);
            return '- ' + data.tasks[r.i][0] + ': ' + (ins[0].value || 0) + ' min x ' + (ins[1].value || 0) + ' a week x ' + (ins[2].value || 1) + ' people';
          }).join('\n');
        var fresh = !root.classList.contains('has-result');
        out.innerHTML =
          '<div class="res-top"><p class="res-k">Your estimate</p>' +
          '<p class="res-score"><span class="res-num">' + fmt(year) + '</span><span class="res-of">hours a year</span></p>' +
          '<p class="res-text">That is about <strong>' + plural(week, 'hour', 'hours') + ' a week</strong>, or <strong>' + plural(weeks, 'full working week', 'full working weeks') + '</strong> of 40 hours each year, spent on work a system could do or help with.</p></div>' +
          '<div class="res-fixes-wrap"><p class="res-k">Best fit for automation</p><ol class="res-fixes">' + top.map(function (r) {
            return '<li><p class="rf-q">' + esc(data.tasks[r.i][0]) + ' <span class="rf-a">' + esc(plural(r.week * 48, 'hour', 'hours')) + ' a year</span></p><p class="rf-fix">' + esc(data.tasks[r.i][1]) + '</p></li>';
          }).join('') + '</ol>' +
          '<p class="res-note">Not every hour can be handed to a system, and some should not be. The estimate is only as good as the numbers you put in, but it shows where to look first.</p></div>';
        live.textContent = 'Estimate updated: about ' + plural(year, 'hour', 'hours') + ' a year.';
        root.classList.add('has-result');
        if (fresh) countUp(out.querySelector('.res-num'), year);
        showCapture(true);
      }
      body.addEventListener('input', function () { clearTimeout(t); t = setTimeout(calc, 250); });
      body.addEventListener('submit', function (e) { e.preventDefault(); calc(); });
    }

    // ---------- AI policy: six answers become a first draft ----------
    if (data.kind === 'policy') {
      var picked = function (list, name) {
        var on = $$('input[name$="-' + name + '"]:checked', body).map(function (i) { return i.value; });
        return list.filter(function (x) { return on.indexOf(x[0]) > -1; });
      };
      var pick = function (name) { return body.querySelector('input[name$="-' + name + '"]:checked').value; };
      var low = function (t) { return t.charAt(0).toLowerCase() + t.slice(1); };
      var month = function (d) { return d.toLocaleDateString('en-CA', { month: 'long', year: 'numeric' }); };

      // Returns [heading, [paragraphs], [bullets], [closing paragraphs]] for each part of the policy.
      var write = function () {
        var org = body.querySelector('[name="orgname"]').value.trim() || '[Organization name]';
        var owner = body.querySelector('[name="owner"]').value.trim() || 'Executive director';
        owner = 'the ' + low(owner.replace(/^the\s+/i, ''));
        var Owner = owner.charAt(0).toUpperCase() + owner.slice(1);
        var uses = picked(data.uses, 'uses'), holds = picked(data.holds, 'holds');
        var has = function (list, id) { return list.some(function (x) { return x[0] === id; }); };
        var open = pick('tools') === 'open', every = pick('review');
        var next = new Date(); next.setDate(1); next.setMonth(next.getMonth() + (every === 'year' ? 12 : 6));
        var checks = uses.filter(function (u) { return u[3] && u[0] !== 'match' && u[0] !== 'public'; }).map(function (u) { return u[3]; });
        var decide = uses.filter(function (u) { return u[0] === 'match'; }).map(function (u) { return u[3]; });
        var tell = uses.filter(function (u) { return u[0] === 'public'; }).map(function (u) { return u[3]; });
        var secret = holds.map(function (h) { return h[2]; });
        if (!has(holds, 'names')) secret.unshift('Anything that identifies a person we serve');
        secret.push('Passwords, contracts and anything we have promised to keep confidential');
        return { org: org, parts: [
          ['Why we have this policy', ['We use AI to save time on routine work, so our people can spend more of it with the people we serve. This policy says how we use it, what never goes into it, and who decides.', 'It covers staff, volunteers, board members and contractors.'], [], []],
          ['What we use AI for', uses.length ? ['We use AI for:'] : ['We have not approved any uses yet.'], uses.map(function (u) { return u[2]; }), ['Anything not listed here needs a yes from ' + owner + ' first.']],
          ['What a person always decides', ['AI does not decide who is eligible, who gets a service, how risk is assessed, or anything else that changes what happens to a person. A member of our team makes those decisions and can explain them.'].concat(decide), [], []],
          ['What stays out of AI tools', ['Unless ' + owner + ' has approved a tool for that exact purpose, we do not enter:'], secret, has(holds, 'youth') ? ['Information about children and youth gets extra care. When in doubt, leave it out and ask.'] : []],
          ['Which tools we use', [Owner + ' keeps a list of approved AI tools. Before a tool is added, ' + owner + ' checks where the information is stored, who can see it, whether the provider trains its models on it, and how we can have it deleted.', open ? 'People may use other AI tools, but only with information that is already public or could not identify anyone.' : 'People do not use other AI tools for our work, including free or personal accounts.'], [], []],
          ['How we check the work', ['AI can be wrong and sound sure. Whoever uses it reads the result, checks names, numbers and facts against the source, and owns what goes out.'].concat(checks), [], []],
          ['How we are open about it', ['If someone asks whether we used AI, we tell them. If AI played a part in something that matters to a person we serve, we tell them without being asked.'].concat(tell), [], []],
          ['When something goes wrong', ['If private information goes into a tool it should not, or AI causes a mistake, tell ' + owner + ' the same day. Nobody gets in trouble for speaking up.', Owner + ' writes down what happened, works to limit the harm, and tells the people affected and any regulator or funder where the law or our agreements call for it.'], [], []],
          ['Who looks after this policy', [Owner + ' answers questions, keeps the tool list and makes sure new people read this policy. We review it every ' + every + '. The next review is ' + month(next) + '.'], [], []],
        ] };
      };
      var asText = function (d) {
        return d.org + ': AI use policy\nDraft, ' + month(new Date()) + '\n\n' + d.parts.map(function (p) {
          return p[0].toUpperCase() + '\n' + p[1].concat(p[2].map(function (b) { return '- ' + b; }), p[3]).join('\n');
        }).join('\n\n');
      };
      var asHtml = function (d, h) {
        var para = function (t) { return '<p>' + esc(t) + '</p>'; };
        return d.parts.map(function (p) {
          return '<' + h + '>' + esc(p[0]) + '</' + h + '>' + p[1].map(para).join('') +
            (p[2].length ? '<ul>' + p[2].map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' : '') + p[3].map(para).join('');
        }).join('');
      };
      body.addEventListener('submit', function (e) {
        e.preventDefault();
        var d = write(), title = d.org + ': AI use policy';
        summary = asText(d);
        out.innerHTML = '<div class="pol-doc"><h3 class="pol-title">' + esc(title) + '</h3><p class="pol-date">Draft, ' + esc(month(new Date())) + '</p>' + asHtml(d, 'h4') + '</div>' +
          '<div class="cap-row pol-acts"><button type="button" class="btn btn-primary btn-sm" data-copy>Copy the draft</button><button type="button" class="btn btn-line on-panel btn-sm" data-word>Open in Word</button><button type="button" class="btn btn-line on-panel btn-sm" data-again>Change my answers</button></div>' +
          '<p class="res-note">A starting point, not legal advice. If you hold health, child welfare or immigration records, have a lawyer or privacy officer read it before your board adopts it.</p>';
        body.hidden = true;
        root.classList.add('has-result');
        var live = root.querySelector('.tool-live');
        out.querySelector('[data-copy]').addEventListener('click', function () {
          var btn = this, ok = function () { btn.textContent = 'Copied'; live.textContent = 'Draft copied.'; setTimeout(function () { btn.textContent = 'Copy the draft'; }, 2500); };
          var select = function () { // no clipboard access: select the text so the visitor can copy it
            var r = document.createRange(); r.selectNodeContents(out.querySelector('.pol-doc'));
            var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
            live.textContent = 'The draft is selected. Copy it from here.'; btn.textContent = 'Selected, now copy';
          };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(summary).then(ok, select); else select();
        });
        out.querySelector('[data-word]').addEventListener('click', function () {
          var doc = '<html><head><meta charset="utf-8"><title>' + esc(title) + '</title></head><body style="font-family:Calibri,Arial,sans-serif"><h1>' + esc(title) + '</h1><p>Draft, ' + esc(month(new Date())) + '</p>' + asHtml(d, 'h2') + '</body></html>';
          var a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob(['\ufeff' + doc], { type: 'application/msword' }));
          a.download = 'ai-use-policy-draft.doc';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 10000);
        });
        out.querySelector('[data-again]').addEventListener('click', function () {
          out.innerHTML = ''; body.hidden = false; root.classList.remove('has-result'); showCapture(false);
          var lg = body.querySelector('.pol-label'); lg.setAttribute('tabindex', '-1'); lg.focus({ preventScroll: true });
          root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        });
        showCapture(true);
        out.focus({ preventScroll: true });
        out.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    }

    // ---------- Follow-up form ----------
    var f = function (sel) { return cap.querySelector(sel); };
    var nameIn = f('input[name="name"]'), emailIn = f('input[type="email"]'), orgIn = f('input[name="org"]');
    var submit = f('button[type="submit"]'), status = f('.cf-status');
    var checks = [
      [nameIn, function (v) { return v.length > 0; }],
      [emailIn, function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }],
    ];
    var valid = function (c) {
      var ok = c[1](c[0].value.trim());
      c[0].setAttribute('aria-invalid', ok ? 'false' : 'true');
      document.getElementById(c[0].id + '-err').hidden = ok;
      return ok;
    };
    checks.forEach(function (c) {
      c[0].addEventListener('blur', function () { if (this.value.trim()) valid(c); });
      c[0].addEventListener('input', function () { if (this.getAttribute('aria-invalid') === 'true') valid(c); });
    });
    emailIn.addEventListener('input', setSelf);
    var say = function (cls, html) { status.className = 'cf-status ' + cls; status.innerHTML = html; status.focus(); };
    cap.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = checks.filter(function (c) { return !valid(c); });
      if (bad.length) { if (S.shake) S.shake(bad.map(function (c) { return c[0]; })); bad[0][0].focus(); return; }
      if (f('.cf-hp input').value) return; // a bot filled the hidden field
      if (!window.fetch || !S.formEndpoint || !S.formBody) return;
      var name = nameIn.value.trim(), email = emailIn.value.trim(), org = orgIn.value.trim();
      submit.disabled = true; submit.textContent = 'Sending…'; submit.classList.add('is-sending');
      say('', 'Sending your ' + noun + '…');
      var ctl = window.AbortController ? new AbortController() : null;
      // The form service can take up to a minute to answer, so wait for it and tell the visitor why.
      var timedOut = false;
      var wait2 = setTimeout(function () { status.innerHTML = 'Still sending. Please keep this page open.'; }, 8000);
      var timer2 = setTimeout(function () { timedOut = true; if (ctl) ctl.abort(); }, 45000);
      fetch(S.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: S.formBody({ name: name, email: email, organization: org || 'Not given', tool: data.name, page: location.href.split('#')[0], message: summary }, 'Free tool ' + noun + ': ' + data.name + ' from ' + name, email),
        signal: ctl ? ctl.signal : undefined,
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; });
      }).then(function (res) {
        if (!res.ok || String(res.d.success) !== 'true') throw new Error(res.d.message || 'Request failed');
        cap.classList.add('sent');
        say('ok', (S.doneMark || '') + '<strong>Thanks, ' + esc(name.split(' ')[0]) + '. Your ' + noun + ' is with Joel.</strong>He will reply to ' + esc(email) + ' with ' + (data.kind === 'policy' ? 'what he would change' : 'where he would start') + '. If you would rather talk it through, <a href="' + esc(S.bookingUrl || '#') + '" target="_blank" rel="noopener">book a call</a>.');
      }).catch(function () {
        var mail = 'mailto:' + (S.email || '') + '?subject=' + encodeURIComponent('Free tool result: ' + data.name + ' from ' + name) + '&body=' + encodeURIComponent((data.kind === 'policy' ? 'Hi Joel, I made a draft with the AI policy starter. I will paste it below.' : summary) + '\n\n' + name + '\n' + email + (org ? '\n' + org : ''));
        say('err', timedOut
          ? '<strong>This is taking longer than it should.</strong>Your ' + noun + ' may still arrive, and it is still on the page. To be sure it reaches Joel, <a href="' + mail + '">send it by email instead</a>, or <a href="' + esc(S.bookingUrl || '#') + '" target="_blank" rel="noopener">book a call</a>.'
          : '<strong>That did not go through.</strong>Nothing was lost: your ' + noun + ' is still on the page. Try again, <a href="' + mail + '">send it by email instead</a>, or <a href="' + esc(S.bookingUrl || '#') + '" target="_blank" rel="noopener">book a call</a>.');
        if (S.shake) S.shake([status]);
      }).then(function () {
        clearTimeout(timer2); clearTimeout(wait2);
        submit.disabled = false; submit.textContent = 'Send my ' + noun + ' to Joel'; submit.classList.remove('is-sending');
      });
    });
  });
})();
