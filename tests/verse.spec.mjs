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
  await page.route('**/api.github.com/**/events/public', (route) =>
    route.fulfill({
      json: [
        { type: 'WatchEvent', public: true },
        {
          type: 'PushEvent',
          public: true,
          repo: { name: 'Shiv-Chavda/Example' },
          payload: { ref: 'refs/heads/portfolio-v2', head: 'a'.repeat(40) },
          created_at: '2026-05-05T19:00:00Z',
        },
      ],
    }),
  );
  await page.route('**/api/contributions', (route) =>
    route.fulfill({
      json: {
        start: '2026-01-01',
        counts: [1, 4, 2, ...Array(361).fill(0), 1],
        levels: '142' + '0'.repeat(361) + '1',
      },
    }),
  );
  // Never send a real message from the browser tests.
  await page.route('**/formspree.io/**', (route) => route.fulfill({ json: { ok: true } }));
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
});
test('the live IST clock is independent of the saved palette', async ({ page }) => {
  await expect(page.locator('.clock')).toHaveText(/\d\d:\d\d:\d\d IST/);
  await expect(page.locator('.hero input,.sky-dial,.drum-launch')).toHaveCount(0);
  await expect(button(page, 'Play steel drum')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await button(page, 'Dark mode').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.web-wave')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await button(page, 'Light mode').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
test('audio starts enabled, saves mute, and the old terminal shortcuts are gone', async ({ page }) => {
  await button(page, 'Mute sound').click();
  await expect(button(page, 'Enable sound')).toBeVisible();
  await page.reload();
  await expect(button(page, 'Enable sound')).toBeVisible();
  await page.keyboard.press('Control+k');
  await page.keyboard.press('/');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByLabel('Command')).toHaveCount(0);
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
      const overlaps = ['.intro h1', '.intro .actions', '.role'].filter((selector) => {
        const r = rect(selector);
        return r.bottom > dock.top && r.top < dock.bottom && r.right > dock.left && r.left < dock.right;
      });
      return { scrollWidth: document.documentElement.scrollWidth, overlaps };
    });
    expect(scrollWidth).toBe(width);
    expect(overlaps, 'Dock overlap at width ' + width).toEqual([]);
  }
});
test('automated accessibility scan on both palettes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#github').evaluate((el) => el.scrollIntoView());
  await expect(page.locator('.gh-push')).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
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
  await button(page, 'Close').hover();
  expect(await page.evaluate(() => window.tones.length)).toBe(6);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
test('the title card is skippable and bypassed for return visits, hash links and reduced motion', async ({
  page,
}) => {
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('shiv-cover'))).toBe('seen');
  await page.keyboard.press('Escape');
  await expect(page.locator('.opening')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.opening')).toHaveCount(0);
  await page.evaluate(() => sessionStorage.clear());
  await page.goto('/?link=1#contact');
  await expect(page.locator('.opening')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.opening')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-fx', 'lite');
});
test('keyboard shortcuts do not hijack form input', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('.dock [href="#contact"]').click();
  await page.getByLabel('Your message').focus();
  await page.keyboard.type('notes / santoryu');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.secret')).toHaveCount(0);
});
test('offline services keep a GitHub link and preserve the unsent message', async ({ page }) => {
  await page.route('**/api.github.com/**', (route) => route.abort());
  await page.route('**/api/contributions', (route) => route.fulfill({ status: 503 }));
  await page.route('**/formspree.io/**', (route) => route.fulfill({ status: 503 }));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.getByText('See all my work on GitHub')).toBeVisible();
  await expect(page.locator('.gh-snapshot')).toContainText('Saved GitHub activity through');
  await expect(page.locator('.gh-push')).toHaveCount(0);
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
  const thread = page.locator('.thread');
  const progress = () => thread.evaluate((el) => Number(el.style.getPropertyValue('--progress')));
  await expect(thread).not.toContainText('%');
  await expect(thread.locator('.knot')).toHaveCount(7);
  await expect(thread.locator('[aria-current]')).toHaveAttribute('href', '#top');
  await expect.poll(progress).toBe(0);
  await page.getByRole('link', { name: 'Jump to Work' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator('.thread')).toHaveAttribute('data-started', 'true');
  const start = await progress();
  expect(start).toBeGreaterThan(0);
  await button(page, 'List view').click();
  // At some widths both layouts round to the same percentage. Compare
  // the thread to the actual scroll distance, then expand a closed job.
  const error = () =>
    page.locator('.thread').evaluate((nav) => {
      const measured = scrollY / (document.documentElement.scrollHeight - innerHeight);
      return Math.abs(measured - parseFloat(nav.style.getPropertyValue('--progress')));
    });
  await expect.poll(error).toBeLessThan(0.001);
  await page
    .locator('details')
    .nth(1)
    .evaluate((job) => {
      job.open = true;
    });
  await expect.poll(progress).toBeLessThan(start);
  await expect.poll(error).toBeLessThan(0.001);
  await page.getByRole('link', { name: 'Jump to Contact' }).click();
  await expect(page.locator('.repo').first()).toBeVisible();
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(progress).toBe(1);
  await expect(thread.locator('[aria-current]')).toHaveAttribute('href', '#contact');
  await page.getByRole('link', { name: 'Jump to Home' }).click();
  await expect.poll(progress).toBe(0);
});

