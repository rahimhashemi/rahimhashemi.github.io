import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { professionalProfile } from '../src/content/profile';
import { validateLinkedInProfileUrl } from '../src/lib/professional-links';
import { readFileSync } from 'node:fs';

// Read the shared slug registry without relying on Node JSON module import attributes.
const blogSlugs: string[] = JSON.parse(readFileSync(new URL('../src/content/blog-slugs.json', import.meta.url), 'utf8'));

const projectPaths = [
  '/projects/coinscope/',
  '/projects/secure-auth-service/',
  '/projects/dealhunter/',
  '/projects/freelancehunter/',
  '/projects/champions-path/',
  '/projects/crypto-intelligence-engine/',
  '/projects/contributionhunter/',
];
const englishPaths = ['/', '/resume/', ...projectPaths, '/blog/', ...blogSlugs.map(slug => '/blog/' + slug + '/')];
const paths = [...englishPaths, ...englishPaths.map(path => '/fa' + path)];
const canonicalOrigin = 'https://rahimhashemi.github.io';

test('sitemap, robots, canonical metadata and structured data agree', async ({ page, request }) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBeTruthy();
  const xml = await sitemap.text();
  const urls = await page.evaluate(xmlText => {
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('Invalid sitemap XML');
    return Array.from(doc.getElementsByTagNameNS('*', 'loc'), node => node.textContent);
  }, xml);
  expect(urls.sort()).toEqual(paths.map(path => canonicalOrigin + path).sort());
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain('Sitemap: ' + canonicalOrigin + '/sitemap.xml');

  const titles = new Set<string>();
  for (const path of paths) {
    const response = await page.goto(path);
    expect(response?.ok(), path).toBeTruthy();
    await expect(page.locator('h1')).toHaveCount(1);
    const isPersian = path.startsWith('/fa/');
    const englishPath = isPersian ? path.slice(3) : path;
    await expect(page.locator('html')).toHaveAttribute('lang', isPersian ? 'fa' : 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', isPersian ? 'rtl' : 'ltr');
    for (const [language, target] of [['en', englishPath], ['fa', '/fa' + englishPath], ['x-default', englishPath]]) {
      await expect(page.locator('link[rel="alternate"][hreflang="' + language + '"]')).toHaveAttribute('href', canonicalOrigin + target);
    }
    await expect(page.locator('.language-switch')).toHaveAttribute('href', isPersian ? englishPath : '/fa' + englishPath);
    const title = await page.title();
    expect(title.trim()).not.toBe('');
    expect(titles.has(title), title).toBeFalsy();
    titles.add(title);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonicalOrigin + path);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S+/);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonicalOrigin + path);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', canonicalOrigin + '/social-preview.png');
    await expect(page.locator('meta[property="og:image:type"]')).toHaveAttribute('content', 'image/png');
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
    const imageAlt = await page.locator('meta[property="og:image:alt"]').getAttribute('content');
    expect(imageAlt).toContain('Rahim Hashemi');
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', canonicalOrigin + '/social-preview.png');
    await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveAttribute('content', imageAlt!);
    const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? '');
    expect(data['@context']).toBe('https://schema.org');
    const graph = data['@graph'];
    const person = graph.find((entry: { '@type': string }) => entry['@type'] === 'Person');
    expect(person?.sameAs).toEqual([professionalProfile.github, ...(professionalProfile.linkedin ? [professionalProfile.linkedin] : [])]);
    expect(graph.some((entry: { '@type': string; url?: string }) => entry['@type'] === (path === '/' || path === '/fa/' ? 'ProfilePage' : 'WebPage') && entry.url === canonicalOrigin + path)).toBeTruthy();
  }
});

test('professional identity, related evidence and public contact remain consistent', async ({ page }) => {
  await page.goto('/');
  const name = await page.locator('h1').innerText();
  const role = await page.locator('.hero-role').innerText();
  const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? '');
  const person = data['@graph'].find((entry: { '@type': string }) => entry['@type'] === 'Person');
  expect(person.name).toBe(name);
  expect(person.jobTitle).toBe(role);
  const github = 'https://github.com/rahimhashemi';
  expect(person.sameAs).toEqual([github, ...(professionalProfile.linkedin ? [professionalProfile.linkedin] : [])]);
  await page.getByRole('link', { name: 'Professional experience', exact: true }).click();
  await expect(page).toHaveURL(/#experience$/);
  const experience = page.locator('#experience');
  await expect(experience.getByRole('article')).toHaveCount(3);
  for (const [title, path] of [
    ['CoinScope', '/projects/coinscope/'],
    ['Secure Auth Service', '/projects/secure-auth-service/'],
    ['FreelanceHunter', '/projects/freelancehunter/'],
  ] as const) {
    await expect(experience.getByRole('link', { name: 'Explore ' + title, exact: true })).toHaveAttribute('href', path);
  }
  const contact = page.locator('#contact');
  await expect(contact.getByRole('link', { name: 'View GitHub profile', exact: true })).toHaveAttribute('href', github);
  await expect(contact.getByRole('link', { name: 'Browse project case studies' })).toHaveAttribute('href', '#projects');
  await expect(contact.getByRole('list', { name: 'Collaboration topics' }).getByRole('listitem')).toHaveCount(4);
  await expect(contact.locator('form')).toHaveCount(0);
});

