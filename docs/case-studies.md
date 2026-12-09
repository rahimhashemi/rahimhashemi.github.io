# Case-study evidence guidance

Keep English and Persian Markdown in sync. Preserve project routes and frontmatter unless a verified change requires updating both. Prefer the existing prose layout; no external diagrams or client-side rendering are required.

For each expanded case study, describe the problem, actual architecture, engineering approach, decisions and trade-offs, failure handling, evidence and boundaries. Use immutable source revision links for technical claims in public repositories and link exact CI jobs for measured results. Distinguish a passing test job from a successful overall workflow. For private repositories, publish only approved non-sensitive architectural summaries; never link private code or disclose internal details. Do not invent throughput, availability, customer counts or production guarantees.

## Secure Auth Service

Reviewed source revision: `00bde338c524fa36d1dc717c917ea5503d2d3240`. Reviewed README, session/MFA/email documentation, AuthService, RefreshTokenService, JwtAuthFilter, MfaService, RateLimitFilter and selected integration/filter tests. This project uses Spring MVC/JPA, not WebFlux. On 6 December 2026 UTC, [workflow 47697486348](https://github.com/rahimhashemi/secure-auth-service/actions/runs/47697486348) ran 113 tests successfully on each of Java 17 and 21; dependency-graph submission failed because the graph was disabled. The case study explicitly records both outcomes. The source repository itself is unchanged. Historical security-hardening notes predate later session and MFA features; use current code and later feature documentation for current behavior.

The portfolio test suite checks the bilingual sections, source-pinned links, CI links, limitations and 320 px layout with JavaScript disabled. Existing accessibility and link checks also cover both pages. No new dependency or page template is required.

## CoinScope

Reviewed the current private source and CI on 9 December 2026. The public case study summarizes ports and adapters, reactive aggregation, independent trade/book freshness where supported, bounded scanning, full-fill estimates, sampled history and durable notification delivery. It distinguishes cache-only radar reads from comparison cache misses, partial coverage from full market coverage, and a verified transfer route from guaranteed execution.

The reviewed required CI succeeded; the main backend run reported 239 tests, 229 passed, 10 skipped, no failures or errors. Additional integration and operational checks passed. Private repository URLs, revision identifiers, raw logs, source code, configuration and operational details are deliberately excluded from the public repository. This evidence is a dated source-review summary, not a public reproducibility claim. Live beta availability, deployed revision and provider health remain unverified.

The portfolio test checks both locales, explicit limitations, the existing beta link, absence of private CoinScope repository links and 320 px layout without JavaScript. No new dependencies or page templates.

Next candidates: FreelanceHunter, Champions Path, DealHunter and Crypto Intelligence Engine. Verify each separately before publishing.
