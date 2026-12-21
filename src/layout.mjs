// Shared page shell: head, header, menu, the gold thread, next chapter, footer.
import { SITE, SERVICES, WORK, FORM } from './data.mjs';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Asset version = a hash of the file itself, so browsers and the CDN pick up every change to the
// stylesheet or script the moment a page that references it is deployed, even on the same day.
const ver = (file) => createHash('sha256').update(readFileSync(new URL(`../assets/${file}`, import.meta.url))).digest('hex').slice(0, 10);
const VER = { css: ver('site.css'), js: ver('site.js'), tcss: ver('tools.css'), tjs: ver('tools.js'), hjs: ver('home.js') };

// Content Security Policy, sent as a meta tag because GitHub Pages cannot set response headers.
// Only our own files may run, plus the three small inline scripts below, allowed by their exact hash,
// so any script injected into a page is refused. The form posts only to the form service.
const INLINE = {
  js: "document.documentElement.classList.replace('no-js','js')",
  rules: '{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"selector_matches":"[target=_blank]"}}]},"eagerness":"moderate"}]}',
  site: `window.SITE=${JSON.stringify({ bookingUrl: SITE.bookingUrl, email: SITE.email, formEndpoint: FORM.endpoint, formKey: FORM.key })}`,
};
const sha = (t) => `'sha256-${createHash('sha256').update(t).digest('base64')}'`;
const FORM_ORIGIN = new URL(FORM.endpoint).origin;
const CSP = [
  "default-src 'self'",
  `script-src 'self' ${Object.values(INLINE).map(sha).join(' ')}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self' ${FORM_ORIGIN}`,
  `form-action 'self' ${FORM_ORIGIN} mailto:`,
  "base-uri 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests',
].join('; ');

export const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Paths are site relative with a trailing slash ('' is home). Links are written relative,
// so the site works on github.io today and on its own domain later without changes.
export const depth = (path) => (path.match(/\//g) || []).length;
export const linker = (from) => (to) => {
  const up = '../'.repeat(depth(from));
  return (up + to) || './';
};
export const abs = (path) => SITE.url + path;

export const svc = (slug) => SERVICES.find((s) => s.slug === slug);
export const wrk = (slug) => WORK.find((w) => w.slug === slug);

export const NAV = [
  ['Services', 'services/'],
  ['Free tools', 'tools/'],
  ['Work', 'work/'],
  ['About', 'about/'],
  ['Speaking', 'speaking/'],
  ['Insights', 'insights/'],
  ['Contact', 'contact/'],
];

const LOGO = `<svg class="logo" width="40" height="40" viewBox="0 0 48 48" fill="none" aria-hidden="true">
  <circle class="logo-a" cx="19" cy="24" r="13" stroke="var(--gold)" stroke-width="2.5"/>
  <circle class="logo-b" cx="29" cy="24" r="13" stroke="currentColor" stroke-width="2.5" opacity=".85"/>
</svg>`;

const ARROW = '<svg class="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ARROW_OUT = '<svg class="arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export { ARROW, ARROW_OUT };

export const book = (label = 'Book a call', cls = 'btn btn-primary') =>
  `<a class="${cls}" data-book href="${SITE.bookingUrl}" target="_blank" rel="noopener">${label}<span class="sr-only"> (opens Calendly in a new tab)</span></a>`;

// ---------- Structured data ----------
const ID = {
  business: () => abs('#business'),
  person: () => abs('#joel'),
  website: () => abs('#website'),
};

export function personNode(full = false) {
  const sameAs = [SITE.bookingUrl, SITE.newsletter.substack];
  if (SITE.linkedinUrl) sameAs.unshift(SITE.linkedinUrl);
  const node = {
    '@type': 'Person',
    '@id': ID.person(),
    name: SITE.founder,
    jobTitle: 'Founder',
    url: abs('about/'),
    image: abs('assets/joel-callou.jpg'),
    worksFor: { '@id': ID.business() },
    sameAs,
  };
  if (full) {
    Object.assign(node, {
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of the West Indies' },
      homeLocation: { '@type': 'City', name: 'Toronto' },
      knowsAbout: ['Business analysis', 'Operations', 'AI and data', 'Custom software', 'Nonprofit technology'],
      description: 'Founder of Callou Consulting and OpenPinna. Studied law at the University of the West Indies; senior business analyst at Skillhat, where he started in the cohort; Director of Growth and Business at Touch of Class Soccer. Guest speaker for Jays Care Foundation, YRDSB and NACCA. Writes the Count on Callou newsletter.',
    });
  }
  return node;
}

export function businessNode() {
  return {
    '@type': 'ProfessionalService',
    '@id': ID.business(),
    name: SITE.name,
    url: SITE.url,
    description: SITE.oneLiner,
    slogan: 'Your partner for what comes next.',
    image: abs('assets/og-image.jpg'),
    logo: abs('assets/icon-512.png'),
    email: SITE.email,
    founder: { '@id': ID.person() },
    address: { '@type': 'PostalAddress', addressLocality: 'Toronto', addressRegion: 'ON', addressCountry: 'CA' },
    areaServed: [
      { '@type': 'City', name: 'Toronto', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario, Canada' } },
      { '@type': 'City', name: 'Kingston', containedInPlace: { '@type': 'Country', name: 'Jamaica' } },
      { '@type': 'Place', name: 'Greater Toronto Area' },
      { '@type': 'Country', name: 'Canada' },
      { '@type': 'Country', name: 'Jamaica' },
      { '@type': 'Place', name: 'Caribbean' },
    ],
    knowsAbout: ['Business process improvement', 'Operations consulting', 'Custom software development', 'Web applications', 'AI and data', 'Website development', 'Nonprofit technology'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Services',
      itemListElement: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: abs(`services/${s.slug}/`) } })),
    },
    potentialAction: { '@type': 'ReserveAction', target: SITE.bookingUrl, name: 'Book a call' },
    sameAs: SITE.profiles.length ? SITE.profiles : undefined,
  };
}

