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

Create a maintainable market-data foundation before adding scoring and analytics.

## Engineering approach

- Manual hourly CoinEx candle ingestion, validation and idempotent storage.
- REST retrieval of stored candles, OpenAPI documentation and Flyway migrations.
- Maven multi-module build and Docker Compose development environment.

## Key design decisions

**Data integrity before analytics.** The ingestion flow validates market identifiers, timestamps and candle invariants before writing. Conflicting observations are rejected rather than silently accepted.

**Small, explicit scope.** The multi-module backend separates the market-data foundation from future intelligence features. Manual ingestion is intentionally the current scope; automatic collection and ranking are not presented as completed.

## Evidence and validation

The [repository README](https://github.com/rahimhashemi/open-source-crypto-intelligence-engine) documents the ingestion and retrieval APIs, local Docker setup and database migrations.

## Boundaries

An early-stage backend. Scoring, ranking, automatic ingestion and historical pagination are not implemented yet.
