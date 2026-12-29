// Page bodies. Each function returns a page object for layout.render().
import { SITE, SERVICES, WORK, VENTURES, ARTICLES, FAQ, CAREER, TALKS, SPEAKING_INTRO, SPEAKING_TOPICS, SPEAKER_KIT, BHM, NONPROFITS, FORM } from './data.mjs';
import { TOOLS, ANSWERS, toolFor, tryTool } from './tools.mjs';
import { esc, linker, abs, svc, wrk, book, cover, caseShots, ARROW, ARROW_OUT, faqNode, businessNode, personNode, websiteNode } from './layout.mjs';

// Drafts never reach a page: every list of articles goes through this.
const published = () => ARTICLES.filter((a) => a.status === 'published');
const ALL_WORK = [...WORK, ...VENTURES];
const anyWork = (slug) => ALL_WORK.find((w) => w.slug === slug);
const isVenture = (w) => VENTURES.includes(w);
const ideasFor = (pred) => published().filter(pred);
const ideasBlock = (L, ideas) => ideas.length ? `<div class="ideas rv"><p class="ideas-h">From the notebook</p><ul>${ideas.map((a) => `<li><a href="${L(`insights/${a.slug}/`)}"><span>${esc(a.topic)}</span>${esc(a.title)}</a></li>`).join('')}</ul></div>` : '';

// The build's own logo, taken from its source repo. Marks are square tiles; a wordmark replaces the name.
const brandLogo = (L, w, cls = '') => {
  if (!w.logo) return '';
  const g = w.logo;
  const src = L(`assets/logos/${g.src}`);
  const set = g.word ? ` srcset="${L(`assets/logos/${g.src.replace('-640', '-320')}`)} 320w, ${src} 640w" sizes="200px"` : '';
  return `<img class="brand-logo${g.word ? ' is-word' : ''}${cls ? ` ${cls}` : ''}" src="${src}"${set} width="${g.w}" height="${g.h}" alt="${esc(g.alt)}" loading="lazy" decoding="async" />`;
};

// A name with its logo: a wordmark stands in for the name, a mark sits beside it.
const brandTitle = (L, w) => w.logo?.word
  ? `${brandLogo(L, { ...w, logo: { ...w.logo, alt: '' } })}<span class="sr-only">${esc(w.name)}</span>`
  : `${brandLogo(L, { ...w, logo: w.logo && { ...w.logo, alt: '' } })}<span>${esc(w.name)}</span>`;

// ---------- Shared components ----------
function hero(L, { title, lede, actions = '', aside = '', cls = '' }) {
  return `<section class="hero ${cls}">
  <div class="wrap hero-grid">
    <div class="hero-main">
      <h1 class="hero-h">${title}</h1>
      ${lede ? `<p class="hero-lede">${lede}</p>` : ''}
      ${actions ? `<div class="cta-row">${actions}</div>` : ''}
    </div>
    ${aside ? `<div class="hero-aside">${aside}</div>` : ''}
  </div>
</section>`;
}

const PRIVACY_UPDATED = '2026-12-23';
const lines = (arr) => arr.map((t, i) => `<span class="line"><span style="--i:${i}">${t}</span></span>`).join(' ');

// The atom in the page heroes. The markup is a still drawing (three orbits around a nucleus), so it
// shows without the script; site.js swaps it for the live one, with depth and travelling electrons.
function rings(cls = '') {
  const orbit = (deg) => `<ellipse class="ring" cx="200" cy="160" rx="132" ry="44" transform="rotate(${deg} 200 160)"/>`;
  return `<svg class="rings atom ${cls}" viewBox="0 0 400 320" fill="none" aria-hidden="true" data-atom>
  ${[0, 60, 120].map(orbit).join('')}
  <circle class="atom-core" cx="200" cy="160" r="16"/>
</svg>`;
}

function chips(L, slugs) {
  return `<ul class="chips">${slugs.map((s) => `<li><a class="chip" href="${L(`services/${s}/`)}">${esc(svc(s).short)}</a></li>`).join('')}</ul>`;
}

