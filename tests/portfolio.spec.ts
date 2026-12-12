import { expect, test, type Page } from '@playwright/test';

const projects = [
  { slug: 'seven-seats', name: 'Seven Seats', demo: 'WYtcrEACtcE' },
  { slug: 'life-sim', name: 'Life Sim', demo: 'ZarZVtwFfeA' },
  { slug: 'schoolbreakout', name: 'SchoolBreakout', demo: 'NogqL30EiNw' },
];
const home = '/portfolio/';
const projectPath = (slug: string) => home + 'projects/' + slug + '/';
const pages = [
  { url: home, heading: 'Hi, I’m Dylan Du.' },
  ...projects.map(({ slug, name }) => ({ url: projectPath(slug), heading: name })),
];

function island(page: Page, slug: string) {
  return page.locator('#projects a[data-project="' + slug + '"]');
}

async function checkProject(page: Page, project: typeof projects[number]) {
  await expect(page).toHaveURL(projectPath(project.slug));
  await expect(page.locator('h1')).toHaveText(project.name);
}

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors(), 'Unhandled errors in the page').toEqual([]);
});

test('A01 A08 · direct visits, refresh and local resources on all four pages', async ({ page, baseURL }) => {
  const failures: string[] = [];
  const origin = new URL(baseURL!).origin;
  page.on('response', response => {
    const url = new URL(response.url());
    if (url.origin === origin && (!url.pathname.startsWith(home) || response.status() >= 400)) {
      failures.push(response.status() + ' ' + url.pathname);
    }
  });
  page.on('requestfailed', request => {
    if (new URL(request.url()).origin === origin) failures.push(request.url());
  });
  for (const { url, heading } of pages) {
    for (const visit of [() => page.goto(url), () => page.reload()]) {
      // Firefox exposes the server's 304 on cache revalidation.
      const response = await visit();
      expect([200, 304], url).toContain(response?.status());
      await expect(page).toHaveURL(url);
      await expect(page.locator('h1')).toHaveText(heading);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(Array.from(document.images, img => {
          img.loading = 'eager';
          return img.decode();
        }));
      });
      const paths = await page.evaluate(() => Array.from(document.links)
        .filter(a => a.origin === location.origin)
        .map(a => a.pathname));
      for (const path of paths) expect(pages.map(p => p.url)).toContain(path);
    }
  }
  expect(failures).toEqual([]);
});

test('A02 · anchor navigation, project cycle and return to the sea', async ({ page }) => {
  await page.goto(home);
  const menu = page.getByRole('navigation', { name: 'Main' });
  const anchor = home + '#projects';
  await menu.getByText('Projects').click();
  await expect(page).toHaveURL(anchor);
  await expect(menu).toHaveAttribute('data-active', 'projects');
  await expect(page.locator('.islands')).toBeInViewport({ ratio: 0.95 });
  await island(page, projects[0].slug).click();
  for (const project of projects) {
    await checkProject(page, project);
    await page.locator('.next-project').click();
  }
  await checkProject(page, projects[0]);
  await page.locator('.all-projects').first().click();
  await expect(page).toHaveURL(anchor);
  await expect(page.locator('.islands')).toBeInViewport({ ratio: 0.95 });
  await menu.getByText('Home').click();
  await expect(page).toHaveURL(home);
  await expect(page.locator('h1')).toBeInViewport();
  await expect(menu).toHaveAttribute('data-active', 'home');
});

test('A03 · each island grows, ripples, springs and opens its matching icon', async ({ page }) => {
  for (const project of projects) {
    await page.goto(home + '#projects');
    await page.mouse.move(0, 0);
    const link = island(page, project.slug);
    const art = link.locator('.project-art');
    const width = () => art.evaluate(el => el.getBoundingClientRect().width);
    const normal = await width();
    await expect(link.locator('.ripple')).toHaveCSS('opacity', '0');
    await link.hover();
    await expect(link.locator('.ripple')).toHaveCSS('opacity', '1');
    await expect.poll(width).toBeGreaterThan(normal * 1.1);
    const transition = 'icon-' + project.slug;
    await expect(link.locator('img')).toHaveAttribute('style', new RegExp(transition));
    await page.mouse.down();
    await expect.poll(width).toBeLessThan(normal);
    await page.mouse.up();
    await checkProject(page, project);
    await expect(page.locator('.identity img')).toHaveAttribute('style', new RegExp(transition));
  }
});

