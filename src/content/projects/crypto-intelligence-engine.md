---
domain: "market-data"
title: "Crypto Intelligence Engine"
category: "Public repository"
summary: "Java backend foundation for collecting, validating and storing cryptocurrency market data."
status: "Early-stage"
technologies: ["Java 21","Spring Boot","PostgreSQL","Flyway"]
order: 6
repository: "https://github.com/rahimhashemi/open-source-crypto-intelligence-engine"
focus: "Market data ingestion & persistence"
flow: ["CoinEx hourly candles","Validate & normalize","Idempotent persistence","REST retrieval"]
highlight: "Validate the full response before persisting market observations."
---

## Problem

Build a trustworthy foundation for cryptocurrency market observations before adding analytics. Exchange responses can contain unfinished candles, conflicting duplicates, invalid timestamps or decimals that cannot be represented in storage. Repeated and concurrent ingestion must not silently overwrite historical data.

## Architecture and responsibilities

The [Maven parent](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/pom.xml) defines three Java 21 modules on Spring Boot 3.5.7:

- **core:** the [Candle domain](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/core/src/main/java/com/rahim/core/candle/Candle.java) and [CandleSource contract](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/core/src/main/java/com/rahim/core/candle/CandleSource.java), without runtime Spring or persistence dependencies.
- **ingest:** a [CoinEx HTTP adapter](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/ingest/src/main/java/com/rahim/ingest/coinex/CoinExCandleSource.java) that parses provider responses into domain values.
- **api:** [REST endpoints](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/java/com/rahim/rest/CandleController.java), [ingestion orchestration](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/java/com/rahim/candle/CandleService.java), [JDBC persistence](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/java/com/rahim/candle/CandleStore.java), Flyway and application wiring. This is the only deployable Spring Boot module.

The current implementation uses Spring MVC, synchronous Java HttpClient and JdbcTemplate, not a reactive pipeline. The source interface isolates fetching from orchestration, but the service still handles CoinEx-specific errors and the store hardcodes the exchange and period. Additional exchanges and periods require implementation changes, not just configuration.

## Engineering approach

The manual sync endpoint accepts a normalized market identifier, only the one-hour period and a limit of 1–1000. The adapter checks HTTP and business status, response shape and size, market identity, positive integral millisecond timestamps and decimal strings. The domain uses BigDecimal and validates positive OHLC prices, nonnegative volume, high/low bounds and NUMERIC(38,18) capacity (20 integer digits and 18 fractional digits).

The service captures a UTC cutoff before fetching. It rejects future or misaligned timestamps, skips unfinished hourly candles and deduplicates closed candles by opening time. Conflicting closed duplicates in the same response fail the request; numerically equal values with different decimal scales are equivalent. Unfinished candles are skipped before duplicate comparison. All accepted data is validated before any database write.

The sync result distinguishes fetched rows, distinct closed candles, inserted rows, already-stored rows and skipped open rows. The read endpoint queries PostgreSQL only, selecting the latest bounded window and returning it in ascending time order. It does not call the exchange.

## Key design decisions

**Keep data integrity in the domain and database.** [Flyway V1](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/resources/db/migration/V1__init.sql) creates candle and score-snapshot tables. [Flyway V2](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/resources/db/migration/V2__coinex_candle_integrity.sql) attributes existing candles to CoinEx, adds exchange-aware uniqueness and OHLC/volume constraints, rejects numeric NaN and removes the redundant original candle index. Invalid existing records can block migration; the schema does not silently repair them. The score table is groundwork, not an implemented scoring feature.

**Separate network access from the write transaction.** Fetching and validation finish before the transactional store is called. Closed candles are inserted in chronological order to give concurrent writers a consistent lock order. PostgreSQL uniqueness on exchange, market, period and opening time plus ON CONFLICT DO NOTHING makes repeated and concurrent insertion idempotent by key. A database error rolls back the batch. Existing closed candles are immutable: even a later provider correction for an existing key is ignored, not reconciled.

**Prefer a small explicit contract over premature abstraction.** The current implementation is a single-provider hourly ingestion slice. It avoids introducing a scheduler, queue, scoring engine or reactive infrastructure before those requirements are implemented. The trade-off is synchronous request processing and no automated historical coverage.

## Failure handling

The [REST error handler](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/java/com/rahim/rest/CandleErrorHandler.java) maps invalid input to 400, upstream HTTP/business or validation errors to 502 and upstream timeouts to 504. The [HTTP configuration](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/java/com/rahim/candle/CandleConfiguration.java) uses a bounded configurable timeout (5 seconds by default, positive and at most 30 seconds) and disables redirects. No automatic retries are implemented.

An invalid later candle cannot leave an earlier valid candle partially persisted. Empty successful responses insert nothing. Repeated syncs preserve existing rows; concurrent syncs rely on the database constraint rather than an application-level duplicate check alone. The read path returns an empty list when no observations exist.

## Evidence and validation

The reviewed source revision is `94ddb372d900`. The [domain tests](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/core/src/test/java/com/rahim/core/candle/CandleTest.java) cover exact decimals, zero volume and invalid values. The [adapter tests](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/ingest/src/test/java/com/rahim/ingest/coinex/CoinExCandleSourceTest.java) cover HTTP errors, timeouts and invalid input. The [API integration tests](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/test/java/com/rahim/candle/CandleFlowTest.java) use Testcontainers PostgreSQL 16.6, a local fake CoinEx server and a fixed clock; they exercise sync/read, repeat and concurrent ingestion, open candles, invalid responses, database constraints and transaction rollback.

- [14 October 2026 CI](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/actions/runs/38627115331/job/116068962524): all 11 tests passed (2 core, 2 ingest, 7 API integration), with zero failures, errors or skips. Executable archive verification, Docker Compose startup, HTTP/OpenAPI/Swagger and both Flyway migration checks passed.
- [6 December 2026 CI](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/actions/runs/47694421286/job/146224025712): the 4 core/ingest tests passed, but API integration initialization failed because the Docker client requested API 1.32 while the runner required at least 1.40. Compose and migration smoke steps were skipped. The latest reviewed CI failed; the historical green run is not a current green status. The [revision comparison](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/compare/9c8ab812ac40b482cf5f0c0377ee62d7cac94f9d...94ddb372d9000f044b0ac68b9b31b3eee8f1922d) shows only README changes between those revisions.

Reproduction instructions are in the [pinned README](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/README.md); the [CI workflow](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/.github/workflows/maven.yml) runs Maven verification before the container build. With JDK 21, Maven and a compatible Docker environment, run `mvn -B -ntp clean verify` from the repository root. Tests use local fixtures rather than live exchange availability. No new test execution or source-repository repair was performed for this case study.

## Boundaries

This is an early-stage local development backend, not a production analytics or trading product. Scoring, ranking, automatic ingestion, historical pagination, additional periods and additional exchanges are not implemented. There is no gap-repair or provider-correction workflow. The manual sync endpoint has no authentication or rate limiter; the [Compose configuration](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/docker-compose.yml) binds ports to loopback. The health endpoint reports HTTP availability, not ongoing database readiness. Live exchange compatibility, throughput, completeness of historical data and production reliability have not been independently verified. Fixing the Docker/Testcontainers compatibility issue and rerunning full CI is a prerequisite for a fresh validation claim.