export const websiteNode = () => ({
  '@type': 'WebSite', '@id': ID.website(), url: SITE.url, name: SITE.name, inLanguage: 'en-CA', publisher: { '@id': ID.business() },
});

export const faqNode = (path, items) => ({
  '@type': 'FAQPage',
  '@id': abs(path + '#faq'),
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

function breadcrumbNode(page) {
  if (!page.crumbs) return null;
  return {
    '@type': 'BreadcrumbList',
    '@id': abs(page.path + '#breadcrumb'),
    itemListElement: page.crumbs.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })),
  };
}

function schema(page) {
  const webpage = {
    '@type': page.pageType || 'WebPage',
    '@id': abs(page.path + '#webpage'),
    url: abs(page.path),
    name: page.title,
    description: page.description,
    inLanguage: 'en-CA',
    isPartOf: { '@id': ID.website() },
    about: { '@id': page.about || ID.business() },
    // Google wants a full date and time here (Search Console flagged the date-only form on the profile page).
    dateModified: `${SITE.updated}T00:00:00-05:00`,
  };
  const bc = breadcrumbNode(page);
  if (bc) webpage.breadcrumb = { '@id': bc['@id'] };
  if (page.mainEntity) webpage.mainEntity = page.mainEntity;
  const graph = [webpage, bc, ...(page.schema || [])].filter(Boolean);
  // Every page can resolve the business, person and website ids.
  const ids = new Set(graph.map((n) => n['@id']));
  if (!ids.has(ID.business())) graph.push(businessNode());
  if (!ids.has(ID.person())) graph.push(personNode());
  if (!ids.has(ID.website())) graph.push(websiteNode());
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 1);
  return json.replace(/</g, '\\u003c');
}

