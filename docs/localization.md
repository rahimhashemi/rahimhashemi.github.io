# English and Persian portfolio

English routes remain unchanged. Persian routes use /fa/, /fa/projects/<id>/, /fa/resume/, /fa/blog/ and /fa/blog/<id>/. Both are generated statically, with shared page components, explicit document language and direction, self-canonical metadata, reciprocal hreflang and sitemap entries. Language links work without JavaScript and preserve the page (not its scroll position). No browser language redirect is used.

## Content

English project Markdown remains authoritative for IDs, category, technology, links, ordering, image files and dimensions. Persian project Markdown in src/content/projects-fa/ translates summary, status, focus, flow, highlight, gallery captions and body. Match English IDs exactly; the build rejects missing or unmatched translations, flow counts and gallery references. UI labels use the shared localize helper; Persian professional text in src/content/profile-fa.ts shares the English profile's public URLs and project references. Review translations when English content changes. Structural checks do not prove semantic translation accuracy.

Product names, technical identifiers, report image and shared English social preview remain unchanged. Both resume pages offer English and Persian A4 PDFs, generated from their corresponding localized HTML. The Persian print build uses Noto Sans Arabic installed on the runner and subset-embedded in the PDF. No new website font files or remote fonts: the Persian screen layout uses local/system font fallbacks. Review typography on actual devices.

## Validation

Run the existing build and browser quality gates. The suite covers all 16 HTML pages for canonical URLs, hreflang, language, direction, internal links, overflow and automated accessibility in both themes. Review mixed Persian/Latin text, numbers, links and layout manually on mobile and desktop. Keep the two languages aligned without adding unverified professional or product claims.

Blog articles have paired Markdown files and a shared slug registry. English frontmatter owns the date and tags; Persian frontmatter translates the title and summary. See [blog guidance](blog.md). All 22 initial HTML routes are covered by the shared browser suite.
