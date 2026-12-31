import { startProjects } from './projects';
import { startScrub } from './scrub';

const root = document.documentElement;

startProjects();
// A project opened in the window and then reloaded shares its history with the home page: Back must load it.
const loadedPath = location.pathname;
if (!document.querySelector('[data-project-dialog]')) {
  addEventListener('popstate', () => {
    if (location.pathname !== loadedPath) location.reload();
  });
}

/* ---------- entrance of blocks ---------- */
const reveal = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      // Blocks already above the screen (a jump to an anchor, a reload) must not stay hidden.
      if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
        entry.target.classList.add('is-in');
        reveal.unobserve(entry.target);
      }
    }
  },
  { rootMargin: '0px 0px -10% 0px' },
);
document.querySelectorAll('[data-reveal]').forEach((el) => reveal.observe(el));

/* ---------- header: night colours over the night sky ---------- */
const header = document.querySelector<HTMLElement>('[data-header]');
const night = document.querySelector('[data-night]');
if (header && night) {
  new IntersectionObserver((entries) => {
    // After a fast jump several changes arrive together: only the last one is true now.
    if (entries.at(-1)?.isIntersecting) header.dataset['theme'] = 'dark';
    else delete header.dataset['theme'];
  }).observe(night);
}

/* ---------- mountains stay below the text, however large it is ---------- */
const hero = document.querySelector<HTMLElement>('.hero');
const lastAction = hero?.querySelector<HTMLElement>('.actions');
if (hero && lastAction) {
  const clear = (): void => {
    hero.style.removeProperty('--copy');
    const end = lastAction.getBoundingClientRect().bottom - hero.getBoundingClientRect().top + 16;
    const expected = parseFloat(getComputedStyle(hero).getPropertyValue('--copy')) * parseFloat(getComputedStyle(root).fontSize);
    if (end > expected) hero.style.setProperty('--copy', `${Math.ceil(end)}px`);
  };
  new ResizeObserver(clear).observe(lastAction.parentElement!);
}

/* ---------- theme ---------- */
const dark = matchMedia('(prefers-color-scheme: dark)');
const toggles = document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]');
const saved = (): string | null => {
  try {
    return localStorage.getItem('theme');
  } catch {
    return null;
  }
};
const applyTheme = (theme: string): void => {
  root.dataset['theme'] = theme;
  toggles.forEach((t) => t.setAttribute('aria-pressed', String(theme === 'dark')));
};
applyTheme(root.dataset['theme'] ?? 'light');
toggles.forEach((toggle) =>
  toggle.addEventListener('click', () => {
    const next = root.dataset['theme'] === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage can be blocked. The choice then lasts until the page is closed.
    }
  }),
);
dark.addEventListener('change', () => {
  if (!saved()) applyTheme(dark.matches ? 'dark' : 'light');
});

/* ---------- menu on small screens ---------- */
const menuButton = document.querySelector<HTMLButtonElement>('[data-menu-button]');
const menu = document.querySelector<HTMLElement>('[data-menu]');
if (menuButton && menu && header) {
  const setOpen = (open: boolean): void => {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', (open ? menuButton.dataset['close'] : menuButton.dataset['open']) ?? '');
    header.toggleAttribute('data-open', open);
  };
  menuButton.addEventListener('click', () => setOpen(menuButton.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (event) => {
    if ((event.target as Element).closest('a')) setOpen(false);
  });
  header.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      menuButton.focus();
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (!header.contains(event.target as Node)) setOpen(false);
  });
  header.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget as Node)) setOpen(false);
  });
  matchMedia('(min-width: 72em)').addEventListener('change', () => setOpen(false));
}

/* ---------- copy the address ---------- */
const copy = document.querySelector<HTMLButtonElement>('[data-copy]');
if (copy) {
  const label = copy.querySelector<HTMLElement>('[data-copy-label]');
  const status = document.querySelector<HTMLElement>('[data-copy-status]');
  const initial = label?.textContent ?? '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset['copy'] ?? '');
    } catch {
      return; // The address stands next to the button as text and can be selected.
    }
    const done = copy.dataset['done'] ?? '';
    if (label) label.textContent = done;
    if (status) status.textContent = done;
    copy.classList.add('is-done');
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (label) label.textContent = initial;
      if (status) status.textContent = '';
      copy.classList.remove('is-done');
    }, 2500);
  });
}

startScrub();
