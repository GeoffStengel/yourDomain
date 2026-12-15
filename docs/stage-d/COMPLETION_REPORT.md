# YourDomain v0.4.0 experimental · Local qualification

14 December 2026 · **Stages B, C and D passed locally. Hold v0.5.0 for owner review.** The site remains the independent v0.3.2 simulation. This experiment has no public deployment or production security clearance.

## START evidence

- [Stage B tool verification and Git history](../stage-b/COMPLETION_REPORT.md) · [Stage C architecture and integration](../stage-c/COMPLETION_REPORT.md) · [Gas, storage and business scenarios](MEASUREMENTS.md)
- [Local receipts](receipts.csv) · [State differences](storage.json) · [Bytecode, artifact and layout data](compiler.json) · [Identity vectors](../stage-c/vectors.json)
- 30 Forge tests passed, zero failed, zero skipped in each of two final clean runs. Seed `0x5944`. Across each run, 25 deterministic tests, four properties at 1,000 cases apiece and one stateful invariant at 256 sequences × 64 calls. No failing seeds or minimized counterexamples. Earlier passing runs included subsets of these tests and are excluded from the counts.
- Six ownership tests, eight registration tests, six policy comparisons, one synthetic layout test, eight qualification cases and one stateful campaign. Four properties cover byte alphabet, fee and identity derivation, cap and exact-value combinations, and token balance thresholds. The stateful handler performed 3,290 moves, 3,222 registrations, 3,336 prohibited-action checks, 3,306 withdrawal actions and 3,230 website actions. Zero handler reverts or discards. Some calls intentionally test inner reverts or zero balances. The invariant reconciles owners, approvals, epochs, record visibility, counts, receipts and ledger. The campaign targets the fixed registrar. Alternative policies have directed tests.
- [Historical cases](../HISTORICAL_VULNERABILITY_ANALYSIS.md) are represented by testBindingAndCopy, testForeignRegistrarAndDeadline, testRates, testFuzzCapAndPayment, testCanonicalAndCatalog, testNeverRegisterWithheldOrUnknown, testTransferAndReacquisition, testTransferCallback and testCallbackRollbackAndOnward. These cover authorization binding, arithmetic, mint scope, malformed labels, stale records, prior rights and receiver order. External projects were never exercised.
- Three Python network tests passed. A simulated wrong client, chain 1, absent process, unauthorized method and HTTP redirect were rejected before any write. Ten existing Node simulation tests passed. The JavaScript identity generator passed syntax checks and matched five Solidity reads. No website browser rerun. No external blockchain RPC, live credentials, wallet pairing, forks or public submissions.
- Two force builds matched across 21 selected registry, registrar, variant, fixture and qualification artifact hashes. Verified settings and actual compiler input bytes. Three independent measurement runs on empty nodes each completed 82 successful transactions. Gas, value, sequence and storage observations matched. Each node exited 0 with its listener closed. Transaction hashes identify the first sample and are excluded from the equality test. Independent integration runs repeated ownership and metadata checks.
- Warnings included missing offline signature labels, local paths in build metadata and optional invariant selector getters absent in the minimal harness. Forge exercised all five intended handler functions. Lint flagged timestamp dependence, external calls and callback/event order. Commit windows intentionally use chain time. Withdrawals debit before calls and use a lock. Issuance reentry and failed sends were tested. A recipient can transfer onward before Registered is emitted. Treat the event recipient as the initial recipient and read current ownership from the registry. No assurance against every compiler, callback or custody failure.
- A development scan flagged OpenZeppelin file checksums next to access-control path names. Verified the public hashes and replaced the verbose representation with a deterministic digest over 249 installed files. The scanner remains active. The reviewed receipts CSV is accepted as text by the local hook. Negative hook tests passed again. No subsequent staging or commit.

## END evidence

## START resource and change inventory

