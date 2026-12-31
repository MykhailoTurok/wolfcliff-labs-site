import type { ProjectId } from '../projects';

export interface Titled {
  title: string;
  text: string;
}

export interface Project {
  /** Kind of product, for the label. */
  kind: string;
  line: string;
  text: string;
  /** What the project is and what we did, for the full description. */
  about: string;
  features: [string, string, string, string];
  /** What stands on each picture, in the order of `shots` in projects.ts. */
  shots: string[];
  /** Where the pictures come from. */
  source: string;
  /** Value and what it counts. Only numbers from the project's own repository. */
  facts: [string, string][];
  /** Something the reader has to know, in plain words. */
  note?: string;
}

export interface Dictionary {
  meta: { title: string; description: string; imageAlt: string };
  common: {
    skip: string;
    menu: string;
    closeMenu: string;
    navLabel: string;
    footerLabel: string;
    otherLanguage: string;
    theme: string;
    idea: string;
    products: string;
    privacy: string;
    home: string;
  };
  nav: { work: string; guides: string; clients: string; about: string };
  hero: { lead: string };
  work: {
    title: string;
    text: string;
    status: string;
    client: string;
    more: string;
    close: string;
    screens: string;
    does: string;
    willDo: string;
    facts: string;
    all: string;
  } & Record<ProjectId, Project>;
  guides: Titled;
  clients: { title: string; text: string; make: [string, string, string]; price: string };
  process: { note: string; steps: [Titled, Titled, Titled, Titled, Titled] };
  about: {
    title: string;
    text: string;
    parts: [Titled, Titled, Titled];
    valuesTitle: string;
    values: [Titled, Titled, Titled, Titled];
  };
  contact: {
    title: string;
    text: string;
    write: string;
    subject: string;
    copy: string;
    copied: string;
    notActive: string;
  };
  privacyPage: {
    title: string;
    description: string;
    paragraphs: string[];
    policy: string;
    updated: string;
  };
}

/** Slogans are never translated. */
export const slogans = {
  main: ['Sharp ideas.', 'Solid apps.'],
  process: 'From idea to the top.',
} as const;

