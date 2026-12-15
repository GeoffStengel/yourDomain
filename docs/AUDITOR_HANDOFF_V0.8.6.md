# Independent review handoff · v0.8.6

**Internal preparation only.** This material describes the v0.5.6 qualified development protocol and v0.8.6 integrations. No production candidate exists. Use the [file manifest](AUDIT_MANIFEST_V0.8.6.json) as a content inventory. It is unsigned. Rehash against an agreed owner checkpoint before review. Do not distribute private working folders, profiles, local build metadata or runtime state.

## Exact Solidity scope

| File | SHA-256 |
| --- | --- |
| [DomainRegistry.sol](../protocol/src/DomainRegistry.sol) | `cf803524a07a4bb07f6f01a92b6bd3ff82aa5b08ff32be57e7de7e0b6530bee7` |
| [Records.sol](../protocol/src/Records.sol) | `f7514f1b1b2f172bc9f680e13cc923079411012022840bfc7414c86d26e17162` |
| [Registrar.sol](../protocol/src/Registrar.sol) | `1b84f74ba8b3ad13b000d3df3aeea46d173cc49092841e53983512d11dab3ea4` |

Include Identity, DemoCatalog, DomainRegistry, IRecords, RecordRules, Stamped and Registrar, inherited ERC-721, encoding, cast and transient reentrancy dependencies. The qualified [source, gas and bytecode templates](qualification-v056/results.json) distinguish constructor templates from linked immutable runtime values. The lab genesis contains pinned runtimes with fixture storage. The separate [rehearsal](TREASURY_V0.8.6.md) executes constructors instead.

## Architecture and invariants to challenge

1. Canonical ASCII label plus stable extension ID determines token identity. Names cannot be reissued. No mint below three characters. An activated suffix and a later commitment block are required. Catalog activation is public for the three fixed labels with a timed third opening.
2. Registrar derives a payer- and deployment-bound intent. Verify sender, chain, addresses, name, beneficiary, secret, pricing path, ceiling and deadline. Commitments mature at 120 seconds and expire at 24 hours. The first successful valid reveal wins. An earlier commitment does not reserve a name.
3. Exact ETH, one-time fee, no rent. Discount is fixed at 1,000 basis points for an eligible payer at reveal, threshold 10^18 base units. Probe malformed or hostile token responses, capped static calls, optional route isolation and repeat qualification. The token is not consumed. A fixed token address cannot authenticate its future behavior.
4. Only the registrar issues. No burn, administrative seizure or upgrade mechanism. ERC-721 transfers and approvals remain distinct from record editing. The current owner and matching epoch are required for each record change. Each mint and transfer advances epoch before callbacks. Old approvals and records must not revive after transfer back. Re-read actual ownership after callbacks.
5. Explicit payment and content fields have independent stamps. Zero means unresolved payment, including after transfer. Never infer an address from the NFT owner. Check receiver substitution, stale writes, self-transfer, pending sale and legitimate new-owner callback writes.
6. Only the immutable treasury may withdraw accrued fees. Test forced ETH, malicious recipients, failure rollback, accounting across reentry and permanent receiver loss. See [authority and operational recovery](TREASURY_V0.8.6.md).

## Reproduction and dependencies

