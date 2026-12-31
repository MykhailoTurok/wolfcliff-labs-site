export interface Titled {
  title: string;
  text: string;
}

export interface Project {
  /** Kind of product, for the label. */
  kind: string;
  line: string;
  text: string;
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
  nav: { work: string; apps: string; guides: string; clients: string; about: string };
  hero: { lead: string };
  products: {
    title: string;
    status: string;
    line: string;
    text: string;
    disclaimer: string;
    guidesTitle: string;
    guidesText: string;
  };
  work: { title: string; text: string; stirden: Project; wisher: Project; criptohelper: Project };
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
    products: 'See our products',
    privacy: 'Privacy',
    home: 'Go home',
  },
  nav: { work: 'Work', apps: 'Apps', guides: 'Guides', clients: 'For clients', about: 'About' },
  hero: {
    lead: 'Wolfcliff Labs makes its own apps, guides and courses and builds digital products for clients.',
  },
  products: {
    title: 'What we make',
    status: 'In development',
    line: 'Lab results, scans and prescriptions in one place.',
    text: 'It stores your medical records and helps you find the right document before a doctor’s visit.',
    disclaimer: 'MedBase stores your documents. It does not diagnose and does not replace a doctor.',
    guidesTitle: 'Guides and courses',
    guidesText:
      'Our materials will appear here. For each one we’ll tell you who it is for, what is inside and what you’ll be able to do.',
  },
  work: {
    title: 'What we work on',
    text: 'Projects our team has built or is building now.',
    stirden: {
      kind: 'Fitness',
      line: 'Training that turns into a streak.',
      text: 'Challenges, squads, an AI mentor and a calendar that shows every completed day.',
    },
    wisher: {
      kind: 'Gifts and events',
      line: 'Make gift-giving unforgettable.',
      text: 'It keeps track of friends’ birthdays, helps you organize celebrations and share wishlists.',
    },
    criptohelper: {
      kind: 'Crypto market',
      line: 'Market signals with a probability estimate.',
      text: 'It combines technical analysis, sentiment and market conditions and sends signals to Telegram.',
      note: 'The signals are not financial advice and do not guarantee a result.',
    },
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
