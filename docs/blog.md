# Technical blog

The blog is static, bilingual and built with the existing Astro content collections. The index is available at /blog/ and /fa/blog/; each article has the same stable slug in both languages. No CMS, database, external scripts or npm dependencies are required.

## Add an article

1. Choose a stable lowercase hyphenated slug and add it to `src/content/blog-slugs.json`.
2. Create matching Markdown files in `src/content/blog/` and `src/content/blog-fa/`. The English frontmatter requires title, summary, ISO publication date (YYYY-MM-DD) and one to five tags. Persian frontmatter requires title and summary; the date and tags are shared.
3. Use second-level headings in the body (the template supplies the only H1). Link to the corresponding localized case study where relevant. Use fenced code only for non-sensitive examples; review mixed RTL/LTR text and code layout.
4. Review the content and translation before merging. Distinguish illustrative values from measured evidence. Never publish confidential employer, customer or private repository details. Source links to public implementations should be pinned to the reviewed revision where possible.
5. Run the existing build, PDF generation, browser suite and manifest tests. Update the documented expected route counts and the manifest coverage test when adding articles.

The build validates exact ID parity against the registry in both collections. The index orders by publication date descending, then slug ascending. Both indexes and articles use shared layout, canonical URLs, reciprocal hreflang, localized navigation and sitemap coverage. Article pages add BlogPosting structured data and article Open Graph type. The initial publication date is the planned content date; the owner should confirm the byline, date and text before merge. No automatic scheduled publishing, comments, RSS or analytics are included.

The first two articles use the existing reviewed public case-study evidence and clearly labeled hypothetical examples. They do not claim new source-project tests, production results or security assurance.

## Verification

The shared slug registry drives expected blog routes in the release manifest and browser suite. The sitemap uses the validated collections. This avoids separate manually maintained slug lists while still detecting missing translations or missing generated pages. Initial coverage: 22 HTML pages, 26 core-resource digests and 29 deployed-site checks. The browser suite tests both themes, accessibility, links, metadata and mobile overflow for every registered route. Visual and linguistic review remain manual.
