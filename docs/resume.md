# Public technical resume

The English resume at `/resume/` is a project-based professional summary, not a complete employment CV. It uses the public profile, technical toolkit and selected independent project IDs in `src/content/profile.ts`, plus the existing project collection. No employment dates, employers, education, certifications, private contact information or years of experience are inferred.

## Generate and review

```bash
npm ci
npm run build
npx playwright install chromium
npm run build:cv
npm run preview
```

Install Poppler CLI tools first (Ubuntu: `sudo apt-get install poppler-utils`). The generation script starts a temporary local Astro preview on port 4322, prints the actual resume page with Chromium, and writes `dist/rahim-hashemi-cv.pdf`. It checks A4 size, one page, extractable section and project headings and profile link text, and a 250 KiB size limit. The PNG at `resume-preview/resume.png` is for visual inspection, not deployment. CI retains both as the resume-preview artifact. No new npm dependencies or committed PDF binaries are needed.

The PDF uses a single column, real text, semantic headings, visible portfolio, GitHub and owner-approved LinkedIn URLs and print-specific styling. These are ATS-oriented design choices, not a guarantee of acceptance by every ATS. Review the rendered artifact for readability, clipping and layout before merging. The HTML page is available during development; the PDF link works after the production build and PDF generation steps.

## Update

Edit the shared profile and project entries, or change the selected project IDs. Keep the resume concise; CI fails if it exceeds one A4 page. Add dated career history, education or direct contact details only after owner confirmation and approval for public display. Do not copy confidential employer or customer information.

An owner-approved LinkedIn profile configured in the shared profile appears as a visible URL in the HTML and generated English PDF. Leave it unset until approved. Re-run the one-page PDF gate and inspect the artifact after adding it. The web-only contact link is hidden in print with the scope note.
