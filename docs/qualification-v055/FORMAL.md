# Solver, proof boundaries and reproduction · v0.5.5

## START 2 · Isolated installation

**Installed for local analysis only.** Z3 4.15.4 x64 from [Z3Prover's Python packaging](https://github.com/Z3Prover/z3/blob/z3-4.15.4/src/api/python/setup.py), distribution [z3-solver 4.15.4.0 on PyPI](https://pypi.org/project/z3-solver/4.15.4.0/). No reusable Z3 was found on PATH, in the active Python environment, known project tool directories or checked common installation paths. No full-disk search. The local Windows x64 machine reported 166,584,172,544 bytes free before acquisition.

| Verified item | Value |
|---|---|
| [PyPI release metadata](https://pypi.org/pypi/z3-solver/4.15.4.0/json) | `z3_solver-4.15.4.0-py3-none-win_amd64.whl`, 16,259,597 bytes downloaded once |
| SHA-256 | `00e35b02632ed085ea8199fb230f6015e6fc40554a6680c097bd5f060e827431` |
| BLAKE2b-256 | `03d6a0b135e4419df475177ae78fc93c422430b0fd8875649486f9a5989772e6` |
| Archive | 39 unique members, 38,023,796 bytes uncompressed. CRCs, RECORD paths and all applicable lengths and SHA-256 entries matched. |
| Installed member | `z3_solver-4.15.4.0.data/data/bin/z3.exe` only, 17,872,384 bytes, PE machine 0x8664 |
| Executable SHA-256 | `7216cbdf7160d014a8f7032af033a17512448199cf4f464c09302d8869c2288d` |
| Local footprint | Ignored `local/v055/z3-4.15.4/z3.exe` plus retained verified wheel = 34,131,981 logical bytes. Whole local/v055 including generated comparison project and logs measured 45,236,753 bytes. Excludes normal protocol build caches and the separate backup. |

The [published wheel](https://files.pythonhosted.org/packages/03/d6/a0b135e4419df475177ae78fc93c422430b0fd8875649486f9a5989772e6/z3_solver-4.15.4.0-py3-none-win_amd64.whl) matched both HTTPS registry digests and the official project link. PyPI reports no detached signature or published provenance for this file. This verifies consistency with the trusted distribution, with no independent publisher signature. RECORD checks alone cannot authenticate a publisher.

Preflight checked the executable and ran positive and negative compiler queries in a disposable directory before moving the identical executable into the isolated tool directory. Windows system and Visual C++ runtime libraries were already available. The wheel's conditional Python dependency only applies before 3.9. No pip install, bundled DLL extraction, system PATH edit, runtime package, extra solver or administrative system change. Network access was limited to public research, package metadata and this approved solver acquisition. No project code was submitted for verification.

### How to reproduce

From the repository root use existing Python 3.12.5, pinned Windows tools, the verified solver and cached test runtime. The old transition inputs are in `local/v054/smt`. If absent, regenerate only those inputs with `python -B protocol/scripts/record_probe.py`. Its native Z3 discovery warning is expected on this setup.

```powershell
& .\local\v055\z3-4.15.4\z3.exe -version
python -B experiments/v055/verify.py
python -B experiments/v055/qualify.py
python -B -m unittest discover -s protocol/scripts -p 'test_*.py'
```

The [bridge](../../experiments/v055/verify.py) checks both executable digests. For a short replay append unit names, for example `python -B experiments/v055/verify.py intended negative Authorization`. Named runs print diagnostics without replacing the full report. Full results go to ignored `local/v055/formal.json` and `tests.json`. Compare source digests, named verdicts and counts with [formal.json](formal.json) and [tests.json](tests.json). Raw solver query IDs can vary across compiler processes. In the protocol directory use pinned `forge.exe fmt --check` and `forge.exe lint --offline src/Registrar.sol src/DomainRegistry.sol src/Records.sol`.

Direct `solvers: z3` preflight returned compiler diagnostics 8158 and 7649. Adding the executable to the temporary process search path alone did not resolve discovery. The working route uses [Solidity SMTChecker](https://docs.soliditylang.org/en/latest/smtchecker.html), standard JSON and external SMT-LIB2. The compiler supplies queries. Z3 runs locally over stdin. The bridge returns CHC responses against exact query hashes in `auxiliaryInput.smtlib2responses`. Reordered queries are solved separately. The compiler must report a safe check explicitly (9576). Query count is not assertion count.

## END 2

## START 3 · Formal results by security property

**25 safe compiler diagnostics in the intended harnesses, six unresolved assertions. No whole-system proof.** The 25 include four checks in the previous simplified transition model. Counts exclude the deliberately faulty control, raw bounded queries and test results. One property may need multiple assertions, and a safe assertion often establishes just a necessary condition.

| [Harness](../../experiments/v055/harness.py) | Safe | Unresolved | Scope of formal evidence |
|---|---:|---:|---|
| Ownership | 0 | 4 | OpenZeppelin transfer and mint slice plus actual registry update override. All four timed out. Unsupported custom error expressions also reported. |
| Authorization | 2 | 0 | Extracted OpenZeppelin predicate and reverting check over arbitrary owner, spender, token approval and account grant. Preserve rejection branches, replace custom error payloads with require(false). |
| Mint | 1 | 0 | Extracted OZ mint guard with arbitrary prior owner returned by a modeled update. Revert payloads erased. |
| Records | 6 | 2 | Integrated setters, authorization, getter expressions and mappings with a modeled owner/generation source. Both generic transfer-reset assertions timed out. |
| Profile | 3 | 0 | Actual pure validator body. Successful calls have supported size and the appropriate header. No full Ed25519 proof. |
| Economics | 3 | 0 | Actual tier and fee bodies with modeled external token observation and exact eligibility comparison. |
| DemoCatalog | 2 | 0 | Integrated catalog with assertions added at the successful write. Height always positive and prior height zero. |
| Lifecycle | 4 | 0 | Exact cleanup body with frame assertions, modeled commitment consumption and issuance. Unsupported code-length expression limits issuer conclusions. |
| intended | 4 | 0 | Prior one-transition specification, independent of the Solidity implementation. |

### Ownership

| Requirement | What the evidence establishes | Still open |
|---|---|---|
| Unauthorized transfer | Predicate equivalence and rejection proved in Authorization. Tests cover token, global and missing approvals. | Proving the entire external transfer, hook, approval clear and callback path remains open. |
| No administrative confiscation | ABI, inheritance and call-path review found no special transfer route. Negative tests include treasury, former holders and unapproved callers. | No universal noninterference proof. An administrator separately approved by a holder has ordinary ERC-721 rights. |
| No duplicate registration | Mint lemma requires a zero previous owner and nonzero recipient for success. Integrated duplicate and competing reveals reject. | Requires real update return semantics, unique canonical ID, hash collision resistance and no bypass. Broad mint query timed out. |
| No unauthorized mint | Lifecycle verifies sender equality, short-label gate and prior vacancy in the model. Integrated foreign issuer and reserved-label tests pass. | Code-length test unsupported. Constructor pairing, digest, catalog and safe mint are not jointly proved. |
| No ownership expiry | Direct review of ownerOf and all writes, plus simulated age jumps. No token expiry field or time-conditioned owner path. | No temporal proof over a changing chain or arbitrary future account control. |
| No administrative rule rewrite | No proxy, delegatecall path, upgrade selector or issuer setter in the integrated stack. | Static evidence only. Requires authentication of the intended stack and immutable code environment. |

### Records

| Requirement | What the evidence establishes | Still open |
|---|---|---|
| Only owner can write | Both successful setters imply caller equality and exact expected generation in Records. | Actual registry snapshot binding reviewed and tested. Model supplies owner and epoch. |
| Approval alone grants no write | The same implication holds for arbitrary callers. The intended control separately admits an arbitrary transfer grant. | A delegate may first transfer to itself and become owner. |
| Previous-owner records disappear | Intended model proves a past stamp cannot equal the next generation. Actual transfers, self-transfers, round trips and callbacks passed. | Both unbounded Records reset queries timed out. A new owner may deliberately republish identical data. |
| Previous management ends | Owner-only rule plus modeled distinct-owner exclusion. Direct attempts, stale transactions and token approval clearing tested. | Account-wide grants issued by the buyer can already include the seller. Unchanged smart-account ownership may hide a controller change. |
| Payment cannot revive content | Payment setter preserves the content stamp in Records. Stale-content and ordered-write tests passed. | Requires a previously stale stamp and monotone generation. Combined induction remains open. |
| Content cannot revive payment | Content setter preserves the payment stamp in Records. Reverse-order tests passed. | Same monotonicity obligation. |
| No owner fallback | Getter implication proved in Records. A nonzero result requires the stored destination and current stamp. | Clients must refuse zero, failed and stale payment reads. Owner lookup remains a separate API. |
| Reject malformed and oversized identifiers | Validator lengths and both binary headers proved as necessary conditions. Targeted malformed vectors, key bounds, fuzzing and all unsupported lengths 1–64 tested. | No full proof of key encoding, cryptographic validity, publication or safe retrieval. |

### Registration, economics and extensions

| Requirement | What the evidence establishes | Still open |
|---|---|---|
| Established prices immutable | Economics proves the successful charge follows all six exact local tiers. No setter. | Final ETH amounts undecided. Repeat verification on any change. |
| At most 10% discount | Checked `10 × fee ≥ 9 × standard` and exact discounted amounts over successful calls. | Overflow and divisibility must be rechecked for final constants. |
| At least one full MOOP | Discounted success implies modeled successful 32-byte observation and ≥10¹⁸ units. | Real token truthfulness, assembly and gas behavior rely on tests and assumptions. Momentary balances can qualify. |
| Failed MOOP cannot block ordinary access | Direct branch review, zero-call checks and new full-price purchases under each failed token mode. | Successful-call pricing proofs alone cannot establish liveness. Fresh standard intent needed after failed discounted intent. |
| Replay cannot create unauthorized registration | Modeled deletion makes height fail the strict post-activation comparison. Copied, consumed, competing and recommitted cases tested. | No complete cryptographic or callback proof. Recommitment creates a new timing window. |
| Expired cleanup preserves ownership | Instrumented cleanup preserved an arbitrary watched owner in the model and cleared the selected height. Real cleanup calls no registry. New test checks both records. | Full cross-contract frame proof remains open. |
| Existing extensions cannot be removed or renamed | Integrated demo add path proves write-once via height. No other catalog writer identified. Repeated addition tested. | A future production policy needs new verification. |
| Extension pricing cannot change | Pure pricing is independent of extension. Tested 366 quotes across all three entries. | No proof of future catalog implementation. |
| Catalog privileges cannot edit customers | No such ABI or call path. Catalog-address writes denied and ownership checks exercised. | Structural review and tests only. Production authority remains undecided. |

## END 3

## START 4 · Assumptions and limits

The Solidity compiler uses Cancun, ABI v2 and the legacy code generator. The solver sees source-derived verification units, not the complete deployed EVM. The harness hashes are archived with the results. The original integrated source files remain unchanged. Stamped getters are made internally callable in memory, and assertions inspect the sibling stamp and resulting payee. Snapshot modeling allows any nonzero new holder, including the same address, and increments on every modeled change. A test setup in Ownership permits arbitrary grant and holder storage. There is no special exemption for trusted senders.

The token model accepts arbitrary success, size and word values. It models the guard on return shape instead of executing assembly. Lifecycle abstracts digest-to-intent binding, timing and receiver code. The real code-length predicate was unsupported (7650). A positive equality result cannot authenticate a particular contract. No cryptographic collision, consensus, finality, inclusion, external token supply or user-interface proof is claimed.

**Timeout and unsupported ledger.** A first whole-registry bounded compilation exceeded 35 seconds. A reduced ownership bounded attempt exceeded 25 seconds. For final Horn runs each query had a four-second SMT budget, five-second Z3 cap, 256 MB solver cap and ten-second parent timeout. Four ownership and two reset assertions returned unknown with timeout reasons (6328, “might happen”). Those are unproved. The repeated ownership hashes in the log reflect compiler query ordering. Eight 8364 diagnostics concern unsupported custom error expressions. Diagnostic 2018 in Mint is an artifact of the modeled view-only update.

**Bounded evidence only.** RecordsStep separately asks about each past-or-current stamp after increment. The implication makes the inductive precondition explicit and leaves the unrestricted queries intact. Z3 returned unsat on all nine raw bounded queries. This deprecated BMC backend reported unsupported calls (5729), and recompilations produced changing query IDs. No compiler-confirmed bounded verdict is counted. Neither this run nor the simplified model closes the two timed-out properties.

## END 4

## START 5 · Counterexamples and remediation

The negative control deliberately omits the generation increment. CHC confirmed two violations (6328, “happens here”). A simple witness is generation 1, expected 1, sibling stamp 1 and caller equal to the new owner. Leaving the generation at 1 admits the obsolete expectation and treats the prior sibling as current. Advancing to 2 rules out both. The control retained the other two safe assertions. This validates the sensitivity of those model checks only.

No confirmed counterexample was found in the integrated product during this scoped work. No verified security or correctness defect required production code changes. Added regression coverage and tooling only. No assertion was dropped to turn an unresolved check into a pass.

## END 5
