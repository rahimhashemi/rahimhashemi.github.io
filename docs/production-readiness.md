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

The static architecture, dependencies, lockfile, existing page URLs and deployment mechanism remain unchanged. No external service, analytics or new personal information is introduced.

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