// ---------- Shell ----------
export function render(page) {
  const L = linker(page.path);
  const cur = (p) => (page.path === p || (p !== '' && page.path.startsWith(p)) ? ' aria-current="page"' : '');
  const fullTitle = page.path === '' ? page.title : `${page.title} · Callou Consulting`;
  const robots = page.noindex ? '<meta name="robots" content="noindex, follow" />' : '';
  const crumbs = page.crumbs && page.crumbs.length > 1
    ? `<nav class="crumbs" aria-label="Breadcrumb"><ol>${page.crumbs.map(([n, p], i) =>
      i === page.crumbs.length - 1 ? `<li><span aria-current="page">${esc(n)}</span></li>` : `<li><a href="${L(p)}">${esc(n)}</a></li>`).join('')}</ol></nav>`
    : '';

  return `<!doctype html>
<html lang="en-CA" class="no-js">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta http-equiv="Content-Security-Policy" content="${CSP}" />
<meta name="color-scheme" content="light" />
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(page.description)}" />
${robots}
<link rel="canonical" href="${abs(page.path)}" />
<link rel="icon" href="${L('assets/icon.svg')}" type="image/svg+xml" />
<link rel="apple-touch-icon" href="${L('assets/icon-180.png')}" />
<link rel="manifest" href="${L('manifest.webmanifest')}" />
<meta name="theme-color" content="#faf8f3" />
<meta property="og:type" content="${page.ogType || 'website'}" />
<meta property="og:site_name" content="Callou Consulting" />
<meta property="og:locale" content="en_CA" />
<meta property="og:title" content="${esc(page.ogTitle || page.title)}" />
<meta property="og:description" content="${esc(page.description)}" />
<meta property="og:url" content="${abs(page.path)}" />
<meta property="og:image" content="${abs('assets/og-image.jpg')}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Callou Consulting, Toronto" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="preload" href="${L('assets/fonts/dm-sans-latin-opsz-normal.woff2')}" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="${L('assets/fonts/dm-serif-display-latin-400-normal.woff2')}" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="${L('assets/site.css')}?v=${VER.css}" />${page.tools ? `\n<link rel="stylesheet" href="${L('assets/tools.css')}?v=${VER.tcss}" />` : ''}
<script>${INLINE.js}</script>
<script type="application/ld+json">
${schema(page)}
</script>
<script type="speculationrules">${INLINE.rules}</script>
</head>
<body class="${page.bodyClass || ''}">
<a class="skip" href="#main">Skip to content</a>

<header class="site">
  <div class="wrap bar">
    <a class="wordmark" href="${L('')}"${page.path === '' ? ' aria-current="page"' : ''}>${LOGO}<span class="wm-text"><span class="wm-name">Callou</span><span class="wm-sub">Consulting</span></span><span class="sr-only">, home</span></a>
    <nav class="primary" aria-label="Main">
      ${NAV.map(([n, p]) => `<a href="${L(p)}"${cur(p)}>${n}</a>`).join('\n      ')}
    </nav>
    ${book('Book a call', 'btn btn-primary btn-sm nav-cta')}
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu"><span class="mb-lines" aria-hidden="true"></span><span class="mb-label">Menu</span></button>
  </div>
</header>

<div class="menu" id="menu" hidden>
  <div class="wrap menu-inner">
    <nav aria-label="Menu">
      <ol class="menu-list">
        <li><a href="${L('')}">Home</a></li>
        ${NAV.map(([n, p], i) => `<li><a href="${L(p)}"${cur(p)}>${n}</a></li>`).join('\n        ')}
      </ol>
    </nav>
    <div class="menu-side">
      <p class="menu-h">Services</p>
      <ul>${SERVICES.map((s) => `<li><a href="${L(`services/${s.slug}/`)}">${esc(s.short)}</a></li>`).join('')}</ul>
      <p class="menu-h">Work</p>
      <ul>${WORK.map((w) => `<li><a href="${L(`work/${w.slug}/`)}">${esc(w.name)}</a></li>`).join('')}</ul>
      ${book('Book a call', 'btn btn-primary')}
    </div>
  </div>
</div>

<main id="main" tabindex="-1">
${crumbs}
${page.body}
</main>

${page.next ? nextChapter(L, page.next) : ''}

${footer(L)}

<dialog class="sheet" id="app-sheet" aria-labelledby="app-title">
  <div class="sheet-inner">
    <button class="sheet-close" type="button" data-close-sheet aria-label="Close">&times;</button>
    <svg width="52" height="52" viewBox="0 0 48 48" fill="none" aria-hidden="true" class="sheet-icon"><rect x="2" y="2" width="44" height="44" rx="11" fill="#1c1a17"/><circle cx="20" cy="24" r="10" stroke="#d9a94a" stroke-width="2.2"/><circle cx="28" cy="24" r="10" stroke="#f5efe3" stroke-width="2.2" opacity=".9"/></svg>
    <h2 id="app-title">Get the Callou Consulting app</h2>
    <ol class="app-steps">
      <li><span>Tap <strong>Share</strong> in your browser's toolbar. On newer iPhones, tap <strong>&middot;&middot;&middot;</strong> next to the address first, then <strong>Share</strong>.</span></li>
      <li><span>Scroll down and tap <strong>Add to Home Screen</strong>. If you don't see it, tap <strong>View More</strong>.</span></li>
      <li><span>Tap <strong>Add</strong>. The Callou Consulting icon appears on your home screen.</span></li>
    </ol>
    <button class="btn btn-primary" type="button" data-close-sheet>Got it</button>
  </div>
</dialog>

<script>${INLINE.site}</script>
<script src="${L('assets/site.js')}?v=${VER.js}" defer></script>${page.home ? `\n<script src="${L('assets/home.js')}?v=${VER.hjs}" defer></script>` : ''}${page.tools ? `\n<script src="${L('assets/tools.js')}?v=${VER.tjs}" defer></script>` : ''}
</body>
</html>
`;
}

