// Page bodies. Each function returns a page object for layout.render().
import { SITE, SERVICES, WORK, ARTICLES, FAQ, CAREER, TALKS, SPEAKING_INTRO, SPEAKING_TOPICS } from './data.mjs';
import { esc, linker, abs, svc, wrk, book, kicker, cover, ARROW, ARROW_OUT, faqNode, businessNode, personNode, websiteNode } from './layout.mjs';

const published = () => ARTICLES.filter((a) => a.status === 'published');

// ---------- Shared components ----------
function hero(L, { k, title, lede, actions = '', aside = '', cls = '' }) {
  return `<section class="hero ${cls}">
  <div class="hero-tex" aria-hidden="true"></div>
  <div class="wrap hero-grid">
    <div class="hero-main">
      ${k ? `<p class="hero-k">${k}</p>` : ''}
      <h1 class="hero-h">${title}</h1>
      ${lede ? `<p class="hero-lede">${lede}</p>` : ''}
      ${actions ? `<div class="cta-row">${actions}</div>` : ''}
    </div>
    ${aside ? `<div class="hero-aside">${aside}</div>` : ''}
  </div>
</section>`;
}

const lines = (arr) => arr.map((t, i) => `<span class="line"><span style="--i:${i}">${t}</span></span>`).join(' ');

function rings(cls = '') {
  return `<svg class="rings ${cls}" viewBox="0 0 400 300" fill="none" aria-hidden="true">
  <ellipse class="ring r1" cx="170" cy="150" rx="120" ry="92" pathLength="1"/>
  <ellipse class="ring r2" cx="232" cy="150" rx="120" ry="92" pathLength="1"/>
  <ellipse class="ring r3" cx="200" cy="138" rx="96" ry="128" transform="rotate(-24 200 138)" pathLength="1"/>
  <circle class="ring-dot" cx="201" cy="70" r="3.5"/><circle class="ring-dot" cx="201" cy="230" r="3.5"/>
</svg>`;
}

function chips(L, slugs) {
  return `<ul class="chips">${slugs.map((s) => `<li><a class="chip" href="${L(`services/${s}/`)}">${esc(svc(s).short)}</a></li>`).join('')}</ul>`;
}

function workCard(L, w, i = 0) {
  return `<article class="work-card rv" style="--d:${i % 2}">
  <a class="wc-link" href="${L(`work/${w.slug}/`)}">
    <div class="wc-cover">${cover(w)}</div>
    <div class="wc-body">
      <p class="wc-meta"><span>${esc(w.client)}</span><span>${esc(w.where)}</span></p>
      <h3 class="wc-title">${esc(w.name)}</h3>
      <p class="wc-sum">${esc(w.summary)}</p>
      <span class="wc-more">Read the case study ${ARROW}</span>
    </div>
  </a>
  <p class="wc-svc"><span class="sr-only">Services used: </span>${w.services.map((s) => `<a href="${L(`services/${s}/`)}">${esc(svc(s).short)}</a>`).join('')}</p>
</article>`;
}

function faqList(items, id = 'faq') {
  return `<div class="faq" id="${id}">
  ${items.map(([q, a]) => `<details class="rv"><summary><span>${esc(q)}</span><span class="faq-x" aria-hidden="true"></span></summary><div class="faq-a"><p>${esc(a)}</p></div></details>`).join('\n  ')}
</div>`;
}

function servicesIndex(L, { compact = false } = {}) {
  return `<ol class="svc-index">
  ${SERVICES.map((s) => `<li class="rv">
    <a class="svc-row" href="${L(`services/${s.slug}/`)}">
      <span class="svc-n">${s.n}</span>
      <span class="svc-name">${esc(s.name)}${s.tag ? ` <span class="pill">${esc(s.tag)}</span>` : ''}</span>
      ${compact ? '' : `<span class="svc-desc">${esc(s.answer)}</span>`}
      <span class="svc-go" aria-hidden="true">${ARROW}</span>
    </a>
  </li>`).join('\n  ')}
</ol>`;
}

// The connection map: services, work and ideas, with the threads between them.
function connectionMap(L) {
  const links = new Map();
  const add = (a, b) => { (links.get(a) || links.set(a, new Set()).get(a)).add(b); (links.get(b) || links.set(b, new Set()).get(b)).add(a); };
  WORK.forEach((w) => w.services.forEach((s) => add(`s-${s}`, `w-${w.slug}`)));
  ARTICLES.forEach((a) => { a.work.forEach((w) => add(`w-${w}`, `a-${a.slug}`)); a.services.forEach((s) => add(`s-${s}`, `a-${a.slug}`)); });
  const attr = (id) => `data-node="${id}" data-links="${[...(links.get(id) || [])].join(' ')}"`;
  const pub = new Set(published().map((a) => a.slug));
  return `<div class="cmap" data-cmap>
  <svg class="cmap-lines" aria-hidden="true"></svg>
  <div class="cmap-col">
    <p class="cmap-h"><span>01</span> What I do</p>
    ${SERVICES.map((s) => `<a class="cmap-node" href="${L(`services/${s.slug}/`)}" ${attr(`s-${s.slug}`)}><span class="cn-k">${s.n}</span>${esc(s.short)}</a>`).join('\n    ')}
  </div>
  <div class="cmap-col">
    <p class="cmap-h"><span>02</span> Where I did it</p>
    ${WORK.map((w) => `<a class="cmap-node" href="${L(`work/${w.slug}/`)}" ${attr(`w-${w.slug}`)}><span class="cn-k">${esc(w.sector)}</span>${esc(w.name)}</a>`).join('\n    ')}
  </div>
  <div class="cmap-col">
    <p class="cmap-h"><span>03</span> What I learned</p>
    ${ARTICLES.map((a) => pub.has(a.slug)
      ? `<a class="cmap-node idea" href="${L(`insights/${a.slug}/`)}" ${attr(`a-${a.slug}`)}><span class="cn-k">${esc(a.topic)}</span>${esc(a.question)}</a>`
      : `<a class="cmap-node idea" href="${L('insights/')}#${a.slug}" ${attr(`a-${a.slug}`)}><span class="cn-k">${esc(a.topic)} · in draft</span>${esc(a.question)}</a>`).join('\n    ')}
  </div>
</div>
<p class="cmap-hint">Hover or tap anything to see what it connects to.</p>`;
}