test('technical resume is discoverable, printable and downloadable', async ({ page, request }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Resume', exact: true }).click();
  await expect(page).toHaveURL(/\/resume\/$/);
  const resume = page.locator('.resume-document');
  await expect(resume.getByRole('heading', { level: 1 })).toHaveText('Rahim Hashemi');
  await expect(resume.getByRole('heading', { name: 'Technical skills' })).toBeVisible();
  await expect(resume.getByRole('heading', { name: 'Selected independent projects' })).toBeVisible();
  await expect(resume.locator('.resume-project')).toHaveCount(4);
  const download = page.getByRole('link', { name: 'Download CV (PDF)', exact: true });
  await expect(download).toHaveAttribute('href', '/rahim-hashemi-cv.pdf');
  await expect(download).toHaveAttribute('download', 'rahim-hashemi-cv.pdf');
  const response = await request.get('/rahim-hashemi-cv.pdf');
  expect(response.ok()).toBeTruthy();
  expect(response.headers()['content-type']).toMatch(/^application\/pdf(?:;|$)/i);
  const bytes = await response.body();
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  expect(bytes.length).toBeLessThanOrEqual(250 * 1024);
  await page.emulateMedia({ media: 'print' });
  await expect(resume).toBeVisible();
  await expect(download).toBeHidden();
  await expect(page.locator('.site-header')).toBeHidden();
  await expect(page.locator('.footer')).toBeHidden();
});

test('social preview is a decodable, size-bounded PNG with declared dimensions', async ({ page, request }) => {
  const response = await request.get('/social-preview.png');
  expect(response.ok()).toBeTruthy();
  expect(response.headers()['content-type']).toMatch(/^image\/png(?:;|$)/i);
  const bytes = await response.body();
  expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  expect(bytes.length).toBeLessThanOrEqual(100 * 1024);
  await page.goto('/');
  const dimensions = await page.evaluate(async () => {
    const preview = new Image();
    preview.src = '/social-preview.png';
    await preview.decode();
    return { width: preview.naturalWidth, height: preview.naturalHeight };
  });
  expect(dimensions).toEqual({ width: 1200, height: 630 });
});

