# Production readiness and release checklist

## Verified baseline

The merged localization revision `0b113f3e641a3c5ab022fa440b02b8d76c11478e` passed the [PR workflow](https://github.com/rahimhashemi/rahimhashemi.github.io/actions/runs/48035154985) and [master build and deploy workflow](https://github.com/rahimhashemi/rahimhashemi.github.io/actions/runs/48043703368). The master build reported:

| Check | Observed result |
| --- | --- |
| Astro diagnostics | 0 errors, 0 warnings, 0 hints |
| Playwright | 48 passed |
| Generated JavaScript files | 0 bytes (inline scripts are counted in HTML) |
| Generated CSS | 17,335 bytes / 61,440 budget |
| Largest HTML | 27,777 bytes / 102,400 budget |
| Project media | 1,219 bytes / 3,145,728 budget |
| Resume | 47,073 bytes, one A4 page, extractable text |
| GitHub Pages deploy job | success |

These are historical measurements, not measurements of the release candidate. A successful deployment job is not an independent public-site check.

## Release candidate changes

- HTTPS-only project repository, demo and report URLs without embedded credentials.
- Static bilingual recovery page for unknown URLs, with noindex and no JavaScript dependency.
- Browser checks for runtime errors, HTTP error responses, third-party HTTP(S) requests, external link protocols and missing-route recovery.
- Eight homepage screenshots in the existing CI browser artifact for manual visual review.

The original production-readiness changes preserved the static architecture, dependencies, lockfile, existing page URLs and deployment mechanism. The later security remediation upgraded Astro and regenerated the lockfile. No external service, analytics or new personal information is introduced.

## Acceptance checklist (before tagging v1.0.0)

- [ ] Release candidate CI passes type checks, static build, PDF generation, budgets and all browser tests.
- [ ] Inspect the dependency advisory report using the commands below; resolve or document relevant findings. The build toolchain matters even for a static site.
- [ ] Inspect both themes and languages at mobile and desktop sizes using the Playwright artifact. Review Persian wording, font fallback, mixed-direction text, keyboard navigation and visible focus.
- [ ] Review the generated CV PNG and PDF for clipping, text extraction and accurate professional claims.
- [ ] Verify public case-study claims and external links against the source repositories; confirm public-beta availability. No private credentials, internal banking details or unapproved assets may be published.
- [ ] Check the actual deployed HTTPS site, both homepages, a case study per language, both resume pages, PDF, sitemap and robots.txt. Confirm unknown URLs return HTTP 404 with the recovery page.
- [ ] Run mobile and desktop Lighthouse against the deployed homepage in each language; record the date, environment, URLs and measurements. Lab measurements are not field Core Web Vitals.
- [ ] Review repository settings for required CI, Pages deployment source and HTTPS. Confirm GitHub profile links point to the intended portfolio; profile changes require separate approval.
- [ ] Confirm the release candidate revision, obtain owner approval, and then tag/release v1.0.0.

## Local verification

```bash
npm ci
npm run check
npm run build
npx playwright install chromium
npm run build:cv
npm run check:budget
npm run test:ui
npm audit
npm audit --omit=dev
```

Dependency audits require registry access; a network failure is not a clean audit. Do not blindly apply `npm audit fix --force`. Review the affected dependency paths and upgrade compatibility.

After deployment, inspect the HTTP status and content of the public URLs:

```bash
base=https://rahimhashemi.github.io
for path in / /fa/ /projects/coinscope/ /fa/projects/coinscope/ /resume/ /fa/resume/ /rahim-hashemi-cv.pdf /sitemap.xml /robots.txt; do
  curl -fsS -o /dev/null -w "%{http_code} %{url_effective}\n" "$base$path" || exit 1
done
curl -sS -o /dev/null -w "%{http_code}\n" "$base/missing-portfolio-page/"
```

Expect HTTP 200 for the published resources and 404 for the missing route. Inspect the missing-route body in a browser as well.

## Limits and remaining review

Automated axe checks are not a full WCAG conformance audit. Chromium screenshot capture does not establish cross-browser rendering or human visual approval. Browser network checks cover the tested navigation, not all possible interactions. GitHub Pages controls HTTP response headers; this change does not claim custom CSP or other server-side header configuration. Dependency advisories, external link availability, public-site smoke tests, Lighthouse, manual accessibility, linguistic review and profile alignment remain separate checks. The release tag is deliberately not created by this change.

## Automated release verification

The independent `dependency-audit` CI job runs npm advisory checks for the full lockfile and production dependency graph. Both JSON reports are retained even on failure. High/critical advisories and registry failures make the job fail; lower severities remain visible for review. The deploy job requires both build and dependency-audit to succeed. A failed high/critical advisory check or registry failure prevents a new deployment; it does not roll back an already published version.

After a successful master deployment, `verify-deployment` checks all 16 public HTML pages, sitemap coverage, robots.txt, the PDF signature/size and bilingual 404 responses. It uses Node's built-in fetch and bounded retries for transient propagation failures. Run independently with Node 22:

```bash
node scripts/check-deployed-site.mjs
```

This checks public availability and expected content, not exact deployed commit identity or Lighthouse metrics. A failure is visible in CI but does not roll back a completed deployment. Manual visual, linguistic and professional-claim review remains required.

The GitHub profile README was reviewed against the portfolio: engineering focus and selected projects agree, but a direct portfolio/resume link was absent at review time. Updating the separate profile repository requires owner approval.

## Dependency advisory remediation — 8 December 2026

The first dependency-audit workflow on PR #12 (run 48069711253) detected 5 vulnerable packages: one critical (Astro), three high (sharp, zod and zod-to-ts) and one low (esbuild). The original lockfile pinned Astro 5.18.2. npm audit proposed Astro 7.4.14 as a SemVer-major remediation. The migration resolved a fresh, npm-generated lockfile with Astro 7.4.14, sharp 0.35.6 and zod 4.6.7; the obsolete zod-to-ts dependency was removed by resolution. Node.js >=22.23.4 is required.

This is a major Astro upgrade (v5 -> v7). The content schema now imports Zod 4 from `astro/zod`, following Astro's official migration guide. The same static deployment and project data structures remain. A PR build, the full audit, browser tests and production deployment must succeed before claiming remediation complete; the initial failing audit is not ignored.

## Final production audit — 9 December 2026

Evidence from master revision `c33a276d55946877fbfcd4102a3a874636949880`, [workflow 48090302881](https://github.com/rahimhashemi/rahimhashemi.github.io/actions/runs/48090302881), completed 8 December 2026 UTC:

| Check | Observed result |
| --- | --- |
| Build, PDF, budgets and Chromium suite | Success; 52 browser tests passed |
| Full and production npm audit | 0 reported vulnerabilities in each |
| Pages deployment | Success |
| Public-site smoke | 21/21 checks passed (16 HTML pages, sitemap, robots, PDF and two 404 routes) |
| Generated CSS | 17,226 bytes |
| Largest HTML | 27,492 bytes |
| Generated PDF | 47,073 bytes, one A4 page, extractable text |

The [browser artifact](https://github.com/rahimhashemi/rahimhashemi.github.io/actions/runs/48090302881/artifacts/16179968944) and [resume artifact](https://github.com/rahimhashemi/rahimhashemi.github.io/actions/runs/48090302881/artifacts/16181955813) were downloaded and inspected. Eight homepage screenshots cover both languages, both themes, and 390/1440 px widths. No obvious clipping, overlapping elements or broken RTL layout was seen in those captures. The mobile homepage is long (approximately 8,200–8,500 px at 390 px width), a future content-density improvement. The PDF preview is legible with no obvious clipping; pdfinfo and pdftotext confirm one A4 page and extractable text. It is a project-based resume, not a verified employment chronology.

Documentation-level comparison of all six case studies with their corresponding repository READMEs and available technical reports found the main claims consistent. In particular, the Secure Auth Service MFA documentation confirms challenge-only password login, the Champions Path backtest confirms the 144-match validation figures, and the Crypto Intelligence Engine README confirms its limited manual-ingestion scope. Private-product descriptions were reviewed without publishing internal source or operational details. This is not a full source-code or security audit of the six projects. The CoinScope public beta's current availability and the reachability of every external link remain unverified.

### Release gate and Lighthouse

The release-gate change requires both build and dependency-audit before deployment. After successful public smoke verification, an isolated Lighthouse 13.7.0 CLI installation runs four audits: English/Persian homepages, mobile/desktop. The CLI version is pinned; its temporary transitive lockfile is retained, and the tool's dependency graph is audited before use. The project manifest and lockfile do not change. JSON/HTML reports and the resolved tool lockfile are retained for seven days; the job summary includes category scores, LCP, TBT and CLS. The report parser has three Node unit tests and rejects missing or invalid data. Scores are observational until a measured baseline exists; failed report generation or missing metrics fail the Lighthouse job, not an already completed deployment.

The initial Lighthouse scores were not asserted before the new job ran. See the measured baseline below. Direct public-site access from the review environment failed DNS resolution, but the prior CI smoke succeeded against the public URLs. Remaining release requirements: external-link reachability and CoinScope beta availability, broader keyboard/cross-browser/linguistic review, owner confirmation of professional claims, repository branch-protection review, and profile integration. No release tag is created by this change.

## Measured Lighthouse baseline — 9 December 2026

Master revision `35931710e05440968a8b0d6c4056b77f40bfe5e9`, [workflow 48266538744](https://github.com/rahimhashemi/rahimhashemi.github.io/actions/runs/48266538744), completed successfully: both npm audits reported zero vulnerabilities, 52 browser tests passed, Pages deployed and all 21 deployed-site checks passed. The [Lighthouse job](https://github.com/rahimhashemi/rahimhashemi.github.io/actions/runs/48266538744/job/148174319852) used Lighthouse 13.7.0 and headless Chrome on ubuntu-latest.

| Locale | Device | Performance | Accessibility | Best practices | SEO | LCP (s) | TBT (ms) | CLS |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| en | mobile | 100 | 100 | 100 | 100 | 0.94 | 0 | 0.000 |
| en | desktop | 100 | 100 | 100 | 100 | 0.27 | 0 | 0.008 |
| fa | mobile | 99 | 100 | 100 | 100 | 0.90 | 118 | 0.056 |
| fa | desktop | 100 | 100 | 100 | 100 | 0.29 | 0 | 0.004 |

These are single-run homepage lab measurements, not field Core Web Vitals, a site-wide performance guarantee or a complete accessibility audit. No score threshold is introduced. Profile integration is proposed in [profile PR #2](https://github.com/rahimhashemi/rahimhashemi/pull/2), still open at review time. The release tag remains uncreated.
