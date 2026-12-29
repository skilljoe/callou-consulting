// Builds the static site from src/. No dependencies: run `node build.mjs`.
// The HTML it writes is committed, so GitHub Pages serves it as is.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, SERVICES, WORK, VENTURES, ARTICLES, TALKS, NONPROFITS, BHM } from './src/data.mjs';
import { render, abs, esc } from './src/layout.mjs';
import * as P from './src/pages.mjs';
import { TOOLS } from './src/tools.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const out = (rel, html) => {
  const file = join(root, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
};

const pages = [
  P.home(),
  P.servicesPage(),
  ...SERVICES.map((s, i) => P.servicePage(s, i)),
  P.nonprofitPage(),
  P.toolsPage(),
  ...TOOLS.map((t, i) => P.toolPage(t, i)),
  P.workPage(),
  ...[...WORK, ...VENTURES].map((w) => P.caseStudy(w)),
  P.aboutPage(),
  P.speakingPage(),
  P.bhmPage(),
  P.insightsPage(),
  ...ARTICLES.filter((a) => a.status === 'published').map((a) => P.articlePage(a)),
  P.creditPage(),
  P.contactPage(),
  P.privacyPage(),
];

// Real last-changed dates for sitemap.xml. src/lastmod.json keeps a fingerprint and a date per page; a page
// gets today's date (Toronto time) only when its HTML actually changes, so search engines can trust the dates.
const LASTMOD = join(root, 'src/lastmod.json');
const stamps = existsSync(LASTMOD) ? JSON.parse(readFileSync(LASTMOD, 'utf8')) : {};
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });
const lastmod = {};
for (const page of pages) {
  const rel = page.path + 'index.html';
  const html = render(page);
  const hash = createHash('sha256').update(html).digest('hex').slice(0, 16);
  const prev = stamps[page.path];
  let date = today;
  if (prev && prev.hash === hash) date = prev.date;
  else if (!prev && existsSync(join(root, rel)) && readFileSync(join(root, rel), 'utf8') === html) date = SITE.updated;
  stamps[page.path] = { hash, date };
  lastmod[page.path] = date;
  out(rel, html);
}
writeFileSync(LASTMOD, JSON.stringify(Object.fromEntries(Object.entries(stamps).filter(([k]) => k in lastmod).sort()), null, 2) + '\n');

// 404: GitHub Pages serves it at whatever address was missed, so it pins links to the site root.
const base = new URL(SITE.url).pathname;
const nf = render({
  path: '',
  title: 'Page not found',
  description: 'That page has moved or never existed.',
  noindex: true,
  body: `<section class="hero hero-404"><div class="wrap hero-grid"><div class="hero-main">
    <h1 class="hero-h"><span class="line"><span>This page</span></span> <span class="line"><span style="--i:1"><em>has moved on.</em></span></span></h1>
    <p class="hero-lede">The address may be from the old one-page site. Everything is still here, just better organized.</p>
    <div class="cta-row"><a class="btn btn-primary btn-lg" href="./">Back to the start</a><a class="btn btn-line on-panel" href="services/">Services</a><a class="btn btn-line on-panel" href="work/">Work</a></div>
  </div></div></section>`,
}).replace('<head>', `<head>\n<base href="${base}" />`).replace(/<link rel="canonical"[^>]*>\n/, '');
out('404.html', nf);

// sitemap.xml: every indexable page.
const indexable = pages.filter((p) => !p.noindex);
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map((p) => `  <url>\n    <loc>${abs(p.path)}</loc>\n    <lastmod>${lastmod[p.path]}</lastmod>\n  </url>`).join('\n')}
</urlset>
`);

// IndexNow key file: proves to search engines that the key belongs to this site.
out(`${SITE.indexNowKey}.txt`, SITE.indexNowKey + '\n');

out('robots.txt', `# AI search and assistant crawlers are welcome: they are how the site gets cited.
User-agent: *
Allow: /

Sitemap: ${abs('sitemap.xml')}
`);

const S = (s) => SERVICES.find((x) => x.slug === s);
out('llms.txt', `# Callou Consulting

> ${SITE.oneLiner} Clients are in Canada and the Caribbean, and Callou Consulting works with clients anywhere.

## Services

${SERVICES.map((s) => `- [${s.name}](${abs(`services/${s.slug}/`)}): ${s.answer}`).join('\n')}
- [Nonprofits](${abs('services/nonprofits/')}): ${NONPROFITS.answer}

## Work

${WORK.map((w) => `- [${w.name}](${abs(`work/${w.slug}/`)}): ${w.summary} Client: ${w.client}, ${w.where}. Services: ${w.services.map((s) => S(s).short).join(', ')}.`).join('\n')}

## Free tools

${TOOLS.map((t) => `- [${t.name}](${abs(`tools/${t.slug}/`)}): ${t.description}`).join('\n')}

## Ventures

${VENTURES.map((v) => `- [${v.name}](${abs(`work/${v.slug}/`)}): ${v.summary} ${v.status}`).join('\n')}

## About

- [Joel Callou](${abs('about/')}): founder. Studied law at the University of the West Indies; senior business analyst at Skillhat, where he started in the cohort; Director of Growth and Business at Touch of Class Soccer; member acquisition at Obsidi by BPTN (2022). Writes the [${SITE.newsletter.name}](${SITE.newsletter.substack}) newsletter.

## Speaking

${TALKS.map((t) => `- [${t.title}](${abs('speaking/#' + t.slug)}): ${t.role}, ${t.orgFull}, ${t.when}.${t.event ? ' ' + t.event + '.' : ''}`).join('\n')}

- [Black History Month talks](${abs('speaking/black-history-month/')}): ${BHM.description}
- [Bio, introduction and photo for organizers](${abs('speaking/#organizers')})

## Articles

${ARTICLES.filter((a) => a.status === 'published').map((a) => `- [${a.title}](${abs(`insights/${a.slug}/`)}): ${a.teaser}`).join('\n')}

## Contact

- [Book a call](${SITE.bookingUrl})
- [Contact page and FAQ](${abs('contact/')})
- [Website](${SITE.url})
`);

console.log(`Built ${pages.length} pages + 404, sitemap (${indexable.length} URLs), robots.txt, llms.txt`);
void esc;
