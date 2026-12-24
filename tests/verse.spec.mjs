import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

const button = (page, name) => page.getByRole('button', { name, exact: true });
test.beforeEach(async ({ page }) => {
  await page.route('**/api.github.com/**', (route) =>
    route.fulfill({
      json: [
        {
          name: 'Example',
          language: 'Dart',
          pushed_at: new Date().toISOString(),
          html_url: 'https://github.com/Shiv-Chavda',
        },
      ],
    }),
  );
  // Never send a real message from the browser tests.
  await page.route('**/formspree.io/**', (route) => route.fulfill({ json: { ok: true } }));
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
});
test('scene time, live clock, manual override and saved preferences', async ({ page }) => {
  const slider = page.locator('.horizon input');
  await slider.press('Home');
  await expect(page.locator('.clock')).toHaveText(/\d\d:\d\d:\d\d IST/);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  for (let i = 0; i < 5; i++) await slider.press('PageUp');
  await expect(slider).toHaveAttribute('aria-valuetext', '12:00');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await button(page, 'Dark mode').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(slider).toHaveValue('1320');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await button(page, 'Sync with India time').first().click();
  await expect(button(page, 'Sync with India time').first()).toHaveAttribute('aria-pressed', 'true');
});
test('keyboard terminal and opt-in effects', async ({ page }) => {
  await button(page, 'Enable effects').click();
  await expect(button(page, 'Mute effects')).toBeVisible();
  await button(page, 'Play steel drum').click();
  await expect(page.locator('.notes button')).toHaveCount(8);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+k');
  const input = page.getByLabel('Command');
  await input.fill('dr');
  await input.press('Tab');
  await expect(input).toHaveValue('drum');
  await input.press('Enter');
  await expect(page.locator('.modal')).toContainText('Steel drum');
  await page.keyboard.press('Escape');
  await page.keyboard.type('santoryu');
  await expect(page.locator('.secret')).toBeVisible();
});
test('project details, keyboard dismissal and project links', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await button(page, 'List view').click();
  await page.locator('.project').nth(1).click();
  await expect(page.getByRole('dialog')).toContainText('YtMate');
  await page.keyboard.press('Escape');
  await page.locator('.project').first().click();
  await expect(page.getByRole('link', { name: 'View code' })).toHaveAttribute(
    'href',
    'https://github.com/Shiv-Chavda/citybrain',
  );
});
test('contact form and repository preview use mocked services', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.locator('.repo').first()).toContainText('Example');
  await page.getByLabel('Your name').fill('Test');
  await page.getByLabel('Email address').fill('test@example.com');
  await page.getByLabel('Your message').fill('Test only');
  await button(page, 'Send message').click();
  await expect(page.getByRole('status')).toContainText('Message sent');
});
test('dock stays clear of buttons and controls', async ({ page }) => {
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1280, 720],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    // Measure everything in one frame, including the partially transparent dock.
    const { scrollWidth, overlaps } = await page.evaluate(() => {
      const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
      const dock = rect('.dock');
      const overlaps = ['.horizon .player', '.horizon .time-panel', '.intro .actions'].filter(
        (selector) => {
          const r = rect(selector);
          return (
            r.bottom > dock.top && r.top < dock.bottom && r.right > dock.left && r.left < dock.right
          );
        },
      );
      return { scrollWidth: document.documentElement.scrollWidth, overlaps };
    });
    expect(scrollWidth).toBe(width);
    expect(overlaps, 'Dock overlap at width ' + width).toEqual([]);
  }
});
test('automated accessibility scan on both palettes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    if (width === 390) await button(page, 'Dark mode').click();
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  }
});
test('Groove opens a playable eight-note instrument', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => {
    window.tones = [];
    const original = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      window.tones.push(this.frequency.value);
      return original.apply(this, args);
    };
  });
  await page.locator('.project').nth(3).click();
  await button(page, 'Play the drum').click();
  await expect(page.locator('.notes button')).toHaveCount(8);
  await page.locator('.notes button').first().click();
  await page.keyboard.press('8');
  await button(page, 'Close').hover(); // Playing a pad must leave interaction sounds muted.
  expect(await page.evaluate(() => window.tones.length)).toBe(6);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
test('terminal focuses immediately and shortcuts do not hijack form input', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.keyboard.press('/');
  await expect(page.getByLabel('Command')).toBeFocused();
  await page.keyboard.type('contact');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#contact$/);
  await page.getByLabel('Your message').focus();
  await page.keyboard.type('notes / santoryu');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.secret')).toHaveCount(0);
});
test('offline services keep a GitHub link and preserve the unsent message', async ({ page }) => {
  await page.route('**/api.github.com/**', (route) => route.abort());
  await page.route('**/formspree.io/**', (route) => route.fulfill({ status: 503 }));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.getByText('See all my work on GitHub')).toBeVisible();
  await page.getByLabel('Your name').fill('Test');
  await page.getByLabel('Email address').fill('test@example.com');
  await page.getByLabel('Your message').fill('Please keep this message');
  await button(page, 'Send message').click();
  await expect(page.getByRole('status')).toContainText('did not send');
  await expect(page.getByLabel('Your message')).toHaveValue('Please keep this message');
});

