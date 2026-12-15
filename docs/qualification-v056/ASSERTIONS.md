# v0.5.6 · Ownership and record assertions

[Report](COMPLETION_REPORT.md) · [Coverage](COVERAGE.md) · [Machine results](results.json) · [Original assertions and limits](../qualification-v055/FORMAL.md)

## START 2 · Six requirements

The boundary is **one successful ownership update**, after all checks in the operation and before any external receiver code. A reverted call leaves no committed transition. For direct transfer the checks include matching `from`. A receiver can execute another transition. The final transaction state need not equal the state at the first update.

| v0.5.5 assertion | Exact condition and path | v0.5.6 verdict |
|---|---|---|
| `authorized_transfer` | For an issued ID, `transferFrom` returns only if the prior holder equals `from` and the caller was that holder, its token delegate or its account operator. `_msgSender → _update → _checkAuthorized`. | **Counterexample before fix. Safe in patched ownership CHC.** The separate array model also requires an existing owner and nonzero caller, even with empty approval. |
| `moved_and_cleared` | After that transfer, `ownerOf(id) == to` and `_getApproved(id) == 0`. OZ `_update` clears via `_approve` and writes the new owner. | **Safe in ownership CHC.** Account grants are separate and can still authorize the same address. |
| `transfer_generation` | The registry `_update` returns with `epoch[id] == old + 1`, even on self-transfer. | **Safe in ownership CHC.** Checked addition reverts at the maximum. The array model also proves strict growth on mint and transfer. |
| `no_double_mint` | A returning `_mint(to,id)` implies prior `_ownerOf(id) == 0` and resulting `ownerOf(id) == to`. The previous holder comes from the base update. | **Safe in ownership CHC.** This proves an ID vacancy condition. Name uniqueness additionally requires canonical identity, one authoritative deployment and no burn or other writer. |
| `payment_reset` | Immediately after a successful change, `Stamped.payment(id) == address(0)` for every old destination, including a previously current payment. | **Proved in composition under the assumptions below.** CHC proved the stamp transition and extracted payment branch. Direct combined search timed out. |
| `content_reset` | At the same point `Stamped.content(id).length == 0` for arbitrary prior bytes, even if the old holder returns. | **Proved in the same conditional composition** with the actual byte-return branch. Direct combined search timed out. |

The original four ownership assertions are retained verbatim apart from scalar epoch access. They run on a reduced source slice. The two resets use stronger intermediate facts sufficient for the original getter predicates. This evidence does not convert the original six solver timeouts into successful runs of the original harnesses.

## END 2

## START 3 · What was proved and how the pieces fit

### Why decompose

The [v0.5.5 log](../qualification-v055/formal.json) recorded four-second Horn-query timeouts. All four ownership queries combined unconstrained setup, multiple nested mappings, balance updates, inherited dispatch and custom errors. The compiler also reported unsupported custom error expressions (8364). Authorization needed prior grant lookup, movement needed two post-state reads, generation needed checked arithmetic through the same update and mint needed its returned prior holder. Even the simple final comparisons shared the large transition relation. Neither timeout nor an unsupported diagnostic establishes a counterexample.

Both reset queries needed a history invariant linking two stamped structures to a changing owner and epoch. Payment also traversed the shared dynamic-content state. In this run `records` removed token mapping indices and validation, retaining all accepted writes and admitting extra byte strings. Both reset checks still timed out. `lengths` replaced bytes with arbitrary length and both still timed out. `induction` used only successful writes and changes. CHC proved `stamp_bound` and `content_reset` there, with `payment_reset` still unknown due to timeout. This points to the cost of inferring a shared invariant across branches. No single solver bottleneck was established. Further time extensions were unnecessary.

### Ownership projection

[units.py](../../experiments/v056/units.py) verifies the regenerated v0.5.5 Ownership and Records input hashes. The historical builder extracts the pinned ERC-721 functions and registry update. `original` reconstructs the old caller path. `ownership` adds the current registry override from source. Both reduce the touched ID to scalars, admit arbitrary prior holder, token approval, operator flag and uint256 generation, and keep the actual transfer and mint checks. The relevant operator lookup concerns one holder/caller pair in a step. Arbitrary setup includes all values for that pair. This abstraction cannot establish account-grant persistence across calls.

Every owner and token approval access on these paths uses the same ID. Two unchecked balance writes are omitted because neither controls success nor feeds the selected observations. Eight custom error payloads become `require(false)` at the same guards. Balance accounting, gas, revert data, log correctness and arbitrary inherited functions are outside this projection. `transferStep` first calls `ownerOf`, so absent IDs require separate evidence. No assumption excludes caller zero.

### Record induction and composition

Let E be the generation of one ID, P its payment stamp and C its content stamp. [Registry](../../protocol/src/DomainRegistry.sol) and [records](../../protocol/src/Records.sol) supply the following correspondence by inspection.

