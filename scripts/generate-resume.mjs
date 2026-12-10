import { chromium } from '@playwright/test';
import { spawn, execFileSync } from 'node:child_process';
import { access, mkdir, readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const origin = 'http://127.0.0.1:4322';
const previewDirectory = 'resume-preview';
const resumes = [
  { locale: 'en', route: '/resume/', pdfPath: 'dist/rahim-hashemi-cv.pdf', previewName: 'resume' },
  { locale: 'fa', route: '/fa/resume/', pdfPath: 'dist/rahim-hashemi-cv-fa.pdf', previewName: 'resume-fa' },
];
for (const resume of resumes) await access('dist' + resume.route + 'index.html');
for (const command of ['pdfinfo', 'pdftotext', 'pdftoppm', 'pdffonts']) {
  execFileSync(command, ['-v'], { stdio: 'ignore' });
}
const fontFamily = execFileSync('fc-match', ['-f', '%{family}', 'Noto Sans Arabic'], { encoding: 'utf8' });
if (!fontFamily.split(',').includes('Noto Sans Arabic')) throw new Error('Install Noto Sans Arabic before generating the Persian PDF');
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
    ready = await fetch(origin + resumes[0].route, { signal: AbortSignal.timeout(1000) }).then(response => response.ok, () => false);
    if (ready) break;
    await delay(500);
  }
  if (!ready) throw new Error('Astro preview did not become ready');
  browser = await chromium.launch();
  await mkdir(previewDirectory, { recursive: true });
  for (const resume of resumes) {
    const page = await browser.newPage({ colorScheme: 'light', reducedMotion: 'reduce', locale: resume.locale });
    try {
      const response = await page.goto(origin + resume.route, { waitUntil: 'networkidle' });
      if (!response?.ok()) throw new Error('Resume route unavailable: ' + resume.route);
      await page.emulateMedia({ media: 'print' });
      await page.evaluate(() => document.fonts.ready);
      const language = await page.locator('html').getAttribute('lang');
      const direction = await page.locator('html').getAttribute('dir');
      if (language !== resume.locale || direction !== (resume.locale === 'fa' ? 'rtl' : 'ltr')) throw new Error('Unexpected resume locale or direction');
      const projectSelector = resume.locale === 'fa' ? '.resume-project h3 a' : '.resume-project h3';
      const expectedText = await page.locator('.resume-document h1, .resume-role, .resume-document h2, ' + projectSelector + ', .resume-links a').allTextContents();
      if (expectedText.length < 10) throw new Error('Resume content is incomplete');
      if (resume.locale === 'fa') {
        // Check real Persian text as well as Latin technology names and URLs.
        expectedText.push('بانکداری دیجیتال', 'Spring Boot', 'PostgreSQL', 'Redis');
      }
      await page.pdf({ path: resume.pdfPath, preferCSSPageSize: true, printBackground: true, tagged: true, displayHeaderFooter: false });
      const env = { ...process.env, LC_ALL: 'C' };
      const info = execFileSync('pdfinfo', [resume.pdfPath], { encoding: 'utf8', env });
      if (!/^Pages:\s+1\s*$/m.test(info)) throw new Error(resume.locale + ' resume must fit on one page:\n' + info);
      if (!/^Tagged:\s+yes\s*$/m.test(info)) throw new Error(resume.locale + ' resume must be tagged');
      const pageSize = info.match(/^Page size:\s+([\d.]+) x ([\d.]+) pts/m);
      if (!pageSize || Math.abs(Number(pageSize[1]) - 595.28) > 2 || Math.abs(Number(pageSize[2]) - 841.89) > 2) {
        throw new Error(resume.locale + ' resume must use A4 paper:\n' + info);
      }
      // Poppler inserts bidi controls around RTL and Latin runs. Ignore those
      // controls and whitespace for Persian, but retain logical character order.
      const normalize = value => resume.locale === 'fa'
        ? value.normalize('NFKC').replace(/[\p{Cf}\s]/gu, '')
        : value.replace(/\s+/g, ' ').trim();
      const extracted = normalize(execFileSync('pdftotext', ['-layout', resume.pdfPath, '-'], { encoding: 'utf8', env }));
      for (const expected of expectedText) {
        if (!extracted.includes(normalize(expected))) throw new Error(resume.locale + ' missing extractable resume text: ' + expected);
      }
      if (resume.locale === 'fa') {
        const fonts = execFileSync('pdffonts', [resume.pdfPath], { encoding: 'utf8', env });
        if (!/NotoSansArabic\S*[^\n]*\byes\s+yes\s+yes\s+\d+\s+\d+\s*$/m.test(fonts)) {
          throw new Error('Persian PDF must embed a subset of Noto Sans Arabic with Unicode mapping:\n' + fonts);
        }
      }
      const bytes = (await stat(resume.pdfPath)).size;
      if (bytes > 250 * 1024) throw new Error(resume.locale + ' resume exceeds 250 KiB: ' + bytes);
      execFileSync('pdftoppm', ['-png', '-singlefile', '-scale-to', '1400', resume.pdfPath, previewDirectory + '/' + resume.previewName], { env });
      console.log('Generated ' + resume.locale + ' one-page A4 resume with extractable text: ' + bytes + ' bytes');
    } finally {
      await page.close();
    }
  }
} finally {
  try { await browser?.close(); } finally { server.kill(); }
}
