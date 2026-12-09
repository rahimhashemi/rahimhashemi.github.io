import assert from 'node:assert/strict';
import test from 'node:test';
import { summarizeReport } from './summarize-lighthouse.mjs';

const url = 'https://rahimhashemi.github.io/';
function sampleReport() {
  return {
    finalDisplayedUrl: url,
    configSettings: { formFactor: 'mobile' },
    categories: {
      performance: { score: 0.96 },
      accessibility: { score: 1 },
      'best-practices': { score: 0.95 },
      seo: { score: 1 },
    },
    audits: {
      'largest-contentful-paint': { numericValue: 1234 },
      'total-blocking-time': { numericValue: 12.5 },
      'cumulative-layout-shift': { numericValue: 0.00123 },
    },
  };
}

test('summarizes scores and lab metrics in explicit units', () => {
  assert.deepEqual(summarizeReport(sampleReport(), url, 'mobile'), [96, 100, 95, 100, '1.23', 13, '0.001']);
});
test('rejects runtime errors and unexpected audited URLs or devices', () => {
  assert.throws(() => summarizeReport({ ...sampleReport(), runtimeError: { message: 'Navigation failed' } }, url, 'mobile'), /runtime error/);
  assert.throws(() => summarizeReport(sampleReport(), url + 'fa/', 'mobile'), /audited URL/);
  assert.throws(() => summarizeReport(sampleReport(), url, 'desktop'), /form factor/);
});
test('rejects missing scores or metrics rather than inventing results', () => {
  const report = sampleReport();
  delete report.categories.seo;
  assert.throws(() => summarizeReport(report, url, 'mobile'), /score: seo/);
  const missingMetric = sampleReport();
  delete missingMetric.audits['total-blocking-time'];
  assert.throws(() => summarizeReport(missingMetric, url, 'mobile'), /metric: total-blocking-time/);
});
