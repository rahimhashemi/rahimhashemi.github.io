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
---

## Problem

Reduce the time spent manually reviewing freelance listings and identify opportunities that match a personal skill profile.

## Engineering approach

- Collect listings through authorized discovery routes.
- Normalize project data and rank opportunities against a skill profile.
- Review provider diagnostics, opportunity scores and a shortlist in a Persian dashboard.

## Key design decisions

**Separate marketplace facts from personal decisions.** Listing metadata, skill-based ranking and the personal opportunity pipeline are distinct. A project can be shortlisted or archived without changing its external listing status.

**Explicit state and concurrency.** Pipeline updates use optimistic versions and atomic history recording. This adds persistence complexity but makes personal tracking auditable and avoids silent overwrites.

## Evidence and validation

The documented pipeline supports idempotent entry creation, stage changes, follow-up dates and paginated history. Stale updates are rejected. The tool does not automatically submit proposals, and discovery remains subject to source authorization.

## Boundaries

A private personal tool. Live discovery requires explicit activation and recorded permission. Scores support review rather than guaranteeing a successful proposal.