test('project visual evidence uses local, decodable images and accessible source links', async ({ page, request }) => {
  await page.goto('/');
  const evidenceLink = page.getByRole('link', { name: 'Visual evidence', exact: true }).and(page.locator('a[href="/projects/champions-path/#visual-evidence"]'));
  await expect(evidenceLink).toHaveAttribute('href', '/projects/champions-path/#visual-evidence');
  await evidenceLink.click();
  await expect(page).toHaveURL(/\/projects\/champions-path\/#visual-evidence$/);
  const gallery = page.getByRole('region', { name: 'Visual evidence' });
  await expect(gallery).toBeVisible();
  await expect(gallery.getByText('Published report', { exact: true })).toBeVisible();
  await expect(gallery.getByRole('link', { name: 'Original source: Probability calibration' })).toHaveAttribute('href', 'https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/reports/calibration.svg');
  for (const path of projectPaths) {
    await page.goto(path);
    const section = page.locator('#visual-evidence');
    const expectedFigures = path === '/projects/champions-path/' ? 1 : path === '/projects/coinscope/' ? 4 : path === '/projects/freelancehunter/' ? 3 : path === '/projects/dealhunter/' ? 5 : 0;
    await expect(section).toHaveCount(expectedFigures ? 1 : 0);
    await expect(section.locator('figure')).toHaveCount(expectedFigures);
    for (const figure of await section.locator('figure').all()) {
      const image = figure.locator('img');
      await expect(image).toHaveAttribute('alt', /\S+/);
      await expect(image).toHaveAttribute('loading', 'lazy');
      await expect(image).toHaveAttribute('decoding', 'async');
      const src = await image.getAttribute('src');
      expect(src).toMatch(/^\/project-media\//);
      const response = await request.get(src!);
      expect(response.ok()).toBeTruthy();
      expect(response.headers()['content-type']).toMatch(/^image\//);
      expect((await response.body()).length).toBeLessThanOrEqual(500 * 1024);
      await image.scrollIntoViewIfNeeded();
      const dimensions = await image.evaluate(async (element: HTMLImageElement) => {
        await element.decode();
        return { width: element.naturalWidth, height: element.naturalHeight };
      });
      expect(dimensions.width).toBe(Number(await image.getAttribute('width')));
      expect(dimensions.height).toBe(Number(await image.getAttribute('height')));
      await expect(figure.getByRole('link', { name: /^Open full-size image:/ })).toHaveAttribute('href', src!);
    }
  }
});

test('internal links and fragment targets resolve on every page', async ({ page, request, baseURL }) => {
  const localOrigin = new URL(baseURL!).origin;
  const destinations = new Map<string, Set<string>>();
  const idsByPath = new Map<string, Set<string>>();
  for (const path of paths) {
    await page.goto(path);
    const content = await page.evaluate(() => ({
      links: Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href]'), anchor => anchor.href),
      ids: Array.from(document.querySelectorAll<HTMLElement>('[id]'), element => element.id),
    }));
    expect(new Set(content.ids).size, 'Duplicate IDs: ' + path).toBe(content.ids.length);
    idsByPath.set(path, new Set(content.ids));
    for (const href of content.links) {
      const url = new URL(href);
      if (url.origin !== localOrigin && url.origin !== canonicalOrigin) continue;
      const fragments = destinations.get(url.pathname) ?? new Set<string>();
      if (url.hash) fragments.add(decodeURIComponent(url.hash.slice(1)));
      destinations.set(url.pathname, fragments);
    }
  }
  for (const [pathname, fragments] of destinations) {
    const response = await request.get(pathname);
    expect(response.ok(), pathname).toBeTruthy();
    if (fragments.size && !idsByPath.has(pathname)) {
      await page.goto(pathname);
      idsByPath.set(pathname, new Set(await page.locator('[id]').evaluateAll(elements => elements.map(element => element.id))));
    }
    for (const fragment of fragments) {
      expect(idsByPath.get(pathname)?.has(fragment), pathname + '#' + fragment).toBeTruthy();
    }
  }
});

test('project filters support mouse and keyboard and report the visible count', async ({ page }) => {
  await page.goto('/');
  const visibleCards = page.locator('[data-project-domain]:visible');
  await expect(visibleCards).toHaveCount(projectPaths.length);
  for (const [label, domain, count] of [
    ['Market data', 'market-data', 2],
    ['Security', 'security', 1],
    ['Discovery & matching', 'discovery', 3],
    ['Modeling', 'modeling', 1],
    ['All projects', 'all', projectPaths.length],
  ] as const) {
    const button = page.getByRole('button', { name: label, exact: true });
    await button.focus();
    await button.press('Enter');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-filter][aria-pressed="true"]')).toHaveCount(1);
    await expect(visibleCards).toHaveCount(count);
    if (domain !== 'all') await expect(page.locator('[data-project-domain="' + domain + '"]:visible')).toHaveCount(count);
    await expect(page.getByRole('status')).toHaveText(count + (count === 1 ? ' project' : ' projects'));
  }
  await page.getByRole('button', { name: 'Security', exact: true }).click();
  await expect(page.locator('.featured-project')).toBeHidden();
  await page.getByRole('button', { name: 'All projects', exact: true }).click();
  await expect(page.locator('.featured-project')).toBeVisible();
  await page.getByRole('link', { name: 'Read case study' }).click();
  await expect(page).toHaveURL(/\/projects\/coinscope\/$/);
});

test('all case studies remain discoverable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('[data-project-domain]:visible')).toHaveCount(projectPaths.length);
    await expect(page.locator('.project-toolbar')).toBeHidden();
    await expect(page.locator('#theme-toggle')).toBeHidden();
    await page.goto('/projects/champions-path/');
    await expect(page.getByRole('region', { name: 'Visual evidence' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open full-size image: Probability calibration' })).toHaveAttribute('href', '/project-media/champions-path/calibration.svg');
  } finally {
    await context.close();
  }
});

test('brand link exposes its visible name to assistive technology', async ({ page }) => {
  await page.goto('/');
  const brand = page.getByRole('link', { name: 'Rahim Hashemi', exact: true });
  await expect(brand).toBeVisible();
  await expect(brand).toHaveAttribute('href', '/');
  await expect(brand).not.toHaveAttribute('aria-label', /.+/);
});

test('theme preference persists and skip link moves focus to main', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

for (const width of [320, 390, 768, 1440]) {
  test('no horizontal overflow at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, path + ' at ' + width + 'px').toBeLessThanOrEqual(1);
    }
  });
}

for (const colorScheme of ['dark', 'light'] as const) {
  for (const path of paths) {
    test('WCAG automated checks: ' + colorScheme + ' ' + path, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(path);
      await expect(page.locator('#theme-toggle')).toBeVisible();
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(result.violations.map(violation => ({ id: violation.id, nodes: violation.nodes.map(node => node.target) }))).toEqual([]);
    });
  }
}