test('profile flip, timeline, tool groups and language filters are operable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await button(page, 'Swap portrait').click();
  await expect(page.locator('.snapshot')).toContainText('Say hi in Gujarati');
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
test('the GPU glass and fallback lens follow hover, keyboard focus and palette changes', async ({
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
  await expect(dock).toHaveAttribute('data-lg-surface', '');
  await expect
    .poll(() =>
      dock.evaluate(
        (el) =>
          el.hasAttribute('data-lg-fallback') || Boolean(el.querySelector('canvas[data-lg-canvas]')),
      ),
    )
    .toBe(true);
  const travel = () =>
    dock.locator('.lens').evaluate((el) => parseFloat(el.style.transform.split('(')[1]));
  const start = await travel();
  await dock.getByRole('link', { name: 'Experience' }).hover();
  await expect.poll(travel).toBeGreaterThan(start + 65);
  await page.mouse.move(30, 40);
  await expect(dock).not.toHaveAttribute('data-lens', '');
  await button(page, 'Dark mode').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.setViewportSize({ width: 375, height: 667 });
  await expect(page.locator('.web-wave')).toHaveCount(0);
  await work.focus();
  await expect(dock).toHaveAttribute('data-lens', '');
  await button(page, 'Light mode').click();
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
  await expect(page.locator('.thread [aria-current]')).toHaveAttribute('href', '#contact');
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

test('high piano on the name, steel drum on projects, and tape on the portrait respect mute', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => {
    window.notesPlayed = [];
    window.samplesPlayed = [];
    window.pianoRates = [];
    window.feltTones = [];
    const connect = AudioBufferSourceNode.prototype.connect;
    AudioBufferSourceNode.prototype.connect = function (target, ...args) {
      if (target instanceof BiquadFilterNode) {
        window.feltTones.push({ type: target.type, frequency: target.frequency.value });
      }
      return connect.call(this, target, ...args);
    };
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
      if (!this.loop) window.samplesPlayed.push(this.buffer.duration);
      if (this.buffer.duration > 3 && !this.loop) window.pianoRates.push(this.playbackRate.value);
      return source.apply(this, args);
    };
  });
  const projects = page.locator('.project');
  await page.locator('.hello').click();
  await expect.poll(() => page.evaluate(() => window.samplesPlayed.length)).toBeGreaterThan(0);
  await page.locator('h1 [data-key]').first().hover();
  await expect.poll(() => page.evaluate(() => window.pianoRates.length)).toBe(1);
  const signature = button(page, 'Play the letters in Shiv Chavda');
  // The first hover and all ten keyboard-played letters use the same high register.
  const semitonesAboveC3 = [19, 19, 21, 24, 26, 28, 31, 33, 19, 21, 24];
  for (let i = 0; i < 10; i++) await signature.press(i % 2 ? 'Space' : 'Enter');
  await expect.poll(() => page.evaluate(() => window.pianoRates.length)).toBe(semitonesAboveC3.length);
  const rates = await page.evaluate(() => window.pianoRates);
  rates.forEach((rate, i) => expect(12 * Math.log2(rate)).toBeCloseTo(semitonesAboveC3[i], 4));
  expect(await page.evaluate(() => window.notesPlayed)).toEqual([]);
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
  await expect
    .poll(() => page.evaluate(() => window.samplesPlayed.some((d) => d > 0.42 && d < 1.5)))
    .toBe(true);
  await button(page, 'Mute sound').click();
  const count = await page.evaluate(() => window.notesPlayed.length);
  await projects.first().hover();
  await signature.press('Space');
  expect(await page.evaluate(() => window.notesPlayed.length)).toBe(count);
  expect(await page.evaluate(() => window.pianoRates)).toEqual(rates);
  const filters = await page.evaluate(() => window.feltTones);
  expect(filters).toHaveLength(rates.length);
  expect(filters.every((f) => f.type === 'lowpass' && f.frequency > 1800 && f.frequency < 2700)).toBe(
    true,
  );
  expect(filters[7].frequency).toBeGreaterThan(filters[1].frequency);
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
  for (let i = 0; i < 4; i++) await page.locator('.hello').click();
  expect(await page.evaluate(() => new Set(window.bursts).size)).toBe(6);
  await expect(page.locator('.ink-pop')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveAttribute('data-fx', 'lite');
  await page.locator('.hello').click();
  expect(await page.evaluate(() => window.bursts)).toHaveLength(6);
});

test.describe('phone gestures', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test('sliding the glass lens selects the destination and a tap still works', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => {
      window.taps = [];
      document.addEventListener('click', (e) => {
        const link = e.target.closest('.dock a');
        if (link) window.taps.push(link.hash);
      });
    });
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
    await dock.locator('a[href="#about"]').tap();
    await expect(page).toHaveURL(/#about$/);
    expect(await page.evaluate(() => window.taps)).toEqual(['#experience', '#projects', '#about']);
  });
});

