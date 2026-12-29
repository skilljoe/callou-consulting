// Everything the site says lives in this file. Edit here, then run `node build.mjs`.
// Rules for this content: Callou Consulting speaks as "we" (services, work, FAQ); Joel's own story
// (About, Speaking, his ventures and articles) stays in his voice ("I"). No invented clients, numbers, prices or quotes.

export const SITE = {
  // The site's home address. Canonical tags, social cards, structured data, sitemap.xml,
  // robots.txt and llms.txt all follow it. The CNAME file at the repo root must match it.
  url: 'https://joelcallou.com/',
  name: 'Callou Consulting',
  founder: 'Joel Callou',
  bookingUrl: 'https://calendly.com/joecallou',
  email: 'hello@joelcallou.com', // Forwards to Joel's inbox, and is where the forms deliver too.
  linkedinUrl: 'https://www.linkedin.com/in/callou876/',
  // Callou Consulting's own profiles elsewhere. They go into the business's structured data (sameAs), which
  // tells AI engines these pages are the same firm. Add each one once it is live: the LinkedIn company page,
  // Google Business Profile, Clutch, hellodarwin, GoodFirms. Only real, public profile addresses.
  profiles: ['https://www.linkedin.com/in/callou876/', 'https://clutch.co/profile/callou-consulting'],
  city: 'Toronto',
  // The contact form and the tools send through Web3Forms, which emails each message to the address the
  // access key was made for. The key is public by design (it can only send to that inbox) and one key covers
  // every page, with no activation step. Get one at web3forms.com by entering the inbox address, then paste it here.
  // While the key is empty, the forms keep using the older FormSubmit alias below, so nothing breaks meanwhile.
  web3formsKey: 'd1898680-37b2-489a-a6d4-4c547fe8ac1c',
  formSubmitAlias: 'https://formsubmit.co/ajax/5ece9387005f96de6fe8e24c724f4711',
  // Count on Callou, Joel's newsletter.
  newsletter: { name: 'Count on Callou', substack: 'https://countoncallou.substack.com/', linkedin: 'https://www.linkedin.com/newsletters/7526708787055951872/' },
  oneLiner: 'Callou Consulting is a Toronto consultancy, run by founder Joel Callou, that helps small businesses and nonprofits in the Greater Toronto Area fix how their operations run, then builds what they need: custom software and web apps, AI and data tools, and websites.',
  updated: '2026-12-04',
  // IndexNow tells Bing (which ChatGPT search draws on) and other engines when pages change. The key is public
  // by design: build.mjs writes it to /<key>.txt, and `node indexnow.mjs` submits every sitemap URL after a deploy.
  indexNowKey: 'e8d50998c321528b0f8fe7e9c7e658b4',
};

// The form service in use, worked out from the settings above.
export const FORM = SITE.web3formsKey
  ? { endpoint: 'https://api.web3forms.com/submit', key: SITE.web3formsKey, name: 'Web3Forms', host: 'web3forms.com', honey: 'botcheck' }
  : { endpoint: SITE.formSubmitAlias, key: '', name: 'FormSubmit', host: 'formsubmit.co', honey: '_honey' };

