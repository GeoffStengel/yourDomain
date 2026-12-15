# YourDomain v0.5.2 · Comparative architecture and security qualification

14 December 2026 · **Owner review required. No architecture selected for production.**

## START executive decision

**Recommend the security-normalized form of Candidate A, labeled A+, for the next review.** Keep one permanent ERC-721 collection and two owner-written records, each checked against its own saved ownership epoch. A+ has three contracts and no external dependency on a record store. A payment-only edit never touches content or makes an old content record current. That property also holds in reverse. Its cost is one additional occupied word when both fields are used.

**Unchanged A fails two mandatory gates.** It has no separate payment destination and accepts malformed content strings. A+ is an isolated experiment, never a claim that baseline A already meets the requirements. No production-intended source changed.

**B demonstrated genuine storage and failure isolation.** Its ownership runtime was 18.02% smaller than A+'s. An unavailable record contract left transfer and new issuance operational, and a second store could be used without moving NFTs. A failing individual payment method also left ownership operational in A+ and C. All designs can support independent optional stores if the ownership core works. B requires another authenticated address and one cross-contract query per record operation. Two read calls cost 33.40% more execution gas, with no customer transaction fee for ordinary off-chain reads. It cannot recover a broken ownership core. Prefer B instead if the owner requires record storage to be structurally unable to write ownership storage even under an unforeseen implementation defect.

**C was the most space-efficient complete option.** With both fields populated, C used five record words against six. Setting both with payment first saved 9.10%. A payment-only first write cost 3.21% more, and replacing payment immediately after sale cost 11.01% more in the tested state. Its 25 additional core runtime bytes versus A+ are immaterial. Its real cost is the reset rule. Every new-epoch writer must clear the other field before making its own version current. A future missed branch could revive a previous owner's payee. That extra obligation tips the choice toward A+ even though both passed the current tests.

[Architecture diagrams and recovery](DESIGNS.md) · [Exact comparisons](BENCHMARKS.md) · [Test method and limitations](METHOD.md) · [Security and historical sources](SECURITY.md) · [Capacity scenarios](CAPACITY.md) · [Machine-readable evidence](results.json)

## END executive decision

## START measured evidence

The baseline, its normalized form, the separate layer and compact design use the same registration source, catalog rules, transfer hook, fee constants, compiler and EVM target. Bᶜ is a separate-store control with C's storage layout. It isolates contract placement from layout and is included in full results. It confirms the cross-contract read premium persists with compact storage. Measurements use only isolated Forge EVM frames. No network deployment, Anvil transaction, public query or wallet.

| Metric | A as found | A+ normalized | B separate | C compact |
|---|---:|---:|---:|---:|
| Mandatory record policy | **Fail** | Pass in lab | Pass in lab | Pass in lab |
| Contracts in functional stack | 3 | 3 | 4 | 3 |
| First-party source lines under stated rule | 204 | 234 | 245 | 237 |
| Core runtime bytes | 16,187 | 17,635 | 14,457 | 17,660 |
| All runtime bytes | 26,856 | 28,304 | 29,867 | 28,329 |
| Stack creation gas | 5,976,706 | 6,289,653 | 6,686,379 | 6,294,887 |
| First standard commit plus reveal | 237,407 | 237,363 | 237,296 | 237,363 |
| First discounted commit plus reveal | 246,215 | 246,171 | 246,104 | 246,171 |
| Transfer with populated records | 60,905 | 60,994 | 60,905 | 60,994 |
| Additional transfer charge over empty records | 0 | 0 | 0 | 0 |
| Configure both fields, payment first | — | 194,973 | 203,161 | 177,225 |
| Payment and content read execution combined | — | 24,446 | 32,612 | 24,446 |
| Occupied record words, both fields | — | 6 | 6 | 5 |

Per-contract limits apply individually. Every tested core and initializer fits the configured limits. Percentages, separate commits, reveals, activation, initial and subsequent writes, reads, balances, storage controls and refunds are in the [benchmark tables](BENCHMARKS.md) and [raw values](results.json). An isolated epoch increment measured 5,230 gas. The transfer includes that work even when no fields are set.

