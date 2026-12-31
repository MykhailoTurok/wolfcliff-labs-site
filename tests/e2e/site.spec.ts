import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const ROOT = 'http://localhost:4392/';
const isPhone = (page: Page): boolean => (page.viewportSize()?.width ?? 0) < 1152;
const showAll = (page: Page) =>
  page.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in')));
const withoutTimelines = (page: Page) =>
  page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = ((...args: [string]) => (args[0].includes('timeline') ? false : supports(...args))) as typeof CSS.supports;
  });
const toSceneEnd = (page: Page, selector: string) =>
  page.evaluate((s) => {
    const box = document.querySelector(s)!.getBoundingClientRect();
    scrollTo(0, scrollY + box.bottom - innerHeight);
  }, selector);

test('no errors, no foreign requests, no cookies', async ({ page, context, baseURL }) => {
  const problems: string[] = [];
  // Firefox logs this when its window is behind another one, as happens with parallel tests.
  const hidden = 'Skipped ViewTransition due to document being hidden';
  page.on('console', (m) => m.type() === 'error' && !m.text().includes(hidden) && problems.push(m.text()));
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('request', (r) => !r.url().startsWith(new URL(baseURL!).origin) && !r.url().startsWith('data:') && problems.push(r.url()));
  for (const path of ['', 'uk/', 'privacy/', 'uk/privacy/', 'projects/medbase/', 'uk/projects/criptohelper/']) await page.goto(path);
  expect(problems).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});

test('switches the language and stays on the same page', async ({ page }) => {
  await page.goto('privacy/');
  await page.locator('header').getByRole('link', { name: 'Українська' }).click();
  await expect(page).toHaveURL(/\/uk\/privacy\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'uk');
  await page.locator('header').getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/site\/privacy\/$/);
});

test('remembers the chosen theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('');
  const toggle = isPhone(page) ? page.locator('footer [data-theme-toggle]') : page.locator('header [data-theme-toggle]');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
});

test('menu links lead to their sections', async ({ page }) => {
  await page.goto('');
  for (const id of ['work', 'guides', 'clients', 'about', 'contact']) {
    if (isPhone(page)) await page.locator('[data-menu-button]').click();
    await page.locator(`header [data-menu] a[href$="#${id}"]`).click();
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
});

test('phone menu opens, closes with Escape and gives the focus back', async ({ page }) => {
  test.skip(!isPhone(page));
  await page.goto('');
  const button = page.locator('[data-menu-button]');
  const link = page.locator('[data-menu] a').first();
  await expect(link).toBeHidden();
  await button.click();
  await expect(link).toBeVisible();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await link.focus();
  await page.keyboard.press('Escape');
  await expect(link).toBeHidden();
  await expect(button).toBeFocused();
});

test('address: plain text while the mailbox is off, buttons when it is on', async ({ page, browserName, context }) => {
  await page.goto('#contact');
  await expect(page.locator('#contact')).toContainText('hello@wolfclifflabs.com');
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: ROOT });
  await page.goto(`${ROOT}uk/#contact`);
  await expect(page.locator('a[href^="mailto:"]')).toHaveAttribute('href', /subject=%D0%86%D0%B4%D0%B5%D1%8F/);
  if (browserName !== 'chromium') return;
  await page.locator('[data-copy]').click();
  await expect(page.locator('[data-copy]')).toContainText('Скопійовано');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('hello@wolfclifflabs.com');
});

test('unknown address shows the 404 page in both languages', async ({ page }) => {
  const response = await page.goto('no-such-page/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Тут стежка закінчується.');
  await page.getByRole('link', { name: 'Go home' }).click();
  await expect(page).toHaveURL(/\/wolfcliff-labs-site\/$/);
});

test('works on its own domain without a base path', async ({ page }) => {
  await page.goto(ROOT);
  await page.locator('header').getByRole('link', { name: 'Українська' }).click();
  await expect(page).toHaveURL(`${ROOT}uk/`);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /^https:\/\/[^/]+\/uk\/$/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/[^/]+\/brand\//);
});