export const SERVICES = [
  {
    slug: 'business-consulting',
    n: '01',
    short: 'Business consulting',
    name: 'Business consulting, strategy and operations',
    title: 'Small business consulting in Toronto',
    description: 'Joel Callou helps GTA small businesses and nonprofits see where the work breaks down, then fix how it runs, before anyone talks about software.',
    tag: 'The core offer',
    headline: ['See the problem clearly.', 'Then fix how it runs.'],
    answer: 'We help small businesses and nonprofits in the GTA see where the work breaks down, then fix how it runs, before anyone talks about software.',
    lede: 'Most clients come to us asking for a website or an app. The real problem is usually underneath: a process held together by memory, work done by hand that a system should do, numbers nobody trusts. We sit with how the work really moves through your business, find where it breaks, and agree on a practical path. Sometimes the fix is a process. Sometimes it is a tool. You will know which, and why.',
    who: 'Owners and directors carrying too much in their heads',
    signs: [
      'Everything runs through one person, and that person is tired.',
      'The same question gets answered three different ways, depending on who you ask.',
      'You are about to buy software and are not sure it fixes the real problem.',
      'The business has grown, and the way you work has not caught up.',
    ],
    gets: [
      ['A clear read of the problem', 'Where the work actually breaks, written in plain language, not a slide deck.'],
      ['A practical plan', 'Ordered by what matters first, sized to the team you have.'],
      ['A straight answer on tools', 'Whether the fix is a process, a tool, or both, and why.'],
      ['The build, if you want it', 'Done by the same person who made the plan, so nothing gets lost in a handover.'],
    ],
    steps: [
      ['Listen', 'You walk us through how the work moves today, including the parts nobody wrote down.'],
      ['Map', 'We find where it breaks: the handoffs, the bottlenecks, the numbers nobody trusts.'],
      ['Agree the fix', 'A plan in plain language before anything gets built. No surprises dressed up as scope.'],
    ],
    faq: [
      ['Do I need a consultant, or just software?', 'If you are not sure the software fixes the real problem, start with consulting. Sometimes the fix is a process. Sometimes it is a tool. You will know which, and why, before you spend money on either.'],
      ['Do you only advise, or do you build too?', 'Both. The same person who makes the plan builds what it needs: custom software, AI and data tools, or a website. Nothing gets lost between the advice and the build.'],
      ['Do you work with nonprofits?', 'Yes. Our first client engagement was RebuildMeConnect for Re-Build Me Inc., a nonprofit serving young people in Brampton and Toronto. The consulting came first. The portal is what it turned into.'],
    ],
  },
  {
    slug: 'custom-software',
    n: '02',
    short: 'Custom software',
    name: 'Custom software and web applications',
    title: 'Custom software and web apps, Toronto',
    description: 'Custom software built around how your team actually works: portals, back office systems, point of sale, booking and review flows. Joel Callou, Toronto.',
    headline: ['A tool shaped around your work,', 'not the other way round.'],
    answer: 'We build the software a business needs around how its team already works: portals, back office systems, point of sale, booking and review flows.',
    lede: 'Off the shelf software makes your team bend to fit it. We build the system around the way your people already work, then make it fast, clear, and easy to hand over. It starts with understanding the operation, which is why the software tends to get used.',
    who: 'Teams outgrowing spreadsheets, group chats and paper',
    signs: [
      'The real system of record is a spreadsheet that three people edit.',
      'Jobs, bookings or referrals live in a group chat and someone’s memory.',
      'The same information gets typed into two places, and they never quite match.',
      'You pay for a product your team works around instead of with.',
    ],
    gets: [
      ['A working system', 'Something your people log into every day: a portal, point of sale, booking flow or back office.'],
      ['Built for your exact process', 'Roles, steps and screens that match how the work actually runs.'],
      ['Fast on a phone', 'Because that is where most small teams and their customers actually are.'],
      ['Yours at launch', 'Documented and built to hand over, not to hold hostage.'],
    ],
    steps: [
      ['Understand the work', 'Before any screens, we agree how the work should flow.'],
      ['Build in the open', 'You see the real thing as it comes together, on your own phone.'],
      ['Launch and hand over', 'Documented, owned by you, and supported while your team settles in.'],
    ],
    faq: [
      ['Why custom software instead of an off the shelf product?', 'Off the shelf is often the right answer, and we will say so. Custom makes sense when your team keeps bending around a product, or when the way you work is the thing that makes you good.'],
      ['Who owns what you build?', 'You do. At launch it is documented and built to hand over, not to hold hostage.'],
      ['What kinds of software have you built?', 'A case management portal for a nonprofit, a multi store point of sale for a retailer in Jamaica, and a back office for small trades shops in the GTA. Each one is described on the Work pages.'],
    ],
  },
  {
    slug: 'ai-and-data',
    n: '03',
    short: 'AI and data',
    name: 'AI and data',
    title: 'AI and data consulting in Toronto',
    description: 'Dashboards people read, automation that takes repetitive work off your team, and AI that answers from your own information. AI that amplifies people.',
    headline: ['AI that hands time back', 'to your people.'],
    answer: 'We build dashboards people actually read, automation that takes repetitive work off a team, and AI assistance that answers from the business’s own information, so people keep the judgment.',
    lede: 'We start with the hours your team loses to repetitive work and the numbers nobody trusts. Then we put dashboards, automation and AI assistance on top of your own information, so decisions get clearer and the busywork shrinks. AI should hand time back, not take people out.',
    who: 'Businesses with data they cannot see and hours they cannot get back',
    signs: [
      'Your team spends hours on summaries, follow ups and copy and paste.',
      'Every report starts with someone rebuilding the numbers by hand.',
      'Nobody fully trusts the figures, so decisions wait.',
      'You are curious about AI and wary of the hype.',
    ],
    gets: [
      ['Dashboards people read', 'The few numbers that matter, in one place, refreshed without anyone rebuilding them.'],
      ['Automation for the busywork', 'Follow ups, summaries and review requests that happen on their own.'],
      ['AI that knows your business', 'Assistance that answers from your own information, not the open internet.'],
      ['Judgment stays human', 'The machine keeps the busywork. Your people keep the decisions.'],
    ],
    steps: [
      ['Find the lost hours', 'We list the repetitive work and the numbers people do not trust.'],
      ['Start small', 'One automation or one dashboard that pays for itself in time.'],
      ['Grow what works', 'Add the next piece once the first one is part of the routine.'],
    ],
    faq: [
      ['How does AI fit in?', 'AI should hand time back, not take people out. We use it for the busywork, such as summaries, follow ups and finding the right number, so your people keep the judgment.'],
      ['Is AI a good idea for a small nonprofit?', 'It can be, if it starts with the boring work and keeps people in charge of decisions about people. That is where we start.'],
      ['Where does your AI and data experience come from?', 'Senior business analysis at Skillhat, where AI and data were part of the work, and building OpenPinna, our founder\u2019s public safety AI startup.'],
    ],
  },
  {
    slug: 'websites',
    n: '04',
    short: 'Websites and apps',
    name: 'Websites and installable apps',
    title: 'Websites and web apps for GTA business',
    description: 'A fast website with one clear job on every page, plus an installable app that puts your business on your customer’s home screen. No App Store fees.',
    headline: ['A website that', 'earns its keep.'],
    answer: 'We build fast websites with one clear job on every page, plus an installable app that puts the business on a customer’s home screen, with no App Store and no store fees.',
    lede: 'A good site has one clear job on every page and loads fast on a phone. We build that, then add the installable app, so your business sits on your customer’s home screen next to their real apps, in three taps, with no App Store in between.',
    who: 'Businesses whose customers live on their phones',
    signs: [
      'The website looks fine and brings in nothing.',
      'It is slow on a phone, which is where your customers are.',
      'People call to ask things the site should answer.',
      'Enquiries go to an inbox nobody checks.',
    ],
    gets: [
      ['A fast site', 'Built to load quickly on a phone, with nothing in the way of the message.'],
      ['One clear action per page', 'Book, call, buy or enquire. Every page knows its job.'],
      ['Enquiries that land somewhere real', 'Booking forms, your own domain mailbox, and a contact path that works.'],
      ['The installable app', 'Your site on the home screen in three taps. No App Store, no store fees.'],
    ],
    steps: [
      ['Decide the job', 'What should a visitor do, on each page? We agree that first.'],
      ['Build and write', 'Fast pages, plain words, and one clear action on every one.'],
      ['Launch and install', 'Live on your domain, with the Add to Home Screen app ready on day one.'],
    ],
    faq: [
      ['What is an installable app?', 'Your website, saved to a phone’s home screen with its own icon, in three taps. It opens like an app, with no App Store and no store fees.'],
      ['Do you only build websites?', 'No. Most clients come asking for a website, but we start with how the work actually runs. Sometimes the site is the answer. Sometimes the real fix is a booking flow or a back office behind it.'],
      ['Can you set up email on my own domain?', 'Yes. The Cara Burke site launched with her own domain mailbox, so work enquiries land somewhere real.'],
      ['What is the line in the footer?', 'Every site we build carries one quiet line at the bottom: Website by Callou Consulting. New builds get it by default, existing clients get asked first, and it links to a page that explains it.'],
    ],
  },
];

