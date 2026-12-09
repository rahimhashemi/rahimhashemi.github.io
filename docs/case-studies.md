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

## FreelanceHunter

Reviewed current private source and CI on 9 December 2026. The bilingual case study covers authorized collection, normalized identity, atomic project revisions, reviewed enrichment, the 405-skill catalog and rule-v4 scoring, bounded candidate windows, independent availability and versioned personal tracking. It distinguishes missing evidence from low fit, rule-based matching from machine learning, and reviewed feedback metrics from validated prediction accuracy.

Required CI passed: backend 135 tests reported (134 passed, one skipped, zero failures/errors), including 23 PostgreSQL collector integration tests; frontend 17 tests passed and build succeeded. Deployment smoke checks, offline release archive verification and tested image publication succeeded. The skipped real-provider fixture suite requires separately reviewed samples; ordinary CI uses synthetic fixtures. Live source compatibility, deployment state and recommendation quality on real listings remain unverified. Private repository URLs, revision identifiers, raw logs, source and configuration are deliberately omitted.

The portfolio test checks both locales, model and evidence distinctions, limitations, absence of private FreelanceHunter repository links and 320 px layout without JavaScript. No new dependencies or page templates.

## Champions Path

Reviewed source revision `e7533262078843290591061e23cca1506377dbae`: historical parser, calibration, probability matrix, Bayesian blend, optional feature contract, simulation, backtest, CLI, committed parameters/reports and selected tests. The bilingual case study preserves the original sourced reliability plot and reports all four validation baselines, training/validation separation, paired matchday-bootstrap intervals and reproduction commands. The historical match layer improves log loss by 3.2% and class-averaged Brier by 4.3% versus raw Elo on 144 validation matches. The full committed report was reviewed rather than independently regenerated during this update.

On 6 December 2026 UTC, the [Python 3.12 CI job](https://github.com/rahimhashemi/champions-path/actions/runs/47700621099/job/146243592724) passed all 11 tests. Simulation tests exercise 1,000 draws per competition, not the full 300,000 default forecast. The backtest does not independently validate the Bayesian current-season blend or tournament probabilities; UEL parameters are provisional. Source review also identified simplified later-round pairings and leg order, incomplete tie-break criteria and a dependency environment that is not fully locked. These limitations are explicit in both locales. No changes were made to the research repository.

The portfolio test checks both locales, the four-model table, source-pinned links, CI link, original chart provenance, explicit limitations and 320 px layout without JavaScript. No new dependencies or page templates.

## DealHunter

Reviewed current private master source on 9 December 2026, including V4 matching, normalization, score/confidence engines, market quote validation and ranking, provider policy/reservations, scan/checkpoint transactions, history, market digest preparation, fenced outbox delivery and selected database tests. The bilingual case study distinguishes screening score, conditional user-attested deal score and market review priority. It records the unimplemented historical score component, provisional thresholds, single-instance scan gate, separate file checkpoint and incomplete downstream data-policy enforcement. No live access or verified savings is claimed.

The reviewed master CI on 29 November 2026 UTC passed both jobs: 114 backend tests (including 18 PostgreSQL 17 integration tests), zero failures/errors/skips; 10 frontend tests passed and the production build succeeded. CI checks the actual integration test report. Coverage is reported without a mandatory threshold. Tests use synthetic fixtures and a disposable database, not live provider or bot validation. Private repository URLs, revision identifiers, raw logs, source and configuration are deliberately omitted. The source repository itself is unchanged.

The portfolio test checks both locales, evidence distinctions, delivery limitations, measured CI statements, absence of private repository links and 320 px layout without JavaScript. No new dependencies or page templates.

## Crypto Intelligence Engine

Reviewed public source revision `94ddb372d9000f044b0ac68b9b31b3eee8f1922d` on 9 December 2026: Maven modules, domain and source contract, synchronous CoinEx adapter, MVC controller, validation/orchestration, JDBC transaction, Flyway V1/V2, local Compose and test suites. The case study explicitly describes synchronous MVC/JDBC rather than WebFlux, validation before writing, closed-candle deduplication, chronological insertion and immutable exchange-aware keys. Provider corrections, historical gaps, scoring and automatic ingestion are not implemented.

The [14 October 2026 CI job](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/actions/runs/38627115331/job/116068962524) passed 11 tests (2 core, 2 ingest, 7 PostgreSQL 16.6 API integration) with no failures/errors/skips, executable archive verification and Compose/API/migration smoke checks. The [6 December 2026 CI job](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/actions/runs/47694421286/job/146224025712) passed four unit tests but failed to initialize Testcontainers: Docker API client 1.32 was rejected by the runner's minimum 1.40. Compose and smoke steps did not run. The [comparison](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/compare/9c8ab812ac40b482cf5f0c0377ee62d7cac94f9d...94ddb372d9000f044b0ac68b9b31b3eee8f1922d) confirms only README changes between the two revisions. Do not present historical success as current green CI. Restore Docker compatibility and rerun full verification in the source repository before updating this evidence. No source-repository changes or independent test rerun were made.

The portfolio test checks both locales, pinned migration and CI links, explicit synchronous architecture, immutable storage, current CI failure and 320 px layout without JavaScript. No new dependencies or page templates.

All six initial case studies have been expanded. Keep dated evidence current, obtain owner approval for public claims and approved screenshots, and review both locales before a portfolio release.