test('the introduction cycles roles without shifting the actions and lets visitors pause', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await expect(page.locator('.hero img, #playground')).toHaveCount(0);
  await expect(button(page, 'Settings')).toHaveCount(0);
  const role = page.locator('.role-swap');
  const initial = await role.textContent();
  const position = await page.locator('.intro .actions').boundingBox();
  const color = await role.evaluate((el) => getComputedStyle(el).color);
  await expect(role).not.toHaveText(initial, { timeout: 6500 });
  await button(page, 'Pause changing roles').click();
  expect(await role.evaluate((el) => getComputedStyle(el).color)).not.toBe(color);
  const labels = new Set();
  for (let i = 0; i < 4; i++) {
    labels.add(await role.textContent());
    expect((await page.locator('.intro .actions').boundingBox()).y).toEqual(position.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await role.click();
  }
  expect([...labels].sort()).toEqual([
    'Backend Developer',
    'Flutter Developer',
    'Full Stack Developer',
    'Software Developer',
  ]);
  await button(page, 'Resume changing roles').click();
  await expect(button(page, 'Pause changing roles')).toBeVisible();
});

test('Pip can be dragged and tapped and stays attached after a reduced motion resize', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveAttribute('data-fx', 'lite');
  const spider = button(page, 'Give Pip the spider a swing');
  const center = await spider.boundingBox();
  await page.mouse.move(center.x + center.width / 2, center.y + center.height / 2);
  await page.mouse.down();
  await page.mouse.move(center.x + center.width / 2 - 60, center.y);
  await expect.poll(async () => (await spider.boundingBox()).x).toBeLessThan(center.x - 40);
  await page.mouse.up();
  await expect(page.locator('.swing')).toHaveAttribute('data-happy', 'true');
  await page.setViewportSize({ width: 375, height: 667 });
  await expect
    .poll(() =>
      page.locator('.swing').evaluate((el) => {
        const line = el.querySelector('line').getBoundingClientRect(),
          pet = el.querySelector('button').getBoundingClientRect();
        return Math.hypot(line.bottom - pet.y - pet.height / 2, line.right - pet.x - pet.width / 2);
      }),
    )
    .toBeLessThan(2);
  await spider.press('Enter');
  await expect(spider.locator('span')).toBeVisible();
  await expect(page.locator('.freeze')).toHaveCount(0);
});

test('reading thread follows section jumps, changing document height and the end of the page', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const tracker = page.locator('.tracker span');
  await expect(tracker).toHaveText('0%');
  await page.getByRole('link', { name: 'Jump to Work' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator('.thread')).toHaveAttribute('data-started', 'true');
  const start = Number.parseInt(await tracker.textContent());
  expect(start).toBeGreaterThan(0);
  await button(page, 'List view').click();
  // At some widths both layouts round to the same percentage. Compare
  // the thread to the actual scroll distance, then expand a closed job.
  const error = () =>
    page.locator('.thread').evaluate((nav) => {
      const measured = (100 * scrollY) / (document.documentElement.scrollHeight - innerHeight);
      return Math.abs(measured - parseFloat(nav.style.getPropertyValue('--progress')));
    });
  await expect.poll(error).toBeLessThan(0.001);
  await page
    .locator('details')
    .nth(1)
    .evaluate((job) => {
      job.open = true;
    });
  await expect.poll(async () => Number.parseInt(await tracker.textContent())).toBeLessThan(start);
  await expect.poll(error).toBeLessThan(0.001);
  await page.getByRole('link', { name: 'Jump to Contact' }).click();
  await expect(page.locator('.repo').first()).toBeVisible();
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(tracker).toHaveText('100%');
  await page.getByRole('link', { name: 'Jump to Home' }).click();
  await expect(tracker).toHaveText('0%');
});

