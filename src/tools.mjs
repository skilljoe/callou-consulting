// Free tools: quick self-checks that give a useful answer on the page, then offer a personal follow-up.
// Each tool runs in the browser (assets/tools.js). Results are only sent if the visitor asks,
// through the same form service as the contact form. No prices or money amounts, ever.

// Answers for the check-style tools. Every statement is written so that "Yes" is the healthy answer.
export const ANSWERS = [['Yes', 2], ['Partly', 1], ['No', 0]];

export const TOOLS = [
  {
    slug: 'operations-check',
    service: 'business-consulting',
    kind: 'check',
    name: 'Operations health check',
    short: 'Operations check',
    time: 'About 3 minutes',
    count: '10 questions',
    title: 'Free operations health check',
    description: 'Ten quick questions about how work moves through your business or nonprofit. Get a score and the three places we would look first. Free, no sign-up.',
    hook: ['How well does your business', 'run without you?'],
    blurb: 'Ten quick questions about how the work really moves through your business. You get a score and the three places we would look first, right on the page.',
    questions: [
      ['If the owner or director took two weeks off, the work would keep moving.', 'Write down the decisions only you make today, and who could make each one with a clear rule. That list is the start of a business that runs without you in the room.'],
      ['The way we do our most common job is written down where the team can find it.', 'Pick the job you do most often and write its steps on one page, as it really happens. Then ask the person who does it most to correct it.'],
      ['Everyone works from the same up to date list of customers, jobs or clients.', 'Choose one place as the record for customers and jobs, and retire the copies. Two lists that disagree cost more time than either one saves.'],
      ['Information gets typed in once, not copied between tools.', 'Count the places a new customer or job gets typed in. Every extra copy is a chance for a mistake, and the obvious first thing to connect or automate.'],
      ['We trust our numbers enough to make decisions from them.', 'Agree on the three numbers that tell you whether the week went well, where each one comes from, and who keeps it current.'],
      ['When work passes from one person to the next, nothing gets dropped.', 'Map the handoffs in your main job. Most dropped work lives in the gap between two people, so give every handoff an owner and a clear signal that it happened.'],
      ['The team rarely has to ask the same question twice.', 'Keep a running list of the questions people ask you this month. The top ten become a one page guide, and your phone gets quieter.'],
      ['Our tools fit the way we work, and the team actually uses them.', 'Ask the team which tools they work around. A tool people avoid is usually a process problem dressed up as software.'],
      ['Customers get a quick, consistent answer, whoever picks up.', 'Write down the replies you send most often and share them with the team. Consistent answers are faster to give, and customers notice.'],
      ['We could take on twice the work without everything breaking.', 'Ask what would break first if the work doubled next month. That answer is your bottleneck, and the thing to fix before you grow.'],
    ],
    bands: [
      [80, 'Running well', 'The basics are solid. The gains from here are in the details: tighter handoffs, and numbers you put to work every week.'],
      [50, 'Holding together', 'The work gets done, but it leans on effort and memory more than it should. Steady work on a few targeted areas would take real pressure off the people carrying it.'],
      [0, 'Running on effort', 'The business runs because people work hard to hold it together. That is fixable, and it nearly always starts with getting the work out of people’s heads and onto paper.'],
    ],
  },
  {
    slug: 'spreadsheet-or-system',
    service: 'custom-software',
    kind: 'check',
    name: 'Spreadsheet or system?',
    short: 'Spreadsheet or system',
    time: 'About 2 minutes',
    count: '8 questions',
    title: 'Spreadsheet or system? A free check',
    description: 'Eight questions that tell you whether your team has outgrown spreadsheets and group chats, needs a tidy up, or is fine as it is. Free, no sign-up.',
    hook: ['Have you outgrown', 'the spreadsheet?'],
    blurb: 'Eight questions that tell you whether your team has outgrown its spreadsheets and group chats. Sometimes the honest answer is that you have not, and we will say so.',
    questions: [
      ['Only one or two people edit our main spreadsheet or list.', 'When several people edit one sheet, it stops being a record and becomes a negotiation. This is the most common sign that a shared system with proper roles would help.'],
      ['Nobody has to re-type the same information into a second tool.', 'Re-typing is the clearest sign your tools are not talking to each other. Connecting them, or bringing the work into one system, removes the step and the mistakes that come with it.'],
      ['Jobs, bookings or requests are tracked somewhere other than a group chat or inbox.', 'Work that lives in a chat gets lost when the chat moves on. Even a simple shared tracker beats it, and a proper system gives every job a status and an owner.'],
      ['Anyone on the team can see where a job stands without asking someone.', 'If finding the status means asking a person, that person is your system. A dashboard or portal shows it to everyone who needs it, at any hour.'],
      ['Customers can do the simple things themselves, like booking or checking on a request.', 'Self-serve booking, forms or a client portal take routine requests off your team and give customers an answer straight away.'],
      ['The tools we rely on do what we need without workarounds.', 'Workarounds are a sign the tool does not fit the process. Sometimes a setting fixes it. Sometimes a tool shaped around your process is the real fix.'],
      ['Our tools work well on a phone for people away from a desk.', 'If people work on the floor, on the road or on site, the tool has to be fast on a phone, or they will drift back to paper and texts.'],
      ['We can pull together a report in minutes, not hours.', 'Hours spent assembling a report by hand usually means the information lives in too many places. With one system, the report becomes a button.'],
    ],
    bands: [
      [75, 'Your tools are holding up', 'You probably do not need custom software right now. Tighten the process you have and check again when the team grows. We would tell you the same thing on a call.'],
      [45, 'Tidy up before you build', 'Some of the strain is process and some is tooling. Fix the process gaps first, then decide whether ready-made tools or a custom system covers what is left.'],
      [0, 'Time for a system', 'Your team works around its tools more than with them. A system shaped around how you actually work would give hours back every week and cut the mistakes that come from copying.'],
    ],
  },
  {
    slug: 'hours-back',
    service: 'ai-and-data',
    kind: 'hours',
    name: 'Hours back estimator',
    short: 'Hours back estimator',
    time: 'About 2 minutes',
    count: '6 kinds of task',
    title: 'Hours back: a busywork time estimator',
    description: 'Add up the hours your team spends on repetitive work each week and year, and see which tasks are the best fit for AI and automation. Free, no sign-up.',
    hook: ['How many hours does', 'busywork take each year?'],
    blurb: 'Put rough numbers on the repetitive work your team does every week. See the hours it adds up to over a year, and which tasks are the best fit for automation and AI.',
    // [task, what usually takes it off people's plates]
    tasks: [
      ['Copying information between tools or spreadsheets', 'Connect the tools so the information moves on its own.'],
      ['Writing up notes, summaries or reports', 'AI drafts from your own records, and a person checks and sends.'],
      ['Answering the same customer questions', 'A clear help page, plus an assistant that answers from your own replies.'],
      ['Sending reminders, follow-ups and confirmations', 'Automatic reminders and follow-ups, sent on schedule.'],
      ['Building the weekly or monthly numbers', 'A live dashboard that updates itself.'],
      ['Sorting and routing incoming requests or emails', 'Forms and simple rules that send each request to the right person.'],
    ],
  },
  {
    slug: 'website-check',
    service: 'websites',
    kind: 'check',
    name: 'Website check',
    short: 'Website check',
    time: 'About 3 minutes',
    count: '10 questions',
    title: 'Free website check for small business',
    description: 'Ten questions to find out whether your small business website brings in enquiries, with where to start first. No sign-up.',
    hook: ['Is your website', 'bringing work in?'],
    blurb: 'Ten questions about what your website does for your business. You get a score and the places we would start, right on the page.',
    questions: [
      ['On a phone, a stranger can tell within five seconds what you do and who it is for.', 'Rewrite the top of your home page as one plain sentence: what you do, for whom, and where. Then test it on a friend’s phone.'],
      ['Every page has one obvious next step, like book, call or ask for a quote.', 'Give every page one main button. A page that asks for nothing usually gets nothing.'],
      ['The site loads quickly on a phone, even on mobile data.', 'Run your address through Google PageSpeed Insights, which is free. Oversized images are the usual culprit.'],
      ['You have a complete Google Business Profile that links to the site.', 'A complete Google Business Profile is free and often brings in more local enquiries than the site itself. Add your hours, photos, services and the link.'],
      ['When someone sends the contact form, you get it, and they hear back within a day.', 'Send yourself a test message today. Broken forms are common and silent. Then set a rule for how quickly every enquiry gets a reply.'],
      ['The site shows proof: real work, reviews or results.', 'Add two or three real examples or reviews. Proof persuades better than any adjective.'],
      ['You can change the content yourself, or get it changed quickly.', 'If small changes take weeks, the site goes stale. Make sure someone can update text, hours and offers without waiting on a developer.'],
      ['The site is on your own domain, with an email address to match.', 'A business domain and a matching email address build trust at a glance, and both are quick to set up.'],
      ['Each main service has its own page that explains it in plain language.', 'Give each main service its own page. It helps customers find what they need, and gives search engines and AI assistants something specific to point to.'],
      ['You know roughly how many people visit, and how many get in touch.', 'Set up free analytics and count your enquiries each month. You cannot improve what nobody measures.'],
    ],
    bands: [
      [80, 'Working for you', 'Your site covers the basics that bring work in. The next gains come from more proof, more speed, and a page for each service.'],
      [50, 'Close, with gaps', 'The foundations are there, but a few gaps are likely costing you enquiries. The steps below are in the order we would work on them.'],
      [0, 'Not pulling its weight', 'Right now the site works more like a business card than a way to bring work in. The good news: the first steps are clear, and many cost nothing but time.'],
    ],
  },
];

export const toolFor = (serviceSlug) => TOOLS.find((t) => t.service === serviceSlug);

// "Try the free operations check": the link text used wherever a tool is offered in passing.
export const tryTool = (t) => `Try the free ${t.short.toLowerCase()}${/check|estimat/i.test(t.short) ? '' : t.kind === 'hours' ? ' estimate' : ' check'}`;