export const en: Dictionary = {
  meta: {
    title: 'Wolfcliff Labs: apps, guides and digital products',
    description:
      'Our own apps, guides and courses. Digital products for companies, startups and people with ideas.',
    imageAlt: 'Wolfcliff Labs. Sharp ideas. Solid apps.',
  },
  common: {
    skip: 'Skip to content',
    menu: 'Menu',
    closeMenu: 'Close menu',
    navLabel: 'Main',
    footerLabel: 'Footer',
    otherLanguage: 'Українська',
    theme: 'Dark theme',
    idea: 'Share your idea',
    products: 'See our projects',
    privacy: 'Privacy',
    home: 'Go home',
  },
  nav: { work: 'Projects', guides: 'Guides', clients: 'For clients', about: 'About' },
  hero: {
    lead: 'Wolfcliff Labs makes its own apps, guides and courses and builds digital products for clients.',
  },
  work: {
    title: 'Projects',
    text: 'What our team has built or is building now. Open a card to see more.',
    status: 'In development',
    client: 'For a client',
    more: 'See the project',
    close: 'Close',
    screens: 'Screens',
    does: 'What it does',
    willDo: 'What we’re building',
    facts: 'In numbers',
    all: 'All projects',
    medbase: {
      kind: 'Medical records',
      line: 'Lab results, scans and prescriptions in one place.',
      text: 'It stores your medical records and helps you find the right document before a doctor’s visit.',
      about: 'MedBase is our own app for the whole family’s medical records. You photograph a document, say whose it is and what it is about, and find it when a doctor asks.',
      features: [
        'Photographs a document page by page and lets you check the result.',
        'Files documents by medical area, type, diagnosis and date.',
        'Keeps separate records for every member of the family.',
        'Opens a document full screen so you can show it to a doctor.',
      ],
      shots: ['Home screen: records by area, type, diagnosis and date', 'Taking a photo of a document', 'A saved lab result', 'Documents by medical area'],
      source: 'These are design screens with sample data. The app is still being built from them.',
      facts: [['112', 'screens in the design system'], ['6,700+', 'automated tests'], ['2', 'languages: English and Ukrainian']],
      note: 'MedBase stores your documents. It does not diagnose and does not replace a doctor.',
    },
    wisher: {
      kind: 'Gifts and events',
      line: 'Make gift-giving unforgettable.',
      text: 'It keeps track of friends’ birthdays, helps you organize celebrations and share wishlists.',
      about: 'Wisher is our own app for people who don’t want to guess what to give. Friends see your wishlist and book a gift, so nobody buys the same thing twice.',
      features: [
        'Keeps wishlists: for everyone, for friends or private.',
        'Shows that a gift is booked and keeps the giver secret if they want.',
        'Brings an event, its guests and their wishlists together.',
        'Reminds you about birthdays and other dates in time.',
      ],
      shots: ['My wishlists', 'Events and invitations', 'A wish a friend can book', 'Countdown to a birthday'],
      source: 'These are design screens with sample data. The app is still being built from them.',
      facts: [['~180', 'screens in the design'], ['3', 'platforms: iOS, Android and web'], ['2', 'languages: English and Ukrainian']],
    },
    stirden: {
      kind: 'Fitness and habits',
      line: 'Training that turns into a streak.',
      text: 'Challenges with a plan for every day, an AI mentor and a calendar that shows every completed day.',
      about: 'Stirden is an app we develop for a client. It breaks a big goal into tasks for each day and shows how many days in a row you have kept going.',
      features: [
        'Turns a goal into a challenge with tasks for every day.',
        'Counts the streak and marks completed days in the calendar.',
        'Lets you talk to an AI mentor about your plan and progress.',
        'Reminds you about your tasks in the morning and evening.',
      ],
      shots: ['Today’s tasks and the streak', 'Challenges and progress', 'Where a talk with the AI mentor starts'],
      source: 'These are screens of the app with sample data.',
      facts: [['2', 'platforms: iOS and Android'], ['1', 'shared codebase for both platforms'], ['2', 'languages: English and Ukrainian']],
    },
    criptohelper: {
      kind: 'Crypto market',
      line: 'Market signals with a probability estimate.',
      text: 'It combines technical analysis, sentiment and market conditions and sends signals to Telegram.',
      about: 'CriptoHelper is our own research project: a desktop app that watches the crypto market. Several agents look at it from different sides, and the system puts their readings together into one estimate.',
      features: [
        'Combines technical analysis, news, funding rates and liquidity.',
        'Shows the market, signals and their reasons on one chart.',
        'Sends signals and a weekly summary to Telegram.',
        'Compares every estimate with what really happened.',
      ],
      shots: ['The market screen: price, indicators and money flow'],
      source: 'This is a screen of the app. The chart shows sample data, not real prices.',
      facts: [['13+', 'agents that analyze the market'], ['2,000+', 'automated tests'], ['2', 'languages: English and Ukrainian']],
      note: 'This is research. The signals are not financial advice and do not guarantee a result.',
    },
  },
  guides: {
    title: 'Guides and courses',
    text: 'Our materials will appear here. For each one we’ll tell you who it is for, what is inside and what you’ll be able to do.',
  },
  clients: {
    title: 'Have an idea for an app?',
    text: 'We’re here for companies, startups and people who only have an idea so far. We help you work out what to build and take it to a working product.',
    make: ['Mobile apps.', 'Web apps.', 'A first version you can test your idea with.'],
    price: 'We talk about price and timing after a call, once we understand the task.',
  },
  process: {
    note: 'Five steps from the first talk to release.',
    steps: [
      { title: 'Talk.', text: 'You tell us who the product is for and what problem it solves.' },
      {
        title: 'First step.',
        text: 'We suggest what to do first and agree on scope, price and timing together.',
      },
      { title: 'Design.', text: 'We show a prototype you can tap through.' },
      { title: 'Build.', text: 'We work in stages, and after each one you see a working version.' },
      { title: 'Release.', text: 'We go through a checklist and help you publish.' },
    ],
  },
  about: {
    title: 'A wolf, a cliff and a lab',
    text: 'Wolfcliff Labs is a new Ukrainian team.',
    parts: [
      { title: 'Wolf', text: 'Instinct, stamina and teamwork. It listens first, then acts.' },
      { title: 'Cliff', text: 'Solid ground to stand on and a height you can see far from.' },
      { title: 'Labs', text: 'A place where an idea is tried, measured and turned into a product.' },
    ],
    valuesTitle: 'What we value',
    values: [
      { title: 'Clarity', text: 'We write so it’s clear the first time.' },
      { title: 'Honesty', text: 'We don’t promise what a product can’t do.' },
      { title: 'Reliability', text: 'We check a product before every release.' },
      { title: 'Respect for data', text: 'We ask only for what we need and explain why.' },
    ],
  },
  contact: {
    title: 'Where do we start?',
    text: 'Tell us who the app is for and what problem it solves, and we’ll suggest a first step.',
    write: 'Write to us',
    subject: 'App idea',
    copy: 'Copy the address',
    copied: 'Copied',
    notActive: 'We’re still setting up this address, so it can’t receive mail yet.',
  },
  privacyPage: {
    title: 'Privacy',
    description: 'What this site does and does not do with your data.',
    paragraphs: [
      'This site has no accounts, forms, ads or visitor tracking, and it sets no cookies. Your theme choice stays in your browser.',
      'The site is hosted on GitHub Pages, so GitHub may log visitors’ IP addresses for security.',
      'If you email us, we use your address and message to reply. To have the messages deleted, write to us.',
    ],
    policy: 'GitHub Privacy Statement',
    updated: 'Updated',
  },
};