test('Persian navigation, translated case studies, filters and resume work', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'فارسی', exact: true }).click();
  await expect(page).toHaveURL(/\/fa\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('رحیم هاشمی');
  await expect(page.locator('[data-project-domain]:visible')).toHaveCount(projectPaths.length);
  await page.getByRole('button', { name: 'امنیت', exact: true }).click();
  await expect(page.locator('[data-project-domain]:visible')).toHaveCount(1);
  await expect(page.getByRole('status')).toHaveText('۱ پروژه');
  await page.getByRole('link', { name: 'Secure Auth Service', exact: true }).click();
  await expect(page).toHaveURL(/\/fa\/projects\/secure-auth-service\/$/);
  await expect(page.locator('.prose').getByRole('heading', { name: 'تصمیم‌های کلیدی طراحی' })).toBeVisible();
  await page.getByRole('link', { name: 'English', exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/secure-auth-service\/$/);
  await page.goto('/fa/resume/');
  await expect(page.getByRole('link', { name: 'دانلود رزومه انگلیسی (PDF)' })).toHaveAttribute('href', '/rahim-hashemi-cv.pdf');
  await expect(page.locator('.resume-project')).toHaveCount(4);
});
test('Persian pages and language navigation work without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await page.goto('/fa/');
    await expect(page.locator('[data-project-domain]:visible')).toHaveCount(projectPaths.length);
    await expect(page.locator('.project-toolbar')).toBeHidden();
    await page.goto('/fa/projects/champions-path/');
    await expect(page.getByRole('region', { name: 'شواهد بصری' })).toBeVisible();
    await page.getByRole('link', { name: 'English', exact: true }).click();
    await expect(page).toHaveURL(/\/projects\/champions-path\/$/);
  } finally { await context.close(); }
});

test('published pages load without runtime errors, failed assets or third-party requests', async ({ page, baseURL }) => {
  const localOrigin = new URL(baseURL!).origin;
  const externalRequests: string[] = [];
  const runtimeErrors: string[] = [];
  const failedResponses: string[] = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if ((url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== localOrigin) {
      externalRequests.push(request.url());
    }
  });
  page.on('pageerror', error => runtimeErrors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) failedResponses.push(response.status() + ' ' + response.url());
  });
  for (const path of paths) {
    const response = await page.goto(path, { waitUntil: 'load' });
    expect(response?.ok(), path).toBeTruthy();
    await page.locator('footer').scrollIntoViewIfNeeded();
    const unsafeLinks = await page.locator('a[href]').evaluateAll(anchors => anchors.flatMap(anchor => {
      const href = anchor.getAttribute('href') ?? '';
      try {
        const url = new URL(href, document.baseURI);
        return (url.username || url.password || (url.origin !== location.origin && url.protocol !== 'https:')) ? [href] : [];
      } catch {
        return [href];
      }
    }));
    expect(unsafeLinks, path).toEqual([]);
    expect(externalRequests, path).toEqual([]);
    expect(runtimeErrors, path).toEqual([]);
    expect(failedResponses, path).toEqual([]);
  }
});

test('missing routes return a bilingual, non-indexable recovery page without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 320, height: 900 } });
  try {
    const page = await context.newPage();
    for (const path of ['/missing-portfolio-page/', '/fa/missing-portfolio-page/']) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(404);
      await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'صفحه پیدا نشد' })).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
      await expect(page.locator('link[rel="canonical"], link[hreflang]')).toHaveCount(0);
      await expect(page.getByRole('link', { name: 'English homepage' })).toHaveAttribute('href', '/');
      await expect(page.getByRole('link', { name: 'صفحه اصلی فارسی' })).toHaveAttribute('href', '/fa/');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
    await page.getByRole('link', { name: 'صفحه اصلی فارسی' }).click();
    await expect(page).toHaveURL(/\/fa\/$/);
  } finally {
    await context.close();
  }
});

test('recovery page passes automated accessibility checks in both themes', async ({ page }) => {
  for (const colorScheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/missing-portfolio-page/');
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(result.violations.map(violation => violation.id), colorScheme).toEqual([]);
  }
});

test('capture bilingual homepages for manual visual review', async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  for (const colorScheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [locale, path] of [['en', '/'], ['fa', '/fa/']] as const) {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        const name = locale + '-' + colorScheme + '-' + width;
        const screenshotPath = testInfo.outputPath(name + '.png');
        await page.screenshot({ path: screenshotPath, fullPage: true, animations: 'disabled' });
        await testInfo.attach(name, { path: screenshotPath, contentType: 'image/png' });
      }
    }
  }
});


test('secure auth case study presents bilingual source-pinned evidence and limitations', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 320, height: 900 } });
  try {
    const page = await context.newPage();
    const source = 'https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/';
    for (const [prefix, headings, evidence, limits] of [
      ['', ['Architecture and responsibilities', 'Key design decisions', 'Failure handling', 'Evidence and validation', 'Boundaries'], 'Measured CI evidence', 'not a production-ready identity provider'],
      ['/fa', ['معماری و مسئولیت اجزا', 'تصمیم‌های کلیدی طراحی', 'مدیریت شکست', 'شواهد و اعتبارسنجی', 'محدودیت‌ها'], 'نتیجه واقعی CI', 'نه تامین‌کننده هویت آماده محیط عملیاتی'],
    ] as const) {
      await page.goto(prefix + '/projects/secure-auth-service/');
      const prose = page.locator('.prose');
      for (const heading of headings) await expect(prose.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      await expect(prose).toContainText(evidence);
      await expect(prose).toContainText(limits);
      await expect(prose.getByRole('link', { name: 'Java 17', exact: true })).toHaveAttribute('href', 'https://github.com/rahimhashemi/secure-auth-service/actions/runs/47697486348/job/146233685607');
      await expect(prose.getByRole('link', { name: 'Java 21', exact: true })).toHaveAttribute('href', 'https://github.com/rahimhashemi/secure-auth-service/actions/runs/47697486348/job/146233685895');
      const sourceLinks = await prose.locator('a[href^="' + source + '"]').count();
      expect(sourceLinks).toBeGreaterThanOrEqual(10);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
  } finally {
    await context.close();
  }
});