- The [pin manifest](../protocol/pins.json) gives SHA-256 for Forge, Cast, Anvil, solc and Gitleaks and the 249-file OpenZeppelin 5.7.0 tree digest. The release [input provenance](qualification-v055/SECURITY.md) and [dependency review](review-v053/DEPENDENCIES.md) describe the cached sources. The locally checked Foundry toolchain uses Forge and Anvil 1.10.1. solc 0.8.39+commit.ce47f2c8 targets Cancun. Use Python 3.12.5 with assertions, Node 22.15.0 and the [offline Foundry settings](../protocol/foundry.template.toml). GSAP 3.13.0 is locally pinned with SHA-384 SRI and reduced-motion gating. The manifest includes the core and license. Historical Z3 4.15.4 Windows wheel SHA-256 is `00e35b02632ed085ea8199fb230f6015e6fc40554a6680c097bd5f060e827431`. See [solver provenance](qualification-v055/FORMAL.md).
- In an isolated reviewer copy, verify tool hashes and source tree before running anything. Substitute only the approved local dependency location in the Foundry template. Use the pinned compiler, no compiler auto-detection, FFI off, optimizer off, Yul optimization off, via-IR off, no metadata bytecode hash, build info and storage layout on. In `protocol`, use `forge.exe build --offline --force` then `forge.exe test --offline --no-match-contract MoopForkTest --fuzz-seed 0x0560 -vv` with the cached token fixture. Keep the public-network fork test excluded. Match source and template hashes against the archived results. Compare deployed bytes after checking immutable slots. Do not publish machine-specific paths.
- From the checkout root run `python -B protocol/scripts/rehearsal.py` for post-build checks on Windows. The existing offline artifact and dependency checks passed here. A clean build on a second host remains required. See [historical commands](qualification-v056/ASSERTIONS.md) for cached prerequisites and formal scripts. The owner must provision missing pinned inputs independently before external reproduction.
- [Existing tests](../protocol/test) include unit, negative, pricing, fuzz, invariant, callbacks and scale coverage. The historical integrated run had 80 tests, 8,000 fuzz inputs and 32,768 invariant calls. These are preserved results, not a new protocol run. [Coverage gaps](qualification-v056/COVERAGE.md) and the 16 historically reviewed lint warnings remain in scope.
- [Current integration evidence](COMPLETION_REPORT_V0.8.6.md) covers the application, server and browser paths. Auditors should repeat all tests in independent environments and exercise live extension approval UX only with explicit consent and isolated test identities.

## Proof limits and previous findings

The [v0.5.6 correction](qualification-v056/COMPLETION_REPORT.md) rejects a synthetic zero caller at the registry sender boundary. Four reduced ownership CHC assertions, two extracted getter predicates and one stamp property received safe verdicts. The combined payment and content reset queries timed out. The projected array argument and composition depend on correspondence to the real mappings, inherited transitions, stamp semantics and callback ordering. No whole-program, bytecode, economic, cryptographic or browser proof exists. Keep all solver timeouts visible.

The [v0.8.2 audit](SECURITY_AUDIT_V0.8.2.md) recorded medium review mismatch and token reread issues plus low cancellation and worker-policy issues. Complete one-use review matching, independent token/payment consistency checks, height-bound cancellation and parsed worker paths were retained. See [v0.8.3 guard remediation](COMPLETION_REPORT_V0.8.3.md) for the local favicon exception. Retest receipt ambiguity, malicious receivers, cross-tab races and independent payment resolution.

## Threat model and requested independent work

Assume adversaries control mempool ordering, receiver callbacks, token failure modes, content peers, mutable publications, untrusted files, competing extensions and inconsistent RPC responses. Browser, machine, trusted software distribution and the lab node remain explicit assumptions. A compromised page or provider can lie. A fully malicious RPC can present a consistent fiction. The existing loopback server is unsuitable as a public service.

Commission separate protocol and integration reviews with coordinated findings. Include build reproduction and dependency provenance, immutable links, token behavior and economic incentives, administration, compromise and key loss, wallet/provider discovery and permission isolation, race and receipt handling, hostile gateway inputs, parser differential tests, IPNS persistence, storage and clock failures, XSS and privacy. Request severity, reproducible evidence, affected versions, fixes, independent retesting and an explicit residual-risk register. Repeat review on any production diff. See the [integrated review](SECURITY_REVIEW_V0.8.6.md).

## Optional tools awaiting approval

| Tool | Acquisition estimate | Use and limitations |
| --- | --- | --- |
| [Slither 0.11.6](https://pypi.org/project/slither-analyzer/0.11.6/) | Python 3.10+, isolated environment, solc AST and matching dependencies. 765 kB wheel or 15.5 MB source archive, plus dependencies | First choice for inheritance, call graphs, authorization and reentrancy triage. Review false positives and compiler support |
| [Mythril 0.24.8](https://pypi.org/project/mythril/) | 4.6 MB source archive plus dependencies. Documented Python 3.7–3.10 installation needs a separate compatible environment | Optional bounded symbolic exploration. Confirm Cancun and transient-storage support first. Unsupported opcodes or timeouts cannot be scored as safe |

Sizes are individual published artifacts. Full dependency download and installed footprints are unknown. Require resolver inventory, pinned hashes, isolation and owner approval before acquisition. Neither was installed or run. No certification or paid engagement.