test('mountains and the sun stay below the hero text', async ({ page }) => {
  const sizes = [[320, 568], [360, 560], [360, 640], [375, 553], [390, 664], [375, 812], [667, 375], [812, 375], [768, 1024], [1024, 700], [1440, 900], [1920, 1080], [2560, 1440], [3440, 1440]] as const;
  for (const path of ['', 'uk/']) {
    await page.goto(path);
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      const overlap = () =>
        page.evaluate(() => {
          const shapes = [...document.querySelectorAll('.hero .frame [data-theme="dark"] polygon, .hero .frame circle:last-of-type')].map((el) => el.getBoundingClientRect());
          return [...document.querySelectorAll('.hero h1 .line > span, .hero .copy p, .hero .copy a')].some((el) => {
            const box = el.getBoundingClientRect();
            return shapes.some((s) => s.top < box.bottom && s.left < box.right && s.right > box.left);
          });
        });
      await expect.poll(overlap, { message: `${path} at ${width}x${height}` }).toBe(false);
    }
  }
});

test('a jump to the projects shows their heading', async ({ page }) => {
  await page.goto('uk/#work');
  const gap = () => page.evaluate(() => document.querySelector('#work-title')!.getBoundingClientRect().top - document.querySelector('header')!.getBoundingClientRect().bottom);
  await expect.poll(gap).toBeGreaterThanOrEqual(0);
});

test('projects: four in one section, and the deck is spread out by the time it can be read', async ({ page }) => {
  await page.goto('uk/');
  const cards = page.locator('#work .deck article');
  await expect(cards).toHaveCount(4);
  await expect(cards.locator('h3')).toHaveText(['MedBase', 'Wisher', 'Stirden', 'CriptoHelper']);
  await page.evaluate(() => {
    const box = document.querySelector('#work .deck')!.getBoundingClientRect();
    scrollTo(0, scrollY + box.top + box.height / 2 - innerHeight / 2);
  });
  await expect
    .poll(() => cards.evaluateAll((all) => all.every((el) => {
      const { transform } = getComputedStyle(el);
      return transform === 'none' || new DOMMatrix(transform).isIdentity;
    })))
    .toBe(true);
});

test('a card opens its project in a window with its own address, and every way of closing leads back', async ({ page }) => {
  await page.goto('uk/#work');
  const dialog = page.locator('[data-project-dialog]');
  const open = async () => {
    await page.getByRole('link', { name: 'Wisher' }).click();
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL(/\/uk\/projects\/wisher\/$/);
    await expect(page).toHaveTitle('Wisher | Wolfcliff Labs');
    await expect(dialog.getByRole('heading', { level: 1 })).toHaveText('Wisher');
  };
  const closed = async () => {
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/uk\/#work$/);
    await expect(page).toHaveTitle(/^Wolfcliff Labs/);
  };
  const ways = [
    () => dialog.getByRole('button', { name: 'Закрити' }).click(),
    () => page.keyboard.press('Escape'),
    () => page.mouse.click(5, 5),
    () => page.evaluate(() => history.back()),
  ];
  for (const close of ways) {
    await open();
    await close();
    await closed();
  }
  await expect(page.getByRole('link', { name: 'Wisher' })).toBeFocused();
  const pictures = dialog.locator('img');
  await page.evaluate(() => history.forward());
  await expect(dialog).toBeVisible();
  for (const picture of await pictures.all()) {
    await picture.scrollIntoViewIfNeeded();
    await expect.poll(() => picture.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  }
});

test('screens of the projects keep their proportions', async ({ page }) => {
  for (const path of ['uk/', 'uk/projects/medbase/', 'projects/criptohelper/']) {
    await page.goto(path);
    const squashed = await page.evaluate(async () => {
      const pictures = [...document.querySelectorAll<HTMLImageElement>('.art img, .project-shots img')];
      // Pictures below the screen load later: ask for them now and wait.
      await Promise.all(pictures.map((el) => {
        el.loading = 'eager';
        return el.decode();
      }));
      return pictures.filter((el) => {
        const { borderLeftWidth } = getComputedStyle(el);
        const border = 2 * parseFloat(borderLeftWidth);
        const shown = (el.offsetWidth - border) / (el.offsetHeight - border);
        return Math.abs(shown / (el.naturalWidth / el.naturalHeight) - 1) > 0.02;
      }).map((el) => `${el.src} ${el.offsetWidth}x${el.offsetHeight}`);
    });
    expect(squashed, path).toEqual([]);
  }
});

test('the open project window is accessible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('uk/#work');
  await showAll(page);
  await page.getByRole('link', { name: 'Stirden' }).click();
  await expect(page.locator('[data-project-dialog]')).toContainText('для клієнта');
  const { violations } = await new AxeBuilder({ page }).include('[data-project-dialog]').analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
});

