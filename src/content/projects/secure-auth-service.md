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

Build an authentication backend in which session revocation, token rotation, concurrent requests and multi-factor authentication have explicit security invariants. A signed JWT alone cannot express whether its session was revoked after issuance.

## Architecture and responsibilities

The implementation is a package-oriented modular monolith using Java 17, Spring Boot 4.1.2, Spring MVC, Spring Security and Spring Data JPA. It is not a reactive WebFlux application. The HTTP filters handle rate limits and access-token validation; services coordinate authentication, session mutations and MFA; repositories persist authoritative state in PostgreSQL.

- **PostgreSQL:** users, session families, refresh-token hashes, MFA state, audit events and encrypted verification-mail outbox.
- **Redis:** shared atomic rate limits, not the authoritative session store.
- **Mail worker:** asynchronous delivery and retries for verification messages persisted with account creation.

See the [architecture and technology stack](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/README.md#architecture) and [session management](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/docs/session-management.md).

## Engineering approach

Password login checks the account and credentials, then rechecks the password hash under the user lock. Accounts with MFA enabled receive only a short-lived challenge. A successful second factor consumes the challenge and creates a session. Without MFA, successful password login creates a session directly.

Access JWTs contain the session family ID. Refresh tokens are opaque, randomly generated values stored as peppered hashes. Each successful refresh replaces the previous token while retaining the same session family. Protected requests validate both the JWT and the current database session.

## Key design decisions

**Stateful revocation instead of JWT-only authorization.** The [JWT filter](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/src/main/java/com/simpath/app/token/token/JwtAuthFilter.java) validates claims and delegates to the session store before authorizing a request. Revocation takes effect on subsequent requests after commit, rather than waiting for access-token expiry. The trade-off is an indexed database lookup on authenticated requests and a dependency on database availability. Already-authorized requests may finish.

**Serialize mutations at the user boundary.** The [refresh service](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/src/main/java/com/simpath/app/token/refresh/service/RefreshTokenService.java) locks the user before rotating a token or revoking a family. Expired token history is rejected before reuse detection; unexpired reuse revokes only the affected family. Typed exceptions do not roll back that revocation. This favors consistency across instances over maximum parallelism for the same user. A client must serialize refresh calls; a lost response followed by retry can revoke its session. There is deliberately no retry grace period.

**Separate password verification from MFA completion.** The [authentication service](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/src/main/java/com/simpath/app/auth/service/AuthService.java) and [MFA service](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/src/main/java/com/simpath/app/mfa/MfaService.java) implement a five-minute, single-use challenge bound to the password hash. Failed-factor counts persist, and a challenge is consumed after five incorrect factors. TOTP counters prevent replay; recovery codes are hashed and consumed once. Enrollment and other MFA lifecycle changes revoke existing sessions. Password reset does not disable MFA.

**Shared throttling with explicit availability costs.** The [rate-limit filter](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/src/main/java/com/simpath/app/security/RateLimitFilter.java) rejects exhausted IP budgets with HTTP 429 and fails closed on Redis errors. Account-wide failure budgets complement IP limits. Counting completed credential failures rather than reserving capacity before BCrypt avoids charging successful logins, but concurrent admissions can exceed the account threshold. This is not comprehensive abuse prevention.

## Failure handling

- **Session-store outage:** protected requests with a valid-looking token fail closed with HTTP 503 rather than trusting stale session state.
- **Refresh reuse or concurrent rotation:** reuse invalidates the affected family; other families remain separate. Refresh and revocation are serialized to prevent a revoked session from being resurrected.
- **Invalid or replayed MFA factor:** no tokens are issued; a consumed challenge or recovery code cannot be reused.
- **Mail delivery failure:** the encrypted transactional outbox separates account creation from SMTP delivery and supports retry. It does not guarantee delivery.

The [session policy](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/docs/session-policy.md), [MFA design](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/docs/totp-mfa.md) and [email verification design](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/docs/email-verification.md) document these behaviors and their trade-offs.

## Evidence and validation

Source and test links refer to the reviewed revision, not a moving branch. The [authentication integration suite](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/src/test/java/com/simpath/app/AuthIntegrationTest.java) covers family isolation, concurrent refresh/revocation, session ownership and expired-token history. The [MFA integration suite](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/src/test/java/com/simpath/app/MfaIntegrationTest.java) checks challenge-only login, one-time recovery and session invalidation. The [JWT filter tests](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/src/test/java/com/simpath/app/JwtAuthFilterTest.java) cover fail-closed database errors; the [Redis tests](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/src/test/java/com/simpath/app/security/RateLimitRedisTest.java) exercise shared rate limits.

**Measured CI evidence — 6 December 2026 (UTC):** 113 tests passed on [Java 17](https://github.com/rahimhashemi/secure-auth-service/actions/runs/47697486348/job/146233685607) and the same 113 tests passed on [Java 21](https://github.com/rahimhashemi/secure-auth-service/actions/runs/47697486348/job/146233685895), with zero failures, errors or skips in each matrix job. The [overall workflow](https://github.com/rahimhashemi/secure-auth-service/actions/runs/47697486348) failed because dependency-graph submission returned HTTP 404 (the repository's dependency graph was disabled). The build/test results were successful; this is not a clean overall workflow or a dependency-security certification.

## Boundaries

This is a portfolio implementation, not a production-ready identity provider. Rolling refresh expiry has no absolute session lifetime; the user-row lock can introduce contention, and the session-store dependency trades availability for revocation. MFA requires secure key management and clock synchronization. No production throughput, availability, penetration-test or compliance results are claimed. The reviewed source and automated tests demonstrate selected invariants, not exhaustive security assurance.
