# Integrated qualification and operating costs · v0.5.4

## START 5 · What ran

**Local results, 14 December 2026.** [Machine-readable results](results.json) include case names, seeds, source hashes, compiler output digests and measurements. Experimental [v0.5.2 data](../qualification-v052/results.json) supplies only the comparison column. No fork, public deployment, credential or hardware wallet was used.

| Executed check | Result |
|---|---|
| [Integrated runner](../../protocol/scripts/qualify.py), two forced offline compilations | 71 cases in 18 suites per seed, 142 passes total, zero failed or skipped. Seeds `0x0540` and `0x0541`. Explicitly excluded the network-only MoopForkTest. |
| Eight fuzz properties | 1,000 runs each per seed, 16,000 total inputs. Alphabet, identity/fee, ceiling/value, threshold, cleanup race, digest and metadata isolation, corrupted headers and no sibling revival. |
| Two stateful invariants | 256 sequences × 64 calls × 2 properties × 2 seeds = 65,536 calls. Zero handler reverts. Expected negative low-level calls are checked inside the handlers. |
| Historical Gates.t.sol replay | 16 passes, zero failed or skipped at `0x0520`, including two 1,000-input fuzz properties and one 16,384-call invariant. Separate from integrated totals, with overlapping cases. |
| Original isolated meter | 12 probes per run twice. All reported values and refunds matched. Construction gas independently matched a creation trace. |
| Reproducibility | Both integrated compilations and the separate probe project agreed on all six creation/runtime template SHA-256 values, sizes and method counts. No reproducibility claim for a different machine. |
| Python checks | Seven passes across synthetic chain guards, wrong runtime/immutable rejection and independent wire-shape vectors. The Python header check alone accepts structurally invalid keys. Solidity enforces additional y bounds. |
| [Local integration](../../protocol/scripts/local.py) | Five cross-language ID vectors, canonical stack runtime and immutable binding, both records, transfer invalidation, registration, withdrawal and nested artwork decoding passed. Longest-label specimen produced a 937-character URI and 420-byte SVG. |
| [Anvil receipt capture](../../protocol/scripts/measure.py) | Two independent 75-transaction fixture runs agreed on gas, values, storage deltas and read costs after excluding transaction IDs. Each used a fresh loopback Cancun chain 31337. All three local instances, including integration, exited cleanly with closed listeners. |
| Formatting and lint | Forge formatting check passed. [16 source warnings classified](SECURITY.md), no fixes or suppressions applied by lint. |

The first exploratory suite had 70 cases. The two final runs include the additional mint-forwarding and guard test. The original comparison harness was reused with a fixture alias and constants selecting the combined layer. It compiled unchanged current source bytes, with no source generator or substitute registry. The two clean runs target `protocol` directly. The pre-existing runtime fixture was digest-checked before the real MOOP bytecode test. Only local account balances were simulated. Synthetic failure tests additionally cover absent code, reverts, exhausted gas and incorrect response lengths.

### Coverage and limits

- [Registration](../../protocol/test/Registration.t.sol), [security](../../protocol/test/Security.t.sol) and [qualification](../../protocol/test/Qualification.t.sol) check unauthorized issuer, duplicates, immutable catalog, short labels, commitment copying and reveal competition, post-opening ordering, deadlines, expired entry cleanup, exact ETH and independent standard access. The 366 quotes cover 61 lengths across three local extensions in both modes. A first honest commitment can still lose to another eligible reveal.
- [Records](../../protocol/test/Records.t.sol) tracks the same label under two extensions using separate reference models. Random moves include direct and delegated safe transfers. The reference model clears both values, compares each against the registry and checks generation, owner, approval and aggregate accrual. Wrong senders and stale epochs attempt both setters. A second lifecycle model tracks pending state, supply effects, transfers, content and ledger conservation under its modeled actions.
- [Ownership](../../protocol/test/Ownership.t.sol), [foundation](../../protocol/test/Foundation.t.sol), [review](../../protocol/test/Review.t.sol) and [scale](../../protocol/test/Scale.t.sol) exercise prior-owner rejection, account-wide grants, escrow and retransfer, receiver rollback, callback forwarding, both write orders, treasury isolation and independent resale pricing. Custody is modeled with test recipients. There is no marketplace implementation.
- Compiler warnings about absolute machine paths in metadata remain. Keep raw build information private. An exploratory Forge run also reported missing optional signature-cache and invariant discovery methods. The final runner checked actual targeted handler execution counts and zero reverts. No offline test result establishes mainnet equivalence.