function workCard(L, w, i = 0) {
  return `<article class="work-card rv" style="--d:${i % 2}">
  <a class="wc-link" href="${L(`work/${w.slug}/`)}">
    <div class="wc-cover${w.shot ? ' has-shot' : ''}">${cover(w, { L })}</div>
    <div class="wc-body">
      <p class="wc-meta"><span>${esc(w.client)}</span><span>${esc(w.where)}</span></p>
      <h3 class="wc-title">${brandTitle(L, w)}</h3>
      <p class="wc-sum">${esc(w.summary)}</p>
      <span class="wc-more">${isVenture(w) ? 'Read the story' : 'Read the case study'} ${ARROW}</span>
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

// The four services as cards: name, one line answer, link. Used on home and on /services/.
function serviceCards(L) {
  return `<ol class="svc-cards">
      ${SERVICES.map((s, i) => `<li class="rv" style="--d:${i % 2}">
        <a class="svc-card" href="${L(`services/${s.slug}/`)}">
          <span class="sc-name">${esc(s.short)}</span>
          <span class="sc-desc">${esc(s.answer)}</span>
          <span class="sc-go">How it works <span class="sc-arrow" aria-hidden="true">${ARROW}</span></span>
        </a>
      </li>`).join('\n      ')}
    </ol>`;
}

// The connection map: services, work and ideas, with the threads between them.
// Only published articles appear; with none yet, the map has two columns.
function connectionMap(L) {
  const links = new Map();
  const add = (a, b) => { (links.get(a) || links.set(a, new Set()).get(a)).add(b); (links.get(b) || links.set(b, new Set()).get(b)).add(a); };
  const ideas = published();
  ALL_WORK.forEach((w) => w.services.forEach((s) => add(`s-${s}`, `w-${w.slug}`)));
  ideas.forEach((a) => { a.work.forEach((w) => add(`w-${w}`, `a-${a.slug}`)); a.services.forEach((s) => add(`s-${s}`, `a-${a.slug}`)); });
  const attr = (id) => `data-node="${id}" data-links="${[...(links.get(id) || [])].join(' ')}"`;
  return `<p class="cmap-hint">Hover over anything, or move through with the Tab key, to see what it connects to.</p>
<div class="cmap${ideas.length ? '' : ' cmap-2'}" data-cmap>
  <svg class="cmap-lines" aria-hidden="true"></svg>
  <div class="cmap-col">
    <p class="cmap-h">What we do</p>
    ${SERVICES.map((s) => `<a class="cmap-node" href="${L(`services/${s.slug}/`)}" ${attr(`s-${s.slug}`)}>${esc(s.short)}</a>`).join('\n    ')}
  </div>
  <div class="cmap-col">
    <p class="cmap-h">Where we did it</p>
    ${ALL_WORK.map((w) => `<a class="cmap-node" href="${L(`work/${w.slug}/`)}" ${attr(`w-${w.slug}`)}><span class="cn-k">${esc(isVenture(w) ? w.kind : w.sector)}</span>${esc(w.name)}</a>`).join('\n    ')}
  </div>
  ${ideas.length ? `<div class="cmap-col">
    <p class="cmap-h">What we learned</p>
    ${ideas.map((a) => `<a class="cmap-node idea" href="${L(`insights/${a.slug}/`)}" ${attr(`a-${a.slug}`)}><span class="cn-k">${esc(a.topic)}</span>${esc(a.question)}</a>`).join('\n    ')}
  </div>` : ''}
</div>`;
}

function steps(items) {
  return `<ol class="steps">${items.map(([h, p], i) => `<li class="step rv" style="--d:${i}"><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>`;
}

function sectionHead(title, sub = '') {
  return `<div class="sec-head rv"><h2 class="h2">${title}</h2>${sub ? `<p class="sec-sub">${sub}</p>` : ''}</div>`;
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

// The line-up on the home page: every build and venture at once, each on its own phone.
// The order, the one line under each name and the colour behind the phone's status bar (the top of
// that screenshot) are set here. Keep the line short: two lines at most on a computer.
const LINEUP = [
  ['demand-trades', 'Licensed trades for data centres', '#080a0b'],
  ['openpinna', 'AI guidance for public safety', '#e6e7e5'],
  ['cara-burke', 'Site for an entertainment consultant', '#6b0d2c'],
  ['quickpos', 'Point of sale for a growing retailer', '#f5f3ef'],
  ['rebuildmeconnect', 'Case files for a youth nonprofit', '#fbfdfd'],
  ['spanvo', 'Back office for trades shops', '#fbf9f5'],
  ['clearance-club', 'Members-only overstock store', '#f3efe9'],
];
function lineup(L) {
  return `<ul class="lineup">
      ${LINEUP.map(([slug, line, top], i) => {
    const w = ALL_WORK.find((x) => x.slug === slug), src = (n) => L(`assets/work/${slug}-phone-${n}.webp`);
    return `<li class="rv" style="--d:${i}"><a href="${L(`work/${slug}/`)}">
        <span class="phone" style="--top:${top}"><img src="${src(600)}" srcset="${src(300)} 300w, ${src(600)} 600w" sizes="(min-width: 1280px) 165px, 250px" width="600" height="1022" alt="Screenshot of ${esc(w.shot)} on a phone" loading="lazy" decoding="async" /></span>
        <span class="lu-name">${esc(w.name)}</span>
        <span class="lu-line">${esc(line)}</span>
      </a></li>`;
  }).join('\n      ')}
    </ul>`;
}

// ---------- Home ----------
export function home() {
  const path = '';
  const L = linker(path);
  const problems = [
    ['operations', 'Operations are messy and everything runs through one person', 'business-consulting', 'See the problem clearly, then fix how it runs', 'We sit with how the work really moves through your business, find where it breaks, and agree on a practical path before anyone talks about software. Sometimes the fix is a process. Sometimes it is a tool. You will know which, and why.', 'rebuildmeconnect', 'RebuildMeConnect started as a consulting engagement. The portal came after the process made sense.'],
    ['software', 'We need a tool built for how we actually work', 'custom-software', 'A tool shaped around your work, not the other way round', 'Off the shelf software makes your team bend to fit it. We build the system around the way your people already work, then make it fast, clear, and easy to hand over.', 'quickpos', 'QuickPOS was built around how a multi store retailer in Jamaica sells, and Spanvo, our own product, covers the back office for small GTA trades shops.'],
    ['ai', 'We need AI and data that actually help, not hype', 'ai-and-data', 'AI that hands time back to your people', 'We start with the hours your team loses to repetitive work and the numbers nobody trusts. Then we put dashboards and AI assistance on top of your own information, so decisions get clearer and the busywork shrinks.', 'rebuildmeconnect', 'RebuildMeConnect handles summaries and matching inside the system, so facilitators spend their time with people.'],
    ['website', 'Our website does not bring work in', 'websites', 'A website that earns its keep', 'A good site has one clear job on every page and loads fast on a phone. We build that, then add the installable app, so your business sits on your customer’s home screen with no App Store in between.', 'cara-burke', 'The Cara Burke site is live at her own domain with booking forms and a working contact path.'],
  ];

  // The question box in the hero. Four common answers take turns inside it: tapping one puts it in the box.
  // Sending emails the words to us and shows the matching reply in place (assets/home.js). `words` is the
  // pattern that picks a reply: the entry with the most matches wins, and ASK_ELSE answers everything else.
  const ASK = [
    { say: 'It all runs through one person', tool: 'operations-check', words: 'one person|mess|process|staff|team|hir(e|ing)|overwhelm|busy|organi[sz]|through me|on my own|handoff|communicat', reply: 'That usually starts with how the work moves, not with software. We would map where it waits on one person, then agree who can decide what.' },
    { say: 'Our spreadsheet is breaking', tool: 'spreadsheet-or-system', words: 'spreadsheets?|excel|google sheets?|apps?\\b|software|system|book(ing|ings|s)?\\b|inventory|stock|point of sale|portal|database|crm|tools?\\b', reply: 'That is often the point where a team has outgrown its tools. We would look at how the work flows first, then decide whether a system is worth building.' },
    { say: 'Same tasks, every single week', tool: 'hours-back', words: 'ai\\b|automat|repetit|same tasks?|every (single )?(day|week|month)|manual|by hand|data|reports?\\b|paperwork|admin|hours', reply: 'Repeated work is a good place to look for hours. We would list what gets done by hand each week, then see what could run on its own.' },
    { say: 'Our website brings in nothing', tool: 'website-check', words: 'web ?sites?|sites?\\b|seo\\b|google|online|leads?\\b|landing page|customers|marketing|visitors', reply: 'We would start with the one job your website has to do, then look at where visitors lose interest.' },
  ];
  const ASK_ELSE = 'Good place to start. We would listen to how the work runs today, then agree on what to change first.';
  const askReplies = JSON.stringify([
    ...ASK.map((a) => ({ words: a.words, reply: a.reply, href: L(`tools/${a.tool}/`), link: tryTool(TOOLS.find((t) => t.slug === a.tool)) })),
    { words: '', reply: ASK_ELSE, href: L('tools/'), link: 'Try a free check' },
  ]);
  // Proof strip: real clients, stages and programs. Each logo is the organization's own file, downloaded
  // from its own site (Dec 2026), never redrawn: YRDSB www2.yrdsb.ca, Osgoode www.osgoode.yorku.ca,
  // Obsidi obsidi.com, SkillHat skillhat.ca, Jays Care from its page on mlb.com (jayscare.com redirects there).
  // Grenade Grade Herb House (cut from the client's own artwork) and Touch of Class Soccer and League of Innovators (white-on-panel
  // image turned into black ink on transparent): files Joey supplied.
  // Re-Build Me Inc.: the RebuildMeConnect header logo, rendered from rebuildmeconnect.org's own markup.
  // Showtime Services (events): file Joey supplied. The rest stay as text until an official logo can be fetched.
  // NACCA is the Newmarket African Caribbean Canadian Association (naccacommunity.ca). Its old logo file came from
  // nacca.ca, a different organization, so it stays as text until NACCA's own logo is supplied.
  // h is the display height in px, set per logo so the marks read at a similar weight.
  const names = [
    { name: 'Re-Build Me Inc.', alt: 'RebuildMeConnect, for Re-Build Me Inc.', logo: 'orgs/rebuildmeconnect.webp', w: 718, h: 62, dh: 26 },
    { name: 'Grenade Grade Herb House', alt: 'Grenade Grade Herb House', logo: 'orgs/grenade-grade.webp', w: 267, h: 90, dh: 50 },
    { name: 'Jays Care Foundation', alt: 'Jays Care Foundation', logo: 'orgs/jays-care.webp', w: 207, h: 83, dh: 62, cls: 'is-flat' },
    { name: 'YRDSB', alt: 'York Region District School Board', logo: 'orgs/yrdsb.svg', w: 170, h: 88, dh: 54 },
    { name: 'NACCA', alt: 'Newmarket African Caribbean Canadian Association' },
    { name: 'League of Innovators', alt: 'League of Innovators', logo: 'orgs/league-of-innovators.webp', w: 369, h: 69, dh: 38 },
    { name: 'Osgoode IP Innovation Clinic', alt: 'Osgoode Hall Law School, IP Innovation Clinic', logo: 'orgs/osgoode.svg', w: 126, h: 34, dh: 40 },
    { name: 'Obsidi by BPTN', alt: 'Obsidi by BPTN', logo: 'orgs/obsidi.webp', w: 282, h: 54, dh: 30, cls: 'is-white' },
    { name: 'Skillhat', alt: 'SkillHat', logo: 'orgs/skillhat.png', w: 184, h: 33, dh: 30 },
    { name: 'Touch of Class Soccer', alt: 'Touch of Class Soccer', logo: 'orgs/touch-of-class.webp', w: 115, h: 137, dh: 76, cls: 'is-flat' },
    { name: 'Showtime Services', alt: 'Showtime Services', logo: 'orgs/showtime-services.webp', w: 286, h: 72, dh: 40, cls: 'is-flat' },
    { name: 'Cara Burke', logo: 'cara-burke.svg', w: 128, h: 128, dh: 40, mark: true },
  ];
  const proofItem = (n, i) => {
    if (!n.logo) return `<li class="${i % 2 ? 'mq-sans' : 'mq-serif'}"${n.alt ? ` title="${esc(n.alt)}"` : ''}>${esc(n.name)}</li>`;
    const img = `<img src="${L(`assets/logos/${n.logo}`)}" width="${n.w}" height="${n.h}" style="--h:${n.dh}px" alt="${n.mark ? '' : esc(n.alt)}" loading="lazy" decoding="async"${n.cls ? ` class="${n.cls}"` : ''} />`;
    return n.mark
      ? `<li class="mq-logo mq-mark mq-serif">${img}<span>${esc(n.name)}</span></li>`
      : `<li class="mq-logo" title="${esc(n.alt)}">${img}</li>`;
  };
  // The room: one dot per person. 700 youth staff at the Jays Care summit (August 2024) and about 550 at
  // the YRDSB AEBS awards (May 2025), 50 dots to a row.
  const crowd = (n, cls) => `<svg class="crowd ${cls}" viewBox="0 0 400 ${n / 50 * 8}" aria-hidden="true"><path d="${Array.from({ length: n / 50 }, (_, r) => `M4 ${r * 8 + 4}h396`).join('')}"/></svg>`;

  const body = `
<section class="hero hero-home">
  <div class="wrap hh">
    <div class="hh-art" aria-hidden="true"><canvas data-threads></canvas></div>
    <div class="hh-main">
      <h1 class="hero-h"><span class="line">Your partner for</span> <span class="line"><em><span class="swap" data-swap="4800">${['the plan.', 'the systems.', 'the software.', 'what comes next.'].map((t, i, a) => `<span${i === a.length - 1 ? ' class="on"' : ' aria-hidden="true"'}>${t}</span>`).join('')}</span></em></span></h1>
      <p class="hero-lede">Ready for more customers, a bigger team or a second location? We sort out how the business runs, then build the software and AI tools that get it there.</p>
      <div class="ask" data-ask data-replies="${esc(askReplies)}" data-contact="${L('contact/')}">
      <form class="ask-form" action="${L('contact/')}" method="get">
        <label for="ask-t">What is slowing your business down?</label>
        <textarea id="ask-t" name="message" rows="1" maxlength="5000" placeholder="Tell us in your own words"></textarea>
        <div class="ask-row">
          <div class="ans-box" data-answers role="group" aria-label="Or start from a common answer">
            <div class="ans-stack">${ASK.map((a, i) => `<button class="ans${i ? '' : ' on'}" type="button">${esc(a.say)}</button>`).join('')}</div>
          </div>
          <button class="ask-go" type="submit" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        </div>
        <div class="cf-hp" aria-hidden="true"><label for="ask-hp">Leave this empty</label><input type="text" id="ask-hp" tabindex="-1" autocomplete="off" /></div>
      </form>
      <div class="ask-chat" hidden>
        <p class="ask-said"></p>
        <div class="ask-reply" tabindex="-1"><p></p><a href="${L('tools/')}"></a></div>
        <form class="ask-mail" novalidate>
          <label for="ask-e">Where should Joel reply?</label>
          <div class="ask-mail-row"><input type="email" id="ask-e" autocomplete="email" placeholder="you@yourbusiness.com" maxlength="200" aria-describedby="ask-status" /><button class="btn btn-primary btn-sm" type="submit">Send</button></div>
        </form>
        <p class="ask-status" id="ask-status" role="status" aria-live="polite"></p>
      </div>
      </div>
      <p class="ask-foot">Rather talk it through? ${book('Book a call', '')}</p>
    </div>
  </div>
</section>

<section class="lineup-sec" id="work">
  <div class="wrap">
    ${sectionHead('What we <em>have built.</em>', 'Client builds, our own products and Joel’s ventures. Pick any one to look closer.')}
    ${lineup(L)}
    <p class="more-link rv"><a href="${L('work/')}">The story behind each one ${ARROW}</a></p>
  </div>
</section>

<section class="proof" aria-label="Clients, stages and programs">
  <p class="proof-h wrap">Clients, stages and programs</p>
  <ul class="proof-row wrap">${names.map(proofItem).join('')}</ul>
</section>

<section class="sec facts-sec" aria-label="Proof">
  <div class="wrap facts-grid">
    <div class="fact fact-room rv">
      <div class="fact-copy">
        <p class="fact-n"><span data-count="1250">1,250</span></p>
        <h2 class="fact-h">people in the room, across two talks</h2>
        <p>Joel spoke to 700 youth staff at a Jays Care Foundation summit, then gave the keynote to about 550 students, parents and educators at a York Region District School Board awards night.</p>
        <p><a class="text-link" href="${L('speaking/')}">See the talks ${ARROW}</a></p>
      </div>
      <div class="fact-crowd">
        ${crowd(700, 'is-a')}<p>Jays Care staff summit</p>
        ${crowd(550, 'is-b')}<p>YRDSB keynote</p>
      </div>
    </div>
    <a class="fact rv" href="${L('work/openpinna/')}">
      <span class="fact-n"><span data-count="90">90</span>+</span>
      <span class="fact-h">interviews and surveys before the build</span>
      <span class="fact-p">OpenPinna began by listening to officers and departments. We start every job the same way, with the people who do the work.</span>
    </a>
    <a class="fact rv" style="--d:1" href="${L('work/quickpos/')}">
      <span class="fact-n fact-w">Toronto to Jamaica</span>
      <span class="fact-h">one system for every store</span>
      <span class="fact-p">QuickPOS gives a growing Jamaican retailer the same sales, stock and staff rules in each location, plus a storefront for customers.</span>
    </a>
  </div>
</section>

<section class="sec" id="start">
  <div class="wrap">
    ${sectionHead('What problem are you <em>trying to solve?</em>', 'Pick the one that sounds like your week. We will show you where we would start, what you would get, and a real job where we did it.')}
    <div class="selector rv">
      <div class="sel-tabs" role="tablist" aria-label="Choose your problem">
        ${problems.map(([id, label], i) => `<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span>${esc(label)}</span></button>`).join('\n        ')}
      </div>
      <div class="sel-nav">
        <span class="sel-dots" aria-hidden="true">${problems.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span>
        <button type="button" data-step="-1" aria-label="Previous problem">${ARROW}</button>
        <button type="button" data-step="1" aria-label="Next problem">${ARROW}</button>
      </div>
      <div class="sel-panels">
        ${problems.map(([id, , s, h, p, w, proof], i) => `<div class="sel-panel" role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}"${i ? ' hidden' : ''}>
          <p class="sel-tag">Start with · <a href="${L(`services/${s}/`)}">${esc(svc(s).short)}</a></p>
          <h3>${esc(h)}</h3>
          <p>${esc(p)}</p>
          <p class="sel-proof"><span>Proof</span> ${esc(proof)} <a href="${L(`work/${w}/`)}">${esc(wrk(w).name)} case study ${ARROW}</a></p>
          <div class="cta-row">${book('Book a call about this', 'btn btn-primary btn-sm')}<a class="btn btn-line on-panel btn-sm" href="${L(`services/${s}/`)}">How we do it</a></div>
          ${toolFor(s) ? `<p class="sel-tool"><a href="${L(`tools/${toolFor(s).slug}/`)}">${esc(tryTool(toolFor(s)))}</a></p>` : ''}
        </div>`).join('\n        ')}
      </div>
    </div>
  </div>
</section>

<section class="sec" id="services">
  <div class="wrap">
    ${sectionHead('Four ways we help, <em>in the order they usually happen.</em>', 'Consulting first. The technology is how the fix gets delivered, never the other way around.')}
    <div class="rail">${serviceCards(L)}</div>
  </div>
</section>

<section class="sec" id="process">
  <div class="wrap">
    ${sectionHead('Simple <em>on purpose.</em>', 'No account managers, no handoffs. The person you talk to on day one is the person who builds it.')}
    ${steps([
      ['Book a call', 'Tell us what is not working, in plain language. We talk through whether it is a process problem, a tools problem, or both.'],
      ['Agree the fix', 'You get a clear read of the problem and a practical plan before anything gets built. No surprises dressed up as scope.'],
      ['Build, launch, hand over', 'You see the real thing as it comes together, on your phone. At launch it is yours, documented and built to hand over, not to hold hostage.'],
    ])}
  </div>
</section>

<section class="sec" id="tools">
  <div class="wrap">
    ${sectionHead('Not ready to talk? <em>Check where you stand.</em>', 'Quick self-checks built from the questions we ask in a first conversation. A result on the page in a few minutes, free, no sign-up.')}
    <div class="rail">${toolCards(L)}</div>
  </div>
</section>

<section class="sec founder-sec">
  <div class="wrap founder-grid">
    <figure class="portrait rv rv-clip">
      <img src="${L('assets/joel-callou-800.webp')}" alt="Portrait of Joel Callou, founder of Callou Consulting" width="800" height="1044" loading="lazy" decoding="async" />
    </figure>
    <div class="founder-copy">
      <blockquote class="pull rv"><p>Technology should <em>amplify people,</em> not replace them.</p></blockquote>
      <p class="rv">I have sat on every side of the table. I led the student council at Kingston College, studied law at the University of the West Indies, sold for four years at Mears Media, grew a community at Obsidi by BPTN, run the business side of Touch of Class Soccer, and came through the Skillhat cohort to become a senior business analyst. Every one of those rooms taught me the same thing from a different angle: how people really work, and what it takes to get them moving.</p>
      <p class="rv">Callou Consulting is where I put all of it to work for you. I also founded <a href="${L('work/openpinna/')}">OpenPinna</a>, an AI startup for public safety, and I speak to young people and educators for <a href="${L('speaking/')}">Jays Care Foundation, YRDSB and NACCA</a> about how a career or a business actually starts.</p>
      <p class="rv"><a class="text-link" href="${L('about/')}">Read the whole story ${ARROW}</a></p>
    </div>
  </div>
</section>

<section class="sec" id="faq-sec">
  <div class="wrap faq-grid">
    ${sectionHead('Straight answers <em>before you book.</em>')}
    ${faqList(FAQ)}
  </div>
</section>
`;
  return {
    path, body, home: true, bodyClass: 'page-home',
    title: 'Callou Consulting · Consulting, software and AI in Toronto',
    ogTitle: 'Callou Consulting · Your partner for what comes next',
    description: 'Joel Callou helps GTA small businesses and nonprofits fix how the work runs, then builds what it needs: custom software, AI and data, and websites.',
    schema: [businessNode(), personNode(true), websiteNode(), faqNode(path, FAQ)],
    next: ['Services', 'services/'],
  };
}

// ---------- Services ----------
export function servicesPage() {
  const path = 'services/';
  const L = linker(path);
  const body = `
${hero(L, {
    title: lines(['Consulting first.', '<em>Then the build.</em>']),
    lede: 'Most businesses do not need more software. They need someone to figure out what is actually broken, work through it properly, and then build what keeps it working. That is the whole job, and we do all of it.',
    actions: book('Book a call', 'btn btn-primary btn-lg'),
    aside: rings('hero-rings'),
  })}
<section class="sec">
  <div class="wrap">
    ${sectionHead('Pick the one that sounds <em>like your week.</em>')}
    ${serviceCards(L)}
    <p class="also-h rv">Run a nonprofit? <a href="${L('services/nonprofits/')}">See how we work with nonprofits</a></p>
  </div>
</section>
<section class="sec sec-panel">
  <div class="wrap">
    ${sectionHead('One practice, <em>four doors in.</em>', 'Every service below has been used on real work. Follow the threads.')}
    ${connectionMap(L)}
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('Most clients ask for a website. <em>The real problem is usually underneath.</em>')}
    <div class="prose rv">
      <p>A process held together by memory. Work done by hand that a system should do. Numbers nobody trusts. If we build software on top of that, you get the same problem, faster. So we start with how the work actually runs, then build what it needs, and the same person does both.</p>
    </div>
  </div>
</section>`;
  return {
    path, body,
    title: 'Consulting, software, AI and websites',
    description: 'Four ways we help GTA small businesses and nonprofits: business consulting, custom software and web apps, AI and data, and websites with installable apps.',
    crumbs: [['Home', ''], ['Services', path]],
    pageType: 'CollectionPage',
    schema: [{
      '@type': 'ItemList', '@id': abs(path + '#list'), name: 'Services',
      itemListElement: SERVICES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: abs(`services/${s.slug}/`) })),
    }],
    next: [SERVICES[0].short, `services/${SERVICES[0].slug}/`],
  };
}