function steps(items) {
  return `<ol class="steps">${items.map(([h, p], i) => `<li class="step rv" style="--d:${i}"><span class="step-n">0${i + 1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>`;
}

function sectionHead(n, label, title, sub = '') {
  return `<div class="sec-head rv">${kicker(n, label)}<h2 class="h2">${title}</h2>${sub ? `<p class="sec-sub">${sub}</p>` : ''}</div>`;
}

function marquee(items) {
  const row = items.map((t) => `<span>${esc(t)}</span><span class="mq-dot" aria-hidden="true"></span>`).join('');
  return `<div class="marquee" aria-label="${esc(items.join(', '))}" role="img"><div class="mq-track" aria-hidden="true"><div class="mq-row">${row}</div><div class="mq-row">${row}</div></div></div>`;
}

function talksList(L, { compact = false } = {}) {
  return `<ol class="talks">
  ${TALKS.map((t, i) => `<li class="talk rv" style="--d:${i % 3}">
    <a class="talk-link" href="${L('speaking/')}#${t.slug}">
      <span class="talk-when"><time datetime="${t.date}">${esc(t.when)}</time></span>
      <span class="talk-org">${esc(t.org)}</span>
      <span class="talk-title">${esc(t.title)}</span>
      ${compact ? '' : `<span class="talk-role">${esc(t.role)}</span>`}
    </a>
  </li>`).join('\n  ')}
</ol>`;
}

// ---------- Home ----------
export function home() {
  const path = '';
  const L = linker(path);
  const problems = [
    ['operations', 'Operations are messy and everything runs through one person', 'business-consulting', 'See the problem clearly, then fix how it runs', 'I sit with how the work really moves through your business, find where it breaks, and agree on a practical path before anyone talks about software. Sometimes the fix is a process. Sometimes it is a tool. You will know which, and why.', 'rebuildmeconnect', 'RebuildMeConnect started as a consulting engagement. The portal came after the process made sense.'],
    ['software', 'We need a tool built for how we actually work', 'custom-software', 'A tool shaped around your work, not the other way round', 'Off the shelf software makes your team bend to fit it. I build the system around the way your people already work, then make it fast, clear, and easy to hand over.', 'quickpos', 'QuickPOS runs a multi store retailer in Jamaica, and Spanvo runs the back office for GTA trades shops.'],
    ['ai', 'We need AI and data that actually help, not hype', 'ai-and-data', 'AI that hands time back to your people', 'I start with the hours your team loses to repetitive work and the numbers nobody trusts. Then I put dashboards and AI assistance on top of your own information, so decisions get clearer and the busywork shrinks.', 'rebuildmeconnect', 'RebuildMeConnect handles summaries and matching inside the system, so facilitators spend their time with people.'],
    ['website', 'Our website does not bring work in', 'websites', 'A website that earns its keep', 'A good site has one clear job on every page and loads fast on a phone. I build that, then add the installable app, so your business sits on your customer’s home screen with no App Store in between.', 'cara-burke', 'The Cara Burke site is live at her own domain with booking forms and a working contact path.'],
  ];

  const body = `
${hero(L, {
    cls: 'hero-home',
    k: '<span>Callou Consulting</span><span>Toronto</span><span>Est. by Joel Callou</span>',
    title: lines(['I fix how the', 'business runs.', '<em>Then I build</em>', '<em>what it needs.</em>']),
    lede: 'For small businesses and nonprofits in the GTA that have outgrown spreadsheets, group chats and memory. Consulting first, then the software, AI and websites that follow from it.',
    actions: `${book('Book a call', 'btn btn-gold btn-lg')}<a class="btn btn-line on-dark" href="${L('work/')}">See the work</a>`,
    aside: `${rings('hero-rings')}
      <a class="founder" href="${L('about/')}"><img src="${L('assets/joel-callou-thumb.jpg')}" alt="" width="56" height="56" /><span><strong>Joel Callou, founder.</strong> Law at UWI, the FIFA Innovation Lab, AI and data at Skillhat. You work with me from the first call to handover.</span></a>`,
  })}

${marquee(['Nonprofits', 'Small businesses', 'Trades', 'Retail', 'Hospitality', 'Greater Toronto Area', 'Canada', 'United States', 'Jamaica'])}

<section class="sec" id="start">
  <div class="wrap">
    ${sectionHead('01', 'Start here', 'What problem are you <em>trying to solve?</em>', 'Pick the one that sounds like your week. I will show you where I would start, what you would get, and a real job where I did it.')}
    <div class="selector rv">
      <div class="sel-tabs" role="tablist" aria-label="Choose your problem">
        ${problems.map(([id, label], i) => `<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span class="sel-n">0${i + 1}</span><span>${esc(label)}</span></button>`).join('\n        ')}
      </div>
      <div class="sel-panels">
        ${problems.map(([id, , s, h, p, w, proof], i) => `<div class="sel-panel" role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}"${i ? ' hidden' : ''}>
          <p class="sel-tag">Start with · <a href="${L(`services/${s}/`)}">${esc(svc(s).name)}</a></p>
          <h3>${esc(h)}</h3>
          <p>${esc(p)}</p>
          <p class="sel-proof"><span>Proof</span> ${esc(proof)} <a href="${L(`work/${w}/`)}">${esc(wrk(w).name)} case study ${ARROW}</a></p>
          <div class="cta-row">${book('Book a call about this', 'btn btn-gold btn-sm')}<a class="btn btn-line on-dark btn-sm" href="${L(`services/${s}/`)}">How I do it</a></div>
        </div>`).join('\n        ')}
      </div>
    </div>
  </div>
</section>

<section class="sec" id="services">
  <div class="wrap">
    ${sectionHead('02', 'Services', 'Four ways I help, <em>in the order they usually happen.</em>', 'Consulting first. The technology is how the advice gets delivered, not the other way around.')}
    ${servicesIndex(L)}
  </div>
</section>

<section class="sec sec-dark" id="connected">
  <div class="wrap">
    ${sectionHead('03', 'How it connects', 'Every build starts <em>as a conversation.</em>', 'The services, the work and the lessons are one practice. Follow a thread from the problem to the build to what it taught me.')}
    ${connectionMap(L)}
  </div>
</section>

<section class="sec" id="work">
  <div class="wrap">
    ${sectionHead('04', 'Selected work', 'Work you <em>can check.</em>', 'Real builds, live now, described the way the clients would describe them. No invented numbers, no borrowed results.')}
    <div class="work-grid">
      ${WORK.map((w, i) => workCard(L, w, i)).join('\n      ')}
    </div>
    <p class="more-link rv"><a href="${L('work/')}">All work, and how each one connects ${ARROW}</a></p>
  </div>
</section>

<section class="sec" id="process">
  <div class="wrap">
    ${sectionHead('05', 'How it runs', 'Simple <em>on purpose.</em>', 'You talk to the person doing the work, start to finish.')}
    ${steps([
      ['Book a call', 'Tell me what is not working, in plain language. We talk through whether it is a process problem, a tools problem, or both.'],
      ['Agree the fix', 'You get a clear read of the problem and a practical plan before anything gets built. No surprises dressed up as scope.'],
      ['Build, launch, hand over', 'You see the real thing as it comes together, on your phone. At launch it is yours, documented and built to hand over, not to hold hostage.'],
    ])}
  </div>
</section>

<section class="sec founder-sec">
  <div class="wrap founder-grid">
    <figure class="portrait rv">
      <img src="${L('assets/joel-callou-800.webp')}" alt="Portrait of Joel Callou, founder of Callou Consulting" width="800" height="1044" loading="lazy" decoding="async" />
    </figure>
    <div class="founder-copy">
      ${kicker('06', 'The founder')}
      <blockquote class="pull rv"><p>Technology should <em>amplify people,</em> not replace them.</p></blockquote>
      <p class="rv">I started out in law, trained at the University of the West Indies, and built a career on walking into a room, understanding people fast, and getting complicated work moving. That path ran through the FIFA Innovation Lab, AI and data work at Skillhat, and acquisitions at Obsidi by BPTN.</p>
      <p class="rv">Callou Consulting is where those threads meet. I am also a two-time guest speaker for <a href="${L('speaking/')}">Jays Care Foundation</a>, the Toronto Blue Jays\u2019 charity, talking with young people about how a career or a business actually starts.</p>
      <p class="rv"><a class="text-link" href="${L('about/')}">The longer story ${ARROW}</a></p>
    </div>
  </div>
</section>

<section class="sec" id="faq-sec">
  <div class="wrap faq-grid">
    ${sectionHead('07', 'Questions', 'Straight answers <em>before you book.</em>')}
    ${faqList(FAQ)}
  </div>
</section>
`;
  return {
    path, body, bodyClass: 'page-home',
    title: 'Callou Consulting · Joel Callou · Business consulting, software and AI in Toronto',
    ogTitle: 'Callou Consulting · I fix how the business runs, then build what it needs',
    description: 'Joel Callou helps GTA small businesses and nonprofits fix how the work runs, then builds what it needs: custom software, AI and data, and websites.',
    schema: [businessNode(), personNode(true), websiteNode(), faqNode(path, FAQ)],
    next: ['Services', 'services/', 'Four ways I help'],
  };
}

// ---------- Services ----------
export function servicesPage() {
  const path = 'services/';
  const L = linker(path);
  const body = `
${hero(L, {
    k: '<span>Services</span><span>04 offers, one practice</span>',
    title: lines(['Consulting first.', '<em>Then the build.</em>']),
    lede: 'I help small businesses and nonprofits in the GTA in four ways, usually in this order. The technology is how the advice gets delivered, not the other way around.',
    actions: book('Book a call', 'btn btn-gold btn-lg'),
    aside: rings('hero-rings'),
  })}
<section class="sec">
  <div class="wrap">
    ${sectionHead('01', 'The four', 'Pick the one that sounds <em>like your week.</em>')}
    ${servicesIndex(L)}
  </div>
</section>
<section class="sec sec-dark">
  <div class="wrap">
    ${sectionHead('02', 'How it connects', 'One practice, <em>four doors in.</em>', 'Every service below has been used on real work. Follow the threads.')}
    ${connectionMap(L)}
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('03', 'Why this order', 'Most clients ask for a website. <em>The real problem is usually underneath.</em>')}
    <div class="prose rv">
      <p>A process held together by memory. Work done by hand that a system should do. Numbers nobody trusts. If I build software on top of that, you get the same problem, faster. So I start with how the work actually runs, then build what it needs, and the same person does both.</p>
    </div>
  </div>
</section>`;
  return {
    path, body,
    title: 'Services: consulting, custom software, AI and data, websites',
    description: 'Four ways Joel Callou helps GTA small businesses and nonprofits: business consulting, custom software and web apps, AI and data, and websites with installable apps.',
    crumbs: [['Home', ''], ['Services', path]],
    pageType: 'CollectionPage',
    schema: [{
      '@type': 'ItemList', '@id': abs(path + '#list'), name: 'Services',
      itemListElement: SERVICES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: abs(`services/${s.slug}/`) })),
    }],
    next: [SERVICES[0].short, `services/${SERVICES[0].slug}/`, 'Service 01'],
  };
}

export function servicePage(s, i) {
  const path = `services/${s.slug}/`;
  const L = linker(path);
  const work = WORK.filter((w) => w.services.includes(s.slug));
  const ideas = ARTICLES.filter((a) => a.services.includes(s.slug));
  const others = SERVICES.filter((o) => o.slug !== s.slug);
  const nxt = SERVICES[i + 1];
  const body = `
${hero(L, {
    k: `<span>Service ${s.n} / 04</span><span>${esc(s.short)}</span>`,
    title: lines([esc(s.headline[0]), `<em>${esc(s.headline[1])}</em>`]),
    lede: esc(s.answer),
    actions: `${book('Book a call', 'btn btn-gold btn-lg')}<a class="btn btn-line on-dark" href="#proof">See it in practice</a>`,
    aside: `<div class="svc-glyph" aria-hidden="true"><span>${s.n}</span></div>`,
  })}
<section class="sec">
  <div class="wrap split">
    <div>${sectionHead('01', 'The approach', esc(s.name))}</div>
    <div class="prose rv"><p class="lead">${esc(s.lede)}</p><p class="for"><span>Who it is for</span> ${esc(s.who)}</p></div>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('02', 'Sound familiar?', 'Signs it is <em>time.</em>')}
    <ul class="signs">${s.signs.map((t, j) => `<li class="rv" style="--d:${j % 2}"><span class="sign-n">0${j + 1}</span><p>${esc(t)}</p></li>`).join('')}</ul>
  </div>
