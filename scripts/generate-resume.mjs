import { chromium } from '@playwright/test';
import { spawn, execFileSync } from 'node:child_process';
import { access, mkdir, readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const origin = 'http://127.0.0.1:4322';
const pdfPath = 'dist/rahim-hashemi-cv.pdf';
const previewDirectory = 'resume-preview';
const resumeUrl = origin + '/resume/';
await access('dist/resume/index.html');
for (const command of ['pdfinfo', 'pdftotext', 'pdftoppm']) {
  execFileSync(command, ['-v'], { stdio: 'ignore' });
}
const occupied = await fetch(origin, { signal: AbortSignal.timeout(1000) }).then(() => true, () => false);
if (occupied) throw new Error('Resume preview port 4322 is already in use');
// Resolve the CLI from Astro's published package metadata, so its path can change
// across major versions without leaving a wrapper process behind after PDF generation.
const astroManifest = JSON.parse(await readFile('node_modules/astro/package.json', 'utf8'));
const astroCliRelativePath = typeof astroManifest.bin === 'string' ? astroManifest.bin : astroManifest.bin?.astro;
if (typeof astroCliRelativePath !== 'string') throw new Error('Astro CLI binary is missing from package.json');
const astroCliPath = resolve('node_modules/astro', astroCliRelativePath);
const server = spawn(process.execPath, [astroCliPath, 'preview', '--host', '127.0.0.1', '--port', '4322'], { stdio: 'inherit' });
let browser;
let serverError;
server.on('error', error => { serverError = error; });
try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (serverError) throw serverError;
    if (server.exitCode !== null) throw new Error('Astro preview exited before becoming ready');
    ready = await fetch(resumeUrl, { signal: AbortSignal.timeout(1000) }).then(response => response.ok, () => false);
    if (ready) break;
    await delay(500);
  }
  if (!ready) throw new Error('Astro preview did not become ready');
  browser = await chromium.launch();
  const page = await browser.newPage({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto(resumeUrl, { waitUntil: 'networkidle' });
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => document.fonts.ready);
  const expectedText = await page.locator('.resume-document h1, .resume-role, .resume-document h2, .resume-project h3, .resume-links a').allTextContents();
  if (expectedText.length < 10) throw new Error('Resume content is incomplete');
  await page.pdf({ path: pdfPath, preferCSSPageSize: true, printBackground: true, tagged: true, displayHeaderFooter: false });
  const env = { ...process.env, LC_ALL: 'C' };
  const info = execFileSync('pdfinfo', [pdfPath], { encoding: 'utf8', env });
  if (!/^Pages:\s+1\s*$/m.test(info)) throw new Error('Resume must fit on one page:\n' + info);
  const pageSize = info.match(/^Page size:\s+([\d.]+) x ([\d.]+) pts/m);
  if (!pageSize || Math.abs(Number(pageSize[1]) - 595.28) > 2 || Math.abs(Number(pageSize[2]) - 841.89) > 2) {
    throw new Error('Resume must use A4 paper:\n' + info);
  }
  const normalize = value => value.replace(/\s+/g, ' ').trim();
  const extracted = normalize(execFileSync('pdftotext', ['-layout', pdfPath, '-'], { encoding: 'utf8', env }));
  for (const expected of expectedText) {
    if (!extracted.includes(normalize(expected))) throw new Error('Missing extractable resume text: ' + expected);
  }
  const bytes = (await stat(pdfPath)).size;
  if (bytes > 250 * 1024) throw new Error('Resume exceeds 250 KiB: ' + bytes);
  await mkdir(previewDirectory, { recursive: true });
  execFileSync('pdftoppm', ['-png', '-singlefile', '-scale-to', '1400', pdfPath, previewDirectory + '/resume'], { env });
  console.log('Generated one-page A4 resume with extractable text: ' + bytes + ' bytes');
} finally {
  try { await browser?.close(); } finally { server.kill(); }
}
