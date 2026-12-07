# Rahim Hashemi — Portfolio

Static engineering portfolio built with Astro and TypeScript. Includes a responsive homepage, six project overviews, light/dark themes and GitHub Pages deployment.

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

Edit Markdown files in src/content/projects/ to update project summaries and details. Public projects link to their repositories. Private products have descriptive overviews only; do not publish internal source code, credentials or banking system details.

## Deployment

In repository Settings → Pages, select GitHub Actions as the source. Pull requests run type checks and build the site. Pushes to master build and deploy the static dist directory.

Expected site: https://rahimhashemi.github.io/

## Next steps

- Commit a dependency lockfile and verify the first deployment.
- Add a sitemap, reviewed architecture diagrams and approved product screenshots.
- Expand project overviews into evidence-backed case studies.
