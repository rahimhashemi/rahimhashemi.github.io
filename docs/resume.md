# Public technical resumes

The English resume at `/resume/` and Persian resume at `/fa/resume/` share the public profile, localized technical toolkit and selected independent projects. They are project-based professional summaries, not complete employment CVs. No employment dates, employers, education, certifications, private contact information or years of experience are inferred.

## Generate and review

```bash
npm ci
npm run build
npx playwright install chromium
npm run build:cv
npm run preview
```

Install Poppler, Fontconfig and Noto Sans Arabic first (Ubuntu: `sudo apt-get install poppler-utils fontconfig fonts-noto-core`). The generator starts one temporary Astro preview on port 4322 and prints both actual localized resume pages with Chromium. The output files are:

| Locale | PDF in dist | Visual review |
| --- | --- | --- |
| English | rahim-hashemi-cv.pdf | resume-preview/resume.png |
| Persian | rahim-hashemi-cv-fa.pdf | resume-preview/resume-fa.png |

Each PDF must be tagged, one A4 page and at most 250 KiB. Poppler checks extractable headings, project names and profile URLs; the Persian check also requires selected Persian and Latin body terms and an embedded Noto Sans Arabic subset with Unicode mapping. Persian extraction normalizes compatibility forms, whitespace and bidi formatting controls without reversing text. Mixed RTL/LTR text and ligatures may still extract differently in other readers; this is a targeted text check, not a guarantee of complete logical reading order or ATS compatibility.

Both use a single column, real text, semantic headings and visible portfolio, GitHub and owner-approved LinkedIn URLs. The Persian print layout is RTL with isolated LTR URLs. The Noto font is installed in the build environment and subset-embedded in the PDF, not served as a website font. No new npm dependencies or committed PDF binaries. CI retains both PDFs and PNG previews in the resume-preview artifact; inspect both before merge for clipping, shaping, mixed-script ordering and readability.

Both HTML pages offer both downloads, with their own language primary. Downloads work after production build and PDF generation. The original English URL remains unchanged. Both files are covered by the same-run release manifest and deployed-site verification.

## Update

Edit the shared profile, Persian translation and project entries, or change the selected project IDs. Keep both resumes concise; CI fails if either exceeds one A4 page. Add dated career history, education or direct contact details only after owner confirmation and approval for public display. Do not copy confidential employer or customer information.

An owner-approved LinkedIn profile appears in both HTML resumes and PDFs. Re-run both PDF gates and inspect the artifacts after changing it. The web-only contact link is hidden in print with the scope note.