export const WORK = [
  {
    slug: 'rebuildmeconnect',
    shot: 'the RebuildMeConnect sign-in page',
    name: 'RebuildMeConnect',
    client: 'Re-Build Me Inc.',
    sector: 'Nonprofit',
    when: 'October 2026',
    where: 'Brampton and Toronto',
    kind: 'Consulting + web app',
    services: ['business-consulting', 'custom-software', 'ai-and-data'],
    url: 'https://rebuildmeconnect.org',
    urlLabel: 'rebuildmeconnect.org',
    title: 'RebuildMeConnect: youth nonprofit portal',
    description: 'How Joel Callou turned a consulting engagement with Re-Build Me Inc. into RebuildMeConnect, the case management portal for young people in Brampton and Toronto.',
    summary: 'A case management portal for a nonprofit serving young people in Brampton and Toronto. The consulting came first. The portal is what it turned into.',
    problem: 'A youth serving nonprofit tracking referrals and case files across too many places, with a team that needed one shared view of every young person’s file.',
    built: 'A case management portal for young people aged 15 to 35: referrals, eligibility, case files, facilitator notes, and participant job search, with summaries and matching handled inside the system.',
    status: 'Live in production since October 2026, and our founding client engagement. Before launch, an independent QA review passed 13 checks and caught 4 issues, including a critical scheduling bug, all fixed before cutover.',
    features: ['Referrals', 'Eligibility', 'Case files', 'Facilitator notes', 'Participant job search', 'Summaries and matching'],
    lesson: 'The process was the product. One shared way of handling a referral, agreed by the whole team, made the software the easy part.',
    seed: 3,
  },
  {
    slug: 'quickpos',
  logo: { src: 'quickpos.svg', w: 64, h: 64, alt: 'QuickPOS logo' },
    shot: 'the QuickPOS home page',
    name: 'QuickPOS',
    client: 'Grenade Grade Herb House',
    sector: 'Retail',
    where: 'Jamaica',
    when: 'October to November 2026',
    kind: 'Custom software',
    services: ['custom-software', 'websites'],
    url: 'https://quickpos-gamma.vercel.app',
    urlLabel: 'See the demo',
    title: 'QuickPOS: multi store point of sale',
    description: 'The multi store point of sale Joel Callou built for Grenade Grade Herb House, a licensed retailer in Jamaica: staff roles, stock transfers and a storefront.',
    summary: 'A multi store point of sale for a licensed retailer growing past one counter, with a customer storefront.',
    problem: 'A licensed cannabis retailer growing past one counter, needing sales, stock, and staff handled the same way at every location.',
    built: 'A multi store point of sale: JMD pricing with GCT at 15 percent included in the price, staff roles, transfers between locations, disposals and quarantine, plus a customer storefront with an age gate.',
    status: 'Built October to November 2026. The system and a demo storefront are live; the later phases are in final testing before they run at the counter.',
    features: ['JMD pricing, GCT included', 'Staff roles', 'Transfers between stores', 'Disposals and quarantine', 'Customer storefront', 'Age gate'],
    lesson: 'Software for a busy counter has to be faster than the old way on the first day, or staff go back to the old way.',
    seed: 7,
  },
  {
    slug: 'spanvo',
  logo: { src: 'spanvo.svg', w: 32, h: 32, alt: 'Spanvo logo' },
    shot: 'the Spanvo home page',
    name: 'Spanvo',
    client: 'A Callou Consulting product',
    sector: 'Trades',
    where: 'Greater Toronto Area',
    when: 'October to December 2026',
    kind: 'Callou product',
    services: ['custom-software', 'ai-and-data'],
    url: 'https://www.spanvo.com',
    urlLabel: 'spanvo.com',
    title: 'Spanvo: back office for trades shops',
    description: 'Spanvo, a back office product built by Callou Consulting for small GTA trades shops: jobs, quotes, dispatch, invoices and automatic review requests.',
    summary: 'Our own product, not a client build: a back office for small GTA trades shops, from booking request to invoice and review request.',
    problem: 'Small trades shops losing bookings and reviews because the office work lived in phone calls, texts, and memory.',
    built: 'A back office that takes booking requests, runs a paid job flow from request to done, and sends review requests automatically when the work is finished. It covers the day, jobs, quotes, dispatch, customers, invoices, follow ups, sign offs, reports and timesheets.',
    status: 'A Callou-built product, built October to December 2026. It is live at spanvo.com and looking for its first shops.',
    features: ['Today view', 'Jobs and quotes', 'Dispatch', 'Invoices', 'Follow ups and review requests', 'Timesheets and reports'],
    lesson: 'The best automation in a small shop is the one nobody has to remember to do.',
    seed: 11,
  },
  {
    slug: 'cara-burke',
  logo: { src: 'cara-burke.svg', w: 128, h: 128, alt: 'Cara Burke brand mark' },
    shot: 'Cara Burke\u2019s home page',
    name: 'Cara Burke',
    client: 'Cara Burke',
    sector: 'Entertainment',
    where: 'thecarawburke.com',
    when: 'November 2026',
    kind: 'Website',
    services: ['websites'],
    url: 'https://thecarawburke.com',
    urlLabel: 'thecarawburke.com',
    title: 'Cara Burke: website and booking',
    description: 'The six page site Joel Callou built for entertainment consultant Cara Burke, with booking forms, a domain mailbox and a working contact path.',
    summary: 'A six page site with booking forms and her own domain mailbox for an entertainment consultant.',
    problem: 'An entertainment consultant known as “Miss Make It Happen” with no public home that matched the reputation, and no clean way for people to reach her.',
    built: 'A six page site with booking forms, her own domain mailbox, and a working contact path, so the work enquiries land somewhere real.',
    status: 'Live at her own domain since November 2026.',
    features: ['Six pages', 'Booking forms', 'Domain mailbox', 'Working contact path'],
    lesson: 'A website’s first job is to make the next step obvious. Everything else is decoration.',
    seed: 5,
  },
];

// Ventures Joel founded. Facts only from his confirmed records: no resume metrics, no fees, no funding claims.
export const VENTURES = [
  {
    slug: 'openpinna',
  logo: { src: 'openpinna-640.webp', w: 640, h: 97, word: true, alt: 'OpenPinna' },
    shot: 'the OpenPinna home page',
    name: 'OpenPinna',
    client: 'Founder',
    sector: 'Public safety AI',
    where: 'Toronto',
    when: 'Since January 2024',
    kind: 'Founder venture',
    services: ['ai-and-data', 'business-consulting'],
    url: 'https://openpinna.ca',
    urlLabel: 'openpinna.ca',
    video: 'https://vimeo.com/946742789',
    title: 'OpenPinna: AI for public safety',
    description: 'OpenPinna, Joel Callou\u2019s public safety AI startup: real-time guidance for officers grounded in law, policy and rights, with human oversight.',
    summary: 'The AI startup Joel founded: a real-time assistant that gives officers guidance grounded in law, policy and rights, built to support their judgment, not replace it.',
    problem: 'Officers make fast decisions in the field, and communities need confidence that those decisions respect the law and people\u2019s rights. Guidance usually lives in manuals and training, not in the moment.',
    built: 'Pinna, a real-time conversational assistant that gives officers guidance grounded in applicable law, policy, case law, rights and department protocols. It processes on the device, keeps data to a minimum, and keeps a human in charge of every decision.',
    status: 'Still operating, run directly by Joel Callou rather than as a separate incorporated company. The product is in development, with more than 90 discovery interviews and surveys with officers and departments behind it, and municipal pilots being explored. OpenPinna graduated from League of Innovators Labs Batch 12 in May 2024, and worked with the Osgoode Hall Law School IP Innovation Clinic at York University on prior art and trademark research.',
    features: ['Real-time guidance', 'Grounded in law and policy', 'On-device processing', 'Data minimization', 'Human oversight'],
    milestones: [
      ['January 2024', 'Founded OpenPinna'],
      ['May 2024', 'Graduated League of Innovators Labs Batch 12, pitching at the Founder Showcase'],
      ['2024', 'Prior art search and trademark memo with the Osgoode Hall Law School IP Innovation Clinic, York University'],
      ['February 2025', 'Presented on AI and technology as founder at NACCA\u2019s Black History Month reception'],
    ],
    lesson: 'Technology that touches people\u2019s rights has to earn trust by design, not by promise.',
    seed: 13,
  },
  {
    slug: 'demand-trades',
    shot: 'the Demand Trades home page',
    name: 'Demand Trades',
    client: 'A Callou Consulting division',
    sector: 'Skilled trades recruitment',
    where: 'Greater Toronto Area',
    when: 'Since September 2026',
    kind: 'Callou division',
    services: ['business-consulting'],
    url: 'https://demandtrades.ca',
    urlLabel: 'demandtrades.ca',
    title: 'Demand Trades: GTA data centre trades',
    description: 'Demand Trades, a Callou Consulting division connecting licensed electrical, mechanical and controls trades with GTA data centre teams.',
    summary: 'A Callou Consulting division connecting licensed mechanical, electrical and controls trades with GTA data centre operators, contractors and facility teams.',
    problem: 'Data centres in the GTA need licensed, mission critical trades, and the people with those licences are hard to find and harder to reach at the moment a site needs them.',
    built: 'A recruitment practice for the seven licensed roles a data centre cannot run without: electricians (309A), HVAC and refrigeration mechanics (313A), plumbers and steamfitters (306A, 307A), building automation and controls technicians, millwrights (433A), sheet metal workers (308A) and sprinkler fitters (427A).',
    status: 'Launched September 2026. A roster of licence-verified journeymen is built and employer outreach is running.',
    features: ['309A electricians', '313A HVAC and refrigeration', '306A and 307A pipe trades', 'Controls technicians', '433A millwrights', '308A sheet metal', '427A sprinkler fitters'],
    milestones: [
      ['September 2026', 'Launched as a Callou Consulting division, with employer outreach starting'],
      ['October 2026', 'First candidate conversations'],
    ],
    lesson: 'In-demand trades, on demand.',
    seed: 17,
  },
  {
    slug: 'clearance-club',
    shot: 'The Clearance Club members store',
    name: 'The Clearance Club',
    client: 'Founder',
    sector: 'E-commerce',
    where: 'Brampton and the GTA',
    when: 'Since December 2026',
    kind: 'Founder venture',
    services: ['custom-software', 'websites'],
    url: 'https://theclearanceclub.ca',
    urlLabel: 'theclearanceclub.ca',
    title: 'The Clearance Club: members-only overstock store',
    description: 'The Clearance Club, Joel Callou\u2019s members-only e-commerce store for brand-name winter overstock, with Brampton pickup and GTA delivery.',
    summary: 'A members-only online store Joel runs for brand-name winter overstock at 40 to 70 percent off retail, with Brampton pickup and GTA delivery.',
    problem: 'Brand-name overstock moves fast and sells best to people who come back. Listing every piece one by one on marketplaces is slow, and it builds no list of repeat buyers.',
    built: 'A members-only store behind a password gate: live inventory, a shopping bag and checkout, payment by card, Apple Pay or Google Pay through Square or by PayPal once an order is confirmed, and a choice of Brampton pickup or GTA delivery at a flat $20, free over $200. Members ask for the password on WhatsApp, so every buyer is a real contact.',
    status: 'Live since December 2026, alongside in-person pop-up shops.',
    features: ['Members-only access', 'Live inventory', 'Shopping bag and checkout', 'Square and PayPal payments', 'Pickup or GTA delivery'],
    milestones: [
      ['December 2026', 'Launched the members store and the first pop-up shop'],
    ],
    lesson: 'A password turns a sale into a relationship.',
    seed: 21,
  },
];

