# Callou Consulting

Multipage site for Callou Consulting, Toronto. Business consulting first, then custom software, AI and data, and websites.

Live: https://joelcallou.com/ (GitHub Pages, custom domain set by the `CNAME` file)

## Pages

| Address | Page |
| --- | --- |
| `/` | Home: hero, the line-up of builds, logos, proof, problem picker, services, process, free tools, founder, FAQ |
| `/services/` | The four services, and how they connect |
| `/services/business-consulting/` and three more | One page per service: approach, signs, outcomes, steps, the work that used it, FAQ |
| `/work/` | Client work, ventures, the connection map, and talks |
| `/work/rebuildmeconnect/` and three more | One page per case study: problem, build, status, services behind it |
| `/work/openpinna/`, `/work/demand-trades/`, `/work/clearance-club/` | Ventures: Joel's startup, a Callou Consulting division and his e-commerce store, with milestones |
| `/about/` | Joel's story, career path, talks, how he works |
| `/speaking/` | Jays Care Foundation, YRDSB and NACCA talks, topics, formats, and the organizer kit (`SPEAKER_KIT`) |
| `/speaking/black-history-month/` | Talks for February events (`BHM` in `src/data.mjs`) |
| `/tools/` and five more | The free tools, including the AI policy starter |
| `/insights/` | The Count on Callou newsletter, plus articles once they are published. Drafts never appear on any page |
| `/contact/` | Booking, the contact form, FAQ |
| `404.html` | Catches old one-page links |

## The design idea: paper, soft on the eyes

Warm paper instead of white and warm ink instead of black, generous space, DM Serif Display for headlines and DM Sans for everything else. Buttons are ink, and honey is the single accent, used sparingly. The blocks that used to be dark are now soft cream panels. The home page opens with four threads (one per service) that redraw themselves to match the changing headline: a route map for the plan, rings for the systems, stacked screens for the software, an opening flower for what comes next. Beside them is a question box ("What is slowing your business down?"): sending emails the words to us, shows a matching reply and a free check on the spot, and asks where to reply. Four common answers take turns inside the box; tapping one fills it in. The replies and the words that pick them are in `ASK` in `src/pages.mjs`. Right after it, the line-up shows every build and venture on its own phone, in one straight row that swipes on small screens; its order and one-line descriptions are in `LINEUP` in `src/pages.mjs`. The numbers section draws one dot per person for the two biggest talks. Motion is short and settles. Hovers change colour in about 0.2 seconds, sections rise 12px as they arrive, the headline word and the rotating answer crossfade, and numbers count up. What keeps moving is the drawing beside each headline: the threads on the home page (`assets/home.js`) and, on the other pages, the atom: three tilted orbits and an inner one (honey, teal, indigo and clay, each shading from faint at the back to full colour at the front) turn and gently rock around a nucleus, with electrons passing behind and in front of it, and it rests while off screen. It keeps turning with Reduce Motion on, at half speed, so every visitor sees it. Nothing else loops, drifts or moves the page on its own, and the header stays put. With Reduce Motion on, only the fades remain. Hero text is never faded in: it is on screen from the first paint.

Every page ends with a "Next" link to the following page, so the whole site reads as one story: Home, Services, each service, Work, each case study, About, Speaking, Insights, Contact.

Everything is cross-linked: services point to the work that used them, case studies point back to their services and to related articles, and the connection map on Services and Work draws those links so a visitor can hover or tap through them.

## How to edit

All the words live in `src/data.mjs`. The page layouts are in `src/pages.mjs` and `src/layout.mjs`. Styles are in `assets/site.css`, behaviour in `assets/site.js`.

After changing anything in `src/`, rebuild:

```
node build.mjs
```

That rewrites every page, `404.html`, `sitemap.xml`, `robots.txt` and `llms.txt`. Commit the result; GitHub Pages serves it as is. No packages to install.

After GitHub Pages publishes a change, run `node indexnow.mjs` to tell Bing and other IndexNow engines which pages to recrawl.

`src/lastmod.json` keeps a fingerprint of each page. A page's date in `sitemap.xml` moves to today only when its HTML changes, so commit that file with the pages.

## Things to fill in (search `src/data.mjs` for `TODO(Joel)`)

- **Profiles**: add each new Callou Consulting profile (LinkedIn company page, Google Business Profile, Clutch) to `SITE.profiles` and rebuild. It feeds the business's `sameAs`, which tells AI engines those pages are the same firm.
- **Domain**: change `SITE.url` and rebuild. Canonical tags, social cards, structured data, sitemap, robots and llms.txt all follow it. `SITE.email` is hello@joelcallou.com.
- **LinkedIn**: `SITE.linkedinUrl` drives the LinkedIn links and structured data.
- **Client quotes**: each case study has a commented-out quote block in `src/pages.mjs`.
- **Articles**: to publish one, set its `status` to `'published'`, add `date` and `body`, rebuild. It gets its own page with article schema and joins the connection map and the "From the notebook" links.
- **Contact form and tools**: messages go through Web3Forms to the inbox its access key was made for. Put the key in `SITE.web3formsKey` in `src/data.mjs` and rebuild. One key covers every page, with no activation step. To send to a different inbox, make a new key at web3forms.com for that address. While the key is empty the forms fall back to the old FormSubmit alias (`SITE.formSubmitAlias`).
- **Speaking topics**: check `SPEAKING_TOPICS` are the ones you want to be booked for.

## Search and AI search

Every page has its own title, description, canonical address and structured data: the business, Joel and the website on every page, plus breadcrumbs, a Service and FAQ for each service, a CreativeWork for each case study, an Organization for each venture, a Periodical for the newsletter, a ProfilePage for About, and an Event for each talk.

## Notes

- Business pages say "we"; About, Speaking, the founder section and the newsletter say "I".
- No invented testimonials, stats, prices or client results. Talks use only confirmed facts, with no contacts, fees or private quotes.
- Respects Reduce Motion, works without JavaScript (all content is in the HTML), and passes WCAG AA contrast in light and dark mode.