test('only Pip’s eyes follow the pointer and taps cycle through expressions', async ({ page }) => {
  const pip = page.locator('.swing button');
  const body = page.locator('.swing');
  const home = await pip.boundingBox();
  const line = await body.locator('line').boundingBox();
  const gaze = () => pip.evaluate((el) => parseFloat(el.style.getPropertyValue('--look-x')));
  await page.mouse.move(190, 155);
  await expect.poll(gaze).toBeLessThan(-1);
  await page.mouse.move(1310, 410);
  await expect.poll(gaze).toBeGreaterThan(1);
  expect(await pip.boundingBox()).toEqual(home);
  expect(await body.locator('line').boundingBox()).toEqual(line);
  for (const mood of ['love', 'wink', 'cool']) {
    await pip.click();
    await expect(body).toHaveAttribute('data-mood', mood);
  }
  await page.evaluate(() => scrollTo({ top: 1200, behavior: 'instant' }));
  await expect(page.locator('.swing')).toHaveAttribute('data-riding', 'true');
  const look = () => pip.evaluate((el) => parseFloat(el.style.getPropertyValue('--look-y')));
  await page.mouse.move(160, 0);
  await expect.poll(look).toBeLessThan(-1);
  await page.mouse.move(160, 800);
  await expect.poll(look).toBeGreaterThan(1);
});

test('the lo-fi loop can be paused independently, stays paused on reload and resumes on demand', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('.hello').click();
  const phones = page.locator('.pip .phones');
  const pause = button(page, 'Pause music'),
    play = button(page, 'Play music');
  await expect(pause).toBeVisible();
  await expect(phones).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          performance.getEntriesByType('resource').filter((r) => r.name.includes('after-hours.mp3'))
            .length,
      ),
    )
    .toBe(1);
  await pause.click();
  await expect(play).toBeVisible();
  await expect(phones).toBeHidden();
  await expect(button(page, 'Mute sound')).toBeVisible();
  await page.reload();
  await page.locator('.hello').click();
  await expect(play).toBeVisible();
  await expect(phones).toBeHidden();
  await play.click();
  await expect(pause).toBeVisible();
  await expect(phones).toBeVisible();
  await button(page, 'Mute sound').click();
  await expect(play).toBeVisible();
  await expect(phones).toBeHidden();
});

