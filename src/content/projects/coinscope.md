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
---

## Problem

Compare fragmented exchange observations using consistent quote currencies and realistic execution assumptions.

## Engineering approach

- Normalize prices across six Iranian exchanges.
- Estimate depth-aware execution using order-book observations, fees and slippage.
- Track market history, indices and opportunity quality.
- Separate provider health and data freshness from opportunity estimates.

## Key design decisions

**Cached reads rather than provider calls per request.** The opportunity radar serves a bounded, completed scanner snapshot. This separates public read latency from upstream exchange latency. The trade-off is that snapshots can become stale, so warmup, stale and observed-empty states are distinguished.

**Execution assumptions are explicit.** Order-book depth, estimated fees, slippage and transfer-route quality influence ranking. Indicative routes are not presented as verified execution.

## Evidence and validation

The documented radar distinguishes observed market data from estimated opportunities and uses freshness gates. The release documentation separates source-level features and CI evidence from live deployment checks. The public beta is linked above; its current deployed revision and provider health are not asserted here.

## Boundaries

This is a private product with a beta release. Estimated opportunities are not guaranteed executable trades. Account and notification capabilities have separate pilot and public availability boundaries. Source code is not public.