</section>
<section class="sec sec-dark">
  <div class="wrap">
    ${sectionHead('03', 'What you get', 'Outcomes, <em>not deliverables for their own sake.</em>')}
    <dl class="gets">${s.gets.map(([h, p], j) => `<div class="rv" style="--d:${j % 2}"><dt>${esc(h)}</dt><dd>${esc(p)}</dd></div>`).join('')}</dl>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('04', 'How it runs', 'Three steps, <em>one person.</em>')}
    ${steps(s.steps)}
  </div>
</section>
<section class="sec" id="proof">
  <div class="wrap">
    ${sectionHead('05', 'In practice', `Where I have <em>done this.</em>`)}
    <div class="work-grid">${work.map((w, j) => workCard(L, w, j)).join('')}</div>
    ${ideas.length ? `<div class="ideas rv"><p class="ideas-h">From the notebook</p><ul>${ideas.map((a) => `<li><a href="${L('insights/')}#${a.slug}"><span>${esc(a.topic)}</span>${esc(a.title)}</a></li>`).join('')}</ul></div>` : ''}
  </div>
</section>
<section class="sec">
  <div class="wrap faq-grid">
    ${sectionHead('06', 'Questions', 'Common questions, <em>answered.</em>')}
    ${faqList(s.faq)}
  </div>
