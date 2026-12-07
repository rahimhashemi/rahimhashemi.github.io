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
---

## Problem

Screen potential deals without assuming a discount label represents a genuinely competitive market price.

## Engineering approach

- Persian product matching and historical price observations.
- Resumable scans, saved searches and opportunity screening.
- Authorized provider access, anomaly review and notifications.
- Persian RTL dashboard and spreadsheet reports.

## Key design decisions

**Separate product matching from deal scoring.** Normalization and identity rules establish what can reasonably be compared before screening prices. This favors explainable comparisons over treating every observed discount as a deal.

**Resumable processing and evidence retention.** Scan orchestration, historical observations and monitoring are separate responsibilities. This supports repeatable review and recovery without requiring continuous provider access.

## Evidence and validation

The documented architecture separates provider adapters, matching, scoring, scan orchestration, history, monitoring and export. These are feature boundaries, not a claim of fully enforced independent modules. The prototype supports offline review of saved observations and spreadsheet reports.

## Boundaries

Local-first prototype. Observations do not establish verified market prices or guaranteed savings. Live providers require an authorized access policy. Source code is private.
