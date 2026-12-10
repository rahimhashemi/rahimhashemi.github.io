# SEO and quality gates

## SEO

Astro generates English and Persian versions of each project, homepage and technical resume, with self-canonical URLs and reciprocal hreflang links (including x-default). The sitemap and robots endpoint derive URLs from astro.config.mjs and the project collection. The homepage describes a Person, WebSite and ProfilePage; case studies describe a CreativeWork and breadcrumbs. Metadata uses the published content, not inferred employment, ratings, or product availability. Open Graph and Twitter metadata include the shared branded social preview, while each page retains its own title, description and canonical URL.

## Social preview

All sixteen HTML pages use the same portfolio brand image, not product screenshots. The PNG is committed at `public/social-preview.png` (1200 × 630, 100 KiB maximum). The editable vector source is [social-preview.svg](assets/social-preview.svg). To update it, edit the SVG, export a 1200 × 630 PNG with a vector editor (for example Inkscape or CairoSVG), optimize it if needed, and commit both files. If the dimensions or text change, update the metadata and tests as well. The build does not require an image editor, extra npm dependency or external service.

CI checks the absolute image URLs, image type, dimensions, alternative text and large Twitter card on every page. It also checks that the PNG is served locally, decodes in Chromium and fits the size budget. Social platforms cache and crop previews independently; inspect the deployed URL with the platform's preview inspector after publishing.

## Validation

Run after installing dependencies:

```bash
npm run check
npm run build
npx playwright install chromium
npm run build:cv
npm run check:budget
npm run test:ui
```

Playwright tests the built site through Astro preview: sitemap coverage, canonical metadata, JSON-LD, internal links and fragments, keyboard filters, no-JavaScript discovery, theme persistence, skip navigation, reduced motion, overflow at four viewport widths, and axe WCAG A/AA rules on every page in both themes. External destinations are not contacted in CI, so outages do not block unrelated changes. Automated accessibility checks do not establish full WCAG compliance; retain the [manual UI checklist](ui-review.md).

The build budget is a deliberately conservative regression guard: at most 80 KiB of generated JavaScript files, 60 KiB of CSS files and 100 KiB for the largest HTML file (uncompressed). Inline content is counted in HTML. These limits are not measured Core Web Vitals or Lighthouse scores. Project gallery media under `dist/project-media/` is additionally limited to 500 KiB per image and 3 MiB in total. Browser tests check local image decoding, declared dimensions, source links and no-JavaScript access.

## Resume PDF

The production pipeline generates both localized PDFs after Astro build, Chromium and Persian font installation. Poppler verifies A4 size, one page, tagged text, extractable headings and links, and the Persian embedded Unicode font; both PNG previews are retained. The browser suite verifies both downloads and print direction. The release manifest covers both PDFs. See [resume guidance](resume.md).

## Dependency reproducibility

The committed `package-lock.json` fixes the resolved dependency graph and package integrity hashes. CI always runs `npm ci` and fails if the lockfile is missing or incompatible with `package.json`; it never falls back to `npm install`. For intentional dependency changes, use `npm install` locally and commit the updated manifest and lockfile together. Node.js and the runner image are not pinned to exact patch versions, so this is dependency reproducibility rather than a guarantee of byte-identical builds. No workflow writes to the repository. Browser test reports and failure traces are retained for diagnosis. Deployment depends on the entire build job.

## Production readiness

The browser suite additionally checks that all sixteen published pages load without uncaught JavaScript exceptions, HTTP error responses or third-party HTTP(S) requests during navigation. External anchor destinations must use HTTPS without embedded credentials; repository, demo and report URLs are validated at content load time. These checks do not prove that external destinations are reachable or that the site is free of vulnerabilities.

A static bilingual `404.html` provides recovery links without JavaScript, is marked noindex, and is excluded from the sitemap. CI tests missing routes in the local preview. The deployed GitHub Pages behavior must also be verified.

The Playwright report and test-results artifact include eight full-page homepage screenshots (English/Persian, dark/light, 390/1440 px). These are review evidence, not pixel-diff assertions. See [production readiness](production-readiness.md) for the release acceptance criteria.

## Release gate and Lighthouse

Pages deployment requires both the build and dependency-audit jobs. The public-site smoke job then verifies the deployment. Lighthouse runs afterward against the two published homepages in mobile and desktop configurations. The isolated CLI installation is audited and its resolved lockfile retained alongside the four JSON/HTML reports. The CI summary records actual scores and lab metrics; there are no speculative score thresholds. The summary parser is covered by `node --test scripts/summarize-lighthouse.test.mjs`. See [production readiness](production-readiness.md#final-production-audit--9-december-2026).

## Technical blog

The shared browser route list includes both blog indexes and every registered article in both languages. Existing metadata, link, overflow, accessibility and runtime checks cover them. A no-JavaScript test checks index navigation, language switching, article metadata and localized case-study links. The release manifest covers the 22 HTML routes and four core resources; the deployed-site gate performs 29 checks. See [blog guidance](blog.md).
