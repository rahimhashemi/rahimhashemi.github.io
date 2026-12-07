# Rahim Hashemi — Portfolio

Static engineering portfolio built with Astro and TypeScript. Includes a responsive homepage, a featured CoinScope section, six technical case studies, conceptual architecture flows, professional focus areas, expertise filters, project-specific visual marks, light/dark themes and GitHub Pages deployment.

## Development

Requires Node.js 22+ and npm.

```bash
npm install
npm run dev
npm run check
npm run build
npm run preview
```

The initial scaffold does not include a lockfile. Generate and commit package-lock.json after the first successful install, then switch CI to npm ci.

## Content

Edit Markdown files in src/content/projects/ to update project summaries and details. Public projects link to their repositories. Project frontmatter contains focus, domain (market-data, security, discovery or modeling), highlight, conceptual flow and optional public demo or repository URLs. Domain filters progressively enhance the static project list; all projects remain visible without JavaScript. Project marks are decorative portfolio identifiers, not official product logos. Private products have non-sensitive summaries only; do not publish internal source code, credentials or banking system details.

## Deployment

In repository Settings → Pages, select GitHub Actions as the source. Pull requests run type checks and build the site. Pushes to master build and deploy the static dist directory.

Expected site: https://rahimhashemi.github.io/

## Next steps

- Commit a dependency lockfile and switch CI to npm ci.
- Add a sitemap, approved real product screenshots and deeper case-study evidence.
- Review both themes, keyboard filters, reduced motion and responsive layouts in a browser. See [UI review checklist](docs/ui-review.md).