function nextChapter(L, [label, path]) {
  return `<nav class="next-chapter" aria-label="Next page">
  <a class="nc-link" href="${L(path)}">
    <span class="wrap nc-inner">
      <span class="nc-top"><span class="nc-k">Next</span></span>
      <span class="nc-title"><span class="nc-label">${esc(label)}</span><span class="nc-arrow" aria-hidden="true">${ARROW}</span></span>
    </span>
  </a>
</nav>`;
}

function footer(L) {
  return `<footer class="site-foot">
  <div class="wrap">
    <div class="f-cta">
      <p class="f-big">Tell us what is <em>not working.</em></p>
      <div class="f-cta-row">${book('Book a call')}<a class="btn btn-line on-panel" href="${L('contact/')}">Other ways to reach us</a></div>
    </div>
    <div class="f-cols">
      <div>
        <p class="f-h">Services</p>
        <ul>${SERVICES.map((s) => `<li><a href="${L(`services/${s.slug}/`)}">${esc(s.short)}</a></li>`).join('')}</ul>
      </div>
      <div>
        <p class="f-h">Work</p>
        <ul>${WORK.map((w) => `<li><a href="${L(`work/${w.slug}/`)}">${esc(w.name)}</a></li>`).join('')}</ul>
      </div>
      <div>
        <p class="f-h">Callou</p>
        <ul>
          <li><a href="${L('about/')}">About Joel</a></li>
          <li><a href="${L('speaking/')}">Speaking</a></li>
          <li><a href="${L('tools/')}">Free tools</a></li>
          <li><a href="${L('insights/')}">Insights</a></li>
          <li><a href="${L('contact/')}">Contact</a></li>
          <li><a href="${L('contact/')}#faq">Questions</a></li>
          ${SITE.linkedinUrl ? `<li><a href="${SITE.linkedinUrl}" target="_blank" rel="noopener me">LinkedIn</a></li>` : ''}
        </ul>
      </div>
      <div>
        <p class="f-h">Toronto</p>
        <p class="f-small">Small businesses and nonprofits across the GTA and the Caribbean, and anywhere a call can reach. Speaker for <a href="${L('speaking/')}">Jays Care Foundation, YRDSB and NACCA</a>. Writes <a href="${SITE.newsletter.substack}" target="_blank" rel="noopener">${SITE.newsletter.name}</a>.</p>
        <p class="f-small"><a href="mailto:${SITE.email}">${SITE.email}</a></p>
        <button class="btn btn-line on-panel btn-sm" type="button" data-open-app>Get the app</button>
      </div>
    </div>
    <div class="f-base">
      <p>&copy; 2026 Callou Consulting &middot; Toronto, Ontario &middot; <a href="${L('privacy/')}">Privacy</a></p>
      <p class="f-credit">Website by <a href="${L('website-by-callou/')}">Callou Consulting</a></p>
    </div>
  </div>
  <p class="f-mark" aria-hidden="true">Callou</p>
</footer>`;
}

