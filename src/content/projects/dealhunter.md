---
domain: "discovery"
title: "DealHunter"
category: "Private product"
summary: "Price intelligence and deal screening with Persian product matching, historical observations and market comparison."
status: "Prototype"
technologies: ["Java 21","WebFlux","React","PostgreSQL"]
order: 3
focus: "Product matching & price intelligence"
flow: ["Authorized observations","Normalize & match","Score & retain history","Review & report"]
highlight: "Product identity and historical evidence are separated from deal screening."
gallery:
  - file: selected-opportunities.webp
    kind: screenshot
    title: "Opportunity screening"
    alt: "Category inclusion and exclusion filters, budget and discount controls, and empty results"
    caption: "Actual initial-installation interface; no products had qualified at capture time."
    width: 1822
    height: 808
  - file: price-comparison.webp
    kind: screenshot
    title: "Product search and comparison"
    alt: "Product search form with saved and permission-gated live search controls"
    caption: "Actual interface showing the search entry point, not verified prices or a completed comparison."
    width: 1822
    height: 808
  - file: scan-management.webp
    kind: screenshot
    title: "Scan management"
    alt: "Scan status, progress controls and empty run history"
    caption: "Actual initial-installation scan controls; live collection and scheduling were disabled."
    width: 1822
    height: 808
  - file: market-monitoring.webp
    kind: screenshot
    title: "Market monitoring"
    alt: "Provider status, request budget, monitoring controls and empty review results"
    caption: "Actual market-monitoring interface; Torob access was disabled and no opportunity was displayed."
    width: 1822
    height: 808
  - file: provider-settings.webp
    kind: screenshot
    title: "Provider and reporting settings"
    alt: "Disabled provider access status, notification schedule and report preview controls"
    caption: "Actual configuration interface captured on 13 December 2026; no live collection or delivery is claimed."
    width: 1822
    height: 808
---

## Problem

An advertised discount is not evidence of a competitive price. Product titles in Persian and Latin scripts can hide differences in model, capacity, condition, accessories or variant. Price observations can also be stale, incomplete or anomalous. The goal is to prioritize reviewable opportunities without converting uncertain matches into verified savings.

## Architecture and responsibilities

DealHunter is a local-first Java 21 prototype with Spring Boot WebFlux, Reactor, R2DBC/PostgreSQL 17, Flyway and a Persian-first React/TypeScript dashboard. It supports offline JSON snapshots and an optional database-backed history profile.

- **Provider and search:** authorized source adapters, bounded collection, persistent access holds and explicit live/saved/unavailable result states.
- **Matching:** Persian text normalization, brand aliases, category inference and conservative versioned product-title identity.
- **Scoring and market review:** independent screening, user-attested price comparison and automated quote-anomaly classification.
- **Scan and history:** resumable page processing, price observations, historical enrichment and retention.
- **Monitoring:** alert evaluation, market review queue, digests and durable notification outbox.
- **Presentation:** RTL dashboard, spreadsheet reports and operational metrics.

These are feature-package boundaries, not strictly enforced independent modules. The prototype is a single application instance, not a distributed processing platform.

## Engineering approach

The active V4 matcher normalizes Persian/Arabic digits and letter forms, Unicode compatibility characters, brand aliases and complete number/unit pairs. It preserves meaningful model tokens and explicit variant, condition and bundle markers. The cheapest same-normalized-title quote is a review candidate only; title equality does not verify the seller, stock, warranty, condition or delivered price.

The system separates three kinds of prioritization:

- **Screening score:** 70% advertised discount and 30% adjusted user rating. Ratings with few observations are shrunk toward a prior; missing ratings are marked separately. This is exploratory, not a verified price comparison.
- **Conditional deal score:** requires fresh user-attested independent price evidence and a fresh primary observation. The available components are price (45), rating (20 when available), attested match (15) and freshness (5). The planned 15-point historical component is not implemented. The score is normalized over covered components and reports 65% or 85% coverage.
- **Market review priority:** ranks eligible saved quote comparisons using evidence consistency (50%), indicative percentage difference (30%) and a bounded absolute price-difference component (20%). This is a review heuristic, not a profit estimate or the conditional deal score.

Market screening requires current matching-rule metadata and a matching query on the latest saved search, with both price observations within 24 hours. An indicative multi-quote result requires at least two distinct exact-title prices and consistent analysis. A single quote, extreme apparent savings, wide spread, flagged outliers or suspicious color-related price differences trigger manual review. Distinct prices are not independent sellers. Thresholds and weights are provisional, not statistically validated.