</section>
<section class="sec sec-tight">
  <div class="wrap">
    <p class="also-h rv">Often paired with</p>
    <ul class="also">${others.map((o) => `<li class="rv"><a href="${L(`services/${o.slug}/`)}"><span class="svc-n">${o.n}</span>${esc(o.short)}${ARROW}</a></li>`).join('')}</ul>
  </div>
</section>`;
  return {
    path, body,
    title: s.title,
    description: s.description,
    crumbs: [['Home', ''], ['Services', 'services/'], [s.short, path]],
    about: abs(path + '#service'),
    schema: [
      {
        '@type': 'Service', '@id': abs(path + '#service'), name: s.name, serviceType: s.short, description: s.answer, url: abs(path),
        provider: { '@id': abs('#business') },
        areaServed: [{ '@type': 'Place', name: 'Greater Toronto Area' }, { '@type': 'Country', name: 'Canada' }],
        audience: { '@type': 'Audience', audienceType: 'Small businesses and nonprofits' },
      },
      faqNode(path, s.faq),
    ],
    next: nxt ? [nxt.short, `services/${nxt.slug}/`, `Service ${nxt.n}`] : ['Work', 'work/', 'Where it has been done'],
  };
}

// ---------- Work ----------
export function workPage() {
  const path = 'work/';
  const L = linker(path);
  const body = `
${hero(L, {
    k: '<span>Work</span><span>Live builds</span>',
    title: lines(['Work you', '<em>can check.</em>']),
    lede: 'Real builds, live now, described the way the clients would describe them. No invented numbers, no borrowed results.',
    actions: book('Book a call', 'btn btn-gold btn-lg'),
    aside: rings('hero-rings'),
  })}
<section class="sec">
  <div class="wrap">
    <ol class="work-list">
      ${WORK.map((w, i) => `<li class="rv">
        <a class="wl-row" href="${L(`work/${w.slug}/`)}">
          <span class="wl-n">0${i + 1}</span>
          <span class="wl-cover">${cover(w, { label: false })}</span>
          <span class="wl-main"><span class="wl-name">${esc(w.name)}</span><span class="wl-sum">${esc(w.summary)}</span></span>
          <span class="wl-meta"><span>${esc(w.kind)}</span><span>${esc(w.sector)} · ${esc(w.where)}</span></span>
          <span class="wl-go" aria-hidden="true">${ARROW}</span>
        </a>
      </li>`).join('\n      ')}
    </ol>
  </div>
</section>
<section class="sec sec-dark">
  <div class="wrap">
    ${sectionHead('02', 'How it connects', 'Each build, <em>and what it took.</em>', 'Which services went into each piece of work, and what each one taught me.')}
    ${connectionMap(L)}
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('03', 'On stage', 'Beyond <em>client work.</em>', 'Talks for Jays Care Foundation, the Toronto Blue Jays\u2019 charity, and for NACCA in Newmarket.')}
    ${talksList(L, { compact: true })}
    <p class="more-link rv"><a href="${L('speaking/')}">Speaking ${ARROW}</a></p>
  </div>
</section>`;
  return {
    path, body,
    title: 'Work: case studies from GTA nonprofits, retail, trades and more',
    description: 'Case studies by Joel Callou: RebuildMeConnect for a youth nonprofit, QuickPOS for a retailer in Jamaica, Spanvo for GTA trades shops, and the Cara Burke website.',
    crumbs: [['Home', ''], ['Work', path]],
    pageType: 'CollectionPage',
    schema: [{
      '@type': 'ItemList', '@id': abs(path + '#list'), name: 'Case studies',
      itemListElement: WORK.map((w, i) => ({ '@type': 'ListItem', position: i + 1, name: w.name, url: abs(`work/${w.slug}/`) })),
    }],
    next: [WORK[0].name, `work/${WORK[0].slug}/`, 'Case study 01'],
  };
}

export function caseStudy(w, i) {
  const path = `work/${w.slug}/`;
  const L = linker(path);
  const nxt = WORK[i + 1];
  const ideas = ARTICLES.filter((a) => a.work.includes(w.slug));
  const body = `
