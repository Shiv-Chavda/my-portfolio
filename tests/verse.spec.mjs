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
  await expect(slider).toHaveValue('720');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await button(page, 'Sync with India time').first().click();
  await expect(button(page, 'Sync with India time').first()).toHaveAttribute('aria-pressed', 'true');
});
test('keyboard terminal and opt-in soundtrack', async ({ page }) => {
  await button(page, 'Enable effects').click();
  await button(page, 'Play music').click();
  await button(page, 'Next track').click();
  await expect(page.locator('.song')).toContainText('Neon Detour');
  await button(page, 'Pause music').click();
  await page.keyboard.press('Control+k');
  const input = page.getByLabel('Command');
  await input.fill('sou');
  await input.press('Tab');
  await expect(input).toHaveValue('soundtrack');
  await input.press('Enter');
  await expect(page.locator('.modal')).toContainText('Soundtrack');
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
  await expect(page.getByRole('link',{name:'View code'})).toHaveAttribute('href','https://github.com/Shiv-Chavda/citybrain');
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
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const dock = await page.locator('.dock').boundingBox();
    for (const sel of ['.horizon .player', '.horizon .time-panel', '.intro .actions']) {
      const r = await page.locator(sel).boundingBox();
      expect(
        r.y + r.height <= dock.y || r.x + r.width <= dock.x || dock.x + dock.width <= r.x,
        sel + ' at ' + width,
      ).toBe(true);
    }
  }
});
test('automated accessibility scan on both palettes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    if (width === 390) await button(page, 'Light mode').click();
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