### Reproduction

Run from the repository root on the existing pinned Windows setup, with the existing private Stage B installation, checked cache and `local/v050/moop-runtime.hex`. No automatic installation. The paths in foundry.toml are machine-specific. All generated measurement files are under ignored `local/v054` and normal ignored compiler output. The canonical evidence copy is [results.json](results.json).

```powershell
python -B protocol/scripts/qualify.py
python -B -m unittest discover -s protocol/scripts -p 'test_*.py' -v
python -B protocol/scripts/report.py
python -B protocol/scripts/local.py
python -B protocol/scripts/measure.py
python -B protocol/scripts/measure.py
python -B protocol/scripts/record_probe.py
python -B experiments/v053/model.py
```

Use pinned Forge 1.10.1 from the protocol directory for `forge fmt --check` and `forge lint --offline src/DomainRegistry.sol src/Registrar.sol src/Records.sol`. Recheck the generated results against the archived JSON. Native solc 0.8.39+commit.ce47f2c8, Cancun, ABI v2, optimizer and Yul optimization off, via-IR off, bytecode hash disabled. Unoptimized measurements are comparable within these settings only.

## END 5

## START 6 · Measurements and projections

The [original meter](../../experiments/v052/Measure.t.sol) records isolated Forge frame gas less the reported refund. These samples are not transaction fee guarantees. See [v0.5.2 method](../qualification-v052/METHOD.md). Stack creation excludes any later activation.

| Operation | Experimental A+ | Integrated | Change |
|---|---:|---:|---:|
| Stack creation | 6,289,653 | 6,342,149 | +52,496 |
| First standard commit | 46,806 | 46,954 | +148 |
| First standard reveal | 190,557 | 188,691 | −1,866 |
| First standard total | 237,363 | 235,645 | −1,718 |
| Repeat standard total | 203,163 | 201,445 | −1,718 |
| First discounted total | 246,171 | 244,441 | −1,730 |
| Transfer, empty or both fields populated | 60,994 | 60,994 | 0 |
| Payment, initial / replacement | 73,901 / 36,901 | 73,901 / 36,901 | 0 |
| IPFS, initial / replacement | 121,072 / 47,084 | 121,072 / 47,084 | 0 |
| IPNS initial / content clear | 121,795 / 39,761 | 121,795 / 39,761 | 0 |
| Payment / content reads | 9,735 / 14,711 | 9,735 / 14,711 | 0 |
| Metadata read | 74,596 | 74,392 | −204 |
| Cleanup | 25,166 | 25,166 | 0 |

The gross and refund mix changed with the guard. The aggregate differences reflect all source changes together. No attribution to an isolated optimization is assumed.

| Contract | A+ runtime bytes | Integrated runtime bytes | A+ init including arguments | Integrated init including arguments |
|---|---:|---:|---:|---:|
| Registry | 17,635 | 17,571 | 21,190 | 21,126 |
| Registrar | 8,472 | 8,782 | 30,521 | 30,767 |
| Demo catalog | 2,197 | 2,197 | 2,375 | 2,375 |

Each runtime fits the 24,576-byte limit and each init fits 49,152 bytes under this configuration. The registrar creates the other two contracts. Adding the three init sizes would double-count embedded code.

| Prior names in isolated sample | Standard commit + reveal | Identify | Missing owner | Owner resolution | Transfer |
|---:|---:|---:|---:|---:|---:|
| 0 | 235,645 | 11,622 | 2,928 | 14,171 | 60,994 |
| 100 | 201,433 | 11,622 | 2,928 | 14,171 | 65,794 |
| 1,000 | 201,445 | 11,622 | 2,928 | 14,171 | 65,794 |

The first name opens balance and accrual slots. A transfer retaining other names loses a 4,800 refund. The 12-gas commit variation is consistent with calldata composition. A separate synthetic catalog test measured identical suffix lookup (5,039), quote (22,077) and last-entry resolution (17,206) for 1, 10, 100 and 1,000 entries. It used test storage writes to model density. Only three real demo entries exist.