// Talks. Facts only from Joel's confirmed records: no attendance figures, fees, contacts or private quotes.
// Newest first. `date` is YYYY-MM-DD. `place` only when it is on record.
export const TALKS = [
  {
    slug: 'nacca-2026',
    org: 'NACCA',
    orgFull: 'Newmarket African Caribbean Canadian Association',
    orgUrl: 'https://naccacommunity.ca',
    date: '2026-03-17',
    when: 'March 2026',
    title: 'Startup Sprint: an AI and STEM workshop',
    event: 'NACCA Kuumba March Break Camp',
    role: 'Workshop lead',
    summary: 'A hands-on startup and AI workshop for campers aged 8 to 12. I built interactive web apps for the session so every kid could try the ideas for themselves, and they are still online.',
    link: ['Open the workshop apps', 'https://skilljoe.github.io/nacca-ai-camp/'],
    place: null,
  },
  {
    slug: 'jays-care-2025',
    org: 'Jays Care Foundation',
    orgFull: 'Jays Care Foundation, the charitable arm of the Toronto Blue Jays',
    orgUrl: 'https://www.jayscare.com',
    date: '2025-08-12',
    when: 'August 2025',
    title: 'Cool Careers and Entrepreneurial Pathways Expo',
    event: 'RBI Summer Edition Staff Summit 2025',
    role: 'Honorary guest speaker',
    summary: 'At the Beanfield Centre in Toronto, I talked with youth staff, mostly aged 16 to 25, from or working in priority communities, about how a career or a business actually starts: the skills, the mistakes, the money, and the network. Booth style, walk and talk, two rounds. The summit supported more than 450 youth staff.',
    place: { name: 'Beanfield Centre, Automotive Building', street: '105 Princes’ Blvd', city: 'Toronto', region: 'ON', country: 'CA' },
  },
  {
    slug: 'yrdsb-aebs-2025',
    org: 'York Region District School Board',
    orgFull: 'York Region District School Board, Alliance of Educators for Black Students',
    orgUrl: 'https://www2.yrdsb.ca',
    date: '2025-05-28',
    when: 'May 2025',
    title: 'Keynote at the AEBS Achievement Awards',
    event: 'Alliance of Educators for Black Students Achievement Awards Ceremony',
    role: 'Keynote speaker',
    summary: 'The keynote at the Alliance of Educators for Black Students Achievement Awards, held at Richmond Green Secondary School, for an audience of about 550 students, parents, educators, senior administrators and trustees.',
    place: { name: 'Richmond Green Secondary School', street: '', city: 'Richmond Hill', region: 'ON', country: 'CA' },
  },
  {
    slug: 'nacca-bhm-2025',
    org: 'NACCA',
    orgFull: 'Newmarket African Caribbean Canadian Association',
    orgUrl: 'https://www.naccacommunity.ca/black-history-month-2025.html',
    date: '2025-02-01',
    when: 'February 2025',
    title: 'Empowering Futures: Leadership, Innovation and Wellness for Black Destiny',
    event: 'NACCA Black History Month Reception 2025',
    role: 'Panelist',
    summary: 'A panel at NACCA\u2019s annual Black History Month reception at Old Town Hall in Newmarket. As founder of OpenPinna, I presented on AI and technology.',
    link: ['See the event page', 'https://www.naccacommunity.ca/black-history-month-2025.html'],
    place: { name: 'Old Town Hall', street: '', city: 'Newmarket', region: 'ON', country: 'CA' },
  },
  {
    slug: 'jays-care-2024',
    org: 'Jays Care Foundation',
    orgFull: 'Jays Care Foundation, the charitable arm of the Toronto Blue Jays',
    orgUrl: 'https://www.jayscare.com',
    date: '2024-08-13',
    when: 'August 2024',
    title: 'Sessions and booths at the RBI Summer Edition Staff Summit',
    event: 'RBI Summer Edition Staff Summit 2024',
    role: 'Guest speaker',
    summary: 'My first year at the summit: sessions and booths for the 700 youth staff of Jays Care’s summer program.',
    place: null,
  },
];

export const SPEAKING_INTRO = 'I tell it straight: the skills, the mistakes, the money and the network, from someone who went from studying law to founding a startup and a consulting firm. I have been a guest speaker twice at Jays Care Foundation\u2019s RBI Summer Edition Staff Summit. In 2024 I spoke to 700 youth staff. In 2025 I ran the Cool Careers and Entrepreneurial Pathways Expo at the Beanfield Centre, talking with youth staff aged 16 to 25 about how a career or a business actually starts. That summit supported more than 450 young people moving from summer work into what comes next, and Jays Care has kept me on its list for future speaking and facilitation.';

// TODO(Joel): check these are the topics you want to be booked for.
export const SPEAKING_TOPICS = [
  ['How a career or a business actually starts', 'The first steps, the first money, and the first mistakes, told straight.'],
  ['Skills that travel', 'From law to innovation to AI and data: what carried over, and what had to be learned again.'],
  ['Networking without the cringe', 'How rooms actually open, and how to keep the door open after.'],
  ['AI that hands time back', 'For teams and nonprofits: where AI helps, where it does not, and how people stay in charge.'],
];

// For organizers: bios to paste into a program, an introduction to read aloud, and the photo. Confirmed facts only.
export const SPEAKER_KIT = {
  short: 'Joel Callou is the founder of Callou Consulting, a Toronto firm that helps small businesses and nonprofits run better and builds the software they need. He also founded OpenPinna, a public safety AI startup. From Kingston, Jamaica, he studied law at the University of the West Indies and speaks about careers, business and AI.',
  long: 'Joel Callou is the founder of Callou Consulting in Toronto, where he helps small businesses and nonprofits improve how they run, then builds the software, AI tools and websites they need. His first client engagement became RebuildMeConnect, a case management portal used by a nonprofit serving young people in Brampton and Toronto. In 2024 he founded OpenPinna, an AI startup that helps officers make decisions grounded in law and people\u2019s rights. Joel led the student council at Kingston College in Jamaica and studied law at the University of the West Indies before a career in media sales, community building and business analysis. He has spoken for Jays Care Foundation, the York Region District School Board and the Newmarket African Caribbean Canadian Association, and writes the newsletter Count on Callou.',
  intro: 'Our next speaker started out leading the student council at Kingston College in Jamaica, studied law, sold media, and then became a business analyst in Toronto. Today he runs Callou Consulting and builds AI that respects people\u2019s rights. He is here to tell you how it actually happened, mistakes included. Please welcome Joel Callou.',
  photo: ['assets/joel-callou.jpg', 'joel-callou.jpg'],
  tell: ['The date, the place and the start time', 'Who will be in the room, and roughly how many', 'What you want people to do or feel when they leave', 'The format: keynote, panel, workshop or booth'],
};

