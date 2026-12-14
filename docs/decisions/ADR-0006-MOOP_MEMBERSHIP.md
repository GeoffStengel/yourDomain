# ADR 0006 — MOOP membership

**Status** Superseded in v0.3.1 by open standard registration with an optional MOOP discount. [Current design and verified decimals](../MOOP_INTEGRATION.md)

## Historical decision

At the time of this decision, live precision and contract behavior were unverified.

Require one full MOOP held by the registration wallet at issuance. Verify the specified mainnet token's decimals and use ERC-20 `balanceOf` and integer base units. Never take custody, spend, burn, stake or request approval for MOOP. Owner controls, records, transfers and public access remain independent of membership.

The MOOP contract is maintained separately. Its availability and privilege model will matter for new issuance, so isolate the gate from existing ownership paths. [Integration notes](../MOOP_INTEGRATION.md)