test('a project link opens as a page, also after a reload, and Back then returns home', async ({ page }) => {
  await page.goto('uk/projects/medbase/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('MedBase');
  await expect(page.locator('main')).toContainText('не замінює лікаря');
  await page.locator('header').getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/site\/projects\/medbase\/$/);
  await page.goto('uk/#work');
  await page.getByRole('link', { name: 'CriptoHelper' }).click();
  await expect(page.locator('[data-project-dialog]')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('CriptoHelper');
  await expect(page.locator('main')).toContainText('не є фінансовою порадою');
  await page.goBack();
  await expect(page.locator('#work')).toBeVisible();
});

test('header leaves its night colours after an immediate jump down the page', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  for (let i = 0; i < 4; i++) {
    await page.goto('uk/');
    await page.evaluate(() => document.querySelector('#work')!.scrollIntoView());
    await expect(page.locator('header')).not.toHaveAttribute('data-theme', 'dark');
  }
});

test('focus ring uses the colour of the surface it stands on', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari moves focus to links only with a setting');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('uk/');
  const link = page.locator('.hero .actions a').first();
  await page.keyboard.press('Tab');
  await link.focus();
  await expect(link).toHaveCSS('outline-color', 'rgb(140, 198, 230)');
});

for (const engine of ['native', 'script'] as const) {
  test(`scene follows the scroll (${engine})`, async ({ page }) => {
    if (engine === 'script') await withoutTimelines(page);
    await page.goto('');
    if (engine === 'script') await expect(page.locator('html')).toHaveAttribute('data-timeline', 'js');
    const sun = page.locator('.hero circle').last();
    const before = (await sun.boundingBox())!.y;
    await toSceneEnd(page, '.hero');
    await expect.poll(async () => (await sun.boundingBox())!.y).toBeLessThan(before - 80);
    await page.evaluate(() => scrollTo(0, 0));
    await expect.poll(async () => Math.abs((await sun.boundingBox())!.y - before)).toBeLessThan(2);
  });

  test(`mark at the top is the logo itself (${engine})`, async ({ page }) => {
    if (engine === 'script') await withoutTimelines(page);
    await page.goto('');
    await toSceneEnd(page, '.about [data-scene]');
    // At the end every facet is at its place in the file: no shift, fully visible.
    await expect
      .poll(() =>
        page.evaluate(() =>
          [...document.querySelectorAll('[data-mark="on-light"] polygon, [data-mark="on-dark"] polygon')].every((el) => {
            const { transform, opacity } = getComputedStyle(el);
            const m = new DOMMatrix(transform === 'none' ? undefined : transform);
            return Math.abs(m.e) < 0.5 && Math.abs(m.f) < 0.5 && Number(opacity) > 0.99;
          }),
        ),
      )
      .toBe(true);
  });
}

