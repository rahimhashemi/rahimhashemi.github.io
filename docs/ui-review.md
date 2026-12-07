# Portfolio UI review

The premium UI preserves static Astro pages and uses native CSS, inline decorative SVG and a small client-side filter. No additional dependencies or remote assets are required.

## Manual acceptance checks

Run `npm run check`, `npm run build` and `npm run preview`.

- At desktop widths (1440 and 1024 px), verify the featured project spans the grid, remaining cards fill each row, and no card clips its content.
- At 768, 390 and 320 px, verify the navigation wraps, project cards stack where appropriate, and no page has horizontal overflow.
- Select each expertise filter: All projects = 6, Market data = 2, Security = 1, Discovery & matching = 2, Modeling = 1. CoinScope participates in filtering. Verify hidden cards and links are not keyboard focusable.
- Tab to filter buttons, use Enter and Space, and verify visible focus, selected state and the announced result count. Disable JavaScript and confirm all six projects remain visible and filter controls are hidden.
- Switch between light and dark themes; reload and check the saved preference. Verify contrast and focus visibility in both themes.
- Enable reduced motion and confirm hover movement and smooth scrolling are disabled.
- Open each case study, verify its project mark and architecture flow, and check links to public repositories and the documented public beta.

- On case studies with visual evidence, check image scaling, captions, full-size links and keyboard navigation in both themes. Pages without approved media must not show empty galleries.

## Content boundaries

The RH signature and project marks are decorative, not a portrait or official brand assets. Architecture flows are conceptual. Real product screenshots, verified contact details and employment history require approval before publication.