**Workload sensitivity.** In a narrow scenario where all users set payment first and fraction p later add content during the same ownership epoch, the measured write totals per name are 73,901 + 121,072p gas for A+ and 76,273 + 100,952p for C. C wins this comparison when p exceeds about 11.8%. This excludes transfers, rewrites and deployment. There is no usage forecast. If storage or dual-field adoption outweigh independent field handling, C is a credible alternative. No additional sale or pricing policy is inferred.

**Final test evidence.** All 60 A cases and 62 cases per normalized build passed on both seeds. The runner recorded 616 passing case executions, 68,000 fuzz inputs and 294,912 invariant actions across five assemblies. No final failures, skipped selected cases or handler reverts. Two benchmark runs matched per build. Final creation values agree between completed-frame measurements and CREATE traces. Early exploratory measurements and a stale build-info run were superseded. [Reproduction details](METHOD.md) distinguish the reused historical suite, generated fixture adapters and additional tests.

**Scale.** Actual local name populations of zero, 100 and 1,000 and synthetic catalog populations of 1, 10, 100 and 1,000 showed no count-dependent scan. Initial counters, balance clearing and calldata affect gas. Larger scenarios are projections. At 100 million short names with distinct holders and both records, total raw name, holder and record values are 32 GB for A+ or B versus 28.8 GB for C. Index storage and node overhead are extra. All variants resumed after simulated 1, 5, 10 and 25 year idle intervals. No mandatory recurring on-chain operation was found. No test established public-chain throughput, perpetual hosting, universal wallet compatibility or key survival.

## END measured evidence

## START comparative decision matrix

This matrix compares the three designs **after** the two missing baseline protections are normalized. A as found is disqualified. Evidence labels identify measured differences. Risk and maintenance rankings are engineering judgments. Ties are explicit where the experiment does not distinguish outcomes.

| Criterion | A+ | B | C | Strongest / weakest |
|---|---|---|---|---|
| Ownership security | Shared storage, no arbitrary write API | Separate storage, no core-to-book calls | Same shared boundary as A+ | B / A+ and C tied on fault isolation |
| Record security | Independent stamps and local authority | Independent stamps, immutable external authority | Coupled first-write reset | A+ and B tied / C for future omission risk |
| Simplicity | Two direct, independent field operations | Adds store and provenance | One pair, two reset branches | A+ / B |
| Auditability | Shortest complete source, independent fields | Smaller ownership audit, larger whole-system review | Requires reasoning about write order | A+ / B for total review, C for reset logic |
| Gas efficiency | Lowest first single-field writes | Most expensive record calls, slightly cheaper transfer and issuance | Cheapest paired writes | C paired, A+ single / B on record workloads |
| Storage efficiency | Six record words | Six record words | Five record words | C / A+ and B tied |
| Scalability | Bounded direct reads | Bounded with extra call | Bounded, smaller dense state | C / B on read-heavy workloads. Same asymptotic complexity |
| Dormancy | No heartbeat | No heartbeat | No heartbeat | Three-way tie |
| Recovery | External alternatives possible | Replace record service independently | External alternatives possible | B / A+ and C tied. All weak for core loss |
| Administrative trust | No administrative record role | No upgrade, routing or record administrator | No administrative record role | Three-way tie |
| Marketplace compatibility | Stable ID and public epoch | Same | Same | Three-way tie |
| Long-term maintenance | One canonical address for ownership and records | Version and manifest coordination | Every added field changes reset reasoning | A+ / B for operations, C for schema changes |
| Implementation complexity | 234 counted lines | 245 counted lines and fourth contract | 237 counted lines | A+ / B by measured scope |

**No numerical score overrides a failed gate.** If preventing every record-code defect from ever touching token storage is elevated to a hard requirement, only B provides that boundary. The current requirements do not demand a separate contract. If the decision hinges instead on write economics, the smallest useful follow-up is an owner-approved workload mix of single-field, paired and first-post-transfer writes applied to the existing measurements. No larger minting experiment is warranted.

## END comparative decision matrix

## START development process and next stage

The checkpoint discipline, independent comparisons and explicit negative tests are worth retaining for irreversible code. Repeating full research, provider checks, large state setup and identical test seeds on every small change would consume resources without resolving the remaining decisions. The additional compact-store control was useful once. Retire it from routine runs after selecting one layout.

