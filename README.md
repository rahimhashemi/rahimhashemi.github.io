# Rahim Hashemi — Portfolio

Static engineering portfolio built with Astro and TypeScript. Includes a responsive homepage, a featured CoinScope section, six technical case studies, conceptual architecture flows, professional focus areas, expertise filters, project-specific visual marks, light/dark themes and GitHub Pages deployment.

## Development

Requires Node.js 22+ and npm.

```bash
npm install
npm run dev
npm run check
npm run build
npm run check:budget
npx playwright install chromium
npm run test:ui
npm run preview
```

A dependency lockfile is not yet committed. Run npm install and commit the generated package-lock.json (or retrieve the dependency-lockfile CI artifact). CI automatically uses npm ci once the lockfile exists.

## Content

Edit Markdown files in src/content/projects/ to update project summaries and details. Public projects link to their repositories. Project frontmatter contains focus, domain (market-data, security, discovery or modeling), highlight, conceptual flow and optional public demo or repository URLs. Domain filters progressively enhance the static project list; all projects remain visible without JavaScript. Project marks are decorative portfolio identifiers, not official product logos. Private products have non-sensitive summaries only; do not publish internal source code, credentials or banking system details.

## Deployment

In repository Settings → Pages, select GitHub Actions as the source. Pull requests run type checks, the static build, asset-size budgets and Chromium browser tests (including axe accessibility checks). Pushes to master deploy only after these checks pass. Sitemap and robots.txt are generated from the configured site URL. See [quality checks](docs/quality.md).

Expected site: https://rahimhashemi.github.io/

## Next steps

- Commit the generated dependency lockfile for reproducible installs.
- Add approved real product screenshots, a social preview image and deeper case-study evidence.
- Review both themes, keyboard filters, reduced motion and responsive layouts in a browser. See [UI review checklist](docs/ui-review.md).
