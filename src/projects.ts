import type { Locale } from './lib/paths';

/** Facts about the projects that do not depend on the language. The texts live in i18n under `work`. */
export const projectIds = ['medbase', 'wisher', 'stirden', 'criptohelper'] as const;
export type ProjectId = (typeof projectIds)[number];

export type IconName =
  | 'bell' | 'calendar' | 'camera' | 'chart' | 'chat' | 'check' | 'eye'
  | 'flame' | 'flask' | 'folder' | 'gift' | 'layers' | 'phone' | 'send' | 'users';

interface Facts {
  name: string;
  /** Puts the "in development" label on the card. */
  building: boolean;
  /** Made for a client, not our own product. */
  client: boolean;
  /** The pictures are the design: the app is still being built from them, so its features are a promise. */
  designOnly: boolean;
  /** File in public/projects, or a line icon when the project has no mark of its own yet. */
  mark: string | IconName;
  screen: 'phone' | 'desktop';
  /** Files in public/projects. The first ones stand on the card. */
  shots: (locale: Locale) => string[];
  /** In the order of `features` in the texts. */
  icons: readonly IconName[];
  stack: readonly string[];
}

export const projects: Record<ProjectId, Facts> = {
  medbase: {
    name: 'MedBase',
    building: true,
    client: false,
    designOnly: true,
    mark: 'medbase-icon.webp',
    screen: 'phone',
    shots: (locale) => [`medbase-home-${locale}.webp`, 'medbase-capture.webp', `medbase-document-${locale}.webp`, 'medbase-areas.webp'],
    icons: ['camera', 'folder', 'users', 'phone'],
    stack: ['React Native', 'Expo', 'TypeScript', 'SQLCipher'],
  },
  wisher: {
    name: 'Wisher',
    building: true,
    client: false,
    designOnly: true,
    mark: 'wisher-icon.webp',
    screen: 'phone',
    shots: () => ['wisher-wishes.webp', 'wisher-events.webp', 'wisher-wish.webp', 'wisher-countdown.webp'],
    icons: ['gift', 'eye', 'calendar', 'bell'],
    stack: ['React Native', 'Expo', 'Supabase', 'Tamagui'],
  },
  stirden: {
    name: 'Stirden',
    building: false,
    client: true,
    designOnly: false,
    mark: 'stirden-icon.webp',
    screen: 'phone',
    shots: () => ['stirden-home.webp', 'stirden-challenges.webp', 'stirden-mentor.webp'],
    icons: ['check', 'flame', 'chat', 'bell'],
    stack: ['React Native', 'Expo', 'TypeScript', 'Supabase'],
  },
  criptohelper: {
    name: 'CriptoHelper',
    building: true,
    client: false,
    designOnly: false,
    mark: 'chart',
    screen: 'desktop',
    shots: (locale) => [`criptohelper-market-${locale}.webp`],
    icons: ['layers', 'chart', 'send', 'flask'],
    stack: ['Python', 'Tauri', 'Rust', 'React'],
  },
};
