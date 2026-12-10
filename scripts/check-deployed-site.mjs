import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { readFile } from 'node:fs/promises';
import { publishedPaths, validateManifest, verifyReleaseBytes } from './release-manifest.mjs';

const origin = 'https://rahimhashemi.github.io';
const manifestPath = process.argv[2];
if (process.env.GITHUB_ACTIONS === 'true' && !manifestPath) throw new Error('CI requires the build manifest artifact');
const expectedManifestBytes = manifestPath ? await readFile(manifestPath) : null;
const { version } = JSON.parse(await readFile('package.json', 'utf8'));
const expectedManifest = expectedManifestBytes
  ? validateManifest(JSON.parse(expectedManifestBytes.toString('utf8')), version, process.env.GITHUB_SHA ?? JSON.parse(expectedManifestBytes.toString('utf8')).revision)
  : null;
if (!expectedManifest) console.log('Availability/content smoke only; pass a trusted build manifest to verify release bytes.');

async function releaseBytes(path, response) {
  const bytes = Buffer.from(await response.arrayBuffer());
  if (expectedManifest) verifyReleaseBytes(expectedManifest, path, bytes);
  return bytes;
}

async function verifyManifest() {
  const response = await fetchResource('/release.json', 200, /^application\/json(?:;|$)/i);
  const actual = Buffer.from(await response.arrayBuffer());
  assert.deepEqual(actual, expectedManifestBytes, 'Published release manifest differs from build artifact');
}

async function fetchResource(path, expectedStatus, contentType) {
  const url = origin + path;
  const response = await fetch(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(15_000),
    headers: { 'cache-control': 'no-cache', 'user-agent': 'Portfolio-Release-Smoke/1.0' },
  });
  assert.equal(response.url, url, 'Unexpected final URL for ' + path);
  assert.equal(response.status, expectedStatus, 'HTTP status for ' + path);
  assert.match(response.headers.get('content-type') ?? '', contentType, 'Content type for ' + path);
  return response;
}

async function verifyPage(path) {
  const response = await fetchResource(path, 200, /^text\/html(?:;|$)/i);
  const html = (await releaseBytes(path, response)).toString('utf8');
  const locale = path.startsWith('/fa/') ? 'fa' : 'en';
  assert.match(html, new RegExp('<html\\b[^>]*\\blang=["\']' + locale + '["\']', 'i'), 'Language for ' + path);
  const canonical = Array.from(html.matchAll(/<link\b[^>]*>/gi), match => match[0])
    .find(tag => /\brel=["']canonical["']/i.test(tag));
  assert.ok(canonical, 'Canonical link missing from ' + path);
  assert.equal(canonical.match(/\bhref=["']([^"']+)["']/i)?.[1], origin + path, 'Canonical URL for ' + path);
  assert.match(html, /<h1\b/i, 'Heading missing from ' + path);
}

async function verifySitemap() {
  const response = await fetchResource('/sitemap.xml', 200, /^(?:application|text)\/xml(?:;|$)/i);
  const xml = (await releaseBytes('/sitemap.xml', response)).toString('utf8');
  const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]);
  assert.deepEqual(urls.sort(), publishedPaths.map(path => origin + path).sort(), 'Sitemap URL coverage');
}

async function verifyRobots() {
  const response = await fetchResource('/robots.txt', 200, /^text\/plain(?:;|$)/i);
  assert.ok((await releaseBytes('/robots.txt', response)).toString('utf8').includes('Sitemap: ' + origin + '/sitemap.xml'), 'Robots sitemap reference');
}

async function verifyResume(path) {
  const response = await fetchResource(path, 200, /^application\/pdf(?:;|$)/i);
  const bytes = await releaseBytes(path, response);
  assert.equal(bytes.subarray(0, 5).toString(), '%PDF-', 'PDF signature');
  assert.ok(bytes.length > 0 && bytes.length <= 250 * 1024, 'PDF size budget');
}

async function verifyMissingRoute(path) {
  const response = await fetchResource(path, 404, /^text\/html(?:;|$)/i);
  const html = await response.text();
  assert.ok(html.includes('Page not found') && html.includes('صفحه پیدا نشد'), 'Bilingual recovery content');
  assert.match(html, /<meta\b[^>]*name=["']robots["'][^>]*content=["']noindex["']/i, 'Recovery page noindex');
}

const checks = [
  ...(expectedManifest ? [{ name: 'release manifest', run: verifyManifest }] : []),
  ...publishedPaths.map(path => ({ name: path, run: () => verifyPage(path) })),
  { name: 'sitemap', run: verifySitemap },
  { name: 'robots', run: verifyRobots },
  { name: 'English resume PDF', run: () => verifyResume('/rahim-hashemi-cv.pdf') },
  { name: 'Persian resume PDF', run: () => verifyResume('/rahim-hashemi-cv-fa.pdf') },
  ...['/missing-portfolio-page/', '/fa/missing-portfolio-page/'].map(path => ({
    name: path, run: () => verifyMissingRoute(path),
  })),
];

// Allow bounded propagation time after Pages reports a successful deployment.
let pending = checks;
for (let attempt = 1; attempt <= 4; attempt++) {
  const failed = [];
  for (let offset = 0; offset < pending.length; offset += 4) {
    await Promise.all(pending.slice(offset, offset + 4).map(async check => {
      try {
        await check.run();
        console.log('PASS ' + check.name);
      } catch (error) {
        console.error('Attempt ' + attempt + ': ' + check.name + ': ' + error.message);
        failed.push(check);
      }
    }));
  }
  pending = failed;
  if (!pending.length) break;
  if (attempt < 4) await delay(15_000);
}
if (pending.length) {
  console.error('Failed deployed-site checks: ' + pending.map(check => check.name).join(', '));
  process.exitCode = 1;
} else {
  console.log('All ' + checks.length + ' deployed-site checks passed.');
}