// ---------- Generative cover art for each piece of work (no stock photos, no fake screenshots) ----------
function rng(seed) {
  let s = seed * 9301 + 49297;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
// Real screenshots of the live builds (assets/work/), captured at 1440px and on an iPhone 13.
// `cover` gives the 3:2 card image; `caseShots` gives the desktop and phone pair for a case study.
export function cover(w, { label = true, L = (p) => p, sizes = '(min-width: 820px) 45vw, 92vw', eager = false } = {}) {
  if (w.shot) {
    const src = (n) => L(`assets/work/${w.slug}-card-${n}.webp`);
    return `<img class="cover-shot" src="${src(640)}" srcset="${src(640)} 640w, ${src(1280)} 1280w" sizes="${sizes}" width="1280" height="853" alt="Screenshot of ${esc(w.shot)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" />`;
  }
  return art(w, { label });
}

export function caseShots(L, w) {
  const d = (n) => L(`assets/work/${w.slug}-desktop-${n}.webp`);
  const p = (n) => L(`assets/work/${w.slug}-phone-${n}.webp`);
  return `<figure class="shots">
  <img class="shot-d" src="${d(1440)}" srcset="${d(800)} 800w, ${d(1440)} 1440w" sizes="(min-width: 1300px) 1200px, 94vw" width="1440" height="900" alt="Screenshot of ${esc(w.shot)} on a desktop browser" fetchpriority="high" decoding="async" />
  <img class="shot-p" src="${p(300)}" srcset="${p(300)} 300w, ${p(600)} 600w" sizes="(min-width: 1300px) 260px, 22vw" width="600" height="1022" alt="Screenshot of ${esc(w.shot)} on a phone" loading="lazy" decoding="async" />
</figure>`;
}

function art(w, { label = true } = {}) {
  const r = rng(w.seed);
  const rings = [];
  const cx = 260 + r() * 80, cy = 200 + r() * 30;
  for (let i = 0; i < 4; i++) {
    const rx = 90 + r() * 120, ry = 60 + r() * 90, rot = Math.round(r() * 180);
    const dx = (r() - 0.5) * 140, dy = (r() - 0.5) * 70;
    rings.push(`<ellipse cx="${(cx + dx).toFixed(1)}" cy="${(cy + dy).toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" transform="rotate(${rot} ${(cx + dx).toFixed(1)} ${(cy + dy).toFixed(1)})" stroke-width="${i === 0 ? 2.4 : 1.2}" opacity="${i === 0 ? 1 : 0.55}" pathLength="1" />`);
  }
  const dots = Array.from({ length: 5 }, () => `<circle cx="${(120 + r() * 360).toFixed(0)}" cy="${(80 + r() * 240).toFixed(0)}" r="${(1.5 + r() * 2).toFixed(1)}" fill="var(--gold)" />`).join('');
  return `<svg class="cover-art" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><pattern id="g-${w.slug}" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="rgba(31,30,28,.06)" stroke-width="1"/></pattern>
  <radialGradient id="glow-${w.slug}" cx="${(cx / 6).toFixed(0)}%" cy="${(cy / 4).toFixed(0)}%" r="45%"><stop offset="0" stop-color="#d9a94a" stop-opacity=".28"/><stop offset="1" stop-color="#d9a94a" stop-opacity="0"/></radialGradient></defs>
  <rect width="600" height="400" fill="#16130f"/><rect width="600" height="400" fill="url(#g-${w.slug})"/><rect width="600" height="400" fill="url(#glow-${w.slug})"/>
  <g fill="none" stroke="#d9a94a" class="cover-rings">${rings.join('')}</g>${dots}
  ${label ? `<text x="28" y="372" class="cover-label">${esc(w.kind)} · ${esc(w.sector)}</text>` : ''}
</svg>`;
}