test('the header makes availability actionable, ticks the seconds and links to the contact form', async ({
  page,
}) => {
  const clock = page.locator('.clock');
  await expect(page.locator('.brand')).toHaveText('Shiv.');
  await expect(page.locator('.about-text')).toContainText(
    'Away from the keyboard, I’m usually playing music and watching a movie or catching up on One Piece.',
  );
  await expect(page.locator('.about-text a')).toHaveCount(0);
  const stamp = await clock.getAttribute('datetime');
  const digit = clock.locator('em').last().locator('b');
  await expect(digit).toHaveCSS('animation-name', 'tick');
  await expect(clock).not.toHaveAttribute('datetime', stamp);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(digit).toHaveCSS('animation-name', 'none');
  await page.getByRole('link', { name: 'Open to work' }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator('#contact form')).toBeInViewport();
});

test('the same background stays fixed across every section and illustrated chapters work by keyboard', async ({
  page,
}) => {
  const paper = page.locator('.atmosphere');
  await expect(paper).toHaveCount(1);
  await expect(paper).toHaveCSS('position', 'fixed');
  await expect(page.locator('.hero')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  const city = page.locator('.city');
  const origin = await city.boundingBox();
  for (const id of ['projects', 'about', 'github', 'contact', 'experience']) {
    await page.locator('#' + id).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    expect(await city.boundingBox()).toEqual(origin);
  }
  await expect(page.locator('.story-art')).toHaveCount(3);
  const school = page.locator('details').last();
  await school.locator('summary').press('Enter');
  await expect(school.locator('.points')).toBeVisible();
  await school.locator('summary').press('Space');
  await expect(school.locator('.points')).toBeHidden();
  for (const width of [320, 390, 768, 901, 1024, 1440]) {
    await page.setViewportSize({ width, height: 780 });
    const overflow = await page
      .locator('.job summary')
      .evaluateAll((rows) => rows.some((el) => el.scrollWidth > el.clientWidth + 1));
    expect(overflow, 'summary width at ' + width).toBe(false);
  }
});

test('GitHub graph reads days in order, links the push and supports keyboard and pointer input', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#github').evaluate((el) => el.scrollIntoView());
  const chart = page.locator('.gh-card');
  await expect(chart.locator('.gh-snapshot')).toHaveCount(0);
  await expect(chart.locator('.gh-stats strong')).toHaveText(['8', '4', '3d']);
  await expect(chart.locator('[data-day]')).toHaveCount(365);
  await expect(chart.locator('.gh-push')).toHaveAttribute(
    'href',
    'https://github.com/Shiv-Chavda/Example/commit/' + 'a'.repeat(40),
  );
  await expect(chart.locator('.gh-push')).toContainText('portfolio-v2');
  const picker = chart.getByRole('slider');
  await expect(picker).toHaveAttribute('aria-valuetext', '2 Jan 2026, 4 contributions');
  await picker.press('ArrowRight');
  await expect(picker).toHaveAttribute('aria-valuetext', '3 Jan 2026, 2 contributions');
  await picker.press('End');
  await expect(button(page, 'Next day')).toBeDisabled();
  await expect(picker).toHaveAttribute('aria-valuetext', '31 Dec 2026, 1 contribution');
  await button(page, 'Previous day').click();
  await expect(picker).toHaveAttribute('aria-valuetext', '30 Dec 2026, 0 contributions');
  await chart.locator('[data-day="0"]').hover();
  await expect(picker).toHaveAttribute('aria-valuetext', '1 Jan 2026, 1 contribution');
  await expect(button(page, 'Previous day')).toBeDisabled();
  for (const width of [320, 390, 595, 768, 860, 900, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = await chart.evaluate((el) =>
      [el, el.querySelector('.gh-weeks'), el.querySelector('.gh-readout')].some(
        (node) => node.scrollWidth > node.clientWidth + 1,
      ),
    );
    expect(overflow, 'Calendar overflow at width ' + width).toBe(false);
  }
});

test.describe('Touch calendar', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 780 } });
  test('both halves of the year are reachable without horizontal scrolling', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('#github').evaluate((el) => el.scrollIntoView());
    const first = page.locator('[data-day="1"]');
    const last = page.locator('[data-day="364"]');
    await expect(first).toBeInViewport();
    await expect(last).toBeInViewport();
    await last.tap();
    await expect(page.locator('.gh-readout')).toContainText('31 Dec 2026');
    await first.tap();
    await expect(page.locator('.gh-readout')).toContainText('2 Jan 2026');
    await expect(page.locator('.ink-pop')).toHaveCount(0);
  });
});