${hero(L, {
    cls: 'hero-case',
    k: `<span>Case study 0${i + 1} / 0${WORK.length}</span><span>${esc(w.kind)}</span>`,
    title: lines([esc(w.name)]),
    lede: esc(w.summary),
    actions: w.url ? `<a class="btn btn-line on-dark" href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.urlLabel)} ${ARROW_OUT}</a>` : '',
  })}
<div class="case-cover"><div class="wrap">${cover(w, { label: false })}</div></div>
<section class="sec">
  <div class="wrap case-grid">
    <aside class="facts rv" aria-label="Project facts">
      <dl>
        <div><dt>Client</dt><dd>${esc(w.client)}</dd></div>
        <div><dt>Sector</dt><dd>${esc(w.sector)}</dd></div>
        <div><dt>Where</dt><dd>${esc(w.where)}</dd></div>
        <div><dt>Services</dt><dd>${w.services.map((s) => `<a href="${L(`services/${s}/`)}">${esc(svc(s).short)}</a>`).join('<br>')}</dd></div>
        ${w.url ? `<div><dt>Live</dt><dd><a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.url.replace(/^https?:\/\//, ''))}</a></dd></div>` : ''}
      </dl>
    </aside>
    <div class="case-body">
      <div class="chapter rv">${kicker('01', 'The problem')}<p class="lead">${esc(w.problem)}</p></div>
      <div class="chapter rv">${kicker('02', 'What I built')}<p class="lead">${esc(w.built)}</p>
        <ul class="features">${w.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
      <div class="chapter rv">${kicker('03', 'Where it stands')}<p class="lead">${esc(w.status)}</p></div>
      <blockquote class="pull rv"><p>${esc(w.lesson)}</p><footer>What it taught me</footer></blockquote>
      <!-- TODO(Joel): when the client agrees, add their words here, word for word:
      <figure class="quote"><blockquote><p>"Client's words."</p></blockquote><figcaption><strong>Name</strong>, Role, ${esc(w.client)}</figcaption></figure>
      -->
    </div>
  </div>
</section>
<section class="sec sec-tight">
  <div class="wrap">
    <p class="also-h rv">The services behind it</p>
    <ul class="also">${w.services.map((s) => `<li class="rv"><a href="${L(`services/${s}/`)}"><span class="svc-n">${svc(s).n}</span>${esc(svc(s).short)}${ARROW}</a></li>`).join('')}</ul>
    ${ideas.length ? `<div class="ideas rv"><p class="ideas-h">From the notebook</p><ul>${ideas.map((a) => `<li><a href="${L('insights/')}#${a.slug}"><span>${esc(a.topic)}</span>${esc(a.title)}</a></li>`).join('')}</ul></div>` : ''}
  </div>
</section>
<section class="sec sec-tight">
  <div class="wrap case-cta rv">
    <p class="h3">Something like this in your week?</p>
    ${book('Book a call', 'btn btn-gold')}
  </div>
</section>`;
  return {
    path, body,
    title: w.title,
    description: w.description,
    crumbs: [['Home', ''], ['Work', 'work/'], [w.name, path]],
    about: abs(path + '#work'),
    schema: [{
      '@type': 'CreativeWork', '@id': abs(path + '#work'), name: w.name, description: w.built, url: abs(path),
      creator: { '@id': abs('#joel') }, publisher: { '@id': abs('#business') },
      about: { '@type': 'Organization', name: w.client },
      keywords: [w.sector, w.kind, ...w.services.map((s) => svc(s).short)].join(', '),
      ...(w.url ? { sameAs: w.url } : {}),
    }],
    next: nxt ? [nxt.name, `work/${nxt.slug}/`, `Case study 0${i + 2}`] : ['About Joel', 'about/', 'Who does the work'],
  };
}

// ---------- About ----------
export function aboutPage() {
  const path = 'about/';
  const L = linker(path);
  const body = `
${hero(L, {
    cls: 'hero-about',
    k: '<span>About</span><span>Joel Callou, founder</span>',
    title: lines(['Where the', '<em>threads meet.</em>']),
    lede: 'Law, innovation, AI and data, acquisitions. Callou Consulting is what happens when one person who has worked all of those rooms sits down with a small business and asks what is really going on.',
    actions: `${book('Book a call', 'btn btn-gold btn-lg')}<a class="btn btn-line on-dark" data-linkedin href="#" target="_blank" rel="noopener" hidden>LinkedIn ${ARROW_OUT}</a>`,
    aside: `<figure class="portrait hero-portrait"><img src="${L('assets/joel-callou-800.webp')}" alt="Portrait of Joel Callou, founder of Callou Consulting" width="800" height="1044" fetchpriority="high" /></figure>`,
  })}
<section class="sec">
  <div class="wrap split">
    <div>${sectionHead('01', 'The story', 'Understand people fast. <em>Get the work moving.</em>')}</div>
    <div class="prose rv">
      <p class="lead">Joel Callou started out in law, trained at the University of the West Indies, and built a career on the thing he does best: walking into a room, understanding people fast, and getting complicated work moving.</p>
      <p>That path ran through innovation work at the FIFA Innovation Lab, where he worked on dashboards tied to goal line and VAR technology, then senior business analysis and AI and data work at Skillhat, acquisitions at Obsidi by BPTN, and account work at Mears Media. At Touch of Class he worked marketing and acquisitions, close to the ground with a community sports academy.</p>
      <p>Callou Consulting is where those threads meet. The first client engagement, <a href="${L('work/rebuildmeconnect/')}">RebuildMeConnect for RebuildMe Inc.</a>, set the pattern that still holds: understand the operation first, then build the tool the operation actually needs. The firm works with clients in Canada, the US, and Jamaica, and the point of view has not changed.</p>
    </div>
  </div>
</section>
<section class="sec sec-dark">
  <div class="wrap">
    <blockquote class="manifesto rv"><p>Technology should <em>amplify people,</em> not replace them.</p></blockquote>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('02', 'The path', 'Every stop <em>left a tool.</em>')}
    <ol class="timeline">
      ${CAREER.map(([org, role], i) => `<li class="rv"><span class="tl-dot" aria-hidden="true"></span><span class="tl-org">${esc(org)}</span><span class="tl-role">${esc(role)}</span></li>`).join('\n      ')}
      <li class="rv tl-now"><span class="tl-dot" aria-hidden="true"></span><span class="tl-org">Callou Consulting</span><span class="tl-role">Founder. Where the threads meet.</span></li>
    </ol>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('03', 'On stage', 'In the room, <em>beyond client work.</em>', 'Twice a guest speaker for Jays Care Foundation, the Toronto Blue Jays\u2019 charity, and a session leader for NACCA.')}
    ${talksList(L)}
    <p class="more-link rv"><a href="${L('speaking/')}">Speaking, and how to book me ${ARROW}</a></p>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('04', 'How I work', 'Four promises.')}
    <dl class="gets gets-light">
      <div class="rv"><dt>Consulting first</dt><dd>I start with how the work runs. The technology is how the advice gets delivered.</dd></div>
      <div class="rv" style="--d:1"><dt>One person, start to finish</dt><dd>You work with me from the first call to handover.</dd></div>
      <div class="rv"><dt>Plain language</dt><dd>No pitch deck, no jargon, no surprises dressed up as scope.</dd></div>
      <div class="rv" style="--d:1"><dt>Yours at launch</dt><dd>Documented and built to hand over, not to hold hostage.</dd></div>
    </dl>
  </div>