test('coinscope case study explains data quality and reliability without exposing private evidence links', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 320, height: 900 } });
  try {
    const page = await context.newPage();
    for (const [prefix, headings, statements] of [
      ['', ['Architecture and responsibilities', 'Key design decisions', 'Failure handling', 'Evidence and validation', 'Boundaries'],
        ['fresh book does not make an old trade fresh', 'interactive comparison may still call providers on a cache miss', 'duplicate delivery', '10 skipped', 'not independently reproducible public evidence']],
      ['/fa', ['معماری و مسئولیت اجزا', 'تصمیم‌های کلیدی طراحی', 'مدیریت شکست', 'شواهد و اعتبارسنجی', 'محدودیت‌ها'],
        ['دفتر سفارش تازه، معامله قدیمی را تازه نمی‌کند', 'مقایسه تعاملی در صورت نبود داده در کش', 'ارسال تکراری', '۱۰ ردشده (Skip)', 'نه شواهد عمومی قابل بازتولید مستقل']],
    ] as const) {
      const response = await page.goto(prefix + '/projects/coinscope/');
      expect(response?.ok()).toBeTruthy();
      const prose = page.locator('.prose');
      for (const heading of headings) await expect(prose.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      for (const statement of statements) await expect(prose).toContainText(statement);
      await expect(page.locator('a[href="https://coinscope.arzmind.ir"]')).not.toHaveCount(0);
      await expect(page.locator('a[href*="github.com/rahimhashemi/coinscope" i], a[href*="api.github.com/repos/rahimhashemi/coinscope" i]')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
  } finally {
    await context.close();
  }
});


test('freelancehunter case study distinguishes scoring, evidence and authorized discovery in both languages', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 320, height: 900 } });
  try {
    const page = await context.newPage();
    for (const [prefix, headings, statements] of [
      ['', ['Architecture and responsibilities', 'Key design decisions', 'Failure handling', 'Evidence and validation', 'Boundaries'],
        ['405 canonical skills', 'rule-v4', 'Evidence coverage is reported separately', 'A missing listing does not prove closure', '134 passed, one skipped', 'synthetic parser fixtures', 'not machine learning', 'does not automatically submit proposals']],
      ['/fa', ['معماری و مسئولیت اجزا', 'تصمیم‌های کلیدی طراحی', 'مدیریت شکست', 'شواهد و اعتبارسنجی', 'محدودیت‌ها'],
        ['۴۰۵ مهارت استاندارد', 'rule-v4', 'پوشش شواهد جدا از امتیاز', 'نبود آگهی اثبات بسته‌شدن آن نیست', '۱۳۴ موفق، یک تست اجرا‌نشده', 'نمونه‌های مصنوعی Parser', 'نه یادگیری ماشین', 'پیشنهاد همکاری را خودکار ارسال نمی‌کند']],
    ] as const) {
      const response = await page.goto(prefix + '/projects/freelancehunter/');
      expect(response?.ok()).toBeTruthy();
      const prose = page.locator('.prose');
      for (const heading of headings) await expect(prose.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      for (const statement of statements) await expect(prose).toContainText(statement);
      await expect(page.locator('a[href*="github.com/rahimhashemi/freelancehunter" i], a[href*="api.github.com/repos/rahimhashemi/freelancehunter" i]')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
  } finally {
    await context.close();
  }
});


test('champions path case study presents pinned probabilistic evidence and limits in both languages', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 320, height: 900 } });
  try {
    const page = await context.newPage();
    const source = 'https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/';
    for (const [prefix, headings, statements] of [
      ['', ['Architecture and responsibilities', 'Key design decisions', 'Failure handling', 'Evidence and validation', 'Boundaries'],
        ['144 structural combinations', '3.2% lower log loss', '4.3% lower Brier', 'Only eight validation matchdays', 'passed all 11 tests', 'not independently validated tournament-level champion probabilities', 'later-round pairing and leg order are simplified']],
      ['/fa', ['معماری و مسئولیت اجزا', 'تصمیم‌های کلیدی طراحی', 'مدیریت شکست', 'شواهد و اعتبارسنجی', 'محدودیت‌ها'],
        ['۱۴۴ ترکیب ساختاری', '۳.۲٪ Log Loss', '۴.۳٪ Brier', 'تنها هشت هفته اعتبارسنجی', 'هر ۱۱ تست', 'نه احتمال قهرمانی تورنمنت که مستقلاً اعتبارسنجی شده باشد', 'جفت‌سازی مراحل بعدی و ترتیب میزبانی ساده‌سازی شده‌اند']],
    ] as const) {
      const response = await page.goto(prefix + '/projects/champions-path/');
      expect(response?.ok()).toBeTruthy();
      const prose = page.locator('.prose');
      for (const heading of headings) await expect(prose.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      for (const statement of statements) await expect(prose).toContainText(statement);
      const table = prose.getByRole('table');
      await expect(table.getByRole('row')).toHaveCount(5);
      for (const value of ['0.9989', '0.1986', '0.9667', '0.1899']) await expect(table.getByRole('cell', { name: value, exact: true })).toBeVisible();
      await expect(prose.locator('a[href="' + source + 'reports/backtest.json"]')).toHaveCount(1);
      await expect(prose.locator('a[href="https://github.com/rahimhashemi/champions-path/actions/runs/47700621099/job/146243592724"]')).toHaveCount(1);
      expect(await prose.locator('a[href^="' + source + '"]').count()).toBeGreaterThanOrEqual(10);
      await expect(page.locator('a[href="' + source + 'reports/calibration.svg"]')).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
  } finally {
    await context.close();
  }
});


