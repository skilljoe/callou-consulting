# Callou Consulting

One-page site for Callou Consulting, Toronto. Business consulting first, not just websites.

## What is here

- `index.html`: the one-pager. Animated charcoal and gold hero with a founder line, interactive "What problem are you trying to solve?" selector, four service pillars (business consulting, custom software and web apps, AI and data, websites and installable apps), sectors, work for RebuildMeConnect, QuickPOS, Spanvo and Cara Burke, how an engagement runs, About Joel, and contact.
- `assets/`: hero background, portrait, app icons and the social sharing image (`og-image.jpg`, 1200x630).
- `manifest.webmanifest`: lets phones install the site as a home-screen app.
- Search and AI search: structured data (JSON-LD) in the page head describes the business, Joel and the FAQ. `sitemap.xml`, `robots.txt` and `llms.txt` sit at the root; `robots.txt` only takes effect once the site is on its own domain.

## Things to fill in (search the page for `TODO(Joel)`)

- **Booking link**: done. Every "Book a call" button opens https://calendly.com/joecallou. To change it, replace that address in `index.html` (the buttons and `SITE.bookingUrl`).
- **LinkedIn**: set `SITE.linkedinUrl`. The link in About stays hidden until then.
- **Client quote**: a ready-made quote block sits, commented out, under the Work section.
- **Insights**: the three draft pieces are commented out. Publish one, then bring the section and its nav links back.
- **Domain**: when a custom domain is live, replace `skilljoe.github.io/callou-consulting` everywhere (canonical, `og:url`, `og:image`, the JSON-LD, `sitemap.xml`, `robots.txt`, `llms.txt`), and switch the contact email to the domain address.
- **LinkedIn in search data**: add the profile URL to both `sameAs` lists in the JSON-LD.

## Notes

- Written in Joel's voice ("I"), because clients work with Joel directly.
- No invented testimonials, stats, prices or client results.
- The "Website by Callou Consulting" credit-line explainer was removed from the homepage (it is in git history) so it can become its own page for clients.
