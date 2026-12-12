---
domain: "discovery"
title: "FreelanceHunter"
category: "Private product"
summary: "Freelance project discovery, skill matching and personalized opportunity scoring for the Iranian market."
status: "Personal tool"
technologies: ["Java 21","WebFlux","React","PostgreSQL"]
order: 4
focus: "Discovery & opportunity prioritization"
flow: ["Authorized listings","Normalize project data","Skill-based ranking","Personal shortlist"]
highlight: "Versioned opportunity tracking with atomic history updates."
gallery:
  - file: opportunity-radar.webp
    kind: screenshot
    title: "Opportunity radar"
    alt: "Rule-based project scoring and evidence coverage"
    caption: "Rule-based project scoring and evidence coverage. Actual interface at capture time, not live data."
    width: 1486
    height: 732
  - file: skill-profile.webp
    kind: screenshot
    title: "Skill profile"
    alt: "Cropped skill profile summary"
    caption: "Cropped skill profile summary. Actual interface at capture time, not live data."
    width: 1486
    height: 362
  - file: source-management.webp
    kind: screenshot
    title: "Source management"
    alt: "Source configuration and scan status"
    caption: "Source configuration and scan status. Actual interface at capture time, not live data."
    width: 1486
    height: 732
---

## Problem

Freelance listings arrive from different marketplaces with inconsistent identifiers, Persian and English terminology, incomplete budgets and uncertain publication or availability information. The goal is to reduce manual review without mistaking incomplete data, keyword matches or a high score for a verified opportunity.

## Architecture and responsibilities

FreelanceHunter is a single-user modular monolith built with Java 21, Spring Boot WebFlux, PostgreSQL, R2DBC and Liquibase. A React/TypeScript dashboard provides Persian-first discovery, assessment and personal tracking.

- **Collection and normalization:** manual import and explicitly authorized source adapters share validation, normalized project identity and bounded scan controls.
- **Project persistence:** store observations and revisions, preserve existing evidence during partial collection, and support separately reviewed enrichment and availability.
- **Assessment:** evaluate current project data against a saved, versioned skill profile using a deterministic rule-based model.
- **Personal workflow:** keep shortlist stages, notes, follow-up dates and history separate from marketplace facts and ranking.
- **Delivery:** private deployment tooling builds and tests container images, checks an offline release archive and supports reviewed upgrades and backups.

## Engineering approach

The collection boundary supports manual input and configured JSON, RSS, public HTML or email discovery. Each marketplace has one configured collection method at a time. Live access requires explicit authorization and activation; a default public URL does not grant permission. Collection is bounded and conservative, with shared scan locks, cooldowns, source diagnostics and respect for access restrictions. Blocking mailbox I/O is isolated from reactive processing.

The server-controlled catalog contains 405 canonical skills, grouped by technology family, with curated Persian and English aliases. Existing profile codes remain valid; general proficiency does not automatically imply a specific skill. Explicit tags take precedence over free-text matching. Specific overlapping technology names and ambiguous terms receive conservative treatment to reduce false matches.

The rule-v4 model assigns relative weights of 45% to technical skills, 25% to activity, 15% to budget, 10% to domain and 5% to publication freshness. It normalizes over known components, discounts unrecognized explicit skill evidence and applies suitability caps. Evidence coverage is reported separately from the score. Non-software work and ambiguous technical mentions cannot become high-fit recommendations solely through keywords or budget.

## Key design decisions

**Prefer bounded, authorized discovery over broad crawling.** One configured collection method per source, persisted activation and shared scan guards constrain upstream work. Partial listing observations use insert-only protection; missing values are not guessed. Reviewed detail enrichment preserves existing known fields unless an explicitly reviewed replacement is allowed. Optional automated enrichment prepares revision-bound previews, not automatic project updates. This limits coverage and may require manual review, but protects data quality and source boundaries.

**Keep identity and revisions consistent.** The source and external project identifier define a stable identity; a conflicting URL identity is rejected. PostgreSQL atomic upserts and revision snapshots prevent duplicate revisions for identical observations. Transaction-scoped source locking serializes potentially conflicting imports. The trade-off is reduced within-source write concurrency; it is appropriate for the intended single-user workload, not a measured high-throughput architecture. Similar projects across marketplaces are not automatically merged.

**Make recommendations explainable and bounded.** Scores are calculated on read with the current profile rather than materialized as permanent rankings. Each request evaluates a bounded window of up to 1,000 observations; filters and summaries operate before page slicing, and a cursor exposes older windows. CPU-heavy scoring is separated from the reactive database/event-loop thread. This keeps scoring current and limits per-request work, but rankings may shift with imports or profile edits and are not a global frozen ranking.

**Separate availability, fit and personal decisions.** A missing listing does not prove closure. Reviewed status and precise proposal deadlines are independent of skill score and personal pipeline stage. The pipeline uses optimistic versions and atomic history recording; stale edits are rejected. A separate feedback workflow records human-reviewed predictions by model/profile scope without automatically changing weights. Precision, recall and F1 describe reviewed labels, not independently validated prediction accuracy.

## Failure handling

- **Denied access or unexpected source layout:** stop or defer collection according to source policy; record diagnostics rather than treating an unrecognized page as a successful empty scan.
- **Partial or ambiguous observations:** retain unknown values and preserve previously collected evidence during partial imports; reviewed enrichment requires current project revisions.
- **Concurrent imports:** serialize conflicting source writes and retain consistent project revisions. A conflicting identity is not silently merged.
- **Stale personal edits:** reject stale pipeline or reviewed availability versions instead of overwriting newer decisions.
- **Incomplete scoring evidence:** distinguish missing evidence from poor fit; keep weaker or uncertain results accessible for review rather than silently promoting them into the recommended band.

## Evidence and validation

The private source review on 9 December 2026 confirmed automated coverage for the canonical skill catalog, Persian/English matching, conservative recommendation gates, bounded candidate windows, filtering before pagination, concurrent imports, revision-bound enrichment and atomic personal history.

The reviewed CI passed all required jobs. Backend verification reported 135 tests: 134 passed, one skipped, no failures or errors; 23 PostgreSQL collector integration tests passed. Frontend tests reported 17 passed and the build succeeded. Deployment smoke checks, offline release archive verification and publication of tested container images also succeeded.

The skipped test is the separately configured real-provider fixture suite. Ordinary CI uses synthetic parser fixtures and does not establish live marketplace compatibility. Private repository links and logs are omitted; these are dated source-level results, not independently reproducible public evidence.

## Boundaries

This is a private personal tool, not a public multi-tenant service. Source authorization, live extraction accuracy, current deployment and real-listing recommendation quality require separate verification. The model is rule-based, not machine learning or semantic AI inference. Scores and evidence coverage are not win probabilities, profitability estimates or guarantees of availability. The tool does not automatically submit proposals. Public deployment would require authentication and user isolation; no production scale or availability claim is made.