test('reduced motion: everything is in place and nothing follows the scroll', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  const heroHeight = await page.locator('.hero').evaluate((el) => el.getBoundingClientRect().height / innerHeight);
  expect(heroHeight).toBeLessThan(1.05);
  expect(await page.evaluate(() => document.querySelectorAll('.scrub').length)).toBeGreaterThan(20);
  expect(await page.evaluate(() => [...document.querySelectorAll('.scrub')].filter((el) => getComputedStyle(el).animationName !== 'none').length)).toBe(0);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('all the content and the menu are there', async ({ page }) => {
    await page.goto('uk/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('header [data-menu] a').first()).toBeVisible();
    for (const block of await page.locator('[data-reveal]').all()) await expect(block).toHaveCSS('opacity', '1');
  });
  test('the hero stays a night scene, so its light text can be read', async ({ page }) => {
    await page.goto('uk/');
    await expect(page.locator('.hero .day')).toHaveCSS('opacity', '0');
  });
});

for (const path of ['', 'uk/', 'uk/privacy/', 'uk/projects/medbase/', 'projects/criptohelper/']) {
  test(`fits the width from 320 px: /${path}`, async ({ page }) => {
    for (const width of [320, 375, 768, 1024, 1440, 1920, 2560]) {
      await page.setViewportSize({ width, height: width > 1440 ? 1200 : 800 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${path} at ${width}`).toBeLessThanOrEqual(0);
    }
  });
}

test('the page grows with a large monitor instead of staying in the middle', async ({ page }) => {
  const share = async (width: number, height: number) => {
    await page.setViewportSize({ width, height });
    await page.goto('uk/');
    return page.evaluate(() => ({
      width: document.querySelector('.work .wrap')!.getBoundingClientRect().width / innerWidth,
      text: parseFloat(getComputedStyle(document.body).fontSize),
    }));
  };
  const laptop = await share(1440, 900);
  const monitor = await share(2560, 1300);
  expect(laptop.text).toBe(18);
  expect(monitor.text).toBeGreaterThan(24);
  expect(monitor.width).toBeGreaterThan(0.6);
});

test('all the screens of a project are in sight from a tablet up', async ({ page }) => {
  for (const [width, height] of [[768, 1024], [1024, 768], [1440, 900]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('uk/#work');
    await page.getByRole('link', { name: 'MedBase' }).click();
    const shots = page.locator('[data-project-dialog] .project-shots');
    await expect(shots).toBeVisible();
    expect(await shots.evaluate((el) => el.scrollWidth - el.clientWidth), `at ${width}`).toBeLessThanOrEqual(0);
  }
});

test('nothing is cut off with text at 200%', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of ['uk/', 'projects/criptohelper/']) {
    await page.goto(path);
    await page.addStyleTag({ content: 'html{font-size:200%}' });
    const cut = await page.evaluate(() =>
      [...document.querySelectorAll('main h1, main h2, main h3, main p, main a')].filter((el) => el.getBoundingClientRect().right > innerWidth + 1).map((el) => el.textContent?.trim()),
    );
    expect(cut, path).toEqual([]);
  }
});

test('without a script a card is an ordinary link to the page of the project', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${baseURL}uk/#work`);
  await page.getByRole('link', { name: 'Stirden' }).click();
  await expect(page).toHaveURL(/\/uk\/projects\/stirden\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stirden');
  await context.close();
});

test('touch targets are at least 48 px high', async ({ page }) => {
  await page.goto('uk/');
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('a, button')]
      .filter((el) => el.offsetParent && !el.classList.contains('skip') && getComputedStyle(el).visibility === 'visible')
      .filter((el) => el.getBoundingClientRect().height < 47.5)
      .map((el) => el.textContent?.trim()),
  );
  expect(small).toEqual([]);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`accessibility, ${colorScheme} theme`, async ({ page, browserName }) => {
    test.skip(browserName === 'firefox', 'the same engine-independent rules run in the other browsers');
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const path of ['', 'uk/', 'privacy/', 'uk/privacy/', 'no-such-page/', 'uk/projects/wisher/', 'projects/criptohelper/']) {
      await page.goto(path);
      await showAll(page);
      await page.waitForTimeout(250);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
      expect(violations.map((v) => `${path}: ${v.id} ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    }
  });
}