export function servicePage(s, i) {
  const path = `services/${s.slug}/`;
  const L = linker(path);
  const work = ALL_WORK.filter((w) => w.services.includes(s.slug));
  const ideas = ideasFor((a) => a.services.includes(s.slug));
  const others = SERVICES.filter((o) => o.slug !== s.slug);
  const nxt = SERVICES[i + 1];
  const tool = toolFor(s.slug);
  const body = `
${hero(L, {
    title: lines([esc(s.headline[0]), `<em>${esc(s.headline[1])}</em>`]),
    lede: esc(s.answer),
    actions: `${book('Book a call', 'btn btn-primary btn-lg')}<a class="btn btn-line on-panel" href="#proof">See it in practice</a>`,
  })}
<section class="sec">
  <div class="wrap split">
    <div>${sectionHead(esc(s.name))}</div>
    <div class="prose rv"><p class="lead">${esc(s.lede)}</p><p class="for"><span>Who it is for</span> ${esc(s.who)}</p></div>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('Signs it is <em>time.</em>')}
    <ul class="signs">${s.signs.map((t, j) => `<li class="rv" style="--d:${j % 2}"><p>${esc(t)}</p></li>`).join('')}</ul>
    ${tool ? `<div class="tool-intro rv"><p class="also-h">Not sure? Check where you stand</p></div>${toolBlock(L, tool)}` : ''}
  </div>
</section>
<section class="sec sec-panel">
  <div class="wrap">
    ${sectionHead('What changes <em>for you.</em>')}
    <dl class="gets">${s.gets.map(([h, p], j) => `<div class="rv" style="--d:${j % 2}"><dt>${esc(h)}</dt><dd>${esc(p)}</dd></div>`).join('')}</dl>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('Three steps, <em>one person.</em>')}
    ${steps(s.steps)}
  </div>
</section>
<section class="sec" id="proof">
  <div class="wrap">
    ${sectionHead(`Where we have <em>done this.</em>`)}
    <div class="work-grid">${work.map((w, j) => workCard(L, w, j)).join('')}</div>
    ${ideasBlock(L, ideas)}
  </div>
</section>
<section class="sec">
  <div class="wrap faq-grid">
    ${sectionHead('What people <em>ask us.</em>')}
    ${faqList(s.faq)}
  </div>
</section>
<section class="sec sec-tight">
  <div class="wrap">
    <p class="also-h rv">Often paired with</p>
    <ul class="also">${others.map((o) => `<li class="rv"><a href="${L(`services/${o.slug}/`)}">${esc(o.short)}${ARROW}</a></li>`).join('')}</ul>
  </div>
</section>`;
  return {
    path, body,
    title: s.title,
    description: s.description,
    tools: Boolean(tool),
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
    next: nxt ? [nxt.short, `services/${nxt.slug}/`] : ['Work', 'work/'],
  };
}