// The Black History Month page (speaking/black-history-month/). Built on talks Joel has given.
export const BHM = {
  title: 'Black History Month speaker, Toronto',
  description: 'Joel Callou speaks at Black History Month events in Toronto and the GTA for schools, workplaces and community groups: careers, business and AI.',
  headline: ['The history is still', 'being built.'],
  lede: 'Black History Month talks for schools, workplaces and community organizations in Toronto and the GTA. I talk about what comes next: how a career starts, how a business gets off the ground, and who gets to shape AI.',
  proof: 'In February 2025 I joined the panel at NACCA\u2019s Black History Month reception at Old Town Hall in Newmarket, on leadership, innovation and wellness for Black destiny, and presented on AI as the founder of OpenPinna. That May I gave the keynote at the York Region District School Board\u2019s Alliance of Educators for Black Students Achievement Awards, for an audience of about 550.',
  talks: [
    ['Nobody hands you the map', 'For students and youth programs. How a career actually starts, told through my own path from Kingston to Toronto: the skills that carried over, the mistakes, and the people who opened doors.'],
    ['Skills that travel', 'For workplaces and employee groups. What newcomers and career changers bring that a resume does not show, and how a team can make room for it.'],
    ['Who gets to shape AI', 'For community organizations, schools and public bodies. Why the people affected by AI belong in the room when it is built, from someone building it for public safety.'],
    ['From idea to first customer', 'For founders and small business owners. What the first year of a business asks of you, and the plain steps that come before the pitch deck.'],
  ],
  faq: [
    ['Who are these talks for?', 'Schools, workplaces, employee groups, community organizations and public bodies. The same story is told differently for a gym full of students and a boardroom, so tell me who will be there.'],
    ['Do you travel outside Toronto?', 'Yes. I am based in Toronto and speak across the GTA. I am open to events elsewhere in Canada and the Caribbean, in person or by video.'],
    ['Can we book you outside February?', 'Yes. Career days, staff summits, graduations and team days run all year, and these talks work at any of them.'],
    ['How do we book?', 'Email the date, the place, who will be in the room and what you want them to leave with. I reply personally.'],
  ],
};