1. All three start at zero. No upgrade, external initializer, burn, administrative setter or second epoch writer exists in this build. A getter on an absent token reverts in `ownerOf`.
2. `_authorize` checks the actual holder and exact expected E using `_snapshot`. `setPayment` writes P = E and leaves content untouched. `setContent` writes C = E and leaves payment untouched. Neither can advance E. Clearing is also a stamped write. Therefore P ≤ E and C ≤ E survive either action. The `stamps` CHC unit admits **any** actor, including pre-mint writes, at the matching generation. This overapproximation is used only to prove freshness.
3. Every successful mint or transfer reaches the same registry update. The base update changes ownership and clears any prior token approval. Neither record changes. The sole checked increment occurs before any receiver interaction. Thus P and C are both strictly below the new generation. CHC proved `both_strictly_older` over arbitrary sequences in `stamps`. The separate `induction` bound also supplies the precondition for `reading`.
4. `reading` supplies arbitrary typed memory values in place of storage and the snapshot, with the old stamps bounded by the old E. It increments once and evaluates the extracted getter branches against that new E. Both return the required empty values regardless of payload. This is the same increment as step 3, never two increments. The real snapshot uses the same live ID and E. An intervening write cannot occur inside the update.
5. Repetition preserves this reasoning. Reacquiring an ID cannot restore an older stamp. Updating one sibling leaves the other unchanged. A holder can explicitly republish the same data. Receiver actions begin in the post-update state and can write, approve or move again under ordinary checks. A reverting call rolls back its subtree under EVM semantics. Invalidation is logical and provides no erasure or privacy guarantee.

These steps require faithful source extraction, Solidity storage and revert semantics, no aliasing from hash collisions, and no additional writer or callback before the increment. Source-to-model correspondence is manually reviewed. There is no machine-checked refinement of the full Solidity implementation or compiled bytecode.

### Independent formulation and controls

[compose.py](../../experiments/v056/compose.py) uses Z3 QF_AUFBV arrays, arbitrary 256-bit IDs and epochs, 160-bit addresses, an arbitrary watched ID including aliasing, a current-owner grant flag and abstract content length. It checks initial state and one-step preservation for arbitrary IDs. Absent owners must have zero approval and generation. Both stamps must be at most the generation. The initial condition establishes these facts and every modeled action preserves them. Induction extends those facts across any finite sequence of these steps.

**12 negated checks unsatisfiable** comprise base, preservation, the six requirements, two sibling frames, per-token approval authority and the other-ID frame. **Nine satisfiable controls** include both records live, owner self-transfer, independent single and operator authorization, mint, approve, both setters and the last nonoverflowing increment. These are possible steps under the invariant, without claiming all such states arise from genesis. Three old-caller controls and three missing-increment controls were satisfiable as intended.

This is a simplified model. It encodes the success guards, including mint vacancy and registrar authority, so it cannot independently prove their implementation. Operator changes are represented by arbitrary eligible grants on each step. It does not model digest verification, fees, balance counters, full content bytes, call stacks or chain state. The source slices, model checks and finite execution tests have different scopes. No new bounded model checker verdict is counted. Earlier raw bounded queries remain qualified as in v0.5.5.

## END 3

## START Reproduction

Use the existing local Windows environment from the repository root, Python 3.12 with assertions enabled, pinned solc 0.8.39, existing Z3 4.15.4 and [offline toolchain](../qualification-v055/FORMAL.md). No packages or network access required on this host.

```powershell
python -B experiments/v056/verify.py
python -B experiments/v056/compose.py
python -B experiments/v056/qualify.py
```

The first command requires the old counterexample and every expected safe diagnostic in `original`, `ownership`, `stamps` and `reading`. Only to investigate the exploratory timeouts, run `python -B experiments/v056/verify.py records lengths induction`. These exploratory verdicts are recorded without requiring success. The [bridge](../../experiments/v056/verify.py) sends [SMTChecker](https://docs.soliditylang.org/en/latest/smtchecker.html) CHC queries to the pinned solver via stdin and matches answers by exact standard JSON query hash. It allows 3 seconds per solver query, a 4-second Z3 process limit and 256 MB. The array model uses a 2.5-second per-check timeout and 10 seconds per batch. Compiler safe messages determine CHC verdicts. In the array checks unsatisfiability rules out the encoded violation. Raw query order, hashes and timeout results can vary.

The [integration runner](../../experiments/v056/qualify.py) needs the retained `local/v050/moop-runtime.hex` and `local/v055/Ap/out` comparison build. Keep these local prerequisites. If the old build is missing, recreate it from the verified v0.5.5 checkpoint in a separate directory with its pinned tools and cached inputs. Running the historical suite against changed sources would invalidate the comparison. For formatting and lint use the pinned Forge in `protocol` with `forge.exe fmt --check` and `forge.exe lint --offline src/Registrar.sol src/DomainRegistry.sol src/Records.sol`.

Ignored outputs go to `local/v056`. Compare the seven named JSON reports with `chc` in [results.json](results.json), `composition.json` with `composition` and `integrated.json` with `integrated`. Check input digests, named verdicts, counters and measurements. Logs and generated source slices stay local.

## END Reproduction