</section>`;
  return {
    path, body, bodyClass: 'page-about',
    title: 'About Joel Callou, founder of Callou Consulting',
    description: 'Joel Callou: law at the University of the West Indies, the FIFA Innovation Lab, AI and data at Skillhat, acquisitions at Obsidi by BPTN. Now founder of Callou Consulting, Toronto.',
    crumbs: [['Home', ''], ['About', path]],
    pageType: 'ProfilePage',
    about: abs('#joel'),
    mainEntity: { '@id': abs('#joel') },
    schema: [personNode(true)],
    next: ['Speaking', 'speaking/', 'On stage'],
  };
}

// ---------- Speaking ----------
export function speakingPage() {
  const path = 'speaking/';
  const L = linker(path);
  const body = `
${hero(L, {
    k: '<span>Speaking</span><span>Careers, business, AI</span>',
    title: lines(['How a career', '<em>actually starts.</em>']),
    lede: 'Talks and sessions for young people, community organizations and teams. Straight answers about skills, mistakes, money and the network, from someone who went from law to innovation to running a business.',
    actions: `<a class="btn btn-gold btn-lg" href="mailto:${SITE.email}?subject=${encodeURIComponent('Speaking request for Joel Callou')}">Ask about a talk</a>${book('Book a call', 'btn btn-line on-dark')}`,
    aside: `<figure class="portrait hero-portrait"><img src="${L('assets/joel-callou-800.webp')}" alt="Portrait of Joel Callou, guest speaker" width="800" height="1044" fetchpriority="high" /></figure>`,
  })}
<section class="sec">
  <div class="wrap split">
    <div>${sectionHead('01', 'In short', 'Twice at the <em>Blue Jays\u2019 summit.</em>')}</div>
    <div class="prose rv"><p class="lead">${esc(SPEAKING_INTRO)}</p></div>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('02', 'Talks', 'Where I have <em>spoken.</em>')}
    <ol class="talk-detail">
      ${TALKS.map((t) => `<li class="rv" id="${t.slug}">
        <div class="td-when"><time datetime="${t.date}">${esc(t.when)}</time><span>${esc(t.role)}</span></div>
        <div class="td-main">
          <p class="td-org"><a href="${esc(t.orgUrl)}" target="_blank" rel="noopener">${esc(t.orgFull)} ${ARROW_OUT}</a></p>
          <h3>${esc(t.title)}</h3>
          ${t.event ? `<p class="td-event">${esc(t.event)}${t.place ? ` · ${esc(t.place.name)}, ${esc(t.place.city)}` : ''}</p>` : ''}
          <p>${esc(t.summary)}</p>
        </div>
      </li>`).join('\n      ')}
    </ol>
  </div>
</section>
<section class="sec sec-dark">
  <div class="wrap">
    ${sectionHead('03', 'Topics', 'What I <em>talk about.</em>')}
    <dl class="gets">${SPEAKING_TOPICS.map(([h, p], j) => `<div class="rv" style="--d:${j % 2}"><dt>${esc(h)}</dt><dd>${esc(p)}</dd></div>`).join('')}</dl>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('04', 'Formats', 'Stage, booth <em>or workshop.</em>')}
    ${steps([
      ['Keynote or talk', 'One story, told straight, with time for questions.'],
      ['Booth or expo', 'Walk and talk. Small groups, real questions, the format I ran for Jays Care in 2025.'],
      ['Workshop', 'Hands on, for a team or a cohort, on careers, business or AI at work.'],
    ])}
  </div>
</section>
<section class="sec sec-tight">
  <div class="wrap case-cta rv">
    <p class="h3">Planning a summit, a cohort or a team day?</p>
    <a class="btn btn-gold" href="mailto:${SITE.email}?subject=${encodeURIComponent('Speaking request for Joel Callou')}">Ask about a talk</a>
  </div>