test('profile flip, timeline, tool groups and language filters are operable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await button(page, 'Swap portrait').click();
  await expect(page.locator('.snapshot')).toContainText('Class of 2026');
  await page.locator('summary').nth(1).click();
  await expect(page.locator('details').nth(1).locator('.points')).toBeVisible();
  await button(page, 'Databases').click();
  await expect(page.locator('.stickers')).toContainText('PostGIS');
  await page.locator('#github').scrollIntoViewIfNeeded();
  await button(page, 'Dart 100%').click();
  await expect(button(page, 'Dart 100%')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.clear-filter').click();
  await expect(button(page, 'Dart 100%')).toHaveAttribute('aria-pressed', 'false');
});
test('the glass lens follows hover and a sky drag restores the scene after a palette jump', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const dock = page.getByRole('navigation', { name: 'Portfolio' });
  const work = dock.getByRole('link', { name: 'Projects' });
  await work.hover();
  await expect(dock).toHaveAttribute('data-lens', '');
  await expect
    .poll(() => work.evaluate((el) => parseFloat(el.style.getPropertyValue('--zoom'))))
    .toBeGreaterThan(1.23);
  const lens = dock.locator('.lens');
  const start = await lens.boundingBox();
  await dock.getByRole('link', { name: 'Experience' }).hover();
  await expect.poll(async () => (await lens.boundingBox()).x).toBeGreaterThan(start.x + 65);
  await page.mouse.move(30, 40);
  await expect(dock).not.toHaveAttribute('data-lens', '');
  await button(page, 'Dark mode').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.setViewportSize({ width: 375, height: 667 });
  const dial = page.locator('.sky-art');
  expect((await dial.boundingBox()).height).toBeGreaterThan(32);
  await dial.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('Pip crosses the viewport and rejoins the web after scrolling', async ({ page }) => {
  const spider = button(page, 'Give Pip the spider a swing');
  const r = await spider.boundingBox();
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await page.mouse.down();
  await page.mouse.move(205, 580, { steps: 5 });
  await expect.poll(async () => (await spider.boundingBox()).x).toBeLessThan(210);
  await page.mouse.up();
  await page.evaluate(() => scrollTo({ top: 115, behavior: 'instant' }));
  await expect(page.locator('.swing')).toHaveAttribute('data-riding', 'true');
  await expect.poll(async () => (await spider.boundingBox()).x).toBeLessThan(215);
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect(page.locator('.tracker span')).toHaveText('100%');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(async () => (await spider.boundingBox()).y).toBeLessThan(30);
});

test('all four strands open the corresponding case study and return focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const links = ['Groove', 'YtMate', 'CityBrain', 'DoodleIt'];
  for (const [i, name] of links.entries()) {
    const strand = page.locator('.stack-web button').nth(i);
    await strand.click();
    await expect(strand).toHaveAttribute('aria-pressed', 'true');
    const link = button(page, 'Explore ' + name);
    await link.click();
    await expect(page.getByRole('dialog')).toContainText(name);
    await page.keyboard.press('Escape');
    await expect(link).toBeFocused();
  }
});

test('steel project tones and sampled foley respect the sound switch', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => {
    window.notesPlayed = [];
    window.samplesPlayed = [];
    // The live value can still be the oscillator's default until the renderer
    // advances to the next audio block. Observe the scheduled strike instead.
    const scheduled = new WeakMap();
    const setValue = AudioParam.prototype.setValueAtTime;
    AudioParam.prototype.setValueAtTime = function (...args) {
      scheduled.set(this, args[0]);
      return setValue.apply(this, args);
    };
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      window.notesPlayed.push(scheduled.get(this.frequency));
      return start.apply(this, args);
    };
    const source = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.samplesPlayed.push(this.buffer.duration);
      return source.apply(this, args);
    };
  });
  const projects = page.locator('.project');
  await projects.first().hover();
  expect(await page.evaluate(() => window.notesPlayed)).toEqual([]);
  await button(page, 'Enable effects').click();
  await page.waitForFunction(
    () => performance.getEntriesByType('resource').filter((r) => r.name.includes('/sfx/')).length === 4,
  );
  await page.locator('#projects').evaluate((el) => el.scrollIntoView());
  await page.mouse.move(5, 5);
  await page.evaluate(() => {
    window.notesPlayed = [];
  });
  for (let i = 0; i < 6; i++) await projects.nth(i).hover();
  const tones = await page.evaluate(() => window.notesPlayed);
  expect(tones.length).toBe(18);
  expect(new Set(tones.filter((_, i) => i % 3 === 0)).size).toBe(6);
  await button(page, 'Swap portrait').click();
  await expect.poll(() => page.evaluate(() => window.samplesPlayed.some((d) => d > 0.42))).toBe(true);
  await button(page, 'Mute effects').click();
  const count = await page.evaluate(() => window.notesPlayed.length);
  await projects.first().hover();
  expect(await page.evaluate(() => window.notesPlayed.length)).toBe(count);
});

test('comic bursts are transient and respect motion preferences', async ({ page }) => {
  await page.evaluate(() => {
    window.bursts = [];
    new MutationObserver((records) => {
      for (const r of records)
        for (const n of r.addedNodes) if (n.className === 'ink-pop') window.bursts.push(n.textContent);
    }).observe(document.body, { childList: true });
  });
  await page.locator('.hello').click();
  await page.locator('.hello').click();
  expect(await page.evaluate(() => window.bursts)).toEqual(['POW!', 'BAM!']);
  await expect(page.locator('.ink-pop')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveAttribute('data-fx', 'lite');
  await page.locator('.hello').click();
  expect(await page.evaluate(() => window.bursts)).toHaveLength(2);
});

test.describe('phone gestures', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test('sliding the glass lens selects the destination and a tap still works', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const touch = await page.context().newCDPSession(page);
    const dock = page.locator('.dock');
    const first = await dock.locator('a').first().boundingBox();
    const last = await dock.locator('a[href="#experience"]').boundingBox();
    const point = (t) => ({
      x: first.x + first.width / 2 + (last.x - first.x) * t,
      y: first.y + first.height / 2,
    });
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(0)] });
    for (let i = 1; i <= 5; i++)
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(i / 5)] });
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(page).toHaveURL(/#experience$/);
    await dock.locator('a[href="#projects"]').tap();
    await expect(page).toHaveURL(/#projects$/);
  });
});
