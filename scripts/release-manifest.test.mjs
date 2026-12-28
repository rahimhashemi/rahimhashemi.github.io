import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { buildManifest, releasePaths, publishedPaths, validateManifest, verifyReleaseBytes, sha256 } from './release-manifest.mjs';

const version = '1.2.0';
const revision = 'a'.repeat(40);
const fixture = () => ({ schema: 1, version, revision, files: Object.fromEntries(releasePaths.map(path => [path, sha256(Buffer.from(path))])) });

test('manifest covers bilingual portfolio and blog pages and four core resources', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'portfolio-manifest-'));
  try {
    assert.equal(publishedPaths.length, 24);
    assert.equal(releasePaths.length, 28);
    for (const path of ['/projects/contributionhunter/', '/fa/projects/contributionhunter/', '/blog/', '/fa/blog/', '/blog/refresh-token-rotation/', '/fa/blog/market-data-freshness/']) assert.ok(publishedPaths.includes(path));
    for (const path of releasePaths) {
      const file = join(directory, path.slice(1) + (path.endsWith('/') ? 'index.html' : ''));
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, path);
    }
    assert.deepEqual(await buildManifest(directory, version, revision), fixture());
    await rm(join(directory, 'rahim-hashemi-cv-fa.pdf'));
    await assert.rejects(buildManifest(directory, version, revision), /ENOENT/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('reject stale revisions, wrong versions, invalid hashes and incomplete manifests', () => {
  const manifest = fixture();
  assert.throws(() => validateManifest(manifest, version, 'b'.repeat(40)), /revision mismatch/);
  assert.throws(() => validateManifest(manifest, '2.0.0', revision), /version mismatch/);
  assert.throws(() => validateManifest(manifest, version, 'short'), /Full Git revision/);
  assert.throws(() => validateManifest({ ...manifest, files: {} }, version, revision), /path coverage/);
  assert.throws(() => validateManifest({ ...manifest, files: { ...manifest.files, '/': 'bad' } }, version, revision), /Invalid digest/);
});

test('exact bytes pass and changed HTML or PDF fails', () => {
  const manifest = fixture();
  for (const path of ['/', '/blog/refresh-token-rotation/', '/fa/blog/market-data-freshness/', '/rahim-hashemi-cv.pdf', '/rahim-hashemi-cv-fa.pdf']) {
    assert.doesNotThrow(() => verifyReleaseBytes(manifest, path, Buffer.from(path)));
    assert.throws(() => verifyReleaseBytes(manifest, path, Buffer.from(path + 'changed')), /differs from build artifact/);
  }
  assert.throws(() => verifyReleaseBytes(manifest, '/unknown', Buffer.from('')), /Unknown release resource/);
});