test('A04 · Tab reaches the three islands in order and Enter opens each one', async ({ page }) => {
  for (const [index, project] of projects.entries()) {
    await page.goto(home);
    await page.locator('.masthead nav a').last().focus();
    for (let step = 0; step <= index; step++) await page.keyboard.press('Tab');
    const link = island(page, project.slug);
    await expect(link).toBeFocused();
    await expect(link.locator('.ripple')).toHaveCSS('opacity', '1');
    await page.keyboard.press('Enter');
    await checkProject(page, project);
  }
});

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('A04 · each project opens on one tap', async ({ page }) => {
    await page.goto(home + '#projects');
    for (const project of projects) {
      await island(page, project.slug).tap();
      await checkProject(page, project);
      await page.locator('.all-projects').first().tap();
      await expect(page.locator('.islands')).toBeInViewport();
    }
  });
});

test('A04 · reduced motion keeps the static scene and functioning links', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(home + '#projects');
  await expect(page.locator('[data-sea] img')).toHaveCSS('opacity', '1');
  await expect(page.locator('[data-sea] canvas')).toHaveCount(0);
  const link = island(page, 'life-sim');
  await link.hover();
  await expect(link.locator('.float')).toHaveCSS('animation-name', 'none');
  await expect(link.locator('.project-art')).toHaveCSS('transform', 'none');
  await link.click();
  await checkProject(page, projects[1]);
});

test('A04 · a browser without WebGL gets a visible SVG and ordinary links', async ({ page }) => {
  await page.addInitScript(() => {
    const canvas = HTMLCanvasElement.prototype;
    canvas.getContext = new Proxy(canvas.getContext, {
      apply(target, receiver, args) {
        if (args[0] === 'webgl2') {
          document.documentElement.dataset.webglAttempt = 'true';
          return null;
        }
        return Reflect.apply(target, receiver, args);
      },
    });
  });
  await page.goto(home + '#projects');
  await expect(page.locator('html')).toHaveAttribute('data-webgl-attempt', 'true');
  await expect(page.locator('[data-sea] img')).toHaveCSS('opacity', '1');
  await expect(page.locator('[data-sea] canvas')).toHaveCount(0);
  await island(page, 'schoolbreakout').click();
  await checkProject(page, projects[2]);
});

test('A05 · text and controls fit all five widths without collisions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const { url } of pages) {
    await page.goto(url);
    await page.evaluate(async () => { await document.fonts.ready; });
    for (const width of [1440, 1280, 768, 390, 360]) {
      await page.setViewportSize({ width, height: 800 });
      const issues = await page.evaluate(() => {
        const problems: string[] = [];
        const viewport = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth > viewport + 1) problems.push('Horizontal scroll');
        const bio = document.querySelector('.bio')?.getBoundingClientRect();
        if (bio && viewport <= 390 && bio.width < viewport * 0.8) problems.push('Empty mobile column');
        if (bio && viewport >= 1280 && bio.width > viewport * 0.55) problems.push('Desktop photo space lost');
        for (const el of document.querySelectorAll('a, button, h1, h2, h3, .project-label, .contribution img, .tags li')) {
          const rect = el.getBoundingClientRect();
          if (rect.left < -1 || rect.right > viewport + 1) problems.push('Outside viewport: ' + el.textContent);
        }
        for (const selector of ['.masthead a', '.project-label', '.actions a', '.project-nav a', '.identity > *', '.tags li']) {
          const boxes = Array.from(document.querySelectorAll(selector), el => el.getBoundingClientRect());
          for (const [i, a] of boxes.entries()) {
            for (const b of boxes.slice(i + 1)) {
              // Adjacent grid cells can share a fractional edge rounded differently by Gecko.
              const dx = Math.min(a.right, b.right) - Math.max(a.left, b.left);
              const dy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
              if (dx > .01 && dy > .01) {
                problems.push('Overlap in ' + selector);
              }
            }
          }
        }
        return problems;
      });
      expect(issues, url + ' at ' + width + 'px').toEqual([]);
    }
  }
});

test('A08 · supported WebGL pauses offscreen and resumes on return', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1280, height: 480 });
  await page.goto(home + '#projects');
  const water = page.locator('[data-sea]');
  // Chromium is configured with software GL so at least one engine must run the shader.
  if (browserName !== 'chromium' && !(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2')))) {
    await expect(water).toHaveAttribute('data-state', 'fallback');
    await expect(water.locator('img')).toHaveCSS('opacity', '1');
    return;
  }
  await expect(water).toHaveAttribute('data-state', 'running');
  await expect(water.locator('canvas')).toHaveCSS('opacity', '1');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(water).not.toBeInViewport();
  await expect(water).toHaveAttribute('data-state', 'paused');
  await water.scrollIntoViewIfNeeded();
  await expect(water).toHaveAttribute('data-state', 'running');
});