1. **Owner review now.** Decide shared versus isolated storage, independent versus coupled stamps, acceptable identifier profile and client validation obligations, and confirm the self-transfer reset rule. Agree how clients pin the core and any data-store version. Decide whether irreversible registrar failure with no replacement authority is acceptable.
2. **Only after separate approval**, freeze one candidate specification. Define the immutable extension admission constraints, reserved-claim boundaries, final universal ETH prices, treasury controls, surplus handling and release manifest before irreversible implementation. Authority to add extensions must never confer mint bypass, seizure or customer record rights. Hardware-wallet responsibilities and all actual addresses remain undecided here. One- and two-character public registration stays withheld.
3. Use fast focused tests per change. At milestones run clean pinned builds, named regressions, independent reference vectors, stateful and differential tests and gas drift checks. Add tests for committed transaction recovery, cross-language wire decoding and full IPNS verification, reorg-aware event replay, conflicting provider responses, stale record reads and failure of the proposed production constructor. Include mutation tests that deliberately omit each invalidation branch in disposable fixtures. This review did not test those release paths. Keep raw build outputs private, store concise verified digests, avoid duplicate forks and only refresh external evidence when the code or release decision changes.
4. Require a second implementation review of the selected code and deployment scripts, independent professional audit, remediation retest and reproducibility on another clean machine before considering any production authorization. No audit can restore lost keys or repair an immutable core after an irreversible failure.

**Conflicts to resolve.** Record replacement and a universal canonical destination cannot both be automatic without a routing authority. Prefer explicit client and owner opt-in. Full revocation of all collection-wide operators on individual transfer conflicts with ordinary ERC-721 behavior. Preserve token-specific clearing and disclose existing recipient grants. Strict binary storage cannot ensure safe websites. Permanent ETH prices cannot guarantee affordability. A zero-operator protocol cannot guarantee public service availability.

**Safe to defer.** Marketplace orders, fees and feeds, expanded codecs, child registries, branding changes and optional infrastructure providers. The [marketplace and prior protocol comparison](SECURITY.md) requires no ownership change. Detailed MintMachine investigation remained out of scope.

**Recommendation for next stage.** GO for owner review and, if approved later, a narrow specification and independent verification plan for one candidate. NO-GO for an automatic merge, wallet integration, marketplace implementation, production contract replacement, v0.6.0 or deployment.

## END development process and next stage

## START preservation and delivery

A private v0.5.1 checkpoint was captured before source work. Archive CRC, all 175 paths and individual SHA-256 digests matched. The backup is on this workstation only.

| Recovery file | SHA-256 |
|---|---|
| `local/v051/checkpoint.zip` | `7955712934a3fbced9bb04c6b47564681b61c46f6692223ac44477739670e29c` |
| `local/v051/sha256.json` | `a9f0bfaa4cfa4920901a93c7f578e6330fe8eeb8f6d04920b1a1ece9e9d96fbd` |

The 13 new nonignored files are confined to two directories.

- `experiments/v052/` contains `Records.sol`, `Gates.t.sol`, `Measure.t.sol`, `prepare.py`, `run.py` and `tables.py`.
- `docs/qualification-v052/` contains `COMPLETION_REPORT.md`, `DESIGNS.md`, `METHOD.md`, `SECURITY.md`, `BENCHMARKS.md`, `CAPACITY.md` and `results.json`.

Ignored backup, test projects, cache and logs under `local/v051/` used about 148 MB of logical file contents. No installation, substantial download or state fork. The entire prior nonignored tree was preserved including historical research, test sources, protected README files, roadmap and 28 website files totaling 98,526 bytes. The simulation remains v0.3.2. The scripts and report do not change its behavior.

Branch `main` remains at `ed6b68850f7cd273b7fec3b66e32f2d0bdfa5d68`. Relative to that Git baseline there are 19 previously modified tracked paths and 73 untracked nonignored paths including this review. No staged changes, new commit, tag, push or deployment. Only disposable test VM construction occurred. The checkpoint and new files were scanned with the existing secret safeguards. No private credentials or device access. This report stops for owner review.

## END preservation and delivery
