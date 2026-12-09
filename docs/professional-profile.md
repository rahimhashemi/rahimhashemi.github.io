# Professional profile and contact

The public profile configuration in `src/content/profile.ts` supplies the homepage identity, professional focus areas, related case-study references, collaboration topics, GitHub link and Person structured data. The site remains static and does not send contact messages or collect personal data.

## Content boundaries

- Professional focus is based on the existing public portfolio and GitHub profile README. Related case studies are independent work, not employer deliverables.
- Do not infer employment dates, seniority, employers, certifications, years of experience or availability for work.
- Add a LinkedIn URL, public email address or dated employment history only after the owner confirms the exact details and authorizes public display. Do not use account, commit or private contact metadata.
- GitHub is a public profile link, not a direct messaging service. Project-specific feedback belongs in the relevant public repository.
- Keep the shared social preview image and its alternative text aligned if the name or role changes.

## Updating

Edit the public profile configuration, confirm that each evidence project ID exists in the project collection, and update the browser regression expectations if public content changes. Run the existing quality gates. The build rejects missing evidence project IDs. Review the experience and contact sections in both themes and on narrow screens.


## Professional contact and LinkedIn

The homepage hero and every standard page footer link to the localized contact section. The web resume also links back to contact. GitHub remains the public work profile and is not presented as a messaging service.

The owner supplied and approved the personal LinkedIn URL on 9 December 2026. It is configured in `src/content/profile.ts`. To remove it, pass `undefined` to `validateLinkedInProfileUrl`; to change it, obtain owner approval for the replacement. The validator accepts only clean HTTPS personal profile paths on linkedin.com or www.linkedin.com with an ASCII alphanumeric/hyphen slug; it canonicalizes the host and trailing slash. Other paths, credentials, explicit ports, queries, fragments and whitespace fail the build. URL syntax validation does not verify ownership or reachability; the owner must verify both. Do not infer a URL from a name or add a placeholder.

When configured, the same URL appears as the primary professional contact action, a footer link, a visible resume link (including the generated English PDF) and Person.sameAs in both locales. When unset, no LinkedIn link or metadata is rendered, and GitHub remains the primary action. No external embeds, tracking scripts, contact form, mail service or third-party requests are introduced. Existing accessibility, mobile, PDF and link gates still apply; review the PDF and both locales after enabling the URL. The browser tests cover the configured/unconfigured markup contract and URL validation. The configured build now exercises the enabled branch; the earlier PR run exercised the unset branch. The PDF generation gate also checks extractable profile link text.
