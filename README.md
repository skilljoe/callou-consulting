# Callou Consulting

Multipage site for Callou Consulting, Toronto. Business consulting first, then custom software, AI and data, and websites.

Live: https://skilljoe.github.io/callou-consulting/

## Pages

| Address | Page |
| --- | --- |
| `/` | Home: hero, problem picker, services, the connection map, selected work, founder, FAQ |
| `/services/` | The four services, and how they connect |
| `/services/business-consulting/` and three more | One page per service: approach, signs, outcomes, steps, the work that used it, FAQ |
| `/work/` | All case studies, the connection map, and talks |
| `/work/rebuildmeconnect/` and three more | One page per case study: problem, build, status, services behind it |
| `/about/` | Joel's story, career path, talks, how he works |
| `/speaking/` | Jays Care Foundation and NACCA talks, topics, formats |
| `/insights/` | Article list. Hidden from search until the first piece is published |
| `/contact/` | Booking, the email form, FAQ |
| `404.html` | Catches old one-page links |

## The design idea: the thread

One gold line runs down every page. Each section heading is a node on it, and the line fills in as you scroll. It carries over between pages (page transitions in Chrome, Edge and Safari), and every page ends with a "Next" link to the following page, so the whole site reads as one story: Home, Services, each service, Work, each case study, About, Speaking, Insights, Contact.

Everything is cross-linked: services point to the work that used them, case studies point back to their services and to related articles, and the connection map on Home, Services and Work draws those links so a visitor can hover or tap through them.

## How to edit

All the words live in `src/data.mjs`. The page layouts are in `src/pages.mjs` and `src/layout.mjs`. Styles are in `assets/site.css`, behaviour in `assets/site.js`.

After changing anything in `src/`, rebuild:

```
node build.mjs
```

That rewrites every page, `404.html`, `sitemap.xml`, `robots.txt` and `llms.txt`. Commit the result; GitHub Pages serves it as is. No packages to install.

## Things to fill in (search `src/data.mjs` for `TODO(Joel)`)

- **Domain**: change `SITE.url` and rebuild. Canonical tags, social cards, structured data, sitemap, robots and llms.txt all follow it. Switch `SITE.email` to the domain address at the same time.
- **LinkedIn**: set `SITE.linkedinUrl`. LinkedIn links appear on About, Insights and the footer, and it is added to the structured data.
- **Client quotes**: each case study has a commented-out quote block in `src/pages.mjs`.
- **Articles**: to publish one, set its `status` to `'published'`, add `date` and `body`, rebuild. It gets its own page with article schema, and the Insights page becomes searchable.
- **Speaking topics**: check `SPEAKING_TOPICS` are the ones you want to be booked for.

## Search and AI search

Every page has its own title, description, canonical address and structured data: the business, Joel and the website on every page, plus breadcrumbs, a Service and FAQ for each service, a CreativeWork for each case study, a ProfilePage for About, and an Event for each talk.

## Notes

- Written in Joel's voice ("I"), because clients work with Joel directly.
- No invented testimonials, stats, prices or client results. Talks use only confirmed facts, with no contacts, fees or private quotes.
- Respects Reduce Motion, works without JavaScript (all content is in the HTML), and passes WCAG AA contrast in light and dark mode.