</section>`;
  const event = (t) => ({
    '@type': 'Event',
    '@id': abs(path + '#' + t.slug),
    name: t.event ? `${t.title} \u00b7 ${t.event}` : t.title,
    description: t.summary,
    startDate: t.date,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    organizer: { '@type': 'Organization', name: t.org, legalName: undefined, url: t.orgUrl },
    performer: { '@id': abs('#joel') },
    ...(t.place ? { location: { '@type': 'Place', name: t.place.name, address: { '@type': 'PostalAddress', streetAddress: t.place.street, addressLocality: t.place.city, addressRegion: t.place.region, addressCountry: t.place.country } } } : {}),
  });
  return {
    path, body,
    title: 'Speaking: Joel Callou, guest speaker for Jays Care Foundation',
    description: 'Joel Callou has spoken twice for Jays Care Foundation, the Toronto Blue Jays\u2019 charity, at its RBI Summer Edition Staff Summit, and led a session for NACCA. Talks on careers, business and AI.',
    crumbs: [['Home', ''], ['Speaking', path]],
    about: abs('#joel'),
    schema: TALKS.map(event),
    next: ['Insights', 'insights/', 'Notes from the work'],
  };
}

// ---------- Insights ----------
export function insightsPage() {
  const path = 'insights/';
  const L = linker(path);
  const pub = published();
  const body = `
${hero(L, {
    k: '<span>Insights</span><span>Notes from the work</span>',
    title: lines(['Notes from', '<em>the work.</em>']),
    lede: 'Plain answers to the questions owners and nonprofit directors actually ask, each one tied to a real build. Story first, no jargon.',
    actions: book('Book a call', 'btn btn-gold btn-lg'),
    aside: rings('hero-rings'),
  })}
<section class="sec">
  <div class="wrap">
    ${sectionHead('01', pub.length ? 'Published and coming' : 'In the notebook', pub.length ? 'Read, <em>then ask me.</em>' : 'Writing now, <em>publishing soon.</em>', pub.length ? '' : 'These pieces are in draft. Each one answers a real question and links to the work it came from.')}
    <ol class="notes">
      ${ARTICLES.map((a, i) => {
        const isPub = a.status === 'published';
        const inner = `<span class="nt-n">0${i + 1}</span>
          <span class="nt-main"><span class="nt-q">${esc(a.question)}</span><span class="nt-title">${esc(a.title)}</span><span class="nt-teaser">${esc(a.teaser)}</span></span>
          <span class="nt-meta"><span>${esc(a.topic)}</span><span>${isPub ? esc(a.date) : 'In draft'}</span></span>`;
        return `<li class="rv" id="${a.slug}">
        ${isPub ? `<a class="nt-row" href="${L(`insights/${a.slug}/`)}">${inner}</a>` : `<div class="nt-row is-draft">${inner}</div>`}
        <p class="nt-links">${a.services.map((s) => `<a href="${L(`services/${s}/`)}">${esc(svc(s).short)}</a>`).join('')}${a.work.map((w) => `<a href="${L(`work/${w}/`)}">${esc(wrk(w).name)}</a>`).join('')}</p>
      </li>`;
      }).join('\n      ')}
    </ol>
  </div>
</section>
<section class="sec sec-tight">
  <div class="wrap case-cta rv">
    <p class="h3">Want the next one when it lands?</p>
    <a class="btn btn-line" data-linkedin href="#" target="_blank" rel="noopener" hidden>Follow on LinkedIn ${ARROW_OUT}</a>
    <a class="btn btn-gold" href="mailto:${SITE.email}?subject=${encodeURIComponent('Send me the next Callou Consulting article')}">Ask to be emailed</a>
  </div>
</section>`;
  return {
    path, body,
    title: 'Insights: notes on operations, software, AI and websites',
    description: 'Plain answers for GTA small business owners and nonprofit directors on operations, custom software, AI and websites, from Joel Callou of Callou Consulting.',
    crumbs: [['Home', ''], ['Insights', path]],
    pageType: 'CollectionPage',
    // Until the first piece is published this page is a list of drafts, so it stays out of search.
    noindex: pub.length === 0,
    schema: pub.length ? [{
      '@type': 'Blog', '@id': abs(path + '#blog'), name: 'Callou Consulting Insights', url: abs(path), publisher: { '@id': abs('#business') },
      blogPost: pub.map((a) => ({ '@id': abs(`insights/${a.slug}/#article`) })),
    }] : [],
    next: ['Contact', 'contact/', 'Tell me what is not working'],
  };
}

export function articlePage(a) {
  const path = `insights/${a.slug}/`;
  const L = linker(path);
  const body = `
${hero(L, {
    cls: 'hero-article',
    k: `<span>${esc(a.topic)}</span><span><time datetime="${a.date}">${a.date}</time></span><span>Joel Callou</span>`,
    title: esc(a.title),
    lede: esc(a.question),
  })}
<section class="sec">
  <div class="wrap article">
    <div class="prose article-body">${a.body}</div>
    <aside class="ideas"><p class="ideas-h">Connected</p><ul>
      ${a.services.map((s) => `<li><a href="${L(`services/${s}/`)}"><span>Service</span>${esc(svc(s).name)}</a></li>`).join('')}
      ${a.work.map((w) => `<li><a href="${L(`work/${w}/`)}"><span>Case study</span>${esc(wrk(w).name)}</a></li>`).join('')}
    </ul></aside>
  </div>
</section>`;
  return {
    path, body, ogType: 'article',
    title: a.title,
    description: a.teaser,
    crumbs: [['Home', ''], ['Insights', 'insights/'], [a.title, path]],
    about: abs(path + '#article'),
    schema: [{
      '@type': 'BlogPosting', '@id': abs(path + '#article'), headline: a.title, description: a.teaser, datePublished: a.date, dateModified: a.updated || a.date,
      author: { '@id': abs('#joel') }, publisher: { '@id': abs('#business') }, mainEntityOfPage: abs(path), image: abs('assets/og-image.jpg'),
    }],
    next: ['All insights', 'insights/', 'More notes'],
  };
}

