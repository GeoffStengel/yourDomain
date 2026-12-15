# Security qualification evidence · v0.5.3

## START 9 · Affordable plan and local capability

**Developer checks performed 14 December 2026.** Source and cached artifacts only. The private pinned Windows x64 directory contains Forge, Cast and Anvil 1.10.1, solc 0.8.39 and Gitleaks 8.30.1. Python 3.12.5, Node 22.15.0 and npm 10.9.2 were available. The Solidity tools were invoked via the pinned directory, independent of PATH. No installer, new package, RPC, signing service or broadcast was used.

| Priority | Tool and status | Best use per unit of effort |
|---|---|---|
| 1 | Existing Forge and Python, run locally | Keep deterministic regression seeds and failure minimization. Extend multi-actor invariants for two or more IDs, simultaneous commitments, overlapping approvals and nested receiver transfers. Track coverage of successful operations as well as expected reverts. |
| 1 | Manual data flow, Forge lint, pinned source hashes and advisories, run | Reconcile each write to owner, balance, epoch, approval, records, issuer and treasury. Reproduce artifacts independently on a clean second machine. Recheck advisory ranges, registry identity and compiler flags at freeze. |
| 2 | [Slither](https://github.com/crytic/slither), absent along with crytic-compile | Best next independent static pass if approved. Validate exact compiler inputs and remappings, review call graph, modifier effects, state access, reentrancy and shadowing. Triage every alert against code and tests. Avoid automatic compiler selection or dependency fetching. |
| 2 | [Solidity SMTChecker](https://docs.soliditylang.org/en/latest/smtchecker.html), frontend present, no usable Horn solver | Start with exact pure fee conditions, then bounded record transitions and catalog monotonicity. Require positive and negative controls, no ignored unsupported constructs and explicit unknowns. |
| 3 | [Halmos](https://github.com/a16z/halmos) or [hevm](https://github.com/argotorg/hevm), absent | Pick one after solver validation. Symbolically check actual EVM calls with constrained prestates and short sequences. Check opcode, cheatcode and external-call modeling first. Extend to induction or reviewed specifications for unbounded claims. |
| Defer | [Aderyn](https://github.com/Cyfrin/aderyn) absent and marked retired by Cyfrin | Historical detector set. Avoid introducing an unmaintained tool into a new release gate. |
| Defer | [Echidna](https://github.com/crytic/echidna), Medusa and Certora CLI absent | Another stateful fuzzer is useful only with independent generators or coverage gaps. Do not depend on paid or remote verification. No code uploaded. |
| Before release | Local mainnet fork with approved read-only data, prior results reused | Repeat on a frozen candidate against pinned block hash, runtime and decimals. Test token success and failure, standard independence and representative contract recipients without impersonating a live deployment. No new fork here. |

Availability was checked on PATH, in the known private tool directory and for relevant imports in the active Python environment. No Z3, cvc5, Eldarica, solc-select, solhint, Semgrep, OSV-Scanner, Mythril or Docker was identified in the checked locations. This was not a disk-wide inventory.

**Acquisition planning only.** No installation is requested or authorized. Sizes below are published single artifacts and conservative planning allowances. Dependency closure, compatibility, provenance and disk use still need an exact offline installation plan for approval before acquisition.

| Optional future trial | Published download and provisional budget | Dependencies and decision |
|---|---|---|
| [Slither 0.11.6](https://pypi.org/project/slither-analyzer/0.11.6/) | 765 kB wheel alone. Allow 20–100 MB transfers and 250–500 MB free for isolated environment, wheels and working files. | [Manifest](https://github.com/crytic/slither/blob/0.11.6/pyproject.toml) includes crytic-compile, web3, eth-abi, eth-typing, eth-utils, pycryptodome, prettytable and packaging. Resolve and hash transitive Windows wheels offline before execution. Skip if matching compiler import is unreliable. |
| [Z3 4.15.4.0 packaging example](https://pypi.org/project/z3-solver/4.15.4.0/) | 16.3 MB Windows x64 Python wheel. Allow 100–200 MB for isolated extraction and queries, plus bounded solver RAM/time. | Python, native x64 runtime and matching solver binary or library. An external SMT-LIB2 replay is an alternative to direct compiler loading. This wheel alone does not guarantee solc recognition or compatible CHC semantics. Verify an authenticated compatible distribution first. |

Automated diagnostics screen for patterns. Developer qualification adds project-specific models and manual reasoning. Community review should follow a source freeze, with reproducible inputs, clear issue intake, permission to report privately, triage ownership and retesting. Publication requires separate approval. Seek pro bono or funded independent professional examination of the exact release, including economic assumptions and compiler configuration. Document exclusions, findings and retested fixes. **No professional audit has occurred.** Public comments and tool output cannot fill that gap.

### Reused evidence

The [v0.5.2 method](../qualification-v052/METHOD.md) reports 62 A+ cases per seed at `0x0520` and `0x0521`, seven fuzz properties at 1,000 inputs each and two invariants each at 256 sequences × depth 64 per seed. Both A+ runs passed. The comparative total of 616 cases spans five builds. It is not a fresh v0.5.3 count. The [historical regressions](../qualification-v052/SECURITY.md) include commitment copying, activation timing, replay, cleanup races, callback rejection and forwarding, treasury failures, malformed token replies, stale approvals, transfer-back, malformed pointers and stale sibling writes. Keep minimized failing sequences for every future fix.

[Prior MOOP observation](../review-v051/MOOP.md) at Ethereum block 26,632,368 established 18 decimals and checked real runtime behavior. The chain-1 fork exercised reads. Registration used a separate local environment. Do not describe this as an end-to-end mainnet registration. Repeat when the candidate, external runtime or gas regime changes.

### Fresh reproduction and outcomes

From the repository root, with the existing Stage B cache, trusted pinned remapping and normal Python assertions enabled, run the following offline. The [runner](../../experiments/v053/check.py) reuses the v0.5.2 generator under ignored `local/v052/foundation/Ap`. All EVM state is ephemeral. It refreshes only the generated project and its test outputs.

```powershell
python -B experiments/v053/check.py
python -B experiments/v053/model.py
python -B experiments/v053/probe.py
```

From the generated project run the pinned `forge.exe lint --offline src/DomainRegistry.sol src/Registrar.sol src/Records.sol`. No automatic fixes. The script runs `forge test --offline --force --match-contract FoundationTest --fuzz-seed 0x0530 -vv`. The five [new tests](../../experiments/v053/Foundation.t.sol) are deterministic. An initial three-test pass was superseded by the following five-test pass.

| Test | Final observation |
|---|---|
| Inherited interfaces | ERC-165, ERC-721 and metadata true. Invalid, enumerable and ERC-2981 IDs false. |
| All open lengths and extensions | 61 lengths × 3 demo extensions × 2 modes = 366 matching quotes at one full mock MOOP. Checked the six provisional tiers independently. This covers quotes, not 366 purchases. |
| Same label across two extensions | Token approval cannot transfer its sibling. Transfer advances just one epoch. Operator-for-all cannot edit payment, can transfer and invalidate it. |
| Base64 partial word | Nonzero trailing memory with logical lengths 3, 2 and 1 returned the expected unpadded, single- and double-padded encodings. Test-only direct import uses the existing package. |
| Registration recipient and final owner | Observed mint Transfer, onward Transfer, then Registered naming the initial receiver. Final owner differed and generation was 2. A consumer applying Registered as the last ownership update would be wrong. |

**5 passed, 0 failed, 0 skipped.** The final suite took 28.50 ms in one local run, excluding setup of the build. All three creation and three runtime template SHA-256 values matched [v0.5.2 results](../qualification-v052/results.json) for A+. All 249 dependency files matched the archive and 16 OZ source files were reached. Constructor-specific runtime values and cross-machine reproducibility remain unverified. Forge warned about absolute paths in metadata and a missing local signature cache. Keep raw build info private, prepare deterministic portable paths before any release and reverify the artifacts.

### Forge lint disposition

Exit 0 with **21 warnings** on the three generated source files. Locations apply to this A+ assembly. No warning was suppressed.

| Count | Rule and location | Review |
|---:|---|---|
| 1 + 1 | reentrancy-no-eth and reentrancy-eth, Registrar 139/146 | Both external calls occur under the same lock, after pending/accrual effects. Reverts roll back. Independent commit/cleanup, NFT transfers and views remain reachable. Continue cross-function modeling. Treasury can refuse funds. |
| 2 | reentrancy-events, Registrar 140/148 | Material integration hazard confirmed above. Treat Registered as a sale receipt. Rebuild ownership from ordered canonical Transfer logs plus ownerOf and epoch at the chosen block. Reconcile withdrawals to state and handle reorgs. |
| 2 | missing-events-access-control, Registrar 137/145 | Accrued is a withdrawal limit. Registered and Withdrawn report deltas later in the same successful transaction. No separate authority change. |
| 6 | block-timestamp, catalog 41 and Registrar 76/84/132/133 twice | Timing is intentional. Ordering and missed windows are still risks. Test boundary blocks, deadlines and inclusion delays. |
| 6 | unsafe-typecast, registry 16 twice, Registrar 77 twice, Records 31/32 | Prefix comparisons are intentional with length checks. Timestamp and height narrowing assume values below 2⁶⁴. Document or guard that precondition. |
| 1 | encode-packed-collision, registry 111 | Concatenates JSON, never a signed or hashed identity tuple. Safety depends on alphabet and suffix constraints. |
| 1 | require-revert-in-loop, registry 19 | Fail-fast restricted alphabet with 63-byte bound. |
| 1 | unused-return, Registrar 122 | identify in quote is used for validation by revert. Price depends only on length and discount eligibility. |

## END 9

## START 10 · Formal verification opportunities and results

**Observed solver limit.** [Probe](../../experiments/v053/probe.py) takes the actual pure rate function, reconstructs the discount arithmetic and asks CHC to check 90% and deliberately wrong 91% postconditions over valid lengths with a 5 s timeout. Z3 produced diagnostics 8158 and 7649. SMT-LIB2 produced one query per condition and warnings 5840 and 3996. Neither condition was solved. **Zero SMT proofs.** A quiet compiler exit is insufficient. A future run must prove the intended property and produce a counterexample for the wrong one.

**Finite check.** [Python model](../../experiments/v053/model.py) compared stamped storage against a reference that erases both values on transfer. Breadth-first exploration reached **1,884 states and 102,684 transition attempts**. All six deliberately broken variants were detected, covering fallback, missed increment, retained approval, operator writing, ignored generation and sibling retagging. Scope is one already minted token, two possible holders, one additional actor, two account-grant bits, one token approval, up to two transfers including self and return, boolean field payloads and expectations 1–4. Initial holder is fixed. Grant changes and permitted writes may repeat within this finite graph. Unauthorized transfers are excluded by construction. The model has no EVM, mint, external calls, cryptography, overflow or gas. These are model checks only.

**Evidence key.** L is the adapted [ownership and ledger invariant](../../protocol/test/Qualification.t.sol), R the [dual-record invariant and gates](../../experiments/v052/Gates.t.sol). Both compare against handler state over generated sequences. T means example or fuzz tests. M means the finite model. None implies an unbounded proof for deployed code.

| Property | Current support and qualification | Work required for a defensible stronger claim |
|---|---|---|
| 1. Only authorized transfer | L/R track holders. T covers both approval kinds, invalid senders and the new sibling case. | Symbolically check every external transfer selector against prestate owner, from, token approval or current owner-wide grant. Trace nested transfers separately and distinguish mint. |
| 2. Approval gives no record authority | R, T, M. Owner equality and expected generation checked. | Prove failed direct writes preserve both fields for every non-owner, even if approved. An approved transfer to self can first create real ownership. |
| 3. Old records cannot resolve | L for content, R, T, M. Self-transfer and return invalidate. | Induct on monotone generation, before callbacks. Forbid visibility of old writes. Allow a new owner to deliberately publish identical bytes. |
| 4. Previous management ends | R, T, M. No manager role. Token approval clears. | Prove no old-owner-derived grant survives. A recipient's pre-existing operator grant to the former owner remains effective for transfers. Account-wide grants can apply again on return. Control of an unchanged smart account may change invisibly. |
| 5. No payee fallback | R, T, M. Missing or stale payment is zero on a live ID. Unknown ID reverts. | Prove all read branches including failure. Separately test client refusal to use owner lookup, stale caches or failed RPC. |
| 6. No sibling revival | R, T, M with opposite write orders and clears. | Prove a frame condition for each setter preserving every other field and token. Assume storage hash separation. |
| 7. No double registration | T on duplicate IDs and competing reveals. L tracks issuance counts only. | Induct on permanent existence and immutable canonical identity, including receiver recursion. Assume collision resistance and unique suffix mapping. |
| 8. No unauthorized mint | T against foreign callers and timing bypass. | Trace all writes from unowned to owned through the exact constructor-bound pair. Prove valid pending key, fee, availability and recipient. Code length alone cannot authenticate an issuer. Re-specify any reserve exception. |
| 9. No administrative seizure | T plus absence of privileged transfer or upgrade route in fixture. | Prove noninterference for arbitrary catalog and treasury callers absent ordinary owner grants. Include every future privilege and deployment binding. |
| 10. Immutable extensions and rates | T for demo additions and 366 quotes. No production model. | Prove write-once bidirectional mappings and pure rate equivalence for all entries under compromised admission control. Repeat against approved exact prices. |
| 11. Standard independent of MOOP | T includes failure modes and zero-call expectation. | Prove standard control flow has no token interaction and identical results under arbitrary token behavior, holding other inputs fixed. An expired or discounted intent may require a fresh standard commitment. No inclusion guarantee. |
| 12. At most 10% discount | T on threshold and tiers. SMT unresolved. | Prove charge = price − floor(price × 1,000 / 10,000) only on eligible path. Require safe multiplication and prices divisible by 10 wei for exact 10%. The token's truthful semantics are external. |
| 13. Bounded work | T and [measurements](../qualification-v052/BENCHMARKS.md). Plain transfers 60,994 gas empty or populated. Initial payment 73,901, IPFS 121,072 and IPNS 121,795 in tested frames. | Count worst-case storage touches, memory expansion and writes under a fixed EVM schedule and bounded calldata. No history loop. Arbitrary safe-transfer data, receiver work, revert data and onward calls preclude a fixed end-to-end bound. |

**Practical next specification.** Start with arbitrary distinct IDs, address aliases and nonzero generations. Compare pre/post storage for each successful operation and require atomic rollback on failure. Use a ghost last-write generation per field and a permanent issued set. Split the receiver proof at each external call, establish invariants before control leaves, then permit any valid reentry sequence. Validate assumptions against bytecode and real traces. Record solver versions, budgets, vacuity controls and unresolved obligations. Finite pricing enumeration is cheaper than symbolic exploration of arbitrary strings.

## END 10