// ---------- Nonprofits ----------
export function nonprofitPage() {
  const path = 'services/nonprofits/';
  const L = linker(path);
  const n = NONPROFITS;
  const work = ALL_WORK.filter((w) => w.sector === 'Nonprofit');
  const body = `
${hero(L, {
    title: lines([esc(n.headline[0]), `<em>${esc(n.headline[1])}</em>`]),
    lede: esc(n.answer),
    actions: `${book('Book a call', 'btn btn-primary btn-lg')}<a class="btn btn-line on-panel" href="#proof">See RebuildMeConnect</a>`,
  })}
<section class="sec">
  <div class="wrap split">
    <div>${sectionHead('Our first client <em>was a nonprofit.</em>')}</div>
    <div class="prose rv"><p class="lead">${esc(n.lede)}</p><p class="for"><span>Who it is for</span> ${esc(n.who)}</p></div>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('Signs it is <em>time.</em>')}
    <ul class="signs">${n.signs.map((t, j) => `<li class="rv" style="--d:${j % 2}"><p>${esc(t)}</p></li>`).join('')}</ul>
  </div>
</section>
<section class="sec sec-panel">
  <div class="wrap">
    ${sectionHead('What changes <em>for your team.</em>')}
    <dl class="gets">${n.gets.map(([h, p], j) => `<div class="rv" style="--d:${j % 2}"><dt>${esc(h)}</dt><dd>${esc(p)}</dd></div>`).join('')}</dl>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('Three steps, <em>one person.</em>')}
    ${steps(n.steps)}
  </div>
</section>
<section class="sec" id="proof">
  <div class="wrap">
    ${sectionHead('Where we have <em>done this.</em>')}
    <div class="work-grid">${work.map((w, j) => workCard(L, w, j)).join('')}</div>
  </div>
</section>
<section class="sec sec-tight">
  <div class="wrap case-cta rv">
    <p class="h3">Using AI without a policy? Write a first draft in three minutes.</p>
    <a class="btn btn-primary" href="${L('tools/ai-policy/')}">Open the AI policy starter</a>
  </div>
</section>
<section class="sec">
  <div class="wrap faq-grid">
    ${sectionHead('What nonprofits <em>ask us.</em>')}
    ${faqList(n.faq)}
  </div>
</section>
<section class="sec sec-tight">
  <div class="wrap">
    <p class="also-h rv">The services behind it</p>
    <ul class="also">${SERVICES.map((o) => `<li class="rv"><a href="${L(`services/${o.slug}/`)}">${esc(o.short)}${ARROW}</a></li>`).join('')}</ul>
  </div>
</section>`;
  return {
    path, body,
    title: n.title,
    description: n.description,
    crumbs: [['Home', ''], ['Services', 'services/'], ['Nonprofits', path]],
    about: abs(path + '#service'),
    schema: [
      {
        '@type': 'Service', '@id': abs(path + '#service'), name: n.title, serviceType: 'Nonprofit technology and operations consulting', description: n.answer, url: abs(path),
        provider: { '@id': abs('#business') },
        areaServed: [{ '@type': 'City', name: 'Toronto' }, { '@type': 'Place', name: 'Greater Toronto Area' }, { '@type': 'Country', name: 'Canada' }],
        audience: { '@type': 'Audience', audienceType: 'Nonprofit organizations' },
      },
      faqNode(path, n.faq),
    ],
    next: [SERVICES[0].short, `services/${SERVICES[0].slug}/`],
  };
}

// ---------- Work ----------
function workRows(L, list, label) {
  return `<ol class="work-list">
      ${list.map((w, i) => `<li class="rv">
        <a class="wl-row" href="${L(`work/${w.slug}/`)}">
          <span class="wl-cover">${cover(w, { label: false, L, sizes: '(min-width: 601px) 280px, 1px' })}</span>
          <span class="wl-main"><span class="wl-name">${brandTitle(L, w)}</span><span class="wl-sum">${esc(w.summary)}</span></span>
          <span class="wl-meta"><span>${esc(w.kind)}</span><span>${esc(label(w))}</span></span>
          <span class="wl-go" aria-hidden="true">${ARROW}</span>
        </a>
      </li>`).join('\n      ')}
    </ol>`;
}

export function workPage() {
  const path = 'work/';
  const L = linker(path);
  const body = `
${hero(L, {
    title: lines(['The work,', '<em>up close.</em>']),
    lede: 'A youth nonprofit running on a portal we built. A retailer in Jamaica selling through a point of sale we built. An entertainment consultant’s site. Our own product for trades shops, our founder’s AI startup, and his members-only online store. Every one is real, and most you can open right now.',
    actions: book('Book a call', 'btn btn-primary btn-lg'),
    aside: rings('hero-rings'),
  })}
<section class="sec">
  <div class="wrap">
    ${sectionHead('Built for <em>real operations.</em>', 'Each one started as a conversation about how the work runs.')}
    ${workRows(L, WORK, (w) => `${w.sector} · ${w.when}`)}
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('What we are <em>building next.</em>', 'Our founder’s AI startup, a division of Callou Consulting, and his online store. Where each one stands, plainly.')}
    ${workRows(L, VENTURES, (w) => `${w.sector} · ${w.when}`)}
  </div>
</section>
<section class="sec sec-panel">
  <div class="wrap">
    ${sectionHead('Each build, <em>and what it took.</em>', 'Which services went into each piece of work.')}
    ${connectionMap(L)}
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('Beyond <em>client work.</em>', 'Talks and workshops for Jays Care Foundation, the York Region District School Board and NACCA.')}
    ${talksList(L, { compact: true })}
    <p class="more-link rv"><a href="${L('speaking/')}">Speaking ${ARROW}</a></p>
  </div>
</section>`;
  return {
    path, body,
    title: 'Case studies and ventures',
    description: 'Case studies by Joel Callou for a youth nonprofit, a retailer, trades shops and a coach, plus his ventures OpenPinna, Demand Trades and The Clearance Club.',
    crumbs: [['Home', ''], ['Work', path]],
    pageType: 'CollectionPage',
    schema: [{
      '@type': 'ItemList', '@id': abs(path + '#list'), name: 'Case studies and ventures',
      itemListElement: ALL_WORK.map((w, i) => ({ '@type': 'ListItem', position: i + 1, name: w.name, url: abs(`work/${w.slug}/`) })),
    }],
    next: [WORK[0].name, `work/${WORK[0].slug}/`],
  };
}

export function caseStudy(w) {
  const path = `work/${w.slug}/`;
  const L = linker(path);
  const venture = isVenture(w);
  const list = venture ? VENTURES : WORK;
  const i = list.indexOf(w);
  const nxt = ALL_WORK[ALL_WORK.indexOf(w) + 1];
  const ideas = ideasFor((a) => a.work.includes(w.slug));
  const host = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
  const ch = (title, inner) => `<div class="chapter rv"><h2 class="ch-h">${esc(title)}</h2>${inner}</div>`;
  const body = `
${hero(L, {
    cls: 'hero-case',
    title: lines([esc(w.name)]),
    lede: esc(w.summary),
    actions: [
      w.url ? `<a class="btn btn-line on-panel" href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.urlLabel)} ${ARROW_OUT}</a>` : '',
      w.video ? `<a class="btn btn-line on-panel" href="${esc(w.video)}" target="_blank" rel="noopener">Watch the walkthrough ${ARROW_OUT}</a>` : '',
    ].join(''),
  })}
<div class="case-cover"><div class="wrap">${w.shot ? caseShots(L, w) : cover(w, { label: false })}</div></div>
<section class="sec">
  <div class="wrap case-grid">
    <aside class="facts rv" aria-label="${venture ? 'Venture' : 'Project'} facts">
      ${w.logo ? `<p class="facts-logo">${brandLogo(L, w)}</p>` : ''}
      <dl>
        <div><dt>${venture ? 'Role' : 'Client'}</dt><dd>${esc(w.client)}</dd></div>
        <div><dt>When</dt><dd>${esc(w.when)}</dd></div>
        <div><dt>Sector</dt><dd>${esc(w.sector)}</dd></div>
        <div><dt>Where</dt><dd>${esc(w.where)}</dd></div>
        <div><dt>Services</dt><dd>${w.services.map((s) => `<a href="${L(`services/${s}/`)}">${esc(svc(s).short)}</a>`).join('<br>')}</dd></div>
        ${w.url ? `<div><dt>Live</dt><dd>${ext(w.url, host(w.url))}</dd></div>` : ''}
        ${w.video ? `<div><dt>Video</dt><dd>${ext(w.video, 'Product walkthrough')}</dd></div>` : ''}
      </dl>
    </aside>
    <div class="case-body">
      ${ch('The problem', `<p class="lead">${esc(w.problem)}</p>`)}
      ${ch(venture ? 'What it is' : 'What we built', `<p class="lead">${esc(w.built)}</p><ul class="features">${w.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`)}
      ${ch('Where it stands', `<p class="lead">${esc(w.status)}</p>`)}
      ${w.milestones ? ch('Milestones', `<ol class="milestones">${w.milestones.map(([d, t]) => `<li><span>${esc(d)}</span>${esc(t)}</li>`).join('')}</ol>`) : ''}
      <blockquote class="pull rv"><p>${esc(w.lesson)}</p><footer>${venture ? 'The idea' : 'What it taught us'}</footer></blockquote>
      ${venture ? '' : `<!-- TODO(Joel): when the client agrees, add their words here, word for word:
      <figure class="quote"><blockquote><p>"Client's words."</p></blockquote><figcaption><strong>Name</strong>, Role, ${esc(w.client)}</figcaption></figure>
      -->`}
    </div>
  </div>
</section>
<section class="sec sec-tight">
  <div class="wrap">
    <p class="also-h rv">The services behind it</p>
    <ul class="also">${w.services.map((s) => `<li class="rv"><a href="${L(`services/${s}/`)}">${esc(svc(s).short)}${ARROW}</a></li>`).join('')}</ul>
    ${ideasBlock(L, ideas)}
  </div>
</section>
<section class="sec sec-tight">
  <div class="wrap case-cta rv">
    <p class="h3">${venture ? 'Want to talk about it?' : 'Something like this in your week?'}</p>
    ${book('Book a call', 'btn btn-primary')}
  </div>
</section>`;
  const schema = venture
    ? [{
      '@type': 'Organization', '@id': abs(path + '#work'), name: w.name, description: w.summary, url: w.url || abs(path),
      founder: { '@id': abs('#joel') },
      ...(w.slug === 'demand-trades' ? { parentOrganization: { '@id': abs('#business') } } : {}),
      ...(w.url ? { sameAs: [w.url, ...(w.video ? [w.video] : [])] } : {}),
      knowsAbout: w.features,
    }]
    : [{
      '@type': 'CreativeWork', '@id': abs(path + '#work'), name: w.name, description: w.built, url: abs(path),
      creator: { '@id': abs('#joel') }, publisher: { '@id': abs('#business') },
      about: { '@type': 'Organization', name: w.client },
      keywords: [w.sector, w.kind, ...w.services.map((s) => svc(s).short)].join(', '),
      ...(w.url ? { sameAs: w.url } : {}),
    }];
  return {
    path, body,
    title: w.title,
    description: w.description,
    crumbs: [['Home', ''], ['Work', 'work/'], [w.name, path]],
    about: abs(path + '#work'),
    schema,
    next: nxt ? [nxt.name, `work/${nxt.slug}/`] : ['About Joel', 'about/'],
  };
}

