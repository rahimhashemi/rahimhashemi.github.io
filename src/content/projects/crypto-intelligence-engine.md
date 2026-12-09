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

Build a trustworthy market-data foundation before introducing analytics. Exchange responses may contain invalid prices, incomplete candles, inconsistent duplicates or unexpected timestamps. Repeated ingestion must not silently overwrite historical observations.

## Architecture and responsibilities

The Java 21 Maven build separates three modules:

- **core:** framework-independent candle domain and source contract.
- **ingest:** CoinEx HTTP adapter, response parsing and provider error translation.
- **api:** Spring MVC REST endpoints, orchestration, JDBC persistence, Flyway migrations and application wiring.

Only the API module is deployable. The current pipeline is synchronous and blocking, using Java HttpClient and JdbcTemplate; it is not a reactive WebFlux pipeline. See the [module documentation](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/README.md).

## Engineering approach

Manual sync accepts a normalized market identifier, hourly period and a limit of 1–1000. The [CoinEx adapter](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/ingest/src/main/java/com/rahim/ingest/coinex/CoinExCandleSource.java) validates HTTP status, business response code, array size, market identity, millisecond timestamps and decimal strings. The [candle domain](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/core/src/main/java/com/rahim/core/candle/Candle.java) enforces positive OHLC prices, nonnegative volume, consistent high/low bounds and NUMERIC(38,18) capacity.

The [service](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/java/com/rahim/candle/CandleService.java) captures a cutoff before fetching, rejects future or misaligned timestamps, skips unfinished candles and deduplicates closed candles by opening time. Conflicting closed duplicates reject the request before persistence. Open candles are skipped before duplicate comparison.

## Key design decisions

**Validate before opening the write transaction.** Network access and response validation occur outside the database transaction. The [JDBC store](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/java/com/rahim/candle/CandleStore.java) writes closed candles in chronological order in one transaction, giving concurrent writers a consistent lock order. PostgreSQL uniqueness on exchange, market, period and opening time with ON CONFLICT DO NOTHING makes repeated writes idempotent. Existing values win even if the provider later corrects history; conflicting values across separate requests are not detected.

**Enforce integrity in the database as well as the domain.** The [V2 migration](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/main/resources/db/migration/V2__coinex_candle_integrity.sql) attributes existing records to CoinEx, adds exchange-aware uniqueness and OHLCV constraints, and rejects invalid existing data rather than silently repairing it. The read endpoint queries stored candles only, returning the latest requested window in ascending time order.

**Keep extension points honest.** A source interface separates domain from HTTP implementation, but persistence and orchestration currently assume CoinEx and hourly candles. Additional exchanges require implementation changes, not merely configuration.

## Failure handling

Invalid parameters return 400, invalid upstream responses and upstream errors return 502, and upstream timeouts return 504. There are no automatic retries. Invalid closed-candle batches are rejected before writes; database write failures roll back the transaction. An empty successful response inserts nothing. The sync summary distinguishes fetched, closed, inserted, already stored and skipped open candles.

## Evidence and validation

The [domain tests](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/core/src/test/java/com/rahim/core/candle/CandleTest.java), [adapter tests](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/ingest/src/test/java/com/rahim/ingest/coinex/CoinExCandleSourceTest.java) and [integration test suite](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/api/src/test/java/com/rahim/candle/CandleFlowTest.java) are public. The integration suite is designed around PostgreSQL Testcontainers and a local fake exchange, not live CoinEx.

The [6 December 2026 CI job](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/actions/runs/47694421286/job/146224025712) passed four unit tests (two core and two ingest), but failed during integration-test initialization because Testcontainers could not find a valid Docker environment. Full integration verification, executable archive checks and Compose smoke checks were not completed in that run. The [CI workflow](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine/blob/94ddb372d9000f044b0ac68b9b31b3eee8f1922d/.github/workflows/maven.yml) documents those intended gates. No independent rerun or live exchange verification was performed for this case study.

## Boundaries

Early-stage local development backend, not a finished analytics or trading product. Scoring, ranking, automatic ingestion, historical pagination and additional exchanges are not implemented. The sync endpoint lacks authentication and rate limiting; health checks HTTP availability only, not database readiness. No measured throughput, production availability or investment performance is claimed.
