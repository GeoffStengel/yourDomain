# YourDomain v0.3.0 completion report

## Architecture recommendation

Use one immutable ERC-721 registry for all extensions, an append-only catalog, one fixed public registrar with a sender-bound commit and reveal, and a fixed typed resolver that reads the current owner and transfer epoch. Generate JSON and SVG from on-chain canonical data. Keep extension additions, pricing and treasury powers outside ownership and existing record control. [Protocol architecture](PROTOCOL_ARCHITECTURE.md) · [Contract design](SMART_CONTRACT_DESIGN.md)

A shared registry avoids deploying ownership code for each suffix and gives clients one ledger. Its principal disadvantage is the common failure scope of an immutable core. An integrated registry and resolver may save calls, separate per-extension registries isolate some failures, and upgradeable ownership permits bug repairs at the cost of administrative power over customer guarantees. Benchmark the first two shared designs before deciding. [Alternatives and trust boundaries](PROTOCOL_ARCHITECTURE.md#alternatives)

## Research and security

- ENS demonstrates separating ownership and registration, explicit commitment binding, and careful lifetime and role management. CNS and UNS show the lookup and issuance trade-offs of separate versus shared registries. Public audits and advisories informed checks for prior-owner authority, commitment context, authorization ordering, pricing arithmetic, ownership continuity, resolver consistency and receiver behavior. [Pinned reference analysis](REFERENCE_CONTRACT_ANALYSIS.md) · [Historical findings and planned regressions](HISTORICAL_VULNERABILITY_ANALYSIS.md)
- The supplied ENS repositories, official registrar documentation and historical audit were accessible. The UNS comparison and CNS audit were accessible. The UNS and historical Dot Crypto GitHub repository URLs returned HTTP 404 on the public probe. The reference analysis records the verified UNS implementation source and integrity-checked published ABI artifacts used in their place. The unavailable repositories' Git history, correspondence between the two UNS artifacts, and live remediation status remain unverified.
- Two RPC providers returned **18 MOOP decimals** at the same finalized block, **26,569,135** on chain ID 1. One MOOP is **10¹⁸ base units**. The verified source exposes fee-exemption administration. Independent bytecode and privilege review remains a deployment gate. A failing MOOP check can block future issuance under the proposal, and existing owner operations have no dependency on that check. [Reproducible snapshot and dependency risks](MOOP_INTEGRATION.md)
- Recommend separately scoped, timelocked extension and price roles and a treasury withdrawal role limited to accounted revenue. Keep standard ERC-721 transfers and owner record writes independent. The recommended initial subdomain policy is top-level ownership with later owner-controlled child records awaiting approval. Independent child NFTs need a separate custody and permanence decision. [Permissions](ADMINISTRATIVE_PERMISSIONS.md) · [Subdomain evaluation](SUBDOMAIN_FEASIBILITY.md)

### Estimated costs

Planning ranges are 5.7–11.6 million gas for aggregate deployment, 95,000–170,000 for one extension activation, 45,000–65,000 for commit and 120,000–250,000 for reveal. Record writes are estimated at 45,000–280,000 gas, transfers at 55,000–115,000, and potential child records at 90,000–310,000. Label lengths, cold storage, maximum content bytes and receiver behavior can change these ranges. Transfer invalidates records through one epoch update independent of record count. No deployed or local contract benchmarks exist for this phase. [Assumptions and storage estimates](PRICING_ARCHITECTURE.md#ethereum-gas-and-storage-budgets)

## Website and workspace verification

| Check | Result |
| --- | --- |
| Website regression | Existing Edge 158.0.4370.33 suite exited successfully in Midnight and Fuchsia at 320, 360, 390, 430, 768, 1024 and 1440 px. It passed theme, keyboard, touch target and overflow checks and the simulated search, checkout, MOOP, records, artwork and transfer workflows. |
| Website change | Exact byte comparison against the v0.2.2 baseline found only the 10 HTML version labels changed. CSS, JavaScript, fixture data and CSP bootstrap hashes matched. |
| JavaScript and request checks | All 13 files passed `node --check`. The browser suite observed no unexpected browser errors or external requests. The independent MOOP and reference research occurred outside the website. |
| Website artifact | 27 static files totaling **89,383 bytes** uncompressed, equal to v0.2.2. **0 runtime dependencies**. |
| Git status | `git status --short --branch` reported that the workspace is outside a Git repository. Changes remain local for review. |

Website coverage used emulated Edge viewports. Physical devices and other browser engines remain outside the verified coverage. The protocol, gas model, normalization digests, wallet and marketplace support, independent resolution and administrative controls are design work. The planned security invariants have not been executed against contracts. [Security invariants](SECURITY_INVARIANTS.md) · [Testing plan](SECURITY_TESTING_PLAN.md) · [Open questions](OPEN_QUESTIONS.md)

## Changed files

Compared byte-for-byte with the v0.2.2 workspace. 16 created, 26 modified, 0 removed.

### Created

- `docs/ADMINISTRATIVE_PERMISSIONS.md`
- `docs/ARCHITECTURE_DECISIONS.md`
- `docs/COMPLETION_REPORT_V0.3.0.md`
- `docs/DOMAIN_NORMALIZATION.md`
- `docs/DOMAIN_RESOLUTION.md`
- `docs/EXTENSION_CANDIDATES.md`
- `docs/HISTORICAL_VULNERABILITY_ANALYSIS.md`
- `docs/ONCHAIN_METADATA.md`
- `docs/PRICING_ARCHITECTURE.md`
- `docs/PROTOCOL_ARCHITECTURE.md`
- `docs/REFERENCE_CONTRACT_ANALYSIS.md`
- `docs/REGISTRATION_SECURITY.md`
- `docs/SECURITY_INVARIANTS.md`
- `docs/SECURITY_TESTING_PLAN.md`
- `docs/SMART_CONTRACT_DESIGN.md`
- `docs/SUBDOMAIN_FEASIBILITY.md`

### Modified

- `CHANGELOG.md`
- `README.md`
- `SECURITY.md`
- `docs/ARCHITECTURE.md`
- `docs/BLOCKCHAIN_ARCHITECTURE.md`
- `docs/DIRECTORY_TREE.md`
- `docs/DNS_ARCHITECTURE.md`
- `docs/MOOP_INTEGRATION.md`
- `docs/OPEN_QUESTIONS.md`
- `docs/PROJECT_OVERVIEW.md`
- `docs/RISK_REGISTER.md`
- `docs/ROADMAP.md`
- `docs/SECURITY_MODEL.md`
- `docs/TESTING_STRATEGY.md`
- `docs/THREAT_MODEL.md`
- `index.html`
- `pages/about.html`
- `pages/checkout.html`
- `pages/dashboard.html`
- `pages/domains.html`
- `pages/marketplace.html`
- `pages/support.html`
- `policies/privacy.html`
- `policies/registration-policy.html`
- `policies/terms.html`
- `tests/README.md`

## Prioritized owner decision checklist

1. Approve or revise the shared immutable core, registrar binding, shared failure scope and MOOP failure policy.
2. Approve the canonical namespace encoding and launch alphabet, owner burn policy, record schema and transfer epoch behavior.
3. Approve commitment windows, recovery and gifting policy, and the exact payment and maximum fee semantics.
4. Approve business-role separation, multi-signature threshold, timelock, pricing bounds, treasury and unsolicited ETH policy.
5. Decide whether initial release defers child records and child NFTs, and set criteria for independent review of future options.
6. Approve metadata limits, independently operable resolution artifacts, compatibility targets and the project license. Keep extension research and production selection under separate authorization.

## Proposed v0.4.0 implementation plan

1. Freeze the approved requirements and create normalization, ID, commitment and record vectors. Pin the local toolchain and any approved dependencies.
2. Build a local reference implementation of the catalog, registry and fixed registrar with disposable fixtures. Validate immutable wiring, authority, MOOP failure isolation and exact ETH accounting.
3. Compare fixed and integrated records, verify transfer epochs, benchmark gas and code size, and test a bounded metadata renderer and independent read path. Treat subdomains as future research unless approved.
4. Run unit, integration, fuzz and invariant checks locally, convert historical lessons into regressions, and publish results for owner review. Scope subsequent independent audit and release gates from the findings.

Begin v0.4.0 only after the owner approves the scope. Mainnet deployment, publishing, Git initialization and live transactions are separate decisions.