// ---------- About ----------
export function aboutPage() {
  const path = 'about/';
  const L = linker(path);
  const body = `
${hero(L, {
    cls: 'hero-about',
    title: lines(['I have sat on', 'every side', '<em>of the table.</em>']),
    lede: 'Student leader. Law student. Salesman. Community builder. Operator. Analyst. Founder. I have been the one selling, the one buying, the one running the books and the one building the product. So when I sit down with your business, I already know how it feels from your chair.',
    actions: `${book('Book a call', 'btn btn-primary btn-lg')}${SITE.linkedinUrl ? `<a class="btn btn-line on-panel" href="${SITE.linkedinUrl}" target="_blank" rel="noopener me">LinkedIn ${ARROW_OUT}</a>` : ''}`,
    aside: `<figure class="portrait hero-portrait"><img src="${L('assets/joel-callou-800.webp')}" alt="Portrait of Joel Callou, founder of Callou Consulting" width="800" height="1044" fetchpriority="high" /></figure>`,
  })}
<section class="sec">
  <div class="wrap split">
    <div>${sectionHead('I walk into hard rooms <em>and get the work moving.</em>')}</div>
    <div class="prose rv">
      <p class="lead">Every job I have had came down to the same thing: understand people fast, find where the work is stuck, and get it moving. I have done it on a student council, in a sales pitch, inside a startup and at the heart of a small business. Now I do it for yours.</p>
      <p>My story starts in Kingston, Jamaica. I led the student council at Kingston College, studied law at the University of the West Indies, and spent four years as a senior account executive at Mears Media, learning that the best way to sell anything is to listen first.</p>
      <p>In Toronto I grew a community at Obsidi by BPTN, took on the whole business side of Touch of Class Soccer as Director of Growth and Business, and came through the Skillhat cohort to become a senior business analyst, turning messy processes into systems people actually use.</p>
      <p>In January 2024 I founded <a href="${L('work/openpinna/')}">OpenPinna</a> to take on one of the hardest problems in AI: helping officers make in-the-moment decisions that respect the law and people’s rights. It graduated from League of Innovators Labs Batch 12 and worked with the Osgoode Hall Law School IP Innovation Clinic at York University.</p>
      <p>Callou Consulting is where all of it goes to work. My first engagement, <a href="${L('work/rebuildmeconnect/')}">RebuildMeConnect for Re-Build Me Inc.</a>, set the standard I still hold: fix the operation first, then build the tool it actually needs. It is live in production. Since then I have built <a href="${L('work/quickpos/')}">QuickPOS</a> for Grenade Grade Herb House in Jamaica, launched <a href="${L('work/spanvo/')}">Spanvo</a> for GTA trades shops, and started <a href="${L('work/demand-trades/')}">Demand Trades</a> as the firm’s skilled trades division. I write about what I learn along the way in <a href="${SITE.newsletter.substack}" target="_blank" rel="noopener">${SITE.newsletter.name}</a>.</p>
      <p>And I am not done. Right now I am also driving a Stream 2 application to Ontario’s Community Sport and Recreation Infrastructure Fund (CSRIF) for a proposed community sport facility in Mono.</p>
    </div>
  </div>
</section>
<section class="sec sec-panel">
  <div class="wrap">
    <blockquote class="manifesto rv"><p>Technology should <em>amplify people,</em> not replace them.</p></blockquote>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('Every chapter <em>was training for this one.</em>', 'What each stop taught me, and what I still bring from it to every client.')}
    <ol class="timeline">
      ${CAREER.map(([org, when, head, story]) => `<li class="rv"><span class="tl-dot" aria-hidden="true"></span><div class="tl-side"><span class="tl-org">${esc(org)}</span><span class="tl-when">${esc(when)}</span></div><div class="tl-main"><p class="tl-head">${esc(head)}</p><p class="tl-role">${esc(story)}</p></div></li>`).join('\n      ')}
      <li class="rv tl-now"><span class="tl-dot" aria-hidden="true"></span><div class="tl-side"><span class="tl-org">Callou Consulting</span><span class="tl-when">Founder, today</span></div><div class="tl-main"><p class="tl-head">Built a firm to put all of it to work.</p><p class="tl-role">Consulting first, then the software, AI and websites that follow from it. A youth nonprofit’s portal live in production, a multi store point of sale in Jamaica, a product for GTA trades shops, and a skilled trades division. Everything above, pointed at your business.</p></div></li>
    </ol>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('From a keynote stage <em>to a kids\u2019 AI camp.</em>', 'Twice a guest speaker for Jays Care Foundation, the Toronto Blue Jays\u2019 charity, keynote speaker for the York Region District School Board, and a panelist and workshop lead for NACCA.')}
    ${talksList(L)}
    <p class="more-link rv"><a href="${L('speaking/')}">Speaking, and how to book me ${ARROW}</a></p>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('Four promises <em>I keep.</em>')}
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
    title: 'About Joel Callou, founder',
    description: 'Joel Callou studied law at UWI, then became a senior business analyst at Skillhat. Founder of Callou Consulting and the OpenPinna AI startup.',
    crumbs: [['Home', ''], ['About', path]],
    pageType: 'ProfilePage',
    about: abs('#joel'),
    mainEntity: { '@id': abs('#joel') },
    schema: [personNode(true)],
    next: ['Speaking', 'speaking/'],
  };
}

// ---------- Speaking ----------
export function speakingPage() {
  const path = 'speaking/';
  const L = linker(path);
  const body = `
${hero(L, {
    title: lines(['How a career', '<em>actually starts.</em>']),
    lede: 'Keynotes, panels and workshops for young people, schools, community organizations and teams. Straight answers about skills, mistakes, money and the network, from someone who went from law to innovation to running a business.',
    actions: `<a class="btn btn-primary btn-lg" href="mailto:${SITE.email}?subject=${encodeURIComponent('Speaking request for Joel Callou')}">Ask about a talk</a>${book('Book a call', 'btn btn-line on-panel')}`,
    aside: `<figure class="portrait hero-portrait"><img src="${L('assets/joel-callou-800.webp')}" alt="Portrait of Joel Callou, guest speaker" width="800" height="1044" fetchpriority="high" /></figure>`,
  })}
<section class="sec">
  <div class="wrap split">
    <div>${sectionHead('Twice at the <em>Blue Jays\u2019 summit.</em>')}</div>
    <div class="prose rv"><p class="lead">${esc(SPEAKING_INTRO)}</p></div>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('Where I have <em>spoken.</em>')}
    <ol class="talk-detail">
      ${TALKS.map((t) => `<li class="rv" id="${t.slug}">
        <div class="td-when"><time datetime="${t.date}">${esc(t.when)}</time><span>${esc(t.role)}</span></div>
        <div class="td-main">
          <p class="td-org"><a href="${esc(t.orgUrl)}" target="_blank" rel="noopener">${esc(t.orgFull)} ${ARROW_OUT}</a></p>
          <h3>${esc(t.title)}</h3>
          ${t.event ? `<p class="td-event">${esc(t.event)}${t.place ? ` · ${esc(t.place.name)}, ${esc(t.place.city)}` : ''}</p>` : ''}
          <p>${esc(t.summary)}</p>
          ${t.link ? `<p class="td-link"><a class="text-link" href="${esc(t.link[1])}" target="_blank" rel="noopener">${esc(t.link[0])} ${ARROW_OUT}</a></p>` : ''}
        </div>
      </li>`).join('\n      ')}
    </ol>
  </div>
</section>
<section class="sec sec-panel">
  <div class="wrap">
    ${sectionHead('What I <em>talk about.</em>')}
    <dl class="gets">${SPEAKING_TOPICS.map(([h, p], j) => `<div class="rv" style="--d:${j % 2}"><dt>${esc(h)}</dt><dd>${esc(p)}</dd></div>`).join('')}</dl>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('Stage, booth <em>or workshop.</em>')}
    ${steps([
      ['Keynote or talk', 'One story, told straight, with time for questions.'],
      ['Booth or expo', 'Walk and talk. Small groups, real questions, the format I ran for Jays Care in 2025.'],
      ['Workshop', 'Hands on, for a team, a class or a camp, on careers, business or AI. For NACCA\u2019s March Break camp I built the apps the kids used.'],
    ])}
  </div>
</section>
<section class="sec sec-panel" id="organizers">
  <div class="wrap split">
    <div>${sectionHead('For your <em>program.</em>', 'Paste what you need. No need to ask first.')}</div>
    <div class="kit">
      <div class="kit-item rv"><h3>Short bio</h3><p>${esc(SPEAKER_KIT.short)}</p></div>
      <div class="kit-item rv"><h3>Full bio</h3><p>${esc(SPEAKER_KIT.long)}</p></div>
      <div class="kit-item rv"><h3>To read aloud</h3><p>${esc(SPEAKER_KIT.intro)}</p></div>
      <div class="kit-item rv"><h3>Photo</h3><p><a class="text-link" href="${L(SPEAKER_KIT.photo[0])}" download="${SPEAKER_KIT.photo[1]}">Download the photo</a></p></div>
      <div class="kit-item rv"><h3>What to send me</h3><ul>${SPEAKER_KIT.tell.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    </div>
  </div>
</section>
<section class="sec sec-tight">
  <div class="wrap">
    <ul class="also"><li class="rv"><a href="${L('speaking/black-history-month/')}">Black History Month talks${ARROW}</a></li></ul>
  </div>
</section>
<section class="sec sec-tight">
  <div class="wrap case-cta rv">
    <p class="h3">Planning a summit, a cohort or a team day?</p>
    <a class="btn btn-primary" href="mailto:${SITE.email}?subject=${encodeURIComponent('Speaking request for Joel Callou')}">Ask about a talk</a>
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
    title: 'Joel Callou, speaker on careers and AI',
    description: 'Joel Callou has spoken twice for Jays Care Foundation, the Blue Jays\u2019 charity, keynoted for York Region District School Board and led sessions for NACCA.',
    crumbs: [['Home', ''], ['Speaking', path]],
    about: abs('#joel'),
    // Google treats an Event without a location as broken, so only talks with a known venue get Event data.
    // Add a venue to a talk in src/data.mjs to bring it back.
    schema: TALKS.filter((t) => t.place).map(event),
    next: ['Insights', 'insights/'],
  };
}