**Local receipts, separate measurement.** Each discounted branch ran against a snapshot that was restored before the matching standard purchase. First eight-character standard commit and reveal cost 46,954 + 188,883 = 235,837 gas. Discounted cost 46,954 + 197,679 = 244,633. The 63-character standard sample with pre-existing balances cost 46,954 + 259,749 = 306,703. Different fixture calldata and transaction context can change costs. The first standard reveal added five occupied words and removed one pending word. The repeat added three, removed one and updated two. The 63-character case added six, removed one and updated two. No ETH/USD projection or public transaction.

**Bounded local work.** A populated pair occupied six record words, unchanged from A+. Registry layout roots are payments 6, contents 7, fullName 8 and epoch 9. An address and its stamp take two words. A 38- or 42-byte payload takes a stamp, length and two data words. Neither setter walks history. Transfer increments one generation regardless of field occupancy. Old data remains publicly recoverable. Name validation is bounded by 63 bytes and catalog lookups are keyed. User-supplied receiver code, callback chains, safe-transfer data and revert data prevent an absolute end-to-end gas ceiling.

**Projection, not a measurement.** Reusing [the existing capacity model](../qualification-v052/CAPACITY.md), four bare words plus six populated record words for a short name with a distinct owner gives 320 bytes of raw live values per name, or 320 million bytes at one million names. Add 64 bytes per short extension in this layout. Excludes trie overhead, history, indexes, long names, additional pending entries and changing approval state. Storage grows with usage even when the work of an individual operation stays bounded.

**Zero adoption and dormancy.** Simulated idle jumps of 1, 5, 10 and 25 years before first purchase and again with an abandoned intent passed. A separate 100-year jump retained ownership. There is no renewal job, subscription, required keeper, mandatory paid gateway or recurring protocol fee. Cleanup is optional. Transactions still cost gas and maintaining available web content, IPNS publications, independent indexes and infrastructure can incur costs. Future Ethereum behavior and long-run demand are uncertain.

## END 6

## START 11 · Formal status

[The new probe](../../protocol/scripts/record_probe.py) asks SMTChecker CHC about an abstract single transition. It checks former-owner exclusion, transfer-only operator exclusion, old expected generation and sibling invalidation. The negative control deliberately leaves the generation unchanged. On this machine solc reported 8158/7649 for missing Z3/Horn support and 5840/3996 for unresolved SMT-LIB2 output. Four queries for each model were exported under ignored `local/v054/smt`. **Zero proofs and no solver-confirmed counterexamples.** The model assumes the transfer occurred and cannot establish ERC-721 authorization or correctness of actual storage.

Re-ran the [bounded Python model](../../experiments/v053/model.py) with 1,884 states, 102,684 transition attempts and six detected mutations. It compares abstract stamped storage to erasure with one token and up to two transfers. It never executes the integrated bytecode. Actual bytecode evidence comes from tests and traces.

**Smallest practical next step.** If the owner already has a compatible authenticated Z3 executable, using it offline for the exported queries needs no download. None was found locally. A concrete small option for Windows x64 is the [16.3 MB z3-solver 4.15.4.0 wheel](https://pypi.org/project/z3-solver/4.15.4.0/) with its [upstream native binary packaging](https://github.com/Z3Prover/z3/blob/z3-4.15.4/src/api/python/setup.py). Use an isolated directory, existing Python 3.12 and compatible native Windows runtime. Allow roughly 100–200 MB working space. This is an estimate. Verify integrity, provenance, binary contents and solver compatibility before approval. A direct [official x64 release archive](https://github.com/Z3Prover/z3/releases/expanded_assets/z3-4.15.4) is 59.6 MB if a standalone distribution is preferred. Neither was downloaded or installed.

Replay the generated SMT-LIB2 queries offline and bind results to their query hashes. Require a counterexample for the faulty increment and explicit safe outcomes for every intended assertion. Treat timeouts, unsupported operations and unknown results as unresolved. [SMTChecker guidance](https://docs.soliditylang.org/en/latest/smtchecker.html). Next model the actual write and transfer paths with arbitrary callers, grants, distinct IDs, aliasing, reentrancy boundaries and rollback. Independent expert review of assumptions and the compiled implementation remains necessary.

## END 11