// ---------- Website by Callou Consulting (where client footer credits land) ----------
export function creditPage() {
  const path = 'website-by-callou/';
  const L = linker(path);
  const body = `
${hero(L, {
    k: '<span>Website by Callou Consulting</span><span>The line in the footer</span>',
    title: lines(['The line at the bottom', '<em>of every site I ship.</em>']),
    lede: 'Every client site I build carries one quiet line in the footer. If you clicked it on a site you liked, welcome. This is where it lands.',
    actions: `${book('Book a call', 'btn btn-gold btn-lg')}<a class="btn btn-line on-dark" href="${L('services/websites/')}">How I build websites</a>`,
    aside: `<p class="credit-big" aria-hidden="true">Website by <span>Callou Consulting</span></p>`,
  })}
<section class="sec">
  <div class="wrap split">
    <div>${sectionHead('01', 'Plain on purpose', 'A signature, <em>not an ad.</em>')}</div>
    <div class="prose rv">
      <p class="lead">The wording is plain on purpose. Not “Powered by”, not “Crafted by”. Just “Website by Callou Consulting”.</p>
      <p>The layout is just as fixed: the copyright line first, a thin divider, then the credit on its own line underneath, in warm gold on dark or charcoal on light. It reads as a signature, not an ad, and it never competes with the client’s own business.</p>
    </div>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('02', 'The rules', 'Four rules <em>I keep.</em>')}
    <dl class="gets gets-light">
      <div class="rv"><dt>New builds get it by default</dt><dd>It goes in the agreement and in the footer from day one, so nobody is surprised.</dd></div>
      <div class="rv" style="--d:1"><dt>Existing clients get asked first</dt><dd>No credit added to someone else’s site after the fact without a yes.</dd></div>
      <div class="rv"><dt>The link lands somewhere real</dt><dd>A credit that clicks through to a placeholder wastes the visit. This page is the landing spot.</dd></div>
      <div class="rv" style="--d:1"><dt>Your site comes first</dt><dd>One line, small, at the very bottom. Your business is the story on every page above it.</dd></div>
    </dl>
  </div>
</section>
<section class="sec sec-dark">
  <div class="wrap credit-demo">
    <div>
      ${sectionHead('03', 'See it', 'How it looks <em>on a client site.</em>', 'Switch between a dark and a light footer. The client’s own line always comes first.')}
      <div class="toggle-row" role="group" aria-label="Footer preview style">
        <button type="button" data-preview="dark" aria-pressed="true">On dark</button>
        <button type="button" data-preview="light" aria-pressed="false">On light</button>
      </div>
    </div>
    <div>
      <div class="fpreview" id="fpreview" data-mode="dark">
        <p class="fp-copy">© 2026 Your Business Name · Privacy · Terms</p>
        <hr>
        <p class="fp-credit">Website by <a href="${L('website-by-callou/')}">Callou Consulting</a></p>
      </div>
      <div class="cta-row credit-actions">
        <button class="btn btn-gold btn-sm" type="button" data-copy="Website by Callou Consulting">Copy the credit line</button>
        <span class="copied" role="status" aria-live="polite"></span>
      </div>
    </div>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('04', 'Sites that carry it', 'Work <em>you can check.</em>')}
    <div class="work-grid">${WORK.filter((w) => w.services.includes('websites')).map((w, j) => workCard(L, w, j)).join('')}</div>
  </div>
</section>`;
  return {
    path, body,
    title: 'Website by Callou Consulting: the credit line on every client site',
    description: 'Every site Joel Callou builds carries one quiet line in the footer: Website by Callou Consulting. Here is what it means, the rules behind it, and where it leads.',
    crumbs: [['Home', ''], ['Website by Callou Consulting', path]],
    next: ['Websites and apps', 'services/websites/', 'How I build them'],
  };
}

// ---------- Contact ----------
export function contactPage() {
  const path = 'contact/';
  const L = linker(path);
  const body = `
${hero(L, {
    k: '<span>Contact</span><span>Toronto · Canada · US · Jamaica</span>',
    title: lines(['Tell me what', '<em>is not working.</em>']),
    lede: 'Book a short intro call, or send a note and I will reply personally. One conversation first, no pitch deck.',
    actions: `${book('Book a call', 'btn btn-gold btn-lg')}<a class="btn btn-line on-dark" href="mailto:${SITE.email}">${SITE.email}</a>`,
    aside: rings('hero-rings'),
  })}
<section class="sec">
  <div class="wrap contact-grid">
    <div>
      ${sectionHead('01', 'The first call', 'What happens <em>when you book.</em>')}
      <ol class="mini-steps">
        <li class="rv"><span>01</span><p>You tell me what is not working, in plain language.</p></li>
        <li class="rv"><span>02</span><p>We talk through whether it is a process problem, a tools problem, or both.</p></li>
        <li class="rv"><span>03</span><p>You leave with a clear next step, whether or not it involves me.</p></li>
      </ol>
    </div>
    <form class="cform rv" id="cform" novalidate>
      <p class="cform-h">Prefer to write?</p>
      <label for="cf-name">Your name</label>
      <input type="text" id="cf-name" name="name" autocomplete="name" placeholder="Full name" />
      <label for="cf-email">Your email</label>
      <input type="email" id="cf-email" name="email" autocomplete="email" placeholder="you@yourbusiness.com" />
      <label for="cf-need">What do you need help with?</label>
      <textarea id="cf-need" name="need" rows="5" placeholder="The problem, in your own words. A few lines is plenty."></textarea>
      <button class="btn btn-gold" type="submit">Send by email</button>
      <p class="fine">This opens your email app with the message ready to go to ${SITE.email}. Nothing is stored on this page.</p>
    </form>
  </div>
</section>
<section class="sec">
  <div class="wrap faq-grid">
    ${sectionHead('02', 'Questions', 'Straight answers <em>before you book.</em>')}
    ${faqList(FAQ, 'faq')}
  </div>
</section>`;
  return {
    path, body,
    title: 'Contact Joel Callou · Book a call',
    description: 'Book a call with Joel Callou of Callou Consulting, or send a note. Toronto based, working with small businesses and nonprofits across the GTA, the US and Jamaica.',
    crumbs: [['Home', ''], ['Contact', path]],
    pageType: 'ContactPage',
    next: ['Back to the start', '', 'Home'],
  };
}

// ---------- 404 ----------
export function notFound() {
  const path = '404.html';
  return { path, title: 'Page not found', description: 'That page has moved or never existed.', noindex: true };
}