export function bhmPage() {
  const path = 'speaking/black-history-month/';
  const L = linker(path);
  const ask = `mailto:${SITE.email}?subject=${encodeURIComponent('Black History Month talk')}`;
  const body = `
${hero(L, {
    title: lines([esc(BHM.headline[0]), `<em>${esc(BHM.headline[1])}</em>`]),
    lede: esc(BHM.lede),
    actions: `<a class="btn btn-primary btn-lg" href="${ask}">Ask about a talk</a>${book('Book a call', 'btn btn-line on-panel')}`,
    aside: `<figure class="portrait hero-portrait"><img src="${L('assets/joel-callou-800.webp')}" alt="Portrait of Joel Callou, Black History Month speaker" width="800" height="1044" fetchpriority="high" /></figure>`,
  })}
<section class="sec">
  <div class="wrap split">
    <div>${sectionHead('I have been <em>in these rooms.</em>')}</div>
    <div class="prose rv"><p class="lead">${esc(BHM.proof)}</p><p><a href="${L('speaking/')}">See every talk</a></p></div>
  </div>
</section>
<section class="sec sec-panel">
  <div class="wrap">
    ${sectionHead('Four talks, <em>made for your room.</em>')}
    <dl class="gets">${BHM.talks.map(([h, p], j) => `<div class="rv" style="--d:${j % 2}"><dt>${esc(h)}</dt><dd>${esc(p)}</dd></div>`).join('')}</dl>
  </div>
</section>
<section class="sec">
  <div class="wrap faq-grid">
    ${sectionHead('Before <em>you book.</em>')}
    ${faqList(BHM.faq)}
  </div>
</section>
<section class="sec sec-tight">
  <div class="wrap case-cta rv">
    <p class="h3">Have a date in mind?</p>
    <div class="cta-row"><a class="btn btn-primary" href="${ask}">Ask about a talk</a><a class="btn btn-line" href="${L('speaking/#organizers')}">Get the bio and photo</a></div>
  </div>
</section>`;
  return {
    path, body,
    title: BHM.title,
    description: BHM.description,
    crumbs: [['Home', ''], ['Speaking', 'speaking/'], ['Black History Month', path]],
    about: abs(path + '#service'),
    schema: [
      {
        '@type': 'Service', '@id': abs(path + '#service'), name: 'Black History Month talks by Joel Callou', serviceType: 'Public speaking', description: BHM.description, url: abs(path),
        provider: { '@id': abs('#joel') },
        areaServed: [{ '@type': 'City', name: 'Toronto' }, { '@type': 'Place', name: 'Greater Toronto Area' }, { '@type': 'Country', name: 'Canada' }],
      },
      faqNode(path, BHM.faq),
    ],
    next: ['All speaking', 'speaking/'],
  };
}

// ---------- Insights ----------
export function insightsPage() {
  const path = 'insights/';
  const L = linker(path);
  const pub = published();
  const NL = SITE.newsletter;
  const body = `
${hero(L, {
    title: lines(['Notes from', '<em>the work.</em>']),
    lede: `Where I write in public. ${NL.name} is my newsletter, published on Substack and on LinkedIn.`,
    actions: `<a class="btn btn-primary btn-lg" href="${NL.substack}" target="_blank" rel="noopener">Read ${NL.name} ${ARROW_OUT}</a>`,
    aside: rings('hero-rings'),
  })}
<section class="sec">
  <div class="wrap split">
    <div>${sectionHead(esc(NL.name))}</div>
    <div class="prose rv">
      <p class="lead">${NL.name} is my newsletter. It goes out on Substack and on LinkedIn, so read it wherever you already are.</p>
      <ul class="nl-links">
        <li><a href="${NL.substack}" target="_blank" rel="noopener"><span>Substack</span>countoncallou.substack.com ${ARROW_OUT}</a></li>
        <li><a href="${NL.linkedin}" target="_blank" rel="noopener"><span>LinkedIn</span>${NL.name} newsletter ${ARROW_OUT}</a></li>
      </ul>
    </div>
  </div>
</section>
${pub.length ? `<section class="sec">
  <div class="wrap">
    ${sectionHead('Read, <em>then ask us.</em>')}
    <ol class="notes">
      ${pub.map((a, i) => `<li class="rv" id="${a.slug}">
        <a class="nt-row" href="${L(`insights/${a.slug}/`)}">
          <span class="nt-main"><span class="nt-q">${esc(a.question)}</span><span class="nt-title">${esc(a.title)}</span><span class="nt-teaser">${esc(a.teaser)}</span></span>
          <span class="nt-meta"><span>${esc(a.topic)}</span><span>${esc(a.date)}</span></span></a>
        <p class="nt-links">${a.services.map((s) => `<a href="${L(`services/${s}/`)}">${esc(svc(s).short)}</a>`).join('')}${a.work.map((w) => `<a href="${L(`work/${w}/`)}">${esc(anyWork(w).name)}</a>`).join('')}</p>
      </li>`).join('\n      ')}
    </ol>
  </div>
</section>` : ''}
<section class="sec sec-tight">
  <div class="wrap case-cta rv">
    <p class="h3">Have a question you want answered?</p>
    <a class="btn btn-primary" href="${L('contact/')}">Ask us</a>
  </div>
</section>`;
  return {
    path, body,
    title: `${NL.name}: the newsletter`,
    description: `${NL.name} is the newsletter by Joel Callou, founder of Callou Consulting in Toronto. Read it on Substack or LinkedIn.`,
    crumbs: [['Home', ''], ['Insights', path]],
    pageType: 'CollectionPage',
    schema: [{
      '@type': 'Periodical', '@id': abs(path + '#newsletter'), name: NL.name, url: NL.substack, sameAs: [NL.linkedin],
      author: { '@id': abs('#joel') }, publisher: { '@id': abs('#business') }, inLanguage: 'en-CA',
    }, ...(pub.length ? [{
      '@type': 'Blog', '@id': abs(path + '#blog'), name: 'Callou Consulting Insights', url: abs(path), publisher: { '@id': abs('#business') },
      blogPost: pub.map((a) => ({ '@id': abs(`insights/${a.slug}/#article`) })),
    }] : [])],
    next: ['Contact', 'contact/'],
  };
}

export function articlePage(a) {
  const path = `insights/${a.slug}/`;
  const L = linker(path);
  const body = `
${hero(L, {
    cls: 'hero-article',
    title: esc(a.title),
    lede: esc(a.question),
  })}
<section class="sec">
  <div class="wrap article">
    <div class="prose article-body">${a.body}</div>
    <aside class="ideas"><p class="ideas-h">Connected</p><ul>
      ${a.services.map((s) => `<li><a href="${L(`services/${s}/`)}"><span>Service</span>${esc(svc(s).name)}</a></li>`).join('')}
      ${a.work.map((w) => `<li><a href="${L(`work/${w}/`)}"><span>${wrk(w) ? 'Case study' : 'Venture'}</span>${esc(anyWork(w).name)}</a></li>`).join('')}
      ${a.tool ? `<li><a href="${L(`tools/${a.tool}/`)}"><span>Free tool</span>${esc(TOOLS.find((t) => t.slug === a.tool).name)}</a></li>` : ''}
    </ul></aside>
  </div>
</section>`;
  return {
    path, body, ogType: 'article',
    title: a.metaTitle || a.title,
    description: a.teaser,
    crumbs: [['Home', ''], ['Insights', 'insights/'], [a.title, path]],
    about: abs(path + '#article'),
    schema: [{
      '@type': 'BlogPosting', '@id': abs(path + '#article'), headline: a.title, description: a.teaser, datePublished: a.date, dateModified: a.updated || a.date,
      author: { '@id': abs('#joel') }, publisher: { '@id': abs('#business') }, mainEntityOfPage: abs(path), image: abs('assets/og-image.jpg'),
    }],
    next: ['All insights', 'insights/'],
  };
}

// ---------- Website by Callou Consulting (where client footer credits land) ----------
export function creditPage() {
  const path = 'website-by-callou/';
  const L = linker(path);
  const body = `
${hero(L, {
    title: lines(['The line at the bottom', '<em>of every site we ship.</em>']),
    lede: 'Every client site we build carries one quiet line in the footer. If you clicked it on a site you liked, welcome. This is where it lands.',
    actions: `${book('Book a call', 'btn btn-primary btn-lg')}<a class="btn btn-line on-panel" href="${L('services/websites/')}">How we build websites</a>`,
    aside: `<p class="credit-big" aria-hidden="true">Website by <span>Callou Consulting</span></p>`,
  })}
<section class="sec">
  <div class="wrap split">
    <div>${sectionHead('A signature, <em>not an ad.</em>')}</div>
    <div class="prose rv">
      <p class="lead">The wording is plain on purpose. Not “Powered by”, not “Crafted by”. Just “Website by Callou Consulting”.</p>
      <p>The layout is just as fixed: the copyright line first, a thin divider, then the credit on its own line underneath, in warm gold on dark or charcoal on light. It reads as a signature, not an ad, and it never competes with the client’s own business.</p>
    </div>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('Four rules <em>we keep.</em>')}
    <dl class="gets gets-light">
      <div class="rv"><dt>New builds get it by default</dt><dd>It goes in the agreement and in the footer from day one, so nobody is surprised.</dd></div>
      <div class="rv" style="--d:1"><dt>Existing clients get asked first</dt><dd>No credit added to someone else’s site after the fact without a yes.</dd></div>
      <div class="rv"><dt>The link lands somewhere real</dt><dd>A credit that clicks through to a placeholder wastes the visit. This page is the landing spot.</dd></div>
      <div class="rv" style="--d:1"><dt>Your site comes first</dt><dd>One line, small, at the very bottom. Your business is the story on every page above it.</dd></div>
    </dl>
  </div>
</section>
<section class="sec sec-panel">
  <div class="wrap credit-demo">
    <div>
      ${sectionHead('How it looks <em>on a client site.</em>', 'Switch between a dark and a light footer. The client’s own line always comes first.')}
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
        <button class="btn btn-primary btn-sm" type="button" data-copy="Website by Callou Consulting">Copy the credit line</button>
        <span class="copied" role="status" aria-live="polite"></span>
      </div>
    </div>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    ${sectionHead('What else <em>we have built.</em>')}
    <div class="work-grid">${WORK.filter((w) => w.services.includes('websites')).map((w, j) => workCard(L, w, j)).join('')}</div>
  </div>
</section>`;
  return {
    path, body,
    title: 'The “Website by Callou” credit line',
    description: 'Every site we build carries one quiet line in the footer: Website by Callou Consulting. Here is what it means, the rules behind it and where it leads.',
    crumbs: [['Home', ''], ['Website by Callou Consulting', path]],
    next: ['Websites and apps', 'services/websites/'],
  };
}

