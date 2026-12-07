# SEO and quality gates

## SEO

Astro generates one canonical page per project and a homepage. The sitemap and robots endpoint derive URLs from astro.config.mjs and the project collection. The homepage describes a Person, WebSite and ProfilePage; case studies describe a CreativeWork and breadcrumbs. Metadata uses the published content, not inferred employment, ratings, or product availability. Open Graph and Twitter text metadata are present; no social image is claimed until an approved asset is supplied.

## Validation

Run after installing dependencies:

```bash
npm run check
npm run build
npm run check:budget
npx playwright install chromium
npm run test:ui
```

Playwright tests the built site through Astro preview: sitemap coverage, canonical metadata, JSON-LD, internal links and fragments, keyboard filters, no-JavaScript discovery, theme persistence, skip navigation, reduced motion, overflow at four viewport widths, and axe WCAG A/AA rules on every page in both themes. External destinations are not contacted in CI, so outages do not block unrelated changes. Automated accessibility checks do not establish full WCAG compliance; retain the [manual UI checklist](ui-review.md).

The build budget is a deliberately conservative regression guard: at most 80 KiB of generated JavaScript files, 60 KiB of CSS files and 100 KiB for the largest HTML file (uncompressed). Inline content is counted in HTML. These limits are not measured Core Web Vitals or Lighthouse scores.

## Dependency reproducibility

The committed `package-lock.json` fixes the resolved dependency graph and package integrity hashes. CI always runs `npm ci` and fails if the lockfile is missing or incompatible with `package.json`; it never falls back to `npm install`. For intentional dependency changes, use `npm install` locally and commit the updated manifest and lockfile together. Node.js and the runner image are not pinned to exact patch versions, so this is dependency reproducibility rather than a guarantee of byte-identical builds. No workflow writes to the repository. Browser test reports and failure traces are retained for diagnosis. Deployment depends on the entire build job.
