---
title: "Refresh token rotation: concurrency and session revocation"
summary: "Design a refresh-token lifecycle around explicit state transitions, atomic revocation and the failure modes of concurrent requests."
publishedOn: "2026-12-10"
tags: ["Java", "Spring Security", "PostgreSQL", "Authentication"]
---

## The invariant matters more than the token format

A signed access JWT establishes that an issuer signed its claims and that the token satisfies the validation rules. It does not, by itself, prove that the underlying session is still authorized. If a refresh token is stolen, or the account owner revokes a session, waiting for access-token expiry may be unacceptable.

Start by defining the invariant: a revoked session family must never become active again through refresh. A successful rotation must consume the old refresh token and create its replacement in one atomic state transition. Other session families should not be revoked merely because one family is compromised.

## Model the transition explicitly

A useful model separates the session family from individual refresh tokens. Store only a cryptographic digest of an opaque refresh token, with appropriate secret management; retain enough token history to distinguish an expired token from reuse of a still-relevant consumed token. A session family has an authoritative active or revoked state.

Consider two concurrent requests presenting the same active refresh token:

1. Request A acquires the relevant database lock, checks the family, consumes the token and creates its replacement.
2. Request B waits, then re-reads the state after A commits. The old token is no longer active.
3. Under a strict reuse policy, B revokes that family if the consumed token is still within the reuse-detection window.

A unique constraint can prevent duplicate active records, but it does not by itself define the revocation policy or serialize every competing mutation. Choose a consistent lock boundary for refresh, logout and other revocation operations. A user-level lock is straightforward but serializes unrelated sessions of that user; a family-level lock may reduce contention but requires careful coordination with account-wide operations.

## Do not roll back the security decision

A subtle transactional failure occurs when the application marks a family revoked and then throws an exception that triggers rollback. The caller receives an error, but the security decision disappears.

With Spring's imperative transaction management, one option is to use a narrowly scoped typed exception with an explicit rollback rule. Another is to return a typed outcome from the transaction and map it to an HTTP error after commit. The correct choice depends on the transaction boundary and other mutations. Never disable rollback indiscriminately for all exceptions.

Test the persisted state from a separate transaction after the error, not merely the response code.

## Retries and availability are policy decisions

If a successful refresh response is lost, the client may retry with the old token. Strict reuse detection cannot distinguish that retry from a stolen token solely from the token value. A client should serialize refresh requests; a strict server may still require reauthentication after a lost response. A bounded retry grace policy is possible, but it changes the security model and must not silently resurrect revoked families.

Checking the authoritative session on protected requests enables revocation after commit, at the cost of a lookup and an availability dependency. If the store is unavailable, failing closed with an explicit service-unavailable response preserves the invariant. Requests already authorized before revocation may still finish.

## What to test

- Concurrent refresh of one token: at most one successful rotation, with the final family state matching the documented reuse policy.
- Refresh racing with logout: no revoked family becomes active.
- Reuse of expired history: apply the documented expiry policy without affecting unrelated families.
- Reuse of a consumed token: verify committed revocation, including after an error response.
- Session-store outage: reject authorization rather than silently trusting stale state.

The [Secure Auth Service case study](/projects/secure-auth-service/) documents a concrete Spring MVC/JPA implementation, its user-level locking and its limits. The reviewed [session policy](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/docs/session-policy.md) and [refresh service](https://github.com/rahimhashemi/secure-auth-service/blob/00bde338c524fa36d1dc717c917ea5503d2d3240/src/main/java/com/simpath/app/token/refresh/service/RefreshTokenService.java) are useful starting points. These are engineering design notes, not a production security certification.