## Key design decisions

**Prefer conservative identity over broad fuzzy matching.** Versioned rules and explicit rejection reasons make ambiguous comparisons inspectable. Offline reanalysis can update matching metadata without refreshing the original observation time or contacting a provider. The latest search must meet current rules; an older eligible search cannot silently replace an ineligible newer one. This reduces automatic coverage but avoids treating stale or incompatible evidence as a fresh match.

**Keep observations and checkpoints recoverable.** History is keyed by product, known variant and observation timestamp; repeated identical observation keys are idempotent. With the history profile, a scan page's history, alert evaluation and outbox writes share a reactive database transaction. The JSON checkpoint is written after commit, outside that transaction, with atomic replacement where supported. A crash between database commit and checkpoint write can leave committed observations ahead of the checkpoint. Replaying the same observation key is safe, but a fresh fetch is a new observation. Manual evidence and its alerts also commit together.

**Enforce access at the collection boundary.** Live collection is disabled by default and requires an explicit database policy in addition to runtime activation. A request reservation rechecks approved scope, expiry, quota and persistent holds before network access. Saved search remains available offline; a failed live search may return saved results with their original state and diagnostic, while a successful empty live result stays empty. This is technical access enforcement, not proof of marketplace authorization. No automatic provider retries or hold bypass are intended.

**Separate notification preparation from external delivery.** The outbox uses a fenced preparation claim, then an atomic transition to sending that rechecks eligibility and reserves a daily quota slot. Market digests are re-rendered from current eligible opportunities before delivery and require current redistribution permission. Preparation does not consume a send attempt. Explicit rate-limit rejection can retry within a bounded attempt limit; ambiguous external delivery becomes UNKNOWN rather than being automatically replayed. Exactly-once external delivery is not guaranteed.

## Failure handling

- **Denied access or unavailable provider:** fail closed on missing policy or reservation failure; retain saved observations and explicit diagnostics. Access holds require review, not automatic clearance.
- **Stale or conflicting evidence:** reject outdated manual evidence and exclude stale matching rules, mismatched queries and expired observations from eligible market comparisons.
- **Uncertain quote quality:** keep review-only candidates visible with reasons, but exclude them from newly prepared eligible market notifications.
- **Interrupted scan:** retain the last saved checkpoint and committed history; database failure stops the page before checkpoint advancement. The shared in-process gate serializes conflicting scan and market work.
- **Interrupted delivery:** release stale preparation claims for retry, but mark interrupted sends UNKNOWN because delivery may already have occurred. Completion requires the current claim token and attempt; in-flight sends cannot be recalled.

## Evidence and validation

The private source review on 9 December 2026 confirmed regression coverage for normalization and variant distinctions, stale matching-rule exclusion, atomic provider reservations, persistent holds, history rollback, concurrent alert budgets, notification claim fencing and permission revocation before sending.

The reviewed master revision's CI on 29 November 2026 UTC passed both backend and frontend jobs. Java 21 Maven verification reported 114 backend tests passed, including 18 PostgreSQL 17 integration tests, with zero failures, errors or skips. The workflow explicitly checks the integration test report so an absent or skipped database suite fails the gate. All 10 frontend tests passed and the production build succeeded. Coverage reports are generated, but no coverage threshold is enforced.

Tests use synthetic fixtures and a disposable database; they do not establish live marketplace compatibility, match precision on a labeled real-world catalog, actual savings or bot delivery reliability. Private repository links, source and logs are omitted; these are dated source-review results, not independently reproducible public evidence.

## Boundaries

DealHunter is a local-first prototype for private use without built-in user authentication. Its observations and scores are not verified market prices, seller verification or guaranteed savings. Owner-supplied captures dated 13 December 2026 show the privately hosted initial-installation interface, with live providers disabled and no observed products displayed. Current availability, access-control configuration and live-provider functionality were not independently verified; no public demo is offered. Historical data is observed rather than reconstructed; missing values are not invented. Access policies record retention and commercial/redistribution conditions, but downstream enforcement remains incomplete outside the specific guarded market-digest flow. Public deployment would require authentication, stronger data-governance controls and a separate authorization review. Scan coordination is single-instance; database and file checkpoints do not share a distributed transaction. No measured throughput, availability or production-scale guarantee is made.
