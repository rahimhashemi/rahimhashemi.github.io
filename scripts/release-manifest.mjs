import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const blogSlugs = JSON.parse(await readFile(new URL('../src/content/blog-slugs.json', import.meta.url), 'utf8'));
const englishPaths = [
  '/', '/resume/', '/projects/coinscope/', '/projects/secure-auth-service/',
  '/projects/dealhunter/', '/projects/freelancehunter/', '/projects/champions-path/',
  '/projects/crypto-intelligence-engine/', '/projects/contributionhunter/', '/blog/', ...blogSlugs.map(slug => '/blog/' + slug + '/'),
];
export const publishedPaths = Object.freeze([...englishPaths, ...englishPaths.map(path => '/fa' + path)]);
export const releasePaths = Object.freeze([...publishedPaths, '/sitemap.xml', '/robots.txt', '/rahim-hashemi-cv.pdf', '/rahim-hashemi-cv-fa.pdf']);

function validateIdentity(version, revision) {
  assert.match(version, /^\d+\.\d+\.\d+$/, 'Release version');
  assert.match(revision, /^[0-9a-f]{40}$/, 'Full Git revision');
}

export function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

export function validateManifest(manifest, version, revision) {
  validateIdentity(version, revision);
  assert.equal(manifest.schema, 1, 'Manifest schema');
  assert.equal(manifest.version, version, 'Release version mismatch');
  assert.equal(manifest.revision, revision, 'Release revision mismatch');
  assert.deepEqual(Object.keys(manifest.files).sort(), [...releasePaths].sort(), 'Manifest path coverage');
  for (const path of releasePaths) {
    assert.match(manifest.files[path], /^[0-9a-f]{64}$/, 'Invalid digest for ' + path);
  }
  return manifest;
}

export async function buildManifest(directory, version, revision) {
  validateIdentity(version, revision);
  const files = {};
  for (const path of releasePaths) {
    const relativePath = path.slice(1) + (path.endsWith('/') ? 'index.html' : '');
    files[path] = sha256(await readFile(join(directory, relativePath)));
  }
  return validateManifest({ schema: 1, version, revision, files }, version, revision);
}

export function verifyReleaseBytes(manifest, path, bytes) {
  assert.ok(Object.hasOwn(manifest.files, path), 'Unknown release resource: ' + path);
  assert.equal(sha256(bytes), manifest.files[path], 'Published content differs from build artifact: ' + path);
}

async function main() {
  const { version } = JSON.parse(await readFile('package.json', 'utf8'));
  const lock = JSON.parse(await readFile('package-lock.json', 'utf8'));
  assert.equal(lock.version, version, 'Lockfile version');
  assert.equal(lock.packages[''].version, version, 'Lockfile root package version');
  const revision = process.argv[2] ?? process.env.GITHUB_SHA;
  assert.ok(revision, 'Pass the full build revision or set GITHUB_SHA');
  const manifest = await buildManifest('dist', version, revision);
  await writeFile('dist/release.json', JSON.stringify(manifest, null, 2) + '\n');
  console.log('Release manifest: ' + version + ' / ' + revision + ' / ' + releasePaths.length + ' resources');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