The final accounting covers roughly 420 MB of logical file content including the original project, 36 pre-existing screenshots, Git, backups, downloaded archives, tools, generated outputs and reports. The pre-inventory snapshot was 419,974,301 bytes. Rounding leaves room for this report's final edits and changing Git metadata. The install contains 253,448,009 bytes, project-local Stage B materials 149,147,444 bytes and protocol directory 14,733,445 bytes. The 2 GiB allowance was respected. Content sizes exclude filesystem allocation overhead and RAM. Extraction selected members directly into the install. No additional installation tree was created. There was no continuous peak-disk monitor. Download bodies including verification and retry responses totaled 148,630,831 of 180,000,000 bytes.

The only changed baseline input was .gitignore. Relative to that commit, CHANGELOG.md is modified and 25 files are new. All subsequent changes are unstaged.

- docs/stage-b contains COMPLETION_REPORT.md. docs/stage-c contains COMPLETION_REPORT.md and vectors.json. docs/stage-d contains this report, MEASUREMENTS.md, compiler.json, receipts.csv and storage.json.
- protocol contains foundry.toml and pins.json. Its src directory contains DomainRegistry.sol, Registrar.sol and experiments/Comparisons.sol. Its test directory contains Fixtures.sol, Ownership.t.sol, Qualification.t.sol, Recovery.t.sol, Registration.t.sol and Variants.t.sol. Its scripts directory contains chain.py, local.py, measure.py, report.py, test_chain.py and vectors.mjs.
- All 28 website files matched their original hashes. Root README, tests README and docs roadmap SHA-256 values remained unchanged at 3F4431FD36B9AF918C54D7DF56D09DA05D895DDDF6688149AE205E6DAB66AE6B, 63CCF9CD97FEB455C5972A222782C5B3D17F9F61B72CE6BDF17F6292A65FCFC2 and 5E5BEDC7C96D8012F7A56F228662532DE9FA2BA6CD849CCA4900FC3E7995D116 respectively.

## END resource and change inventory

## START decision record

| Choice | Measured cost and state | Trade-off and recommendation |
| --- | --- | --- |
| Fixed A or adjustable B | First eight-character sale 232,296 vs 235,119 gas. B adds base, pending and time slots. Schedule 69,410 and execute 28,782. | Prefer A for minimal authority and predictable ETH. The fixed price cannot adapt to a sustained ETH move. B uses immutable doubled ratios and one proposer with 0.005–0.020 ETH bounds, roughly 10% steps and a two-day delay. Anyone may execute. A compromised proposer still has timing discretion. B can cause retries. No owner writes. |
| MOOP 10/15/20% | First sale 241,104 / 241,104 / 241,080 gas with the local mock. Immutable rate and token. No eligibility ledger. | Model repeated qualification. A thousand fully eligible entry sales generate 9 / 8.5 / 8 ETH. Favor 10% for downside planning and retain 15% as midpoint. Temporary holdings suffice. No rate selected. A real token's gas and reliability can differ. |
| Short-name exclusion, public opening, premium | No opening slot for exclusion or immediate premium. Separate opening flags cost 45,769 and 45,748 gas. Two-character first open sale 229,547 gas. Premium first single 226,368. | Keep three minimum. The isolated opening uses immutable 7/14-day delays and permissionless execution, requiring a strictly later commit block. No reserved holders or scheduling key. Once open, permanent. Compare experimental 2 and 10 ETH only. Wealth and ordering can still concentrate supply. Defer production amounts and timing. |
| Current owner payment | No payout slot, platform fee or transaction for external reads. Two-call probe measured 6,234 then 1,728 gas inside a transaction. | Prefer direct reads for the next experiment. Owners may be escrow, unable to receive ETH or unable to release funds. Old signed recipients remain payable after a sale. Show full owner and custody warnings. Evaluate opt-in recipient records separately if needed. |
| Fixed vs replaceable support | Fixed registrar runtime 7,027 bytes. Reader deployment 223,914 gas. User-selected reader replacement 27,053 and one preference slot per opting account. | Keep one fixed issuance route and independent readers. A user-selected reader may lie but lacks mutation authority. Raw replacement minting and automated registrar migration are deliberately excluded. A fixed defect could strand future sales. |
| Immutable ownership vs proxy | Immutable registry deployment 3,595,243 gas. Toy proxy deployment 238,175 and implementation change 29,538 with an implementation slot. The toy omits ERC-721 and cannot estimate proxy savings. | Controller can invalidate state interpretation through layout changes. Unauthorized replacement failed and initialization was single-use in the fixture. Separate implementation storage remained independently initializable. Reject a general ownership upgrader. Multisig and timelocks constrain timing and quorum, without preventing a harmful authorized implementation. |
| Voluntary migration | Duplicate-claim demonstration only. No migration transaction, cost or extra state in the reference. | Two registries accepted the same identity with different owners. Require provable exclusivity, explicit current-owner consent and atomic source treatment before reconsidering migration. No reliable recovery from disputed source data. |
| Emergency limit | No default pause. Isolated one-use pause costs 43,615 gas, one expiry slot. Registration 236,535 gas. | A guardian can delay commits and reveals once for an hour. Expiry may waste customer gas. Existing transfers, records and lookups remain available. Keep the reference free of pause authority. Consider bounded quorum protection only after a separate policy review. |
| Pull vs direct settlement | First sale 232,296 plus a batchable withdrawal of 46,371 vs direct 219,590 gas. Direct leaves accrual at zero. | Prefer pull. Direct relies on recipient success during each sale. Pull keeps treasury outages away from buyers and requires later gas from the withdrawing treasury. No surplus sweep. |

