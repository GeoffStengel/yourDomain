# YourDomain v0.5.4 · Candidate A+ integration

14 December 2026 · Local development only · **Stopped for owner review**

## START 1 · Executive summary

**A+ is integrated into the local protocol sources.** One ERC-721 registry stores owner-controlled payment and content records with independent write stamps. A transfer invalidates both before a receiver callback. The registrar now uses the pinned OpenZeppelin transient guard. The registration receipt explicitly names the initial recipient. Current ownership comes from `ownerOf`.

Two clean runs each passed 71 cases, including eight fuzz properties and two stateful invariants. All 16 original A+ gate cases passed against matching integrated bytecode. Both isolated benchmark runs and two 75-transaction local receipt runs agreed within their respective methods. Compared with experimental A+, the first standard registration used 1,718 less gas in the isolated benchmark. Record costs and transfer invalidation were unchanged. Stack creation increased by 52,496 gas.

**No production authorization.** Chain 31337, demo catalog and provisional price tiers remain isolated. No privileged claims, pause, wallet or marketplace were added. SMT conditions remain unsolved. YourDomain remains professionally unaudited.

- [2–4, 7–8 · Architecture, exact file changes, dependencies, lint, events and binary content](SECURITY.md)
- [5–6, 11 · Reproduction, security coverage, gas, storage, dormancy and formal status](QUALIFICATION.md)
- [Machine-readable evidence](results.json) · [Integrated registry](../../protocol/src/DomainRegistry.sol) · [Record rules](../../protocol/src/Records.sol) · [Registrar](../../protocol/src/Registrar.sol)

## END 1

## START 9 · Reserved one- and two-character names

**Implemented boundary.** Ordinary quoting, paid reveal and registry issuance reject labels shorter than three characters. Identity can compute their IDs without reserving or minting them. No short names were minted and no exception was added.

**Important consequence of immutability.** Deploying the current restriction unchanged would foreclose later short-name releases through this immutable stack. Future flexibility requires explicit approval and qualification of a constrained path **before** any production freeze. A later user interface or second contract cannot bypass the bound issuer. Do not add an upgrade, second general minter or generic administrator to defer this decision.

**Smallest proposed policy for review.** If selected releases are essential, consider one irreversible decision per unissued short ID in the existing registrar. Default to withheld forever unless explicitly released. A release would bind one active extension, exact canonical short label, fixed ETH amount and either open purchase or a single immutable beneficiary. This avoids pre-minting and avoids a signed-voucher or changeable proof-root service.

| Desired use | Proposed boundary, pending approval |
|---|---|
| Premium or gradual public release | Publish a one-time fixed amount and activation. Use the ordinary sender-bound commit/reveal protections strictly after activation. No subsequent price update, closing, conversion to private allocation or rerouting. |
| Internal project or partnership | If separately approved, bind a single beneficiary and agreed payment terms before claim. Require acceptance and an exact recipient match. No discretionary transfer after mint. |
| Unreleased inventory | No action or recurring transaction. No implied right to a later release. |

The registry and registrar would both have to enforce length-class separation, canonical identity, unissued status and the same safe mint, generation and permanent protections. No price setters for public tiers. No changes to the fixed MOOP rule. For priced releases, specify the ETH base and ensure eligible payers get exactly 10% off. Whether zero-price beneficiary allocations are permitted remains open. A compromised release quorum could irreversibly misallocate scarce **unregistered short** inventory. Reduce exposure with constrained methods, public notice and delayed activation. A lost quorum must affect only unopened inventory. If this risk is unacceptable, prefer permanent withholding or a finite precommitted list at the expense of discretionary future releases. No mechanism or caller has been selected.

## END 9

## START 10 · Extension admission

The local catalog is an append-only demonstration with no operator. If all future entries can be fixed in advance, keep a predefined list and permissionless activation. If unforeseen extensions are required, consider an independent quorum with only the right to propose a new canonical suffix under a hardcoded grammar. Enforce monotonic IDs and permanent uniqueness of both ID and suffix. Recheck duplicates and bounds at public delayed activation and require strictly later commitment blocks. Agree how objections, abandoned proposals, lookalikes and conflicting namespaces are handled before implementation.

The catalog must never make arbitrary calls, grant roles, edit existing entries, set prices, allocate reserved stock, mint, transfer, block established registrations or write customer records. A compromised proposer could still introduce confusing future inventory or censor additions. Quorum loss must leave existing operations functional. No production admission authority was added. The designated hardware wallet was neither contacted nor assigned any role.

## END 10

## START 12 · Remaining risks

- **Immutable failure.** One core shares storage across all names. A serious defect in authorization, issuance or rendering cannot be patched in place. Independently authenticate the constructor-bound stack. A standalone registry with an arbitrary creator is not canonical.
- **Consumer error.** A receiver may forward before Registered. Stale payees, operator grants, address changes inside smart accounts, failed lookups and chain reorganizations require explicit handling. A previously signed payment cannot be recalled by invalidating a record.
- **Economic and availability risk.** Prices remain exposed to ETH purchasing power. Temporary qualifying balances, inclusion competition, expired commitments and treasury refusal remain possible. Valid binary pointers cannot ensure retrievability, trustworthy publishers or browser safety.
- **Qualification limits.** Sixteen lint warnings remain classified. No full actual-contract formal proof, independent second-machine reproduction, new mainnet fork or professional audit. Benchmarks cover finite local workloads. The chain-1 build, final addresses, production catalog and exact economic rules are not qualified.

## END 12

## START 13 · Owner decisions

1. Confirm whether future reserved releases are mandatory, who may initiate them, open versus beneficiary modes, premium terms, notice, objections and price immutability. Keep ordinary one- and two-character registration withheld.
2. Select a fixed extension schedule or a narrowly constrained admission process. Define canonical suffix limits, initial inventory and governance boundaries.
3. Approve exact universal ETH tiers, launch timing and immutable treasury recipient. Confirm the fixed one-MOOP reveal-time qualification and handling of temporary balances. No wallet designation implies treasury approval.
4. Confirm the preferred no-pause direction. Define disclosure, independent review, remediation and release criteria for immutable code. Approve any solver acquisition separately.

## END 13

## START 14 · Decision and workspace integrity

**GO for owner review of this local baseline.** After separate approval, the next appropriate work is narrow specification and qualification of the unresolved policies. Require fresh regressions, independent build reproduction, current dependency checks and professional review of the final scope before a production decision. Lack of audit funding remains a material risk.

**NO-GO for wallet integration, marketplace implementation, public deployment, mainnet or publishing.** No automatic next phase.

Before editing, a local ignored checkpoint preserved all 196 nonignored project files, including work outside HEAD. `local/v053/checkpoint.zip` is 450,534 bytes, SHA-256 `c8cc0516c97d2a4894d6a47acf1216388f8f763cdbf1c05efd89631681423ffb`. The companion `sha256.json` is 20,203 bytes, SHA-256 `5bb33794576cab1e07d5df057b3bf533b5796ef878fc9dd25824da05e81521bd`. Verified archive CRCs, paths and file hashes. This checkpoint excludes Git internals and ignored private caches.

Git remains on `main` at `ed6b68850f7cd273b7fec3b66e32f2d0bdfa5d68` with no staged files or remotes. The prior 19 tracked edits remain. Nonignored untracked files grew from 81 to 90 because protocol files were already outside the index. The checkpoint comparison identifies 11 changed files and 9 additions. Prior experiments and documentation, README, ROADMAP, website and pins remain unchanged. No install, staging, commit, tag, push or public deployment.

## END 14
