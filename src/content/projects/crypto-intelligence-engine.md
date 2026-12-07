---
title: "Crypto Intelligence Engine"
category: "Public repository"
summary: "Java backend foundation for collecting, validating and storing cryptocurrency market data."
status: "Early-stage"
technologies: ["Java 21","Spring Boot","PostgreSQL","Flyway"]
order: 6
repository: "https://github.com/rahimhashemi/open-source-crypto-intelligence-engine"
---

## Problem

Create a maintainable market-data foundation before adding scoring and analytics.

## Engineering approach

- Manual hourly CoinEx candle ingestion, validation and idempotent storage.
- REST retrieval of stored candles, OpenAPI documentation and Flyway migrations.
- Maven multi-module build and Docker Compose development environment.

## Boundaries

An early-stage backend. Scoring, ranking, automatic ingestion and historical pagination are not implemented yet.
