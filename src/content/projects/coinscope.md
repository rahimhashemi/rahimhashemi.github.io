---
domain: "market-data"
title: "CoinScope"
category: "Private product"
summary: "Crypto market intelligence for Iranian exchanges, with normalized quotes, depth-aware arbitrage estimates and market analytics."
status: "Beta"
technologies: ["Java 21","WebFlux","React","PostgreSQL"]
order: 1
focus: "Market data & financial analytics"
flow: ["Exchange observations","Normalize quotes & depth","Evaluate & rank","Cached market views"]
highlight: "Depth-aware estimates, freshness and route-quality checks."
demo: "https://coinscope.arzmind.ir"
gallery:
  - file: market-overview.webp
    kind: screenshot
    title: "Market overview"
    alt: "Market indices and reference prices"
    caption: "Market indices and reference prices. Actual interface at capture time, not live data."
    width: 1486
    height: 772
  - file: trade-comparison.webp
    kind: screenshot
    title: "Trade comparison"
    alt: "Budget-based exchange comparison and estimated prices"
    caption: "Budget-based exchange comparison and estimated prices. Actual interface at capture time, not live data."
    width: 1486
    height: 772
  - file: market-analytics.webp
    kind: screenshot
    title: "Market analytics"
    alt: "Historical market charts and exchange filters"
    caption: "Historical market charts and exchange filters. Actual interface at capture time, not live data."
    width: 1486
    height: 772
  - file: opportunity-radar.webp
    kind: screenshot
    title: "Opportunity radar"
    alt: "Radar showing no qualifying signals at capture time"
    caption: "Radar showing no qualifying signals at capture time. Actual interface at capture time, not live data."
    width: 1486
    height: 772
---

## Problem

Iranian crypto exchanges expose different symbols, quote units, volume definitions, timestamps and order-book coverage. A useful comparison must normalize those differences, reject unusable observations and distinguish an estimated opportunity from a trade that can actually be executed.

## Architecture and responsibilities

CoinScope is a Java 21 / Spring Boot 4 backend using WebFlux and Reactor, with a React 19 dashboard and PostgreSQL 17 for optional persistent features. The market module uses lightweight ports and adapters rather than coupling application services to exchange-specific JSON.

- **Exchange adapters:** map six Iranian exchanges into a shared domain model. Ticker, market discovery and order-book capabilities have separate contracts; not every exchange has the same depth coverage.
- **Reactive application services:** resolve supported pairs, compose observations, apply usability rules and calculate comparisons and execution estimates.
- **Scheduled scanner and read model:** evaluate bounded market and budget combinations, then publish completed in-memory snapshots for the opportunity radar.
- **Persistence and notifications:** optional R2DBC-based history and alert workflows, versioned schema migrations and a durable notification outbox. The public radar does not require a database query on each read.

## Engineering approach

The normalization boundary maps rial and toman values into consistent quote units, preserves the distinction between base-asset and quote-asset volume, and uses decimal arithmetic for monetary calculations. Unsupported or unknown values remain absent rather than being fabricated.

The comparison derives its summary and top-of-book opportunity from the same filtered market snapshot. Depth-aware execution is a separate estimate: it orders valid asks and bids, consumes multiple price levels, requires a complete modeled fill on both sides, and accounts for estimated trading fees, volume-weighted average price (VWAP) and slippage. Verified transfer-route information and known withdrawal costs are distinguished from indicative routes. The model never places orders or moves funds.

## Key design decisions

**Bound upstream work before optimizing read latency.** Cached discovery restricts pair-specific calls to exchanges known to support the requested pair. Short-lived ticker entries share overlapping requests for the same exchange and pair. The scanner uses bounded concurrency and predefined budgets, reusing a market's order books across those budgets. The radar reads a completed snapshot without starting a scan; interactive comparison may still call providers on a cache miss. This reduces repeated work at the cost of bounded coverage and snapshot age.

**Separate transport success from data usability.** Provider-specific timeouts, limited transient retries and a ticker circuit breaker isolate upstream failures. Empty, invalid or stale observations are not counted as healthy ticker results. Source timestamps and receive timestamps have different meanings. Where trade and order-book observations are independent, their freshness is checked separately: a fresh book does not make an old trade fresh, and a fresh trade does not preserve an expired book. If the exchange supplies no source timestamp, receive-time recency cannot establish source freshness.

**Model execution, not just price differences.** A positive best-bid/best-ask spread is not a full-size execution estimate. The depth model rejects insufficient liquidity instead of assuming the entire budget can trade at the best price. Fees and transfer-route quality influence estimated returns; a verified route is not a guarantee of transfer availability or execution. Radar quality is a heuristic, not a probability of profit.

**Keep history and notification state durable.** History uses idempotent time-bucketed writes; sampled candles describe collected last-price observations, not the complete trade stream. Alert evaluation distinguishes a missing observation from a recovered condition. Events and outbox records are persisted together, and database claims, fenced completion and bounded retries support recovery. This improves consistency across worker failures without claiming exactly-once external delivery.

## Failure handling

- **Slow or unavailable exchange:** isolate its failed ticker request and retain usable results from other providers. A partial response is not full market coverage.
- **Stale or incomplete data:** remove unusable observations or independently stale components; do not substitute a book price for an expired last trade.
- **Scanner warmup or expired snapshot:** distinguish warming up, stale and observed-empty results. An empty bounded scan does not establish that no opportunities exist.
- **Insufficient order-book depth:** omit a full-fill estimate rather than extrapolating nonexistent liquidity.
- **Notification or worker failure:** recover eligible pending work using durable state and bounded attempts. A crash after external acceptance can still cause duplicate delivery; a terminal failure is not automatically replayed.

## Evidence and validation

The private source review on 9 December 2026 confirmed automated coverage for provider isolation, unsupported-pair rejection, cache reuse, independent trade/book freshness, normalized captured ticker contracts and shared-snapshot comparisons. PostgreSQL integration tests exercise alert dispatch consistency and claim fencing.

The reviewed source revision passed its required CI, including Java 21 backend tests, frontend lint/build, backup and isolated restore checks. The main backend test run had 239 tests reported, with 229 passing, 10 skipped and no failures or errors. Separate integration and operational checks also passed. Private source links and internal logs are intentionally omitted; this is a dated source-level summary, not independently reproducible public evidence.

## Boundaries

CoinScope is a private product at beta maturity. The documented public beta is linked above, but its currently deployed revision, live provider health and current availability were not independently verified. Personal alert management and account-related pilots are not publicly available product capabilities. The market cache and scanner are single-instance in-memory designs, not a distributed market-data platform. Sampled history can contain gaps; estimated fees, transfer delays, user restrictions and changing liquidity limit execution accuracy. No production latency, uptime, profit, security certification or live payment claim is made.
