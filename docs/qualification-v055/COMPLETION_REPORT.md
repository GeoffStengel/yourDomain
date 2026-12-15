# YourDomain v0.5.5 · Formal verification and integrated security hardening

14 December 2026 · **Local qualification complete. Awaiting owner review.**

## START 1 · Executive summary

Candidate A+ remains the selected architecture. **All 75 integrated tests passed.** The new regressions covered callback rollback and retry, copied-commitment cleanup, full-price access during token failure and unsupported content lengths. The 16 lint warnings were reviewed individually. No confirmed security or correctness defect required a production contract edit. Gas, compiled contract templates and storage layout matched v0.5.4.

The isolated Z3 installation works through Solidity's SMT-LIB2 interface. Solidity reported **25 safe assertions across scoped source checks and simplified models**. Six larger assertions timed out, including the combined transfer and record-reset checks. Two expected failures were confirmed in a deliberately faulty model. No whole-protocol proof or independent professional audit exists.

**GO for owner review only. NO-GO for production release, wallet integration, marketplace work or public deployment.**

- [2–5 · Solver installation, commands, all 23 properties, assumptions, unknowns and controls](FORMAL.md)
- [6–9 · Lint classifications, OpenZeppelin and Ethereum compatibility, adversarial results and costs](SECURITY.md)
- [Solver query hashes and compiler diagnostics](formal.json) · [Integrated tests, template hashes and gas results](tests.json)

## END 1

## START 10 · Residual risk

- The complete ERC-721 transfer, approval clear, generation step and duplicate-mint composition remain unproved. Neither unbounded record-reset property closed. Correctness still depends on the integrated override, every call path and the absence of bypasses. Current adversarial evidence is finite.
- A shared immutable core limits recovery. Constructor wiring and canonical deployment authentication are essential. Ownership has no expiry, administrative seizure, forced recovery or privileged record writer. Ordinary account-wide operator grants can still enable a sale. Changing the controller of a smart account may leave NFT ownership unchanged.
- A recipient can forward before the historical registration receipt. Future clients must read canonical ownership, generation and explicit payment records, refuse stale or missing destinations and handle reorganizations. Authenticated content may still be unavailable or unsafe.
- The token check assumes a truthful external balance. Temporary holdings can qualify. A failed discount request requires a fresh standard intent. Transaction inclusion, ordering, treasury availability and signed-payment race risks remain.
- Actual analysis used local chain 31337, demo suffixes and provisional ETH amounts. No public fork or independent second machine was used. Source checks, Z3, Foundry and manual review cannot substitute for independent professional assessment. YourDomain remains professionally unaudited.

## END 10

## START 11 · Deferred owner decisions

No authority or business policy was added. One- and two-character names remain withheld from ordinary registration, with no pre-mint or claim exception. Any future release path must be approved and qualified before freezing an immutable issuer. Exact beneficiary or public release terms, premium pricing, admission powers, final universal ETH tiers, treasury configuration and emergency policy remain open. No pause was implemented. No wallet or hardware device was contacted or assigned a role.

## END 11

## START 12 · Recommended next stage

If separately authorized, prioritize a focused verification pass on the six open assertions. Establish the ownership-generation invariant at mint, preserve it across every transfer and write, and verify it immediately before each receiver callback and after rollback. Model zero-auth internal issuance separately from externally authorized transfers. Retain the failed-control tests and require explicit counterexamples for intentionally wrong rules. Resolve outstanding policy decisions before release-oriented implementation. Seek independent review of the exact final build and retest any fixes. No additional installation is needed to review this evidence.

## END 12

## START 13 · Disposition and workspace

**Owner review is the stopping point.** Passing local tests does not authorize a subsequent engineering or release stage.

The ignored v0.5.4 checkpoint was created and verified before changes. It covers all 205 tracked and nonignored untracked files, including changes outside HEAD. `local/v054/checkpoint.zip` contains 480,250 bytes, SHA-256 `f2aec23ff49203b74146fd89bd4c446aadfcdb3f6dd93055916ddacbd8ceedf9`. `local/v054/sha256.json` contains 21,156 bytes, SHA-256 `78c0b8c3e007c3fd10c418ed53bf2193d64e9f3c0eae4c5099d7eac40b035940`. Archive CRCs, membership and contents were checked. The final comparison found all 205 originals unchanged, including protocol sources, historical experiments and reports, pins, README, ROADMAP and website.

Nine nonignored files were added. They are this report, its four linked evidence files, [the source-linked harness generator](../../experiments/v055/harness.py), [the SMT bridge](../../experiments/v055/verify.py), [the qualification runner](../../experiments/v055/qualify.py) and [four new regression cases](../../protocol/test/Hardening.t.sol). Solver and raw logs remain under ignored `local/v055`. Local path safeguards and Gitleaks passed.

Git remains on `main` at `ed6b68850f7cd273b7fec3b66e32f2d0bdfa5d68`. Existing tracked edits remain at 19. Nonignored untracked files increased from 90 to 99. Empty index diff and no remotes. No staging, committing, tagging, pushing, publication or deployment.

## END 13