// ---------- Privacy ----------
// TODO(Joel): read this over before it goes live. Plain language on purpose; it is not legal advice.
export function privacyPage() {
  const path = 'privacy/';
  const L = linker(path);
  const block = (label, title, html) => `
<section class="sec">
  <div class="wrap split">
    <div>${sectionHead(label, title)}</div>
    <div class="prose rv">${html}</div>
  </div>
</section>`;
  const body = `
${hero(L, {
    title: lines(['What we collect,', '<em>and what we never do.</em>']),
    lede: 'Short version: this site sets no cookies and runs no tracking. We only learn about you when you choose to write to us, and we use that only to reply.',
    actions: `<a class="btn btn-line on-panel" href="mailto:${SITE.email}">${SITE.email}</a>`,
  })}
${block('Who we are', 'One business, <em>one inbox.</em>', `
      <p class="lead">This site belongs to Callou Consulting, run by Joel Callou in Toronto, Ontario.</p>
      <p>Joel is responsible for any personal information the site collects. Questions about this policy go to <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>`)}
${block('What we collect', 'Only what <em>you send us.</em>', `
      <p class="lead">We collect personal information in three places, and only when you press send.</p>
      <ul>
        <li><strong>The question box</strong> on the <a href="${L('')}">home page</a>: the words you send, and your email address if you add it for a reply.</li>
        <li><strong>The contact form</strong> on the <a href="${L('contact/')}">contact page</a>: your name, your email address and your message.</li>
        <li><strong>The free tools</strong> on the <a href="${L('tools/')}">tools pages</a>: if you choose to send your result, your name, your email, your organization if you add it, your answers and result, and the page you sent it from. If you only use a tool and do not send the result, your answers stay in your browser and never reach us.</li>
      </ul>
      <p>If you book a call, you do it on Calendly, which collects your booking details under <a href="https://calendly.com/privacy" target="_blank" rel="noopener">its own privacy policy</a>.</p>`)}
${block('How we use it', 'To reply. <em>That is all.</em>', `
      <ul>
        <li>We use what you send to read your note or result and reply to you.</li>
        <li>We do not add you to a mailing list. The newsletter is separate, and you only get it if you subscribe on Substack or LinkedIn yourself.</li>
        <li>We do not sell, rent or trade your information, and we do not use it for advertising.</li>
      </ul>`)}
${block('Who handles it', 'The services <em>behind the form.</em>', `
      <ul>
        <li><strong>${FORM.name}</strong> (${FORM.host}) delivers form and tool messages to our inbox by email.</li>
        <li><strong>Google</strong> hosts that inbox (Gmail).</li>
        <li><strong>GitHub Pages</strong> hosts this site. Like any web host, it keeps short-lived server logs, including IP addresses, for security.</li>
      </ul>
      <p>These services may store data outside Canada, including in the United States, where it is subject to local law.</p>`)}
${block('Cookies and tracking', 'None. <em>Really.</em>', `
      <p class="lead">This site sets no cookies and uses no analytics, ad pixels or trackers.</p>
      <p>Fonts and images load from this site itself, not from third parties. The “Get the app” button installs the site on your device; it stores nothing about you on our side.</p>`)}
${block('Keeping and deleting', 'Your information, <em>your call.</em>', `
      <p>We keep messages as long as we need them to work with you and keep ordinary business records, and delete them when they are no longer needed.</p>
      <p>You can ask to see what we hold about you, correct it, or have it deleted at any time. Email <a href="mailto:${SITE.email}">${SITE.email}</a> and we will reply within 30 days.</p>
      <p>We follow Canada’s <em>Personal Information Protection and Electronic Documents Act</em> (PIPEDA). If you are not satisfied with our answer, you can contact the <a href="https://www.priv.gc.ca/" target="_blank" rel="noopener">Office of the Privacy Commissioner of Canada</a>, or the privacy regulator where you live.</p>`)}
${block('Changes', 'If this <em>ever changes.</em>', `
      <p>If we change what we collect, we will update this page and the date at the top before the change takes effect.</p>`)}`;
  return {
    path, body,
    title: 'Privacy policy',
    description: 'What Callou Consulting collects through its contact form and free tools, how it is used, and how to see or delete it. No cookies, no tracking.',
    crumbs: [['Home', ''], ['Privacy', path]],
    next: ['Contact', 'contact/'],
  };
}

// ---------- Contact ----------
export function contactPage() {
  const path = 'contact/';
  const L = linker(path);
  const body = `
${hero(L, {
    title: lines(['Tell us what', '<em>is not working.</em>']),
    lede: 'Book a short intro call, or send a note and Joel will reply personally. One conversation first, no pitch deck.',
    actions: `${book('Book a call', 'btn btn-primary btn-lg')}<a class="btn btn-line on-panel" href="mailto:${SITE.email}">${SITE.email}</a>`,
    aside: rings('hero-rings'),
  })}
<section class="sec">
  <div class="wrap contact-grid">
    <div>
      ${sectionHead('What happens <em>when you book.</em>')}
      <ol class="mini-steps">
        <li class="rv"><p>You tell us what is not working, in plain language.</p></li>
        <li class="rv"><p>We talk through whether it is a process problem, a tools problem, or both.</p></li>
        <li class="rv"><p>You leave with a clear next step, whether or not it involves us.</p></li>
      </ol>
    </div>
    <form class="cform rv" id="cform" action="${esc(FORM.endpoint)}" method="post" data-endpoint="${esc(FORM.endpoint)}" novalidate>${FORM.key ? `
      <input type="hidden" name="access_key" value="${esc(FORM.key)}" />` : ''}
      <p class="cform-h">Prefer to write?</p>
      <div class="cf-fields">
        <label for="cf-name">Your name</label>
        <input type="text" id="cf-name" name="name" autocomplete="name" placeholder="Full name" required maxlength="120" aria-describedby="cf-name-err" />
        <p class="cf-err" id="cf-name-err" hidden>Please add your name.</p>
        <label for="cf-email">Your email</label>
        <input type="email" id="cf-email" name="email" autocomplete="email" placeholder="you@yourbusiness.com" required maxlength="200" aria-describedby="cf-email-err" />
        <p class="cf-err" id="cf-email-err" hidden>Please add an email address we can reply to.</p>
        <label for="cf-need">What do you need help with?</label>
        <textarea id="cf-need" name="message" rows="5" placeholder="The problem, in your own words. A few lines is plenty." required minlength="10" maxlength="5000" aria-describedby="cf-need-err"></textarea>
        <p class="cf-err" id="cf-need-err" hidden>A sentence or two about the problem, please.</p>
        <div class="cf-hp" aria-hidden="true"><label for="cf-hp">Leave this empty</label><input type="text" id="cf-hp" name="${FORM.honey}" tabindex="-1" autocomplete="off" /></div>
        <button class="btn btn-primary" type="submit">Send message</button>
        <p class="fine">Your note comes straight to our inbox by email, delivered by ${FORM.name}. It is not added to any list. <a href="${L('privacy/')}">Privacy</a>.</p>
      </div>
      <div class="cf-status" role="status" aria-live="polite" tabindex="-1"></div>
      <noscript><p class="fine">Or email <a href="mailto:${SITE.email}">${SITE.email}</a> directly.</p></noscript>
    </form>
  </div>
</section>
<section class="sec">
  <div class="wrap faq-grid">
    ${sectionHead('Straight answers <em>before you book.</em>')}
    ${faqList(FAQ, 'faq')}
  </div>
</section>`;
  return {
    path, body,
    title: 'Contact Joel Callou · Book a call',
    description: 'Book a call with Joel Callou or send a note for a personal reply. Toronto based, working with small businesses and nonprofits in Canada and the Caribbean.',
    crumbs: [['Home', ''], ['Contact', path]],
    pageType: 'ContactPage',
    next: ['Back to the start', ''],
  };
}

// ---------- 404 ----------
export function notFound() {
  const path = '404.html';
  return { path, title: 'Page not found', description: 'That page has moved or never existed.', noindex: true };
}

