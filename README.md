# Rahim Hashemi — Portfolio

Static engineering portfolio built with Astro and TypeScript. Includes a responsive homepage, a featured CoinScope section, seven technical case studies, bilingual engineering articles, conceptual architecture flows, professional focus areas, expertise filters, project-specific visual marks, light/dark themes and GitHub Pages deployment.

## Development

Requires Node.js 22.23.4+ and npm. Astro is pinned to 7.4.14; update the manifest and lockfile together.

```bash
npm ci
npm run dev
npm run check
npm run build
npx playwright install chromium
npm run build:cv
npm run check:budget
npm run test:ui
npm run preview
```

PDF generation requires Chromium, Poppler CLI tools and Noto Sans Arabic (Ubuntu: `sudo apt-get install poppler-utils fontconfig fonts-noto-core`). Both HTML resumes work in development; both PDF downloads are generated in the production build workflow. See [resume guidance](docs/resume.md).

Use `npm ci` for clean installs. When intentionally changing dependencies, update and commit `package.json` and `package-lock.json` together.

## Content

English is the default language; Persian pages are available under `/fa/` with RTL layout and reciprocal language links. See [localization guidance](docs/localization.md) for updating both languages. English and Persian PDFs are available from both resume pages.

Edit Markdown files in src/content/projects/ to update project summaries and details. Public projects link to their repositories. Project frontmatter contains focus, domain (market-data, security, discovery or modeling), highlight, conceptual flow and optional public demo or repository URLs. Domain filters progressively enhance the static project list; all projects remain visible without JavaScript. Project marks are decorative portfolio identifiers, not official product logos. Private products have non-sensitive summaries only; do not publish internal source code, credentials or banking system details.

Public professional information lives in `src/content/profile.ts`. The experience section links independent case studies as related evidence; it does not claim employer deliverables or dates. The contact section, footer, resume and Person structured data share the owner-approved LinkedIn profile URL from the central configuration. See [professional profile guidance](docs/professional-profile.md) before publishing contact or employment details.

Project galleries display seven owner-supplied CoinScope and FreelanceHunter screenshots and the sourced Champions Path report image. See [visual evidence guidance](docs/project-media.md) for asset requirements and publication checks.

The project-based technical resumes at `/resume/` and `/fa/resume/` use the same profile and selected project data. CI generates both downloadable PDFs from the built pages.

Technical articles live in `src/content/blog/` and `src/content/blog-fa/`. The bilingual blog uses a shared route registry and the same static build, metadata and verification gates. See [blog guidance](docs/blog.md).

The shared social preview is served from `public/social-preview.png`. Its editable source and update instructions are in [quality checks](docs/quality.md#social-preview).

## Deployment

In repository Settings → Pages, select GitHub Actions as the source. Pull requests run type checks, the static build, asset-size budgets and Chromium browser tests (including axe accessibility checks). Pushes to master deploy only after these checks and the high/critical dependency advisory gate pass. Sitemap and robots.txt are generated from the configured site URL. See [quality checks](docs/quality.md).

Expected site: https://rahimhashemi.github.io/

## Release readiness

The manifest and lockfile target version 1.3.0; this is a release candidate until the owner approves and tags a verified master revision. CI publishes `/release.json` with the full build commit, version and SHA-256 digests of the 22 HTML pages, sitemap, robots.txt and both PDFs. Post-deployment verification compares the public manifest and resource bytes with the same-run build artifact. This is a core-resource identity check, not a signature or complete asset integrity guarantee.

See [production readiness](docs/production-readiness.md) for the release checklist, measured baseline, verification commands and outstanding manual reviews. CI retains bilingual homepage screenshots and both generated resume previews. Missing routes use a bilingual recovery page.

Case-study evidence: Secure Auth Service, Champions Path and Crypto Intelligence Engine include bilingual source-pinned technical evidence, including probabilistic backtesting and validated candle ingestion. CoinScope, FreelanceHunter and DealHunter include non-sensitive source-review summaries of market-data reliability, explainable opportunity discovery and evidence-aware price screening, respectively. All six explain architecture, trade-offs, limitations and dated CI results, including unsuccessful runs where relevant. See [case-study guidance](docs/case-studies.md). Future content updates: refresh evidence after source changes and add remaining approved product screenshots; review both languages using the [UI checklist](docs/ui-review.md).

CI also retains dependency advisory reports, verifies the public site after a successful Pages deployment, and captures Lighthouse lab reports for both languages on mobile and desktop. See [production readiness](docs/production-readiness.md#automated-release-verification).

Mobile homepage: compact spacing and a direct localized resume link reduce navigation friction. The decorative signature illustration is omitted at widths up to 760px; its engineering approach text and all project content remain available. Browser tests cover both locales and desktop illustration visibility.

The localized professional introduction is maintained in `src/content/profile.ts` and `src/content/profile-fa.ts`. Keep positioning grounded in demonstrated engineering capabilities; avoid unsupported seniority, impact metrics or employer claims.

Homepage project previews show up to four technology tags and retain summaries, evidence, status and case-study links. Full technology lists remain on project detail pages; project filters are unchanged.
