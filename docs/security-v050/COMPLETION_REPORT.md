# YourDomain v0.5.0 · Local security qualification

14 December 2026 · **NO-GO for v0.6.0 wallet integration pending owner review. Production remains prohibited.** The local issuance and fairness fixes passed. An NFT owner can still be an incompatible financial recipient. A client also needs a trusted registry identity and a reviewed way to protect commitment secrets. The public simulation remains v0.3.2.

[Findings and payment options](FINDINGS.md) · [Owner policy](../decisions/ADR-0012-FIXED_MOOP_AND_LOCAL_QUALIFICATION.md) · [Checkpoint](CHECKPOINT.md) · [Tests](TESTS.md) · [Prices](PRICING.md) · [Gas](receipts.json) · [Compiler and layout](compiler.json)

## START outcome

- The previous issuer binding depended on a predicted address. The registrar now creates the registry, which creates its own demo catalog and binds the caller. The whole transaction succeeds or rolls back. Construction is restricted to chain 31337. Local verification checks embedded values, getters and every runtime byte against the compiler output. No production deployment or factory is approved.
- The prior pre-activation digest still computes correctly. It cannot mature into a valid claim. The saved commitment block must follow the actual opening block. First valid reveal still wins. Optional permissionless cleanup removes one expired entry at a time. No batch scan, subsidy, bounty or history erasure.
- The reference fixes the sole MOOP address to `0x75965BE2a4C8bA0E9003A512c1914B71e4101EF0` and the minimum to **10^18 units**. Discount mode subtracts exactly 1,000 basis points once with integer savings rounded down. A read-only `balanceOf(payer)` forwards at most 30,000 gas, copies at most 32 bytes and requires a successful exact 32-byte response. Empty code, malformed responses, revert, gas exhaustion and insufficient balance fail closed. Quote is advisory. Reveal rechecks. The commitment fixes mode, ceiling and deadline. No token selection, adjustment, approval, lock, spending, staking or continued holding. Temporary eligibility and reuse are accepted. Standard registration made zero MOOP calls in monitored tests.
- Permanent ERC-721 ownership, approval and sale tests continued after loss of eligibility and during token failure. The registry has no transfer toll, mandatory royalty, expiration, migration or confiscation route. Secondary prices remain independent. Owner-controlled website records reset logically on every transfer. Readers are replaceable without issuance rights. The test-only comparison and layout contracts are excluded from the deployed reference.
- **Recommend option C for discussion**. Retain owner lookup and require application safeguards before any payment. Current lookup alone can return an escrow that rejects funds or an address that cannot release them. No payment change was finalized. [Options A, B and C, reproducible scenarios and safeguards](FINDINGS.md#payment-decision-for-owner-review) cover both contract and externally owned recipients.

## END outcome

## START repeatable verification

Two clean forced Forge builds compiled 27 sources each. Same-machine [compiler summary](compiler.json) SHA-256 `fa2d787486bf4ca4b6a9c7dac64184edeb9034e5456a47e2575f317814d85d60` matched, including creation and runtime-template digests and layouts. This tests repeatability in one environment. Independent compiler reproduction remains outstanding.

| Final run | Tests | Fuzz inputs | Stateful sequences × depth | Calls / reverts / discards | Forge suite wall time |
|---|---:|---:|---:|---:|---:|
| `0x5944` | 43 passed, 0 failed, 0 skipped | 6 × 1,000 | 256 × 64 | 16,384 / 0 / 0 | 9.06 s |
| `0x0500` | 43 passed, 0 failed, 0 skipped | 6 × 1,000 | 256 × 64 | 16,384 / 0 / 0 | 9.62 s |

Nine suites, 36 other tests, six fuzz properties and one stateful invariant per seed. No failing counterexample to minimize. The previous 40 included five retired comparison cases. The first adapted 35 passed, then eight new tests passed with the expanded handler. [Per-test results](TESTS.md) include handler distributions. The passing custody and invalid-reference examples demonstrate residual risks. This is developer testing, without an independent audit, formal proof or coverage percentage.

Four Python safety tests passed, including synthetic wrong-chain, wrong-client, redirect and mutated-code cases. Two integration runs and two measurement runs used fresh, unforked, hidden Anvil nodes on literal loopback and disposable accounts. Each checked chain, client, empty initial height, deployed wiring, constants, runtime code and shutdown with exit 0 and closed listener. MOOP is the existing test double injected only in these local states. Five cross-language ID vectors, transfer, epoch clearing, exact ETH revenue and withdrawal, repeated on-chain metadata, independent JSON and SVG parsing passed in each integration. Each measurement captured 74 successful transactions, including 14 rollback pairs. The second matched case order, values, gas, cold/warm reads and slot changes. The first capture retains transaction IDs. Rolled-back branches do not coexist in a single final chain.

### Toolchain and review limits

- Verified [pins](../../protocol/pins.json) for local binaries and 249 OpenZeppelin files. Forge, Cast and Anvil 1.10.1, solc 0.8.39, OpenZeppelin Contracts 5.7.0, Gitleaks 8.30.1. Python 3.12.5 and Node 22.15.0 support the scripts. Verified source contents against build input, expected artifact code and method identifiers against compiler output. The imported 16-file dependency set covers ERC-721 and receiver utilities, metadata, errors, ERC-165, context, Base64, bytes, strings, arithmetic and casts. Reviewed authorization, callback order, return handling, storage hooks and reachable utility use. Hash verification is distinct from auditing every library function.
- Cancun, ABI coder v2, optimizer and Yul optimization disabled, no via-IR, no bytecode metadata hash, no FFI, explicit offline compiler. [Compiler issue inventory](https://raw.githubusercontent.com/argotorg/solidity/develop/docs/bugs_by_version.json) lists `UnusedStoreEliminatorStaleOverlap` and `ABIDecodeStaticArrayMemoryAliasing` for this pin. The optimizer is disabled and the reference has no explicit static-array memory decode. No affected path identified. [OpenZeppelin advisories](https://github.com/OpenZeppelin/openzeppelin-contracts/security/advisories) include a positioned `Bytes.lastIndexOf` issue. No such call occurs on the reviewed paths. Recheck pins and advisories before freezing a build.
- Compiler warnings about excessive runtime apply to four Forge harnesses only, 25,702–36,627 bytes. Never deploy those harnesses. Forge also warned about absolute metadata paths and probed unimplemented optional invariant configuration getters. The targeted handler still ran all six actions. The scripts trust the local interpreter, reviewed sources and installed machine. No assurance against compromise of both inputs and verifier. Generated files and local paths need review before sharing.
- No installation, state download, fork, real wallet, live token query, public transaction, production extension selection, availability search or external deployment. Logical files across project and installed tool directory totaled about 421.3 MB at final inspection, including ignored materials. Forge output 15,279,520 bytes plus 34,037 bytes cache. Prior tool download accounting remains 148,630,831 of 180,000,000 bytes. Below 2 GiB disk allowance. No peak allocation or memory monitoring.

### Reproduction on the prepared Windows machine

Use the existing pinned bin directory for `forge`. Run each seed separately inside `protocol`. From that directory, the Python commands consume the most recent clean build. Require ordinary Python assertions and the reviewed local paths. Do not point these runners at external endpoints.

```powershell
forge fmt --check
forge test --offline --force --fuzz-seed 0x5944 -vv
python -B scripts/report.py
forge test --offline --force --fuzz-seed 0x0500 -vv
python -B scripts/report.py
python -B scripts/test_chain.py
python -B scripts/local.py
python -B scripts/measure.py
python -B scripts/pricing.py
```

Compare compiler summaries after each build. Repeat the last two node runners for fresh-process checks. Report and pricing scripts refresh local evidence. The measurement script compares with existing receipts. The older scenarios script reads Stage D evidence separately.

## END repeatable verification

## START size, gas and scaling

[Historical compiler data](../stage-d/compiler.json) and [receipts](../stage-d/receipts.csv) remain intact. Init includes constructor arguments. Atomic construction embeds child creation code. All reference runtimes are below 24,576 bytes and initializers below 49,152. See [EIP-170](https://eips.ethereum.org/EIPS/eip-170) and [EIP-3860](https://eips.ethereum.org/EIPS/eip-3860).

| Contract | Prior runtime | Current runtime | Prior init | Current init |
|---|---:|---:|---:|---:|
| Registrar | 7,027 | 8,472 | 8,191 | 29,073 |
| DomainRegistry | 16,143 | 16,187 | 17,841 | 19,742 |
| DemoCatalog | 1,734 | 2,197 | 1,774 | 2,375 |

| Local transaction gas | v0.4.0 | v0.5.0 |
|---|---:|---:|
| Three core deployments combined, now atomic | 5,609,473 | 5,976,706 |
| Demo ID 1 activation | 47,235 | 69,550 |
| First standard 8 commit | 46,877 | 46,806 |
| First standard 8 reveal | 185,419 | 190,793 |
| First standard 8 total | 232,296 | 237,599 |
| Repeat holder 8 total | 198,096 | 203,399 |
| First discounted 8 total | 241,104 | 246,407 |
| Subsequent standard 63 total | 303,162 | 308,465 |
| First / maximum record | 76,500 / 158,552 | 76,500 / 158,552 |
| Transfer | 66,113 | 66,113 |
| Withdrawal | 46,371 | 46,389 |
| Maximum label URI transaction | 115,185 | 115,185 |

First standard registration rose 5,303 gas (2.28%). The reveal now reads actual activation through the registry and catalog. Deployment rose 367,233 gas. Activation stores one extra nonzero height per extension. Registration storage counts stayed unchanged. Prestate traces show one temporary slot per commitment. First short reveal adds five, clears one. Repeat adds three, clears one and updates two. A 63-byte repeat adds six, clears one and updates two. Balances, record lengths, persistent pending entries and logs still affect total state. Epoch invalidation leaves old record bytes until overwritten. [Existing capacity scenarios](../qualification/SCENARIOS.md) remain historical projections.

| Prior names | Resolve | Identify plus absent owner | Metadata | Commit | Reveal | Transfer |
|---|---:|---:|---:|---:|---:|---:|
| v0.4.0 at all three counts | 19,779 | 25,590 | 80,765 | 52,002 | 184,089 | 68,636 |
| 1 | 19,857 | 25,668 | 80,765 | 51,931 | 189,463 | 68,636 |
| 100 | 19,857 | 25,668 | 80,765 | 51,919 | 189,463 | 68,636 |
| 1,000 | 19,857 | 25,668 | 80,765 | 51,931 | 189,463 | 68,636 |

These are Forge call-frame gas differences, separate from receipts. The 12-gas commit spread recurred on both seeds with no monotonic trend. Commit digests change with fixture time. No precise attribution is assumed. Cold/warm owner probes stayed 6,234/1,728. Direct mappings, capped inputs and single-key cleanup introduce no scan over total names. External receivers can still consume gas or revert their own transaction. These samples do not measure public-chain throughput, RPC latency or index rebuilding.

### Economics and decisions still open

The [pricing comparison](PRICING.md) covers all tiers, five hypothetical ETH valuations, customer gas and revenue sensitivity. The matched first eight-character discount costs 8,808 extra gas. Savings of 0.001 ETH break even at 113.53 gwei. The illustrative 15-character tier saves 0.0001 ETH, breaking even at 11.35 gwei using measured reference gas. Compare both expected totals before authorization. Retain experimental constants pending cost, demand, squatting and reserve review.

Before wallet work, obtain owner agreement on custody behavior and payment scope, registry authentication, secret storage and recovery, finality and retry rules, gifting and release boundaries. Before production, approve final permanent amounts, namespace and activation policy, treasury and surplus treatment, validated record formats, real MOOP compatibility and call margin, build provenance, independent professional review and separate deployment authority. No v0.6.0 work has begun.

## END size, gas and scaling

## START inventory and Git status

Relative to the verified v0.4.0 snapshot, 23 paths changed and 14 were added. No files removed.

| Area | Modified | Added |
|---|---|---|
| Root | `CHANGELOG.md` | — |
| `docs/` | `ARCHITECTURE_DECISIONS.md`, `BUSINESS_MODEL.md`, `MOOP_INTEGRATION.md`, `OPEN_QUESTIONS.md`, `PROTOCOL_ARCHITECTURE.md`, `REGISTRATION_SECURITY.md`, `SECURITY_INVARIANTS.md`, `SECURITY_TESTING_PLAN.md` | — |
| `docs/decisions/` | `ADR-0011-OWNER_QUALIFICATION_DECISIONS.md` | `ADR-0012-FIXED_MOOP_AND_LOCAL_QUALIFICATION.md` |
| `docs/security-v050/` | — | `CHECKPOINT.md`, `COMPLETION_REPORT.md`, `FINDINGS.md`, `PRICING.md`, `TESTS.md`, `compiler.json`, `receipts.json`, `v040-allowlist.txt` |
| `protocol/src/` | `DomainRegistry.sol`, `Registrar.sol`, `experiments/Comparisons.sol` | — |
| `protocol/test/` | `Fixtures.sol`, `Qualification.t.sol`, `Registration.t.sol`, `Scale.t.sol`, `Variants.t.sol` | `Security.t.sol` |
| `protocol/scripts/` | `chain.py`, `local.py`, `measure.py`, `report.py`, `test_chain.py` | `pricing.py` |
| `protocol/history/v040/` | — | `Comparisons.sol.txt`, `Registration.t.sol.txt`, `Variants.t.sol.txt` |

The three archived files match the pre-change manifest. Ignored private work includes the verified ZIP, manifest, allowlist, build comparison and run logs under `local/v040/` and regenerated Forge output/cache. Against the original Git baseline, `main` has 19 tracked modifications and 47 untracked nonignored files. No staged diff, new commit, tag, remote or push. [Separate checkpoint instructions](CHECKPOINT.md) apply to the original 51 candidate paths only.

SHA-256 checks against the original inventory preserved all 28 website files (98,526 bytes), `README.md`, `tests/README.md` and `docs/ROADMAP.md`. No visual, version or runtime website changes. The final guard scan passed across 162 nonignored files. Forge formatting, Python compilation, Node syntax, local Markdown target checks on changed files and `git diff --check` passed. Early whitespace checks flagged CRLF additions. Preserving unchanged lines and using LF for new text resolved them. Stop for owner review.

## END inventory and Git status
