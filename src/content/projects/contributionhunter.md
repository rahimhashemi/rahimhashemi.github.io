---
domain: "discovery"
title: "Contribution Hunter"
category: "Private product"
summary: "A personal dashboard that turns GitHub issues, pull requests and review activity into a queue with explicit next actions."
status: "In use"
technologies: ["Java 21", "Spring Boot", "React", "TypeScript", "PostgreSQL"]
order: 7
focus: "Open-source contribution workflows"
flow: ["Manual GitHub read", "Evaluate activity", "Persist progress", "Present next actions"]
highlight: "Separate discovery and follow-up, with resumable refresh after API rate limits."
---

## Problem

GitHub activity is spread across issues, pull requests and review threads. Before starting work, I needed to see whether someone had already taken an issue. After contributing, I needed to know whether to read a reply, address a review or wait for a maintainer.

## Architecture and responsibilities

I built a single-user modular monolith with Spring Boot MVC, a React and TypeScript interface, and PostgreSQL. The frontend calls typed HTTP endpoints. Application services coordinate GitHub reads through adapters and apply policies for screening opportunities and choosing the next action. JDBC repositories persist review progress and local follow-ups, with Flyway managing schema changes.

## Key design decisions

- **Separate discovery from follow-up.** One manual action searches a set of ten repositories for opportunities. Another manually refreshes open contributions. The action center surfaces the latest discussion, assignee, linked work and suggested next step when evidence is available.
- **Keep GitHub read-only.** Notes and drafts stay in the application. Posting comments, changing assignments and opening pull requests happen on GitHub through the user's own workflow.
- **Preserve uncertainty.** A verified lack of an assignee is distinct from missing data. A failed refresh leaves the previous successful snapshot available with its own timestamp.

## Failure handling

When the GitHub API quota interrupts a contribution refresh, the application persists the rate-limited item and remaining links. Once the known reset time has passed, the user can explicitly resume the pending checks, even after an application restart. The UI can distinguish a failed attempt from the last successful check.

## Evidence and boundaries

Bucket4j issue #642 is a concrete example of why an issue and its implementation PRs need separate states. The discussion led to two merged contributions I authored: #651 for off-heap storage and #655 for memory-mapped storage. The merged PRs show the upstream outcome. They provide no measurement of dashboard adoption or time saved. The application source and its CI are private.

- [Bucket4j issue #642](https://github.com/bucket4j/bucket4j/issues/642)
- [Merged off-heap storage PR #651](https://github.com/bucket4j/bucket4j/pull/651)
- [Merged memory-mapped storage PR #655](https://github.com/bucket4j/bucket4j/pull/655)