// Articles. A piece with status 'draft' shows on the Insights page as "In the notebook" with no link.
// To publish: set status to 'published', add date (YYYY-MM-DD) and body (HTML paragraphs), then rebuild.
export const ARTICLES = [
  {
    slug: 'the-process-was-the-product',
    title: 'The process was the product: what building RebuildMeConnect taught me',
    question: 'Do I need an app, or do I need to fix how we work?',
    teaser: 'A nonprofit asked for a portal. What they needed first was one shared way of handling a referral, agreed by the whole team. The software was the easy part after that.',
    topic: 'Operations',
    services: ['business-consulting', 'custom-software'],
    work: ['rebuildmeconnect'],
    status: 'published',
    date: '2026-12-19',
    body: `<p>Usually you need to fix how you work first. An app built on top of a process nobody agrees on just makes the confusion faster. That was the biggest lesson from my first client engagement, and it shapes every project since.</p>
<h2>What the client asked for</h2>
<p>Re-Build Me Inc. is a nonprofit serving young people aged 15 to 35 in Brampton and Toronto. They came to me asking for a portal. Referrals and case files were spread across too many places, and the team needed one shared view of every young person’s file.</p>
<h2>What they needed first</h2>
<p>Before building anything, we sat down with how a referral actually moved through the organization. The real work was agreeing, as a whole team, on one way of handling a referral: who takes it, what eligibility means, what goes in the file and what happens next.</p>
<p>Once that was agreed, the software was the easy part. RebuildMeConnect handles referrals, eligibility, case files, facilitator notes and participant job search, with summaries and matching inside the system. It has been live in production since October 2026. Before launch, an independent QA review passed 13 checks and caught 4 issues, including a critical scheduling bug, all fixed before cutover.</p>
<h2>How to tell which problem you have</h2>
<ul>
<li>Ask three people on your team how one task gets done. If you get three answers, start with the process.</li>
<li>If everyone agrees on the process and it still takes too long, that is a tools problem.</li>
<li>If you are about to buy software to stop people doing things differently, the software will not fix it. Agreement will.</li>
</ul>
<p>Sometimes the fix is a process. Sometimes it is a tool. Usually it is the process first, then a tool built to fit it.</p>`,
  },
  {
    slug: 'outgrown-spreadsheets',
    title: 'Five signs your small business has outgrown spreadsheets',
    question: 'When is it time to get real software?',
    teaser: 'The spreadsheet is not the problem. The problem is when three people edit it, nobody trusts it, and the business runs on whoever remembers what changed.',
    topic: 'Software',
    services: ['custom-software'],
    work: ['quickpos', 'spanvo'],
    status: 'published',
    date: '2026-12-19',
    body: `<p>It is time for real software when the spreadsheet stops being a tool and becomes the place where the business lives. The spreadsheet itself is rarely the problem. The problem is when three people edit it, nobody fully trusts it, and the business runs on whoever remembers what changed.</p>
<h2>Five signs</h2>
<ol>
<li><strong>More than one version of the truth.</strong> There is a “final” file, a “final v2” and a copy on someone’s laptop.</li>
<li><strong>One person holds it together.</strong> When they are away, nobody is sure which tab is current or what a formula does.</li>
<li><strong>You retype the same information.</strong> An order goes into the sheet, then into an invoice, then into a message to a customer.</li>
<li><strong>Mistakes show up late.</strong> You find out a number was wrong after the customer, the supplier or the bank does.</li>
<li><strong>You run more than one location or team.</strong> Stock, sales or bookings need to be handled the same way everywhere, and a shared sheet cannot enforce that.</li>
</ol>
<h2>What “real software” can mean</h2>
<p>It does not have to be a big system. For Grenade Grade Herb House in Jamaica, it meant a multi store point of sale, QuickPOS, that handles pricing with GCT included, staff roles and stock transfers between locations, so every counter works the same way. For small GTA trades shops, it meant Spanvo, a back office that takes a booking request all the way to an invoice and a review request.</p>
<p>Sometimes an existing tool fits, and that is the cheaper answer. Before you buy or build anything, write down how the work actually moves today. If that list is clear, the right tool usually is too.</p>`,
  },
  {
    slug: 'ai-for-toronto-nonprofits',
    title: 'How a Toronto nonprofit can use AI without losing the human touch',
    question: 'Is AI safe and worth it for a nonprofit?',
    teaser: 'The best use of AI in a small organization is boring on purpose: the summary written, the follow up sent, the number found. Your people keep the judgment.',
    topic: 'AI and people',
    services: ['ai-and-data'],
    work: ['rebuildmeconnect'],
    status: 'published',
    date: '2026-12-19',
    body: `<p>Yes, if it starts with the boring work and keeps people in charge of decisions about people. The best use of AI in a small organization is boring on purpose: the summary written, the follow up sent, the number found. Your people keep the judgment.</p>
<h2>Where AI helps a nonprofit</h2>
<ul>
<li><strong>Summaries.</strong> Turning long case notes or meeting notes into a short summary a colleague can read in a minute.</li>
<li><strong>Finding information.</strong> Answering “where is that policy” or “what did we tell this funder last year” from your own documents.</li>
<li><strong>First drafts.</strong> Follow up emails, reports and grant sections that a person then reads, corrects and owns.</li>
<li><strong>Matching.</strong> Suggesting which program or opportunity might fit, for a staff member to decide on.</li>
</ul>
<h2>Where people stay in charge</h2>
<p>Eligibility, risk, and anything that changes what happens to a person are decisions for people, not software. AI can prepare the information. A staff member makes the call.</p>
<h2>Protect the people you serve</h2>
<ul>
<li>Do not paste client names, case details or health information into a free public AI tool.</li>
<li>Use tools where you control where the data goes, and say in your privacy notice how you use them.</li>
<li>Start with one small, boring task, measure the time it saves, then decide on the next one.</li>
</ul>
<p>In RebuildMeConnect, the case management portal I built for a youth nonprofit in Brampton and Toronto, summaries and matching happen inside the system, next to the case file, and staff make every decision about the young people they serve.</p>`,
  },
  {
    slug: 'nonprofit-ai-policy',
    title: 'Your nonprofit already uses AI. Here is the policy it needs.',
    metaTitle: 'AI policy for nonprofits: what to include',
    question: 'What should an AI policy for a small nonprofit say?',
    teaser: 'Most Canadian nonprofits use AI, and most of those have no rules for it. A good policy fits on two pages and answers seven plain questions.',
    topic: 'AI and people',
    services: ['ai-and-data'],
    work: ['rebuildmeconnect', 'openpinna'],
    tool: 'ai-policy',
    status: 'published',
    date: '2026-12-29',
    body: `<p>It should say what your team uses AI for, what never goes into it, which decisions always belong to a person, and who to tell when something goes wrong. For a small nonprofit that fits on two pages. If people will not read it, it will not protect anyone.</p>
<h2>Why write one now</h2>
<p>Because your team is probably using AI already. <a href="https://imaginecanada.ca/en/research/ai-report" target="_blank" rel="noopener">Imagine Canada surveyed 963 organizations</a> in the summer of 2025. Eighty percent said they use AI in some way. Only 10 percent had formal policies. Among the organizations using AI, 64 percent had no policy and were not working on one.</p>
<p>That gap matters more in a nonprofit than almost anywhere else. The files hold people\u2019s hardest moments. One well meaning person pasting a case note into a free tool to get a summary is all it takes.</p>
<h2>Seven questions a good policy answers</h2>
<ul>
<li><strong>What do we use AI for?</strong> Name the tasks. Drafting letters, summarizing meetings, finding a document. Anything not on the list needs a yes first.</li>
<li><strong>What never goes in?</strong> Names, case notes, health details, anything about a child. Be specific, because \u201csensitive information\u201d means something different to everyone.</li>
<li><strong>Which tools are allowed?</strong> Someone should check where the information is stored, who can see it, and whether the provider trains its models on it.</li>
<li><strong>What does a person always decide?</strong> Eligibility, risk, and anything else that changes what happens to somebody.</li>
<li><strong>Who checks the work?</strong> AI gets facts wrong with great confidence. The person who sends it owns it.</li>
<li><strong>When do we tell people?</strong> The people you serve should not have to guess whether they are talking to a machine.</li>
<li><strong>Who do we tell when it goes wrong?</strong> One name, the same day, with no blame for speaking up.</li>
</ul>
<h2>What I learned building it into software</h2>
<p>I studied law before I built software, and it shows up here. In <a href="../../work/openpinna/">OpenPinna</a>, my public safety AI startup, a human stays in charge of every decision by design. In <a href="../../work/rebuildmeconnect/">RebuildMeConnect</a>, summaries and matching sit beside the case file and staff make the call. The rule is the same in both: AI prepares, people decide. A policy is how you hold that line before you have software that holds it for you.</p>
<h2>Start with a draft, not a committee</h2>
<p>I built a free <a href="../../tools/ai-policy/">AI policy starter</a>. Answer six questions and it writes a first draft for your organization, in plain language, that you can copy or open in Word. Then do three things: read it aloud at a staff meeting, change what does not match how you work, and take it to your board.</p>
<p>It is a starting point, not legal advice. If you hold health, child welfare or immigration records, have a lawyer or a privacy officer read it before you adopt it.</p>`,
  },
  {
    slug: 'ai-adoption-canada',
    title: 'AI use in Canadian business, 2026: the Statistics Canada numbers',
    question: 'How many Canadian businesses actually use AI?',
    teaser: 'In spring 2026, 19.2% of Canadian businesses used AI to make products or deliver services, up from 6.1% in 2024. The figures by industry, size and kind of AI, from Statistics Canada.',
    topic: 'Data',
    services: ['ai-and-data', 'business-consulting'],
    work: [],
    status: 'published',
    date: '2026-12-29',
    body: `<p>About one in five. In spring 2026, <strong>19.2%</strong> of Canadian businesses said they had used AI to make products or deliver services in the past 12 months. That is up from 12.2% a year earlier and 6.1% in 2024. A quarter of businesses, <strong>25.2%</strong>, plan to use it in the next 12 months.</p>
<p>Every figure on this page comes from Statistics Canada's Canadian Survey on Business Conditions. Sources and survey dates are at the bottom. We update the page when Statistics Canada publishes a new quarter.</p>
<h2>AI use over three years</h2>
<div class="table-wrap"><table>
<caption>Share of businesses in Canada</caption>
<thead><tr><th scope="col">Measure</th><th scope="col">2024</th><th scope="col">2025</th><th scope="col">2026</th></tr></thead>
<tbody>
<tr><th scope="row">Used AI in the past 12 months (second quarter)</th><td class="num">6.1%</td><td class="num">12.2%</td><td class="num">19.2%</td></tr>
<tr><th scope="row">Plan to use AI in the next 12 months (third quarter)</th><td class="num">10.6%</td><td class="num">14.5%</td><td class="num">25.2%</td></tr>
<tr><th scope="row">Not planning to use AI (third quarter)</th><td class="num">71.8%</td><td class="num">66.7%</td><td class="num">52.7%</td></tr>
<tr><th scope="row">Unsure (third quarter)</th><td class="num">17.6%</td><td class="num">18.9%</td><td class="num">22.1%</td></tr>
</tbody>
</table></div>
<p>City businesses are about twice as likely to use AI as rural ones: 21.0% against 9.9% in 2026. In 2026, 40.0% of businesses said AI is not relevant to them.</p>
<h2>Which industries use it</h2>
<p>Information and cultural industries lead at 42.3%, then finance and insurance at 40.4%, and professional, scientific and technical services at 32.4%. The lowest are agriculture, forestry, fishing and hunting at 4.5%, wholesale trade at 7.9% and construction at 9.2%. These are second-quarter 2026 figures.</p>
<p>Plans are rising fastest in industries that barely used AI before. Construction went from 3.2% planning to use it in 2024 to 18.3% in 2026.</p>
<div class="table-wrap"><table>
<caption>Plan to use AI in the next 12 months, by industry (third quarter)</caption>
<thead><tr><th scope="col">Industry</th><th scope="col">2024</th><th scope="col">2025</th><th scope="col">2026</th></tr></thead>
<tbody>
<tr><th scope="row">Professional, scientific and technical services</th><td class="num">24.6%</td><td class="num">26.3%</td><td class="num">54.8%</td></tr>
<tr><th scope="row">Information and cultural industries</th><td class="num">29.7%</td><td class="num">38.6%</td><td class="num">48.0%</td></tr>
<tr><th scope="row">Finance and insurance</th><td class="num">17.9%</td><td class="num">31.5%</td><td class="num">35.5%</td></tr>
<tr><th scope="row">Health care and social assistance</th><td class="num">11.4%</td><td class="num">23.2%</td><td class="num">33.8%</td></tr>
<tr><th scope="row">Arts, entertainment and recreation</th><td class="num">18.5%</td><td class="num">15.2%</td><td class="num">24.5%</td></tr>
<tr><th scope="row">Manufacturing</th><td class="num">13.1%</td><td class="num">7.2%</td><td class="num">24.4%</td></tr>
<tr><th scope="row">Real estate and rental and leasing</th><td class="num">13.0%</td><td class="num">24.4%</td><td class="num">23.6%</td></tr>
<tr><th scope="row">Administrative and support, waste management and remediation</th><td class="num">12.7%</td><td class="num">11.6%</td><td class="num">19.6%</td></tr>
<tr><th scope="row">Construction</th><td class="num">3.2%</td><td class="num">9.2%</td><td class="num">18.3%</td></tr>
<tr><th scope="row">Accommodation and food services</th><td class="num">6.0%</td><td class="num">14.8%</td><td class="num">17.4%</td></tr>
<tr><th scope="row">Wholesale trade</th><td class="num">12.2%</td><td class="num">7.8%</td><td class="num">16.8%</td></tr>
<tr><th scope="row">Other services (except public administration)</th><td class="num">6.5%</td><td class="num">8.7%</td><td class="num">16.7%</td></tr>
<tr><th scope="row">Retail trade</th><td class="num">5.1%</td><td class="num">5.7%</td><td class="num">16.0%</td></tr>
<tr><th scope="row">Mining, quarrying, and oil and gas extraction</th><td class="num">4.6%</td><td class="num">3.4%</td><td class="num">14.8%</td></tr>
<tr><th scope="row">Agriculture, forestry, fishing and hunting</th><td class="num">4.8%</td><td class="num">4.9%</td><td class="num">13.2%</td></tr>
<tr><th scope="row">Transportation and warehousing</th><td class="num">4.2%</td><td class="num">6.6%</td><td class="num">8.0%</td></tr>
</tbody>
</table></div>
<h2>Small businesses and large ones</h2>
<p>In 2026, 27.8% of businesses with 100 or more employees used AI, against 19.9% of businesses with 1 to 4 employees. The smallest businesses were also the most likely to call AI not relevant: 41.4%, against 21.3% of the largest.</p>
<div class="table-wrap"><table>
<caption>Plan to use AI in the next 12 months, by number of employees (third quarter)</caption>
<thead><tr><th scope="col">Employees</th><th scope="col">2024</th><th scope="col">2025</th><th scope="col">2026</th></tr></thead>
<tbody>
<tr><th scope="row">1 to 4</th><td class="num">10.2%</td><td class="num">14.2%</td><td class="num">25.6%</td></tr>
<tr><th scope="row">5 to 19</th><td class="num">10.0%</td><td class="num">14.4%</td><td class="num">21.0%</td></tr>
<tr><th scope="row">20 to 99</th><td class="num">12.6%</td><td class="num">15.0%</td><td class="num">32.8%</td></tr>
<tr><th scope="row">100 or more</th><td class="num">20.0%</td><td class="num">20.5%</td><td class="num">37.5%</td></tr>
</tbody>
</table></div>
<p>Younger businesses use AI more. Businesses 3 to 10 years old led at 25.0%, and businesses more than 20 years old were lowest at 15.0%.</p>
<h2>What they use it for</h2>
<div class="table-wrap"><table>
<caption>Kind of AI used, among businesses that used AI (second quarter)</caption>
<thead><tr><th scope="col">Kind of AI</th><th scope="col">2025</th><th scope="col">2026</th></tr></thead>
<tbody>
<tr><th scope="row">Data analytics</th><td class="num">26.4%</td><td class="num">36.6%</td></tr>
<tr><th scope="row">Text analytics</th><td class="num">35.7%</td><td class="num">34.5%</td></tr>
<tr><th scope="row">Virtual agents or chat bots</th><td class="num">24.8%</td><td class="num">28.2%</td></tr>
<tr><th scope="row">Natural language processing</th><td class="num">23.1%</td><td class="num">27.0%</td></tr>
<tr><th scope="row">Large language models</th><td class="num">19.1%</td><td class="num">24.8%</td></tr>
<tr><th scope="row">Speech or voice recognition</th><td class="num">20.0%</td><td class="num">20.6%</td></tr>
<tr><th scope="row">Marketing automation</th><td class="num">23.1%</td><td class="num">19.8%</td></tr>
<tr><th scope="row">Machine learning</th><td class="num">18.6%</td><td class="num">18.2%</td></tr>
<tr><th scope="row">Recommendation systems</th><td class="num">14.0%</td><td class="num">17.9%</td></tr>
<tr><th scope="row">Decision-making systems based on AI</th><td class="num">5.7%</td><td class="num">13.7%</td></tr>
</tbody>
</table></div>
<p>Among businesses planning to use AI in the next year, large language models jumped from 9.3% in 2024 to 39.3% in 2026, close behind data analytics at 41.7%.</p>
<h2>What holds businesses back</h2>
<ul>
<li><strong>Cybersecurity or privacy:</strong> the top barrier, named by 13.4% of businesses, and by 30.0% of businesses with 100 or more employees.</li>
<li><strong>Cost:</strong> second, at 10.6%, and highest for businesses with 20 to 99 employees at 15.1%.</li>
<li><strong>Training:</strong> 44.4% of businesses using AI changed how they train or staff. 32.0% trained existing employees. Among businesses with 1 to 4 employees, 24.0% did.</li>
</ul>
<h2>What this means for a small business</h2>
<p>Most small businesses are still deciding. If you are one of them, you are not behind, but the gap is opening in your industry too. The useful first step is the same one we take with every client: pick one task that eats hours every week, try AI on that task alone, and measure the time it gives back. Our free <a href="../../tools/hours-back/">hours back estimator</a> does that sum for you.</p>
<h2>How the survey works</h2>
<ul>
<li>The Canadian Survey on Business Conditions asks businesses each quarter about the conditions they face. AI questions are asked in the second quarter (use) and third quarter (plans).</li>
<li>"Used AI" means used it to produce goods or deliver services in the 12 months before the survey.</li>
<li>The 2026 second-quarter survey was collected from April 1 to May 6, 2026. The third-quarter survey was collected from July 2 to August 6, 2026, with 9,601 businesses and organizations responding.</li>
<li>Figures are shares of businesses, not of workers or revenue.</li>
</ul>
<h2>Sources</h2>
<ul>
<li>Statistics Canada, <a href="https://www150.statcan.gc.ca/n1/pub/11-621-m/11-621-m2026010-eng.htm" rel="noopener">Analysis on artificial intelligence use by businesses in Canada, second quarter of 2026</a>, released June 11, 2026.</li>
<li>Statistics Canada, <a href="https://www150.statcan.gc.ca/n1/pub/11-621-m/11-621-m2026013-eng.htm" rel="noopener">Analysis on planned use of artificial intelligence by businesses in Canada, third quarter of 2026</a>, released October 1, 2026.</li>
</ul>
<p>To cite this page: Callou Consulting, “AI use in Canadian business, 2026: the Statistics Canada numbers,” joelcallou.com, updated December 29, 2026.</p>`,
  },
  {
    slug: 'custom-web-app-cost-toronto',
    title: 'What a custom web app costs in Toronto, and when it is not worth it',
    question: 'How much should I budget?',
    teaser: 'Sometimes the honest answer is: do not build it. How to tell when custom software pays for itself, and when an off the shelf tool is the better call.',
    topic: 'Software',
    services: ['custom-software', 'business-consulting'],
    work: [],
    status: 'draft',
  },
  {
    slug: 'website-app-or-both',
    title: 'Website, app, or both? A plain guide for GTA small businesses',
    question: 'What do I actually need online?',
    teaser: 'A website, an installable app, a booking flow, a back office. What each one is for, and how to tell which one your business needs first.',
    topic: 'Websites',
    services: ['websites', 'custom-software'],
    work: ['cara-burke', 'spanvo'],
    status: 'draft',
  },
  {
    slug: 'honest-line-in-the-footer',
    title: 'The most honest line on your website is in the footer',
    question: 'Who should I trust to build my site?',
    teaser: 'How one quiet credit line turned into the model behind every site I ship, and why the page behind the credit matters more than the credit itself.',
    topic: 'Websites',
    services: ['websites'],
    work: [],
    status: 'draft',
  },
];

