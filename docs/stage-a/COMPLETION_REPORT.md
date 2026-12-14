# YourDomain v0.4.0 · Stage A completion report

14 December 2026 · Readiness research complete · Website remains **v0.3.2**

**Stage B recommendation — NO-GO pending owner approval.** The first proposed authorization is limited to preserving the local baseline and preparing a verified, isolated toolchain. The workspace has no Git history, the Solidity tools are missing from checked locations, and several interface and trust decisions remain open. Start contract experiments only after the applicable checks below pass. Production remains outside this plan.

## Established requirements

YourDomain remains independent. Ethereum mainnet is the sole production target. No bridges. Registration is open, automatic and permissionless. Customers pay a one-time native ETH registration fee and their own gas. No operator transaction per sale, mandatory MOOP, privileged mint, administrative confiscation, expiry or annual renewal. All buyers get identical permanent ERC-721 rights. Public independent resolution, owner-controlled IPFS/IPNS records and fully on-chain NFT art and metadata remain required. Ordinary resolved payments, transfers and record edits have no platform fee. Midnight and Fuchsia and the existing simulation remain unchanged.

## Recommended experiments and decisions

| Area | First local comparison | Still for owner review |
| --- | --- | --- |
| [Prices and discount](PRICING_MODEL_COMPARISON.md) | Start with permanently fixed A. At lengths 3, 4, 5, 6, 7 and 8+ test **0.500, 0.200, 0.075, 0.040, 0.020 and 0.010 ETH** respectively. This is 2.5–5 times the previous available-tier equivalents. Compare bounded single-base B at matching prices without an oracle. | Decide affordability and revenue tolerance, B bounds and quote policy. Hardcoding removes price control and locks in ETH volatility exposure. No production price is selected. |
| MOOP | Retain the [18-decimal evidence](../MOOP_INTEGRATION.md) and test one full token with separate 10%, 15% and 20% variants. Repeated eligibility on 1,000 eight-plus sales gives 9, 8.5 or 8 ETH respectively, versus 10 ETH without discounts. | Assess repeated balance use before choosing a rate. Keep standard mode independent. An unverifiable discount must fail within the original authorization. No token spending or approvals. |
| [Short names](SHORT_NAME_POLICY.md) | Start at three. Prefer studying separate, irreversible public openings with immutable future fees, notice and commits strictly after opening. Compare a combined opening, exclusion and high fixed prices. | Review each price, schedule, delay, cancellation and authority. Unissued labels are unowned. No allocations or private reservations. |
| [Registry and upgradeability](UPGRADEABILITY_ANALYSIS.md) | Test C against all-immutable A. Use one immutable ERC-721 registry, append-only catalog, fixed permissionless issuance verification and replaceable read-only supporting software. | Select wiring, catalog powers, controller limits and signer protections. A proxy administrator or unconstrained replacement registrar could defeat core guarantees. |
| [Migration](CONTRACT_MIGRATION_STRATEGY.md) and [emergencies](EMERGENCY_RESPONSE_POLICY.md) | Prefer keeping the registry and replacing readers. ENS fallback and CNS retirement illustrate different continuity costs. Require voluntary owner authorization and provable uniqueness across versions. Begin without a pause. | Decide whether to model a time-limited registration-only pause. Keep competing claims unresolved if exclusivity fails. Compromised source ownership may prevent reliable recovery. |
| [Payments and records](LOCAL_SOLIDITY_PLAN.md) | Read the current NFT owner directly, invalidate records by ownership epoch and exercise wallets, escrow, stale reads, unsupported assets and signing races. | Approve experimental record bounds and wallet warnings. A contract can accept funds it cannot return. Production payment behavior remains open. |

## Tools and budget

The [Windows inventory](TOOLCHAIN_INVENTORY.md) records exact paths, secondary installations, official release links, expected digests, known compiler issues and provenance gaps. Active Git 2.46.0.windows.1, Node.js v22.15.0 and npm 10.9.2 are available. Forge, Cast, Anvil and solc were absent from PATH and the locations checked.

| Proposed scope | Cumulative bytes |
| --- | ---: |
| Foundry v1.10.1 for Windows x64, solc 0.8.39 and OpenZeppelin Contracts 5.7.0 with listed Foundry sidecars | 139,843,303 |
| Include Gitleaks 8.30.1 for proposed Git controls and its checksum | 148,283,185 |
| Also include portable GitHub CLI 2.107.0 if needed for verification and its checksum | 163,666,872 |
| Proposed transfer cap including metadata and retries | **180,000,000** |
| Proposed local working-space cap excluding separate backup | **2,147,483,648** |

The disk plan allocates 714 MiB for extraction within 2,048 MiB overall. ZIP expansion is estimated. Published metadata supports the transfer arithmetic. Binary hashes, signatures and actual extracted sizes await an approved download. No independent solc binary signature was established. Require a decision on that trust gap. For the two [listed compiler issues](https://github.com/argotorg/solidity/blob/719d1e32aa7599480c787cdc5a60b929b862f719/docs/bugs.json), start with optimization including Yul disabled, no IR pipeline and ABI coder v2 only. Recheck at setup.

## Owner approval sequence

1. Review the [Git baseline procedure](GIT_BASELINE.md) and [105 candidate paths](V0.3.2-ALLOWLIST.txt). Approve a protected backup and restore test, targeted replacement of both broad documentation ignores, private inspection, verified offline scanner and fail-closed hooks. Review local identity and branch. Authorize initialization, staging, commit and annotated v0.3.2 tag separately. Keep this packet out of the historical baseline. Only the owner handles GitHub pushes.
2. Approve the native tools, verification route, transfer and disk ceilings and local isolation. Establish the baseline with reviewed safeguards and verify reproducibility before contract work. Use disposable accounts and local chain 31337 only.
3. Follow the [stage-by-stage Solidity plan](LOCAL_SOLIDITY_PLAN.md). Approve canonical vectors and catalog rules, then registry wiring and transfer semantics. Next decide commit timing, gifts, quote authorization, pricing variants, MOOP fixtures and treasury. Review payment behavior, records and metadata before optional activation and recovery comparisons. End with historical regressions, fuzzing, invariants, gas, storage, bytecode and clean reruns. Each stage identifies its own entry decisions. Stop for review of the results.

## Evidence and limits

- Added only this report and the nine linked Stage A files in `docs/stage-a/`. Previous architecture, research, website, version and ignore configuration were preserved. The existing ignore rules still cover these new files. No Git metadata was present and `git status --short --branch` reported no repository.
- `node --test tests/registration-pricing.test.mjs` passed **10 of 10** existing model tests. These cover the v0.3.2 simulation. They do not exercise Solidity or establish the revised production schedule.
- An independent decimal calculation checked the six revised tiers, prior ratios, all 18 discounted prices, five hypothetical ETH scenarios, three revenue rows and budget totals. The literal candidate list was checked for 105 unique entries against the historical inventory. Local document links were checked. SHA-256 comparisons matched the original root and test README files, roadmap, homepage and pricing module.
- No browser rerun, contract implementation, compiler run, chain test, secret clearance, backup, hook test, gas measurement or deployment was performed. No tools were downloaded or installed. No Git initialization, staging, commit, tag or push. No domain availability queries, production suffix selection, live keys, forks or transactions. The report makes no production security or economic guarantee.

**Stopped for owner approval.**
