# Callou Consulting

One-page site for Callou Consulting, Toronto. Business consulting first, not just websites.

## What is here

- `index.html`: the one-pager. Animated charcoal and gold hero with a founder line, interactive "What problem are you trying to solve?" selector, four service pillars (business consulting, custom software and web apps, AI and data, websites and installable apps), sectors, work for RebuildMeConnect, QuickPOS, Spanvo and Cara Burke, how an engagement runs, About Joel, and contact.
- `assets/`: hero background, portrait, app icons and the social sharing image (`og-image.jpg`, 1200x630).
- `manifest.webmanifest`: lets phones install the site as a home-screen app.

## Things to fill in (search the page for `TODO(Joel)`)

- **Booking link**: set `SITE.bookingUrl` near the top of the script in `index.html` to a Cal.com or Calendly link. Every "Book a call" button switches to it. Until then they open an email.
- **LinkedIn**: set `SITE.linkedinUrl`. The link in About stays hidden until then.
- **Client quote**: a ready-made quote block sits, commented out, under the Work section.
- **Insights**: the three draft pieces are commented out. Publish one, then bring the section and its nav links back.
- **Domain**: when a custom domain is live, update `og:url` and `og:image` in the page head, and switch the contact email to the domain address.

## Notes

- Written in Joel's voice ("I"), because clients work with Joel directly.
- No invented testimonials, stats, prices or client results.
- The "Website by Callou Consulting" credit-line explainer was removed from the homepage (it is in git history) so it can become its own page for clients.