test('dealhunter case study distinguishes price evidence and delivery guarantees in both languages', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 320, height: 900 } });
  try {
    const page = await context.newPage();
    for (const [prefix, headings, statements] of [
      ['', ['Architecture and responsibilities', 'Key design decisions', 'Failure handling', 'Evidence and validation', 'Boundaries'],
        ['title equality does not verify the seller', 'The planned 15-point historical component is not implemented', 'Distinct prices are not independent sellers', 'Exactly-once external delivery is not guaranteed', '114 backend tests passed', '18 PostgreSQL 17 integration tests', 'All 10 frontend tests passed', 'not independently reproducible public evidence']],
      ['/fa', ['معماری و مسئولیت اجزا', 'تصمیم‌های کلیدی طراحی', 'مدیریت شکست', 'شواهد و اعتبارسنجی', 'محدودیت‌ها'],
        ['برابری عنوان، فروشنده', 'مؤلفه ۱۵ امتیازی تاریخچه هنوز پیاده‌سازی نشده است', 'قیمت‌های متمایز به معنی فروشندگان مستقل نیستند', 'ارسال خارجی دقیقاً یک‌بار تضمین نمی‌شود', '۱۱۴ تست موفق بک‌اند', '۱۸ تست یکپارچه‌سازی PostgreSQL 17', 'هر ۱۰ تست فرانت‌اند', 'نه شواهد عمومی قابل بازتولید مستقل']],
    ] as const) {
      const response = await page.goto(prefix + '/projects/dealhunter/');
      expect(response?.ok()).toBeTruthy();
      const prose = page.locator('.prose');
      for (const heading of headings) await expect(prose.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      for (const statement of statements) await expect(prose).toContainText(statement);
      await expect(page.locator('a[href*="github.com/rahimhashemi/deal-hunter" i], a[href*="api.github.com/repos/rahimhashemi/deal-hunter" i]')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
  } finally {
    await context.close();
  }
});


test('crypto intelligence case study presents pinned ingestion evidence and current CI limitations in both languages', async ({ browser, baseURL }) => {
  const source = 'https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/';
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 320, height: 900 } });
  try {
    const page = await context.newPage();
    for (const [prefix, headings, statements] of [
      ['', ['Architecture and responsibilities', 'Key design decisions', 'Failure handling', 'Evidence and validation', 'Boundaries'],
        ['not a reactive pipeline', 'NUMERIC(38,18)', 'ON CONFLICT DO NOTHING', 'Existing closed candles are immutable', 'all 11 tests passed', 'The latest reviewed CI failed', 'API 1.32', 'not implemented']],
      ['/fa', ['معماری و مسئولیت اجزا', 'تصمیم‌های کلیدی طراحی', 'مدیریت شکست', 'شواهد و اعتبارسنجی', 'محدودیت‌ها'],
        ['نه پردازش واکنشی', 'NUMERIC(38,18)', 'ON CONFLICT DO NOTHING', 'کندل بسته موجود تغییرناپذیر است', 'هر ۱۱ تست موفق', 'آخرین CI بررسی‌شده ناموفق بود', 'API 1.32', 'پیاده‌سازی نشده‌اند']],
    ] as const) {
      const response = await page.goto(prefix + '/projects/crypto-intelligence-engine/');
      expect(response?.ok()).toBeTruthy();
      const prose = page.locator('.prose');
      for (const heading of headings) await expect(prose.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      for (const statement of statements) await expect(prose).toContainText(statement);
      await expect(prose.locator('a[href="' + source + 'api/src/main/resources/db/migration/V2__coinex_candle_integrity.sql"]')).toHaveCount(1);
      await expect(prose.locator('a[href="https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/actions/runs/38627115331/job/116068962524"]')).toHaveCount(1);
      await expect(prose.locator('a[href="https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/actions/runs/47694421286/job/146224025712"]')).toHaveCount(1);
      expect(await prose.locator('a[href^="' + source + '"]').count()).toBeGreaterThanOrEqual(14);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
  } finally {
    await context.close();
  }
});


