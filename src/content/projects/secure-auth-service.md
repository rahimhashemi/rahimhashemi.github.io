---
title: "Secure Auth Service"
category: "Public repository"
summary: "Authentication backend with JWTs, refresh token rotation, revocable sessions, TOTP MFA and Redis rate limiting."
status: "Portfolio project"
technologies: ["Java 17","Spring Security","PostgreSQL","Redis"]
order: 2
repository: "https://github.com/rahimhashemi/secure-auth-service"
---

## Problem

Build a security-focused authentication service that makes session lifecycle and failure handling explicit.

## Engineering approach

- Short-lived access JWTs and opaque refresh tokens with rotation and reuse detection.
- Revocable sessions, email verification, password recovery and audit logging.
- TOTP enrollment, challenge-based MFA and one-time recovery codes.
- Redis-backed rate limiting and integration tests.

## Boundaries

A portfolio implementation, not a production-ready identity provider. The repository documents the API contracts, security design and remaining limitations.