export const FAQ = [
  ['Who do you work with?', 'Mostly small businesses and nonprofits across the Greater Toronto Area, plus clients in the Caribbean, and anywhere else a video call reaches. Usually teams that have outgrown spreadsheets, group chats and memory.'],
  ['Do you only build websites?', 'No. Most clients come asking for a website or an app, but we start with how the work actually runs. Then we build what it needs: custom software and web apps, AI and data tools, or a website.'],
  ['Do you work with nonprofits?', 'Yes. Our first client engagement was RebuildMeConnect, the case management portal Re-Build Me Inc. uses for referrals, eligibility and case files for young people in Brampton and Toronto.'],
  ['How does AI fit in?', 'AI should hand time back, not take people out. We use it for the busywork, such as summaries, follow ups and finding the right number, so your people keep the judgment.'],
  ['What happens on the first call?', 'You tell us what is not working, in plain language. We talk through whether it is a process problem, a tools problem, or both. No pitch deck.'],
  ['Who owns what you build?', 'You do. At launch it is documented and built to hand over, not to hold hostage.'],
];

// Joel's path, oldest first. Each chapter is told as what it taught him, not a job description.
// Facts only from his confirmed records. [org, when, headline, story]
export const CAREER = [
  ['Kingston College', 'Student council president', 'Led before I had a title for it.', 'Elected president of the student council. My first lesson in getting a room full of strong opinions to agree on something, and then deliver it.'],
  ['University of the West Indies', 'Studied law', 'Learned to find the real question.', 'Law taught me to read past what people say they want to the question underneath, and to respect the rules that protect people. Both show up in everything I build, OpenPinna most of all.'],
  ['Mears Media, Kingston', 'Senior account executive, 2014 to 2018', 'Learned to sell by listening.', 'Four years across the table from clients. Clients told me what they wanted. The job was hearing what they needed. It is still the first thing I do on every call.'],
  ['Obsidi by BPTN', 'Member acquisition and customer experience, 2022', 'Grew a community, one person at a time.', 'I brought people into a community built for Black professionals in tech, and learned what makes someone join something, and what makes them stay.'],
  ['Touch of Class Soccer', 'Director of Growth and Business, since 2022', 'Ran the business side of a sports academy.', 'Marketing, financials, the website, the copy. Every hat a small business owner wears, I wear at once. It is why I never hand a client a plan I would not want to run myself.'],
  ['Skillhat', 'From the cohort to senior business analyst, 2023 to 2025', 'Turned messy processes into systems that work.', 'I came in through the cohort and became a senior business analyst, with AI and data part of the daily work. Mapping how work really flows, then designing what it should become, became my craft.'],
  ['OpenPinna', 'Founder, since January 2024', 'Took on one of the hardest problems in AI.', 'An AI startup that helps officers make in-the-moment decisions grounded in law and people\u2019s rights. League of Innovators Labs Batch 12, the Osgoode Hall Law School IP Innovation Clinic, and more than 90 discovery interviews with officers and departments.'],
];