// ---------- Free tools ----------
// The tool itself: the questions are real form controls in the page, so they read without the script.
// assets/tools.js turns them into a one-at-a-time check, works out the result, and handles the follow-up form.
export function toolBlock(L, t, { id = 'tool' } = {}) {
  const p = `${t.slug}-`;
  const head = `<div class="tool-head">
      <h2 class="tool-h">${esc(t.hook[0])} <em>${esc(t.hook[1])}</em></h2>
      <p class="tool-blurb">${esc(t.blurb)}</p>${t.why ? `
      <p class="tool-why">${esc(t.why)} <a href="${t.whyLink[1]}" target="_blank" rel="noopener">${esc(t.whyLink[0])}</a></p>` : ''}
    </div>`;
  const tick = (type, name, [value, label], on = false) => `<label class="pol-opt"><input type="${type}" name="${p}${name}" value="${value}"${on ? ' checked' : ''} /><span>${esc(label)}</span></label>`;
  const body = t.kind === 'policy'
    ? `<form class="tool-body policy" novalidate>
      <div class="pol-field"><label class="pol-label" for="${p}orgname">What is your organization called?</label>
        <input class="pol-text" type="text" id="${p}orgname" name="orgname" maxlength="120" autocomplete="organization" placeholder="Leave blank to fill in later" /></div>
      <fieldset><legend>What do you use AI for?</legend><div class="pol-opts">${t.uses.map((u) => tick('checkbox', 'uses', u)).join('')}</div></fieldset>
      <fieldset><legend>What private details do you hold?</legend><div class="pol-opts">${t.holds.map((h) => tick('checkbox', 'holds', h)).join('')}</div></fieldset>
      <fieldset><legend>Which AI tools may people use?</legend><div class="pol-opts">${t.tools.map((o, i) => tick('radio', 'tools', o, i === 0)).join('')}</div></fieldset>
      <div class="pol-field"><label class="pol-label" for="${p}owner">Who will look after the policy?</label>
        <input class="pol-text" type="text" id="${p}owner" name="owner" maxlength="80" placeholder="Executive director" /></div>
      <fieldset><legend>How often will you review it?</legend><div class="pol-opts">${t.review.map((o, i) => tick('radio', 'review', o, i === 0)).join('')}</div></fieldset>
      <div class="tool-nav"><button type="submit" class="btn btn-primary" data-done>Write my draft</button></div>
    </form>`
    : t.kind === 'hours'
    ? `<form class="tool-body hours" novalidate>
      <p class="hours-how">For each task, a rough guess is fine. Leave a row empty if it does not apply.</p>
      <ol class="hours-rows">
        ${t.tasks.map(([task], i) => `<li class="hr"><fieldset>
          <legend>${esc(task)}</legend>
          <div class="hr-ins">
            <label><span>Minutes each</span><input type="number" inputmode="numeric" min="0" max="600" step="1" name="m${i}" placeholder="0" /></label>
            <label><span>Times a week</span><input type="number" inputmode="numeric" min="0" max="500" step="1" name="f${i}" placeholder="0" /></label>
            <label><span>People</span><input type="number" inputmode="numeric" min="0" max="200" step="1" name="p${i}" placeholder="1" /></label>
          </div>
        </fieldset></li>`).join('\n        ')}
      </ol>
    </form>`
    : `<form class="tool-body check" novalidate>
      <div class="tool-progress" aria-hidden="true"><span class="tp-text">${t.questions.length} questions</span><span class="tp-bar"><span></span></span></div>
      <ol class="tool-qs">
        ${t.questions.map(([q], i) => `<li class="tq"><fieldset>
          <legend><span class="sr-only">Question ${i + 1} of ${t.questions.length}. </span>${esc(q)}</legend>
          <div class="tq-opts">${ANSWERS.map(([a, v]) => `<label class="tq-opt"><input type="radio" name="${p}q${i}" value="${v}" /><span>${a}</span></label>`).join('')}</div>
        </fieldset></li>`).join('\n        ')}
      </ol>
      <div class="tool-nav"><button type="button" class="btn btn-line on-panel btn-sm" data-back hidden>Back</button><button type="submit" class="btn btn-primary btn-sm" data-done>See my result</button></div>
    </form>`;
  const noun = t.noun || 'result';
  const data = t.kind === 'policy'
    ? { name: t.name, kind: t.kind, noun, uses: t.uses, holds: t.holds }
    : t.kind === 'hours'
    ? { name: t.name, kind: t.kind, tasks: t.tasks }
    : { name: t.name, kind: t.kind, questions: t.questions, bands: t.bands, answers: ANSWERS };
  return `<div class="tool rv" id="${id}" data-tool="${t.slug}">
    ${head}
    ${body}
    <div class="tool-result" tabindex="-1"></div>
    <p class="sr-only tool-live" aria-live="polite"></p>
    <form class="tool-cap" hidden novalidate>
      <p class="cap-h">Want a second opinion?</p>
      <p class="cap-p">${t.kind === 'policy' ? 'Send your draft to Joel. He reads every one himself and replies with what he would change.' : 'Send your result to Joel. He reads every one himself and replies with where he would start.'} Nothing is added to a mailing list.</p>
      <div class="cap-fields">
        <label for="${p}name">Your name</label>
        <input type="text" id="${p}name" name="name" autocomplete="name" placeholder="Full name" required maxlength="120" aria-describedby="${p}name-err" />
        <p class="cf-err" id="${p}name-err" hidden>Please add your name.</p>
        <label for="${p}email">Your email</label>
        <input type="email" id="${p}email" name="email" autocomplete="email" placeholder="you@yourbusiness.com" required maxlength="200" aria-describedby="${p}email-err" />
        <p class="cf-err" id="${p}email-err" hidden>Please add an email address Joel can reply to.</p>
        <label for="${p}org">Business or organization <span class="opt">(optional)</span></label>
        <input type="text" id="${p}org" name="org" autocomplete="organization" placeholder="Name of your business" maxlength="160" />
        <div class="cf-hp" aria-hidden="true"><label for="${p}hp">Leave this empty</label><input type="text" id="${p}hp" name="${FORM.honey}" tabindex="-1" autocomplete="off" /></div>
        <div class="cap-row"><button class="btn btn-primary" type="submit">Send my ${noun} to Joel</button>${t.kind === 'policy' ? '' : '<a class="btn btn-line on-panel" data-self href="mailto:">Email a copy to myself</a>'}</div>
        <p class="fine">Your ${noun} comes straight to our inbox by email, delivered by ${FORM.name}. <a href="${L('privacy/')}">Privacy</a>. Prefer to talk? ${book('Book a call', 'inline-link')}.</p>
      </div>
      <div class="cf-status" role="status" aria-live="polite" tabindex="-1"></div>
    </form>
    <noscript><p class="fine">This tool needs JavaScript to ${t.kind === 'policy' ? 'write your draft' : 'work out your result'}. You can also <a href="${L('contact/')}">send us a note</a> and we will talk it through.</p></noscript>
    <script type="application/json" class="tool-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
  </div>`;
}

function toolCards(L) {
  return `<ol class="svc-cards tool-cards">
      ${TOOLS.map((t, i) => `<li class="rv" style="--d:${i % 2}">
        <a class="svc-card tool-card" href="${L(`tools/${t.slug}/`)}">
          <span class="sc-name">${esc(t.name)}</span>
          <span class="sc-desc">${esc(t.blurb)}</span>
          <span class="sc-go">${t.kind === 'policy' ? 'Write a draft' : `Start the ${t.kind === 'hours' ? 'estimate' : 'check'}`} <span class="sc-arrow" aria-hidden="true">${ARROW}</span></span>
        </a>
      </li>`).join('\n      ')}
    </ol>`;
}
export { toolCards };

export function toolsPage() {
  const path = 'tools/';
  const L = linker(path);
  const body = `
${hero(L, {
    title: lines(['Free tools.', '<em>Straight answers.</em>']),
    lede: 'The questions we ask in a first conversation, turned into quick tools you can run yourself. Each one gives you something useful on the page in a few minutes. If you want a second opinion, send it to us and Joel will reply personally.',
    actions: `<a class="btn btn-primary btn-lg" href="#tools">Pick a tool</a>${book('Book a call', 'btn btn-line on-panel')}`,
    aside: rings('hero-rings'),
  })}
<section class="sec" id="tools">
  <div class="wrap">
    ${sectionHead('Pick the one that fits <em>your problem.</em>', 'Free to use, no account, and your answers stay in your browser unless you choose to send them.')}
    ${toolCards(L)}
  </div>
</section>`;
  return {
    path, body, tools: true,
    title: 'Free tools for small businesses',
    description: 'Free self-checks for small businesses and nonprofits: an operations health check, a spreadsheet or system test, an hours back estimator, a website check and an AI policy starter.',
    crumbs: [['Home', ''], ['Free tools', path]],
    pageType: 'CollectionPage',
    schema: [{
      '@type': 'ItemList', '@id': abs(path + '#list'), name: 'Free tools',
      itemListElement: TOOLS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: abs(`tools/${t.slug}/`) })),
    }],
    next: [TOOLS[0].name, `tools/${TOOLS[0].slug}/`],
  };
}

export function toolPage(t, i) {
  const path = `tools/${t.slug}/`;
  const L = linker(path);
  const s = svc(t.service);
  const nxt = TOOLS[i + 1];
  const body = `
${hero(L, {
    title: lines([esc(t.hook[0]), `<em>${esc(t.hook[1])}</em>`]),
    lede: esc(t.blurb),
    actions: `<a class="btn btn-primary btn-lg" href="#tool">${t.kind === 'policy' ? 'Write a draft' : `Start the ${t.kind === 'hours' ? 'estimate' : 'check'}`}</a>`,
    aside: rings('hero-rings'),
  })}
<section class="sec tool-sec">
  <div class="wrap">
    ${toolBlock(L, t)}
  </div>
</section>
<section class="sec">
  <div class="wrap split">
    <div>${sectionHead(`Part of our <em>${esc(s.short.toLowerCase())}</em> work.`)}</div>
    <div class="prose rv">
      <p class="lead">${esc(s.answer)}</p>
      <p>${t.kind === 'policy' ? 'The draft is a starting point, not legal advice. If you hold health, child welfare or immigration records, have a lawyer or privacy officer read it before your board adopts it. If you want help deciding which tools to approve, or training the team, that is what a first call is for.' : 'A self-check can show you where to look. It cannot see the details of how your team actually works, and that is where the real fix usually is. That is what a first call is for.'}</p>
      <div class="cta-row">${book('Book a call', 'btn btn-primary')}<a class="btn btn-line" href="${L(`services/${s.slug}/`)}">How we do it</a></div>
    </div>
  </div>
</section>
<section class="sec sec-tight">
  <div class="wrap">
    <p class="also-h rv">More free tools</p>
    <ul class="also">${TOOLS.filter((o) => o !== t).map((o) => `<li class="rv"><a href="${L(`tools/${o.slug}/`)}">${esc(o.name)}${ARROW}</a></li>`).join('')}</ul>
  </div>
</section>`;
  return {
    path, body, tools: true,
    title: t.title,
    description: t.description,
    crumbs: [['Home', ''], ['Free tools', 'tools/'], [t.short, path]],
    schema: [{
      '@type': 'WebApplication', '@id': abs(path + '#tool'), name: t.name, url: abs(path), description: t.description,
      applicationCategory: 'BusinessApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true, provider: { '@id': abs('#business') },
    }],
    next: nxt ? [nxt.name, `tools/${nxt.slug}/`] : [s.short, `services/${s.slug}/`],
  };
}
