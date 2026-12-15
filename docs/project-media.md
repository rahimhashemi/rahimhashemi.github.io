# Project visual evidence

Galleries are optional and rendered as static figures on project case-study pages. Homepage cards link to the gallery when media exists. The first published asset is the unmodified public Champions Path calibration chart, pinned to [its source revision](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/reports/calibration.svg). It is a report figure, not a product screenshot.

## Add an approved screenshot

1. Capture the real application using demo or synthetic account data. Inspect the entire image for credentials, customer information, balances, private URLs, internal hostnames and other confidential material. Remove metadata and obtain owner approval before committing to this public repository.
2. Export a readable PNG, JPEG or WebP (500 KiB maximum per image). Use SVG only for reviewed, trusted static reports without active content or external references.
3. Save it under `public/project-media/<project-id>/` with a lowercase hyphenated filename. Total project media must not exceed 3 MiB.
4. Add an item to the project's Markdown frontmatter:

```yaml
gallery:
  - file: dashboard.webp
    kind: screenshot
    title: "Dashboard overview"
    alt: "Describe the actual visible interface and relevant information"
    caption: "Explain the workflow and identify demo data or capture context"
    width: 1280
    height: 720
```

The example is illustrative, not an existing asset. Use actual image dimensions. Reports require a public HTTPS source URL, preferably pinned to a commit. Limit each gallery to eight images. Do not publish placeholder, generated or mock screenshots as real product evidence.

## Validate

Run the existing quality gates. Update the expected gallery presence and source assertions in `tests/portfolio.spec.ts` when adding approved assets. Review image readability, captions, keyboard access, both themes and narrow viewports. Galleries do not require JavaScript, third-party hosting or a lightbox library. Full-size links open the local original in the same tab.

## Product showcase

CoinScope and FreelanceHunter include seven owner-supplied interface captures, cropped to exclude browser chrome and personal financial preferences. Captions describe historical snapshots, not live metrics. The radar empty state is intentional. DealHunter includes five owner-supplied captures from 13 December 2026, cropped to the application body to exclude browser tabs, address bar, desktop and notification overlay. Captions explicitly identify the initial-installation state: no observed products or live price results are shown. No chart or populated result was fabricated. The private dashboard URL is not linked.

### Image preview

Full-size image links progressively enhance to a native modal dialog when JavaScript and showModal are available. Escape and the close button dismiss the preview and restore focus. The original image link remains available inside the dialog and without JavaScript. No image files or dependencies are added.
