# YourDomain v0.5.6 · Final targeted protocol qualification

14 December 2026 · Candidate A+ · **Owner review pending**

## START 1 · Executive summary

**Recommend a stable development baseline for isolated local use.** One confirmed caller-boundary defect was corrected in the registry. No architectural change was needed. All 80 integrated cases passed. A registration or transfer costs 68 additional gas in the measured paths. Storage layout and public selectors are unchanged.

Four of the six earlier assertions now have safe Solidity CHC verdicts on a reduced ownership harness. Both record resets follow from separately proved stamp and getter properties under the documented correspondence assumptions. Direct combined record queries still timed out. No whole-stack or bytecode proof exists. **YourDomain remains professionally unaudited.** This qualification does not authorize release.

- [2–3 · Six verdicts, composition, counterexamples, timeouts and reproduction commands](ASSERTIONS.md)
- [4–5 · Unproved properties, security coverage, historical evidence and remaining risks](COVERAGE.md)
- [Machine-readable verification, tests, source and template digests, gas and refunds](results.json)

## END 1

## START 6 · Finding YD-056-01 · Synthetic zero caller

**Confirmed local correctness defect, remediated.** The old ownership projection violated `authorized_transfer`. [ERC-721](https://eips.ethereum.org/EIPS/eip-721) uses address zero for absence of token approval. The pinned [OpenZeppelin ERC-721](https://docs.openzeppelin.com/contracts/5.x/api/token/erc721) implementation also uses zero internally to omit authorization in `_update` and `_approve`. A synthetic zero sender passed through `_msgSender` could enter that internal path. This is significant for unrestricted formal caller semantics and local simulations. No live Ethereum account or signed-transaction path to this condition was demonstrated. The result does not establish a live OpenZeppelin vulnerability.

Three negative tests on the original integrated build observed unexpected success under Forge's synthetic caller. They covered moving an issued token with a different delegate, moving without approval, and moving from zero on an unissued ID. The original authorization predicate by itself misses the empty-approval case because two zero values compare equal. An intermediate update-only check also left a synthetic per-token approval possible. A fourth regression exercises approval creation and the already guarded account-wide path.

The final [registry change](../../protocol/src/DomainRegistry.sol) rejects a zero result from `super._msgSender()` at the inherited caller boundary. Internal mint and approval clearing still use their explicit trusted arguments. The issuer gate, direct owner-only writers, pinned library, slots, external API and privileges are unchanged. Simulations of caller-dependent methods must provide a valid sender. No caller exclusion was added to the proof inputs.

The fifth [new test](../../protocol/test/SenderBoundary.t.sol) covers a receiver that observes both records and approval cleared, then writes a fresh payment and grants a new delegate before returning. Content remains empty. The delegate cannot edit, and transferring back clears the new state at generation three. This distinguishes stale-state invalidation from legitimate subsequent activity in the same transaction.

## END 6

## START 7 · Checkpoint, regression and cost

### Preservation and workspace

Before editing, the repository guard and Gitleaks checked the checkpoint inputs. The ignored backup includes all 214 tracked and nonignored untracked paths, including uncommitted work. ZIP membership, CRCs and each SHA-256 were verified.

| v0.5.5 local artifact | Bytes | SHA-256 |
|---|---:|---|
| `local/v055/checkpoint.zip` | 511,578 | `8e7251dfd4ce61aa9984ae5598fe38d8bacb5f2da1772599a4acc5367b951303` |
| `local/v055/sha256.json` | 22,112 | `0cc3cda6f891905b8ade25253846e8d5307917864e0a7d263dd91aebc882066d` |

Of 214 originals, 213 remain byte-identical. The one delta is six inserted lines in `protocol/src/DomainRegistry.sol`. Nine files were added.

- `protocol/test/SenderBoundary.t.sol`
- `experiments/v056/units.py`, `verify.py`, `compose.py` and `qualify.py`
- `docs/qualification-v056/COMPLETION_REPORT.md`, `ASSERTIONS.md`, `COVERAGE.md` and `results.json`

The website, README, ROADMAP, older experiments and qualification documents are unchanged. Generated inputs, logs and measurement copies stay ignored. On `main` at `ed6b68850f7cd273b7fec3b66e32f2d0bdfa5d68` the pre-existing 19 tracked edits remain. Untracked files increased from 99 to 108. The registry itself was already untracked, so a Git diff alone misses its change. No staged changes or configured remote. No installation, signing, wallet interaction, commit, tag, push or public deployment.

### Executed evidence

- Offline Forge on chain 31337, seed `0x0560`, **80 passed across 21 suites**, zero failed or skipped among selected tests. All 75 prior cases retained. Eight fuzz tests × 1,000 inputs. Two invariants × 256 runs × 64 calls, 32,768 calls with zero reverts. The network-dependent `MoopForkTest` was excluded. Pinned cached token runtime and simulated failure modes were exercised.
- Twelve isolated meter tests passed and a separate construction trace matched. The final comparison uses a forced clean rebuild after detecting stale intermediate build information. No intermediate measurements are included.
- Forge formatting passed. Offline lint retained [the 16 previously reviewed warnings](../qualification-v055/SECURITY.md) covering six timestamp uses, two event omissions, two event-order concerns, four casts, one loop guard and one unused return. Local build metadata may expose absolute paths. Review or reproduce cleanly before any authorized external sharing.
- Pinned compiler and OpenZeppelin 5.7.0 source tree checked. The 19 dependency inputs matched [v0.5.4](../integration-v054/results.json). Direct and isolated builds matched across all six current code templates. All selector maps and storage field labels, types, slots and offsets matched the [v0.5.5 baseline](../qualification-v055/tests.json).

| Contract | Runtime bytes, old → new | Init bytes, old → new | Selectors |
|---|---:|---:|---:|
| DomainRegistry | 17,571 → 17,640 | 21,126 → 21,195 | 25 |
| Registrar | 8,782 → 8,782 | 30,767 → 30,836 | 15 |
| DemoCatalog | 2,197 → 2,197 | 2,375 → 2,375 | 4 |

Registrar creation embeds the registry. Catalog templates and registrar runtime hashes are unchanged. Init sizes include static arguments. Template hashes exclude constructor arguments and precede runtime immutable substitution. Both builds use the same Windows host, solc 0.8.39, Cancun, optimizer, Yul optimization and via-IR disabled, metadata hash omitted. This comparison does not authenticate a deployed instance.

| Local operation | v0.5.5 gas | v0.5.6 gas | Change |
|---|---:|---:|---:|
| First standard commit + reveal | 235,645 | 235,713 | +68 |
| Discounted commit + reveal | 244,441 | 244,509 | +68 |
| Transfer with records | 60,994 | 61,062 | +68 |
| Transfer without records | 60,994 | 61,062 | +68 |
| Initial payment | 73,901 | 73,901 | 0 |
| Initial IPFS content | 121,072 | 121,072 | 0 |
| Stack creation | 6,342,149 | 6,357,131 | +14,982 |

The same [isolated meter](../../experiments/v052/run.py) subtracts recorded refunds. Refunds were unchanged. Both records occupy six measured words. Commit gas was unchanged. The additional check is constant work without storage or iteration. At 0, 100 and 1,000 prior names, standard totals were 235,713, 201,501 and 201,513 gas. Transfers were 61,062, 65,862 and 65,862. Each matched its own prior sample plus 68. Differences between samples reflect input and slot/refund conditions. No new population scan or growth term was introduced. Arbitrary receivers still control their own execution costs. These measurements are local comparisons, with no new capacity extrapolation or public fee estimate.

## END 7

## START 8 · Stable baseline recommendation

Accept this exact A+ build as the **local development reference**, subject to owner review. Keep one canonical permanent ERC-721 registry, combined storage, independent field stamps, registrar and demo catalog. Preserve one-time fixed ETH pricing by length across extensions, optional fixed 10% MOOP discount and no renewal or platform transfer fee. The local constants are fixtures. A different chain, pinned library, authority, record writer, issuance path or fee schedule requires a scoped reassessment.

## END 8

## START 9 · Development and production gates

| Stage | Conditions before proceeding |
|---|---|
| Local wallet integration | Separate GO. Use an isolated 31337 environment, disposable test identities and valueless funds. Pin the expected stack, chain and ABI, reject unknown deployments, define account/network change behavior and test commitment secret handling. No production decisions needed for these fixtures. |
| Frontend integration | Separate GO. Agree canonical label and extension vectors, account and chain boundaries, exact intent and quote validation, invalidation on edits, callback-aware ownership reads, stale-payment refusal, confirmation/reorg policy and untrusted-content handling. Clearly separate simulation from local transactions. |
| Production configuration | Obtain the decisions below. Freeze compiler and dependency inputs, token identity and threshold, final price arithmetic, constructor values, authority boundaries, catalog and chain policy. Retest every difference from local fixtures. |
| Public test deployment | Separate authorization and reviewed chain-specific build required. Current constructors enforce 31337. Use an identifiable noncanonical test stack, explicit test parameters, verified addresses, constructor links and runtime, monitoring and a retirement plan. Final production amounts need not be used for a disposable test. |
| Ethereum mainnet | Separate release authorization after final policy, independent professional review of the exact build, remediation and retest, independent build and deployment verification, real dependency checks, operational custody, incident response and canonical address publication plan. No assumed recovery mechanism. |

## END 9

## START 10 · Outstanding owner decisions

One- and two-character names remain withheld at launch. This local minimum of three includes no release mechanism. Preserve future options by deciding the release policy **before** freezing an immutable production issuer. Reserved-name release authority, premium pricing, extension creation authority, exact ETH tiers, treasury configuration and emergency policy remain deferred. One full MOOP remains provisional. No privileged mint, adjustable discount, additional token, pause or upgrade mechanism was introduced.

## END 10

## START 11 · Recommended next stage

After explicit approval, begin with an isolated application specification and local fixtures for registration, ownership and typed resolution. Define rejection cases for mismatched deployments, changed intent, stale reads, missing payment destinations and forwarding receivers before connecting a wallet. No remaining finding prevents this bounded work under the gates above.

## END 11

## START 12 · Decision

**GO for owner review and recommended local baseline designation.** Conditional GO for future isolated application work only after separate authorization. **NO-GO now** for wallet or frontend integration, marketplace work, new features, public testing, production configuration freeze and mainnet deployment. Work stops at v0.5.6. No v0.6.0 work has begun.

## END 12