test('Demo buttons defer the matching privacy-enhanced embed until clicked', async ({ page }) => {
  // Only test the site's player wiring. Do not depend on YouTube availability during CI.
  await page.route('https://www.youtube-nocookie.com/embed/**', route =>
    route.fulfill({ contentType: 'text/html', body: '<title>Test player</title>' }));
  for (const project of projects) {
    await page.goto(projectPath(project.slug));
    const film = page.locator('project-film');
    await expect(page.locator('main')).not.toContainText(/demo/i);
    await expect(page.locator('.overview figcaption')).toHaveCount(0);
    await expect(film.getByRole('button')).toHaveAccessibleName(`Play ${project.name} video`);
    await expect(film.locator('iframe')).toHaveCount(0);
    await film.getByRole('button').click();
    await expect(film.locator('iframe')).toHaveAttribute('title', `${project.name} video`);
    await expect(film.locator('iframe')).toHaveAttribute('src',
      'https://www.youtube-nocookie.com/embed/' + project.demo + '?autoplay=1&playsinline=1');
  }
});

test('A06 A09 · individual work has pictures, skills, time links and distinct project credits', async ({ page }) => {
  for (const project of projects) {
    await page.goto(projectPath(project.slug));
    await expect(page.locator('.summary > p')).toContainText(/Our team|We built/);
    await expect(page.locator('.build-link')).toHaveAttribute('href', /^https:\/\/.+\.itch\.io\//);
    await expect(page.locator('.repo-link')).toHaveAttribute('href', /^https:\/\/github.com\//);
    await expect(page.locator('#private-notice')).toHaveCount(project.slug === 'life-sim' ? 1 : 0);
    const clips = page.locator('.contribution');
    expect(await clips.count()).toBeGreaterThanOrEqual(4);
    expect(await clips.count()).toBeLessThanOrEqual(6);
    await expect(page.getByRole('list', { name: 'Steam tags' })).toHaveCount(1);
    await expect(page.locator('.tags')).toHaveCount(1);
    await expect(page.locator('.summary > .identity + .tags > li')).toHaveCount(6);
    await expect(page.locator('.summary')).not.toContainText(/Unity|C#|Meta Quest|Team of \d/);
    const personal = await page.locator('.personal-demo').getAttribute('href');
    for (const row of await clips.all()) {
      await expect(row.locator('img')).toHaveAttribute('alt', /.+/);
      await expect(row.locator('.skill')).toHaveText(/.+/);
      await expect(row.locator('p').first()).toContainText('I ');
      expect(await row.locator('a').getAttribute('href')).toMatch(/&t=\d+s$/);
      expect((await row.locator('a').getAttribute('href'))?.split('&')[0]).toBe(personal);
    }
  }
});

test('A12 · full-width header frosts only when scrolled on every page', async ({ page }) => {
  const header = page.locator('.masthead');
  for (const { url } of pages) {
    await page.goto(url);
    await expect(header).not.toHaveAttribute('data-scrolled');
    await page.evaluate(() => window.scrollTo({ top: 190, behavior: 'instant' }));
    await expect(header).toHaveAttribute('data-scrolled');
    await expect(header).toHaveCSS('backdrop-filter', /blur\(23px\)/);
    await expect(header).toHaveCSS('opacity', '1', { pseudo: 'before' });
    const bounds = await header.evaluate(el => {
      const { x, y, width } = el.getBoundingClientRect();
      return [x, y, width - document.documentElement.clientWidth];
    });
    expect(bounds).toEqual([0, 0, 0]);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(header).toHaveCSS('opacity', '0', { pseudo: 'before' });
  }
});

test('A13 · Home scrolls up through intermediate positions without replacing the page', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 560 });
  await page.goto(home);
  const menu = page.locator('.masthead nav');
  await menu.getByText('Projects').click();
  await expect.poll(() => page.evaluate(() =>
    document.documentElement.scrollHeight - innerHeight - scrollY)).toBeLessThan(3);
  await page.evaluate(() => {
    const bio = document.querySelector<HTMLElement>('.bio')!;
    const start = window.scrollY;
    window.addEventListener('scroll', () => {
      if (window.scrollY > 0 && window.scrollY < start) bio.dataset.scrolling = 'up';
    }, { passive: true });
  });
  await menu.getByText('Home').click();
  await expect(page).toHaveURL(home);
  await expect(page.locator('.bio')).toHaveAttribute('data-scrolling', 'up');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(menu).toHaveAttribute('data-active', 'home');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  await page.locator('.brand').click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test('A13 · a project returns to the top of Home using the vertical transition', async ({ page }) => {
  await page.goto(projectPath('life-sim'));
  await page.evaluate(() => {
    window.scrollTo(0, 400);
    document.addEventListener('astro:before-swap', (event) => {
      event.newDocument.body.dataset.testDirection = event.direction;
    }, { once: true });
  });
  await page.locator('.masthead nav').getByText('Home').click();
  await expect(page).toHaveURL(home);
  await expect(page.locator('body')).toHaveAttribute('data-test-direction', 'home');
  await expect(page.locator('h1')).toBeInViewport();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});