// The nonprofit page (services/nonprofits/). Not a fifth service: it shows how the four come together for
// nonprofits, built on RebuildMeConnect. Same rules as the rest of this file: no invented numbers, prices or quotes.
export const NONPROFITS = {
  title: 'Technology and operations for nonprofits in Toronto',
  description: 'Callou Consulting helps nonprofits in Toronto and the GTA fix how their programs run, then builds what they need: case management portals, intake and referrals, reporting and careful AI.',
  headline: ['Less paperwork.', 'More time for people.'],
  answer: 'We help nonprofits in Toronto and the GTA fix how their work runs, then build what it needs: case management portals, referral and intake systems, reporting you can trust, and AI that keeps people in charge of decisions about people.',
  lede: 'Our first client engagement was a nonprofit. Re-Build Me Inc. asked for a portal. What they needed first was one shared way of handling a referral, agreed by the whole team. We built RebuildMeConnect around that, and it has been live in production since October 2026.',
  who: 'Executive directors, program managers and small nonprofit teams',
  signs: [
    'Client files live in spreadsheets, inboxes and someone’s memory.',
    'Referrals arrive from too many places, and some of them slip through.',
    'Funder reports take days of copying and checking to pull together.',
    'You have been told to use AI, and you want to do it without putting the people you serve at risk.',
  ],
  gets: [
    ['One place for every file', 'Referrals, eligibility, case files and notes together, so the whole team sees the same picture.'],
    ['Reporting from the work itself', 'Numbers that come out of the system your team already uses, instead of a week of copying.'],
    ['AI with people in charge', 'Help with the busywork, such as summaries and matching, while people make every decision about people.'],
    ['Yours to keep', 'Documented and built to hand over, not to hold hostage. You own what we build.'],
  ],
  steps: [
    ['Listen', 'Your team walks us through how a referral or a file moves today, including the parts nobody wrote down.'],
    ['Agree one way of working', 'One shared process, agreed by the people who do the work, before anything gets built.'],
    ['Build and hand over', 'The tool that process needs, tested before launch and documented for your team.'],
  ],
  faq: [
    ['Have you worked with nonprofits before?', 'Yes. Our first client engagement was RebuildMeConnect, the case management portal Re-Build Me Inc. uses for referrals, eligibility and case files for young people in Brampton and Toronto. It has been live since October 2026.'],
    ['Do we need custom software, or will an existing tool do?', 'We start with how your team works. If an existing tool fits, we will tell you. If it does not, we build around your process instead of bending your process around a product.'],
    ['Is AI a good idea for a small nonprofit?', 'It can be, if it starts with the boring work and keeps people in charge of decisions about people. That is where we start.'],
    ['How much does it cost?', 'It depends on what the work needs. We agree the scope and the cost in plain language before anything gets built, sized to the team and budget you have.'],
    ['Who owns what you build?', 'You do. At launch it is documented and built to hand over, not to hold hostage.'],
    ['Do you only work in Toronto?', 'Most of our clients are in the Greater Toronto Area. We also work with clients in the Caribbean, and anywhere else a video call reaches.'],
  ],
};
