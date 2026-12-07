---
title: "CoinScope"
category: "Private product"
summary: "Crypto market intelligence for Iranian exchanges, with normalized quotes, depth-aware arbitrage estimates and market analytics."
status: "Beta"
technologies: ["Java 21","WebFlux","React","PostgreSQL"]
order: 1
---

## Problem

Compare fragmented exchange observations using consistent quote currencies and realistic execution assumptions.

## Engineering approach

- Normalize prices across six Iranian exchanges.
- Estimate depth-aware execution using order-book observations, fees and slippage.
- Track market history, indices and opportunity quality.
- Separate provider health and data freshness from opportunity estimates.

## Boundaries

This is a private product with a beta release. Estimated opportunities are not guaranteed executable trades. Account and notification capabilities have separate pilot and public availability boundaries. Source code is not public.
