---
title: "Market data freshness: why HTTP 200 is not enough"
summary: "Separate provider availability from observation quality, and design cached financial comparisons that do not mistake stale or incomplete data for an opportunity."
publishedOn: "2026-12-10"
tags: ["Java", "WebFlux", "Market data", "Reliability"]
---

## A successful request can contain unusable data

A market-data endpoint can return HTTP 200 with an empty order book, a stale trade, an unsupported symbol or a malformed price. Treating every successful transport response as a healthy observation hides the actual quality of the data.

Separate the transport outcome from the domain outcome. A provider adapter should normalize symbols and units, preserve timestamp semantics and reject invalid observations. A comparison service should decide whether each observation is usable for its specific purpose. A ticker that is useful for display may not be sufficient for a depth-aware execution estimate.

## Distinguish source time from receive time

Source time describes when the provider says the observation occurred. Receive time describes when our system obtained it. They are not interchangeable. If a provider omits source time, a recent receive time does not establish that the underlying trade is recent.

Trade and order-book observations may also have independent timestamps. Consider an illustrative policy with a 30-second trade freshness limit and a 10-second book freshness limit. A trade observed 45 seconds ago is stale even if the book arrived two seconds ago. Conversely, a new trade does not make an expired book usable. These numbers are examples, not measured production thresholds.

Represent missing source time as unknown, and define an explicit policy for accepting or rejecting that uncertainty. Avoid substituting a book price for an expired last trade without changing the meaning of the field.

## Bound work before optimizing latency

In a reactive service, nonblocking I/O does not make upstream capacity unlimited. Unbounded fan-out can exhaust connections, amplify provider failures and delay otherwise healthy results.

Use provider-specific timeouts, bounded concurrency and limited retries for transient failures. Reuse overlapping observations when the cache key and freshness policy match. A scheduled scanner can publish a completed snapshot for fast reads; an interactive comparison may still need a provider call on a cache miss. Cache age, scan coverage and provider availability are distinct facts.

For a partial scan, return the usable observations together with coverage and failure information. An observed-empty result is different from a scan that has not completed or a snapshot that has expired. Do not present missing data as evidence that the market has no opportunities.

## A spread is not an executable trade

Suppose an illustrative order book has one unit available at 100 and two units at 102. Buying three units costs 304 before fees, not 300. The volume-weighted average price is approximately 101.33. If only two units are available, a full three-unit estimate should be rejected rather than extrapolated.

A meaningful estimate must consider both sides of the modeled fill, fees, quote units and known transfer costs. Route availability and changing liquidity remain uncertain. A positive estimate is not a guarantee of profit or execution.

## What to test

- HTTP success with empty, invalid or unsupported data: distinguish it from a usable observation.
- Fresh trade with stale book, and stale trade with fresh book: preserve independent freshness decisions.
- Missing source timestamp: apply the documented unknown-time policy.
- One failed provider among healthy providers: return partial coverage without inventing missing prices.
- Insufficient depth: reject a full-fill estimate; verify decimal arithmetic and fee assumptions.
- Scanner warmup and expired snapshot: distinguish them from an observed-empty result.

The [CoinScope case study](/projects/coinscope/) describes these design choices in a private WebFlux product, including normalized observations, bounded scans and depth-aware estimates. The article uses illustrative values and public architecture summaries, not private provider payloads, production performance measurements or investment recommendations.