test('Pip naps while idle and waves on activity without moving the tether', async ({ page }) => {
  await page.clock.install();
  await page.reload();
  await page.keyboard.press('Escape');
  const pip = page.locator('.swing');
  await expect(pip).toHaveAttribute('data-riding', 'false');
  await page.mouse.move(190, 180);
  const tether = await pip.locator('line').boundingBox();
  await page.clock.fastForward(14000);
  await page.mouse.move(225, 180);
  await page.clock.fastForward(9000);
  await expect(pip.locator('.dozing')).toBeHidden();
  await page.clock.fastForward(11000);
  await expect(pip.locator('.dozing')).toBeVisible();
  await expect(pip.locator('.eye').first()).toBeHidden();
  await page.keyboard.press('Shift');
  await expect(pip).toHaveAttribute('data-waking', 'true');
  await expect(pip.locator('.dozing')).toBeHidden();
  expect(await pip.locator('line').boundingBox()).toEqual(tether);
  await page.clock.fastForward(20000);
  await expect(pip.locator('.dozing')).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 500, behavior: 'instant' }));
  await expect(pip.locator('.dozing')).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveAttribute('data-fx', 'lite');
  await page.clock.fastForward(20000);
  await expect(pip.locator('.dozing')).toBeHidden();
});

test('the web cursor attaches once, retracts and preserves native interaction', async ({ page }) => {
  await page.keyboard.press('Escape');
  const silk = page.locator('.cursor-silk');
  const pointer = page.locator('.intro .btn-hot');
  await expect(page.locator('body')).toHaveCSS('cursor', /ink-pointer\.svg/);
  await expect(pointer).toHaveCSS('cursor', /web-pointer\.svg/);
  await expect(silk).toHaveCSS('pointer-events', 'none');
  const start = await pointer.boundingBox();
  await page.mouse.move(start.x + 15, start.y + 8);
  const thread = silk.locator('g g');
  await expect.poll(() => thread.evaluate((el) => el.getAnimations().length)).toBe(1);
  const getPosition = () => silk.locator('g').first().getAttribute('transform');
  const previous = await getPosition();
  await page.mouse.move(start.x + 32, start.y + 21);
  await expect.poll(getPosition).not.toBe(previous);
  await expect(thread).toHaveCSS('opacity', '0');
  await expect(page.locator('.swing button')).toHaveCSS('cursor', 'grab');
  await expect(page.locator('#contact textarea')).toHaveCSS('cursor', 'auto');
  await page.locator('.project').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(silk).toBeHidden();
  await expect(pointer).toHaveCSS('cursor', 'pointer');
  await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'reduce' });
  await expect(silk).toHaveCount(0);
  await expect(pointer).toHaveCSS('cursor', 'pointer');
});

test.describe('Touch input', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test('touch omits the desktop web and leaves all ten letters playable', async ({ page }) => {
    await page.keyboard.press('Escape');
    await expect(page.locator('.cursor-silk')).toBeHidden();
    await expect(page.locator('body')).not.toHaveCSS('cursor', /ink-pointer/);
    await page.evaluate(() => {
      window.tappedKeys = [];
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (!this.loop && this.buffer.duration > 3)
          window.tappedKeys.push(Math.round(12 * Math.log2(this.playbackRate.value)));
        return start.apply(this, args);
      };
    });
    const keys = page.locator('.signature [data-key]');
    for (let i = 0; i < 10; i++) {
      await keys.nth(i).tap();
      await expect.poll(() => page.evaluate(() => window.tappedKeys.length)).toBe(i + 1);
    }
    expect(await page.evaluate(() => window.tappedKeys)).toEqual([
      19, 21, 24, 26, 28, 31, 33, 19, 21, 24,
    ]);
  });
});
