---
domain: "security"
title: "Secure Auth Service"
category: "Public repository"
summary: "Authentication backend with JWTs, refresh token rotation, revocable sessions, TOTP MFA and Redis rate limiting."
status: "Portfolio project"
technologies: ["Java 17","Spring Security","PostgreSQL","Redis"]
order: 2
repository: "https://github.com/rahimhashemi/secure-auth-service"
focus: "Authentication & session security"
flow: ["Password verification","MFA challenge if enabled","Verify factor","Issue revocable session"]
highlight: "Password-only login never issues tokens for MFA-enabled accounts."
---

## Problem

Build a security-focused authentication service that makes session lifecycle and failure handling explicit.

## Engineering approach

- Short-lived access JWTs and opaque refresh tokens with rotation and reuse detection.
- Revocable sessions, email verification, password recovery and audit logging.
- TOTP enrollment, challenge-based MFA and one-time recovery codes.
- Redis-backed rate limiting and integration tests.

## Key design decisions

**Session revocation and token rotation.** Short-lived access tokens are paired with opaque refresh tokens; rotation and reuse detection address refresh-token replay. This introduces server-side session state but supports revocation.

**MFA is a separate authentication stage.** A valid password produces only a short-lived challenge for MFA-enabled accounts. Successful second-factor verification consumes the challenge before issuing tokens.

## Evidence and validation

The public [MFA design](https://github.com/rahimhashemi/secure-auth-service/blob/master/docs/totp-mfa.md) documents replay prevention, one-time recovery codes and session invalidation. The repository includes integration tests and a Java 17/21 CI matrix. See the [CI history](https://github.com/rahimhashemi/secure-auth-service/actions) for actual run results.

## Boundaries

A portfolio implementation, not a production-ready identity provider. The repository documents the API contracts, security design and remaining limitations.