test('LinkedIn profile validation rejects unapproved URL shapes and normalizes personal profiles', () => {
  expect(validateLinkedInProfileUrl(undefined)).toBeUndefined();
  expect(validateLinkedInProfileUrl('https://linkedin.com/in/example-person')).toBe('https://www.linkedin.com/in/example-person/');
  expect(validateLinkedInProfileUrl('https://www.linkedin.com/in/example-person/')).toBe('https://www.linkedin.com/in/example-person/');
  for (const invalid of ['', 'http://www.linkedin.com/in/example-person/', 'https://www.linkedin.com.evil.example/in/example-person/', 'https://www.linkedin.com/company/example/', 'https://www.linkedin.com/in/example-person/?trk=example', 'https://www.linkedin.com/in/example-person/#about', 'https://user@www.linkedin.com/in/example-person/', 'https://www.linkedin.com:443/in/example-person/', 'https://www.linkedin.com/in/example-person/\n', 'https://www.linkedin.com/in/../']) {
    expect(() => validateLinkedInProfileUrl(invalid), invalid).toThrow();
  }
});

test('professional contact is consistent across locales without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 320, height: 900 } });
  try {
    const page = await context.newPage();
    for (const [prefix, contactLabel, githubLabel, linkedInLabel] of [
      ['', 'Professional contact', 'View GitHub profile', 'Connect on LinkedIn'],
      ['/fa', 'ارتباط حرفه‌ای', 'مشاهده پروفایل گیت‌هاب', 'ارتباط در لینکدین'],
    ] as const) {
      await page.goto(prefix + '/');
      await page.locator('.hero').getByRole('link', { name: contactLabel, exact: true }).click();
      await expect(page).toHaveURL(/#contact$/);
      const contact = page.locator('#contact');
      await expect(contact.getByRole('link', { name: githubLabel, exact: true })).toHaveAttribute('href', professionalProfile.github);
      await expect(contact.locator('form')).toHaveCount(0);
      if (professionalProfile.linkedin) {
        await expect(contact.getByRole('link', { name: linkedInLabel, exact: true })).toHaveAttribute('href', professionalProfile.linkedin);
        await expect(contact.locator('.button.primary')).toHaveAttribute('href', professionalProfile.linkedin);
      } else {
        await expect(contact.getByRole('link', { name: linkedInLabel, exact: true })).toHaveCount(0);
        await expect(contact.locator('.button.primary')).toHaveAttribute('href', professionalProfile.github);
      }
      for (const path of ['/', '/resume/', '/projects/secure-auth-service/']) {
        await page.goto(prefix + path);
        await expect(page.locator('.footer').getByRole('link', { name: contactLabel, exact: true })).toHaveAttribute('href', prefix + '/#contact');
        const linkedInLinks = page.locator('a[href^="https://www.linkedin.com/"]');
        if (professionalProfile.linkedin) {
          await expect(page.locator('.footer a[href="' + professionalProfile.linkedin + '"]')).toHaveCount(1);
          if (path === '/resume/') await expect(page.locator('.resume-links a[href="' + professionalProfile.linkedin + '"]')).toHaveCount(1);
        } else {
          await expect(linkedInLinks).toHaveCount(0);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
      }
    }
  } finally {
    await context.close();
  }
});


test('both localized resumes expose both PDFs and Persian print remains RTL', async ({ browser, baseURL, request }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 320, height: 900 } });
  try {
    const page = await context.newPage();
    for (const [route, primaryPdf, direction] of [
      ['/resume/', '/rahim-hashemi-cv.pdf', 'ltr'],
      ['/fa/resume/', '/rahim-hashemi-cv-fa.pdf', 'rtl'],
    ] as const) {
      expect((await page.goto(route))?.ok()).toBeTruthy();
      const toolbar = page.locator('.resume-toolbar');
      for (const pdfPath of ['/rahim-hashemi-cv.pdf', '/rahim-hashemi-cv-fa.pdf']) {
        const link = toolbar.locator('a[href="' + pdfPath + '"]');
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute('download', pdfPath.slice(1));
      }
      await expect(toolbar.locator('.button.primary')).toHaveAttribute('href', primaryPdf);
      await expect(page.locator('html')).toHaveAttribute('dir', direction);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
      await page.emulateMedia({ media: 'print' });
      await expect(toolbar).toBeHidden();
      await expect(page.locator('.resume-document')).toBeVisible();
      await expect(page.locator('.resume-document')).toHaveCSS('direction', direction);
      if (direction === 'rtl') {
        await expect(page.locator('.resume-document')).toHaveCSS('font-family', /Noto Sans Arabic/);
        await expect(page.locator('.resume-document h1')).toHaveText('رحیم هاشمی');
        await expect(page.locator('.resume-document').getByRole('heading', { name: 'مهارت‌های فنی' })).toBeVisible();
      }
      await page.emulateMedia({ media: 'screen' });
    }
    const response = await request.get('/rahim-hashemi-cv-fa.pdf');
    expect(response.ok()).toBeTruthy();
    expect(response.headers()['content-type']).toMatch(/^application\/pdf(?:;|$)/i);
    const bytes = await response.body();
    expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
    expect(bytes.length).toBeLessThanOrEqual(250 * 1024);
    expect(bytes.equals(await (await request.get('/rahim-hashemi-cv.pdf')).body())).toBeFalsy();
  } finally {
    await context.close();
  }
});


