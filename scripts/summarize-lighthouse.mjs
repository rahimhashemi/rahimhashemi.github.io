import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const origin = 'https://rahimhashemi.github.io';
const categories = ['performance', 'accessibility', 'best-practices', 'seo'];

export function summarizeReport(report, expectedUrl, device) {
  assert.ok(!report.runtimeError, 'Lighthouse runtime error: ' + report.runtimeError?.message);
  assert.equal(report.finalDisplayedUrl, expectedUrl, 'Unexpected audited URL');
  assert.equal(report.configSettings?.formFactor, device, 'Unexpected form factor');
  const scores = categories.map(category => {
    const score = report.categories?.[category]?.score;
    assert.ok(typeof score === 'number' && Number.isFinite(score) && score >= 0 && score <= 1,
      'Missing or invalid score: ' + category);
    return Math.round(score * 100);
  });
  const metric = id => {
    const value = report.audits?.[id]?.numericValue;
    assert.ok(typeof value === 'number' && Number.isFinite(value) && value >= 0, 'Missing metric: ' + id);
    return value;
  };
  return [...scores, (metric('largest-contentful-paint') / 1000).toFixed(2),
    Math.round(metric('total-blocking-time')), metric('cumulative-layout-shift').toFixed(3)];
}

async function main(reportDirectory) {
  assert.ok(reportDirectory, 'Provide the Lighthouse report directory');
  console.log('## Lighthouse lab results (published site)');
  console.log('| Locale | Device | Performance | Accessibility | Best practices | SEO | LCP (s) | TBT (ms) | CLS |');
  console.log('| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
  const failures = [];
  for (const locale of ['en', 'fa']) {
    const expectedUrl = origin + (locale === 'fa' ? '/fa/' : '/');
    for (const device of ['mobile', 'desktop']) {
      const reportName = locale + '-' + device;
      try {
        const report = JSON.parse(await readFile(join(reportDirectory, reportName + '.report.json'), 'utf8'));
        const values = summarizeReport(report, expectedUrl, device);
        console.log('| ' + [locale, device, ...values].join(' | ') + ' |');
      } catch (error) {
        failures.push(reportName + ': ' + error.message);
        console.log('| ' + [locale, device, ...Array(7).fill('Unavailable')].join(' | ') + ' |');
      }
    }
  }
  console.log('\nSingle-run lab measurements; not field Core Web Vitals or a full accessibility audit. Scores are observational, not deployment thresholds.');
  if (failures.length) {
    for (const failure of failures) console.error(failure);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main(process.argv[2]);
}