No general production proxy, privileged replacement issuer, migration mint, recovery key, live MOOP binding, production treasury, governance multisig or payment router was introduced. The two-approver wallet tests receipt and release of ETH. It is not a production governance implementation. A fully replaceable registrar, individual payment records and bridge experiments have no measured costs because they were excluded.

## END decision record

## START reproduction and hold points

Use the installed native tools and the checkout's `protocol` directory. Paths in [foundry.toml](../../protocol/foundry.toml) and [chain.py](../../protocol/scripts/chain.py) are specific to the reviewed Windows installation. Reverify [pinned hashes](../../protocol/pins.json) and trust evidence before using another location. The source digest is SHA-256 of compact sorted JSON mapping relative POSIX paths to lowercase SHA-256 digests. Use no production account or external provider. From the project root in PowerShell, with no overriding Foundry configuration:

```powershell
Push-Location protocol
try {
    $forge = "$env:LOCALAPPDATA/YourDomain/v0.4.0/bin/forge.exe"
    & $forge test --offline --force --fuzz-seed 0x5944 -vv
    if ($LASTEXITCODE) { throw 'Forge failed' }
    foreach ($script in 'test_chain.py','local.py','measure.py','report.py') {
        python -B "scripts/$script"
        if ($LASTEXITCODE) { throw $script }
    }
} finally { Pop-Location }
```

The integration runner checks the dependency tree and source inputs before deployment. The measurement runner checks existing snapshots. The report script regenerates compiler.json. No network fallback. Local setup helpers, verification materials, baseline backups and synthetic test objects remain ignored under local/stage-b. Git safeguards are machine-local. The owner handles all pushes.

**NO-GO for automatic v0.5.0.** Obtain owner review of fee permanence, demand and reserves, optional discount exposure, short-name availability, receiver safety, catalog policy, deployment wiring, recovery constraints and review budget. Independent review is necessary before any production decision. Local fixtures use synthetic identifiers, deterministic accounts, mocked balances, chain-specific constructors and a simplified URI syntax. No marketplace interoperability, full CID validation, broad adversarial review, production gas optimization, public-chain ordering or live token compatibility was established.

## END reproduction and hold points