test('technical blog is bilingual, discoverable and readable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 320, height: 900 } });
  try {
    const page = await context.newPage();
    for (const [prefix, navLabel, backLabel] of [['', 'Blog', '← All articles'], ['/fa', 'مقالات', '→ همه مقالات']]) {
      await page.goto(prefix + '/');
      await page.getByRole('navigation').getByRole('link', { name: navLabel, exact: true }).click();
      await expect(page).toHaveURL(prefix + '/blog/');
      await expect(page.locator('.blog-card')).toHaveCount(blogSlugs.length);
      for (const slug of blogSlugs) {
        const path = prefix + '/blog/' + slug + '/';
        await page.locator('.blog-card h2 a[href="' + path + '"]').click();
        await expect(page).toHaveURL(path);
        await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
        const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? '')['@graph'];
        const article = graph.find((entry: { '@type': string }) => entry['@type'] === 'BlogPosting');
        expect(article?.url).toBe(canonicalOrigin + path);
        expect(article?.inLanguage).toBe(prefix ? 'fa' : 'en');
        expect(article?.datePublished).toBe('2026-12-10');
        await expect(page.locator('.blog-article .prose h2')).not.toHaveCount(0);
        const relatedProject = slug === 'refresh-token-rotation' ? 'secure-auth-service' : 'coinscope';
        await expect(page.locator('.blog-article .prose a[href="' + prefix + '/projects/' + relatedProject + '/"]')).toHaveCount(1);
        await expect(page.locator('a[href*="github.com/rahimhashemi/coinscope" i]')).toHaveCount(0);
        await page.locator('.language-switch').click();
        await expect(page).toHaveURL((prefix ? '' : '/fa') + '/blog/' + slug + '/');
        await page.locator('.language-switch').click();
        await page.getByRole('link', { name: backLabel, exact: true }).click();
        await expect(page).toHaveURL(prefix + '/blog/');
      }
    }
  } finally {
    await context.close();
  }
});

for (const [home, resumePath] of [["/", "/resume/"], ["/fa/", "/fa/resume/"]]) {
  test(`compact mobile hero and direct resume access: ${home}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(home);
    const hero = page.locator(".hero");
    await expect(hero.locator(".signature-art")).toBeHidden();
    await expect(hero.locator(".signature-bottom")).toBeVisible();
    const resumeLink = hero.locator(`a[href="${resumePath}"]`);
    await expect(resumeLink).toBeVisible();
    await resumeLink.click();
    await expect(page.locator(".resume-document")).toBeVisible();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(home);
    await expect(page.locator(".hero .signature-art")).toBeVisible();
  });
}

for (const [home, expected] of [["/", /Java, Spring Boot and reactive architectures/], ["/fa/", /Spring Boot، معماری واکنشی/]] as const) {
  test(`professional positioning is localized: ${home}`, async ({ page }) => {
    await page.goto(home);
    await expect(page.locator(".hero-intro")).toContainText(expected);
  });
}

for (const home of ["/", "/fa/"]) {
  test(`project previews retain evidence and concise technology lists: ${home}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(home);
    const cards = page.locator("#project-results > article");
    await expect(cards).toHaveCount(projectPaths.length);
    for (const card of await cards.all()) {
      expect(await card.locator(".tags li").count()).toBeLessThanOrEqual(4);
      await expect(card.locator("a[href*=\"/projects/\"]").first()).toBeVisible();
    }
    await expect(page.locator(".featured-project .architecture-flow")).toBeVisible();
  });
}

for (const path of ["/projects/coinscope/", "/fa/projects/coinscope/", "/projects/dealhunter/", "/fa/projects/dealhunter/"]) {
  test(`gallery dialog supports keyboard and original image: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    const trigger = page.locator("[data-gallery-preview]").first();
    const href = await trigger.getAttribute("href");
    await trigger.focus();
    await trigger.press("Enter");
    const dialog = page.locator(".gallery-dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(".gallery-original")).toHaveAttribute("href", new RegExp(href! + "$"));
    await expect(dialog.locator(".gallery-close")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}
