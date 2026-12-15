# YourDomain v0.5.1 · Independent architecture and qualification review

14 December 2026 · Research and disposable tests only · **Stop for owner review**

## START executive summary

**Keep one canonical permanent ERC-721 collection, subject to a smaller ownership boundary. Do not freeze the current combined contract.** The evidence favors one stable identity and transfer path for uniform top-level names. It does not make a shared failure harmless. Before committing to the design, compare a narrow typed record store anchored to the registry with the integrated version. Independent registries would limit distinct implementation or operational failures but duplicate approvals, provenance and infrastructure. Reusing the same code repeats its defects. No measured lookup or transfer scaling issue presently justifies splitting collections.

**The current owner lookup is unsuitable as a payment instruction.** The owner's separate payment-address requirement supersedes the former owner-lookup recommendation. The existing Solidity and website still demonstrate the earlier model. Neither a customer payment address nor strict content identifier validation has been implemented. The application must fail closed when a separate current payment record is missing. Neither custody nor a successful ETH simulation proves entitlement.

| Evidence | Result |
|---|---|
| [Source comparison and recovery](ARCHITECTURE.md) | Pinned ENSv1 and ENSv2 code and tests, verified CNS and UNS registry sources, factory trade-offs, catastrophic failure analysis and hardware-address scope |
| [Security findings](SECURITY.md) | Historical audit references, patches where verified, applicability and named regressions. Independent engineering analysis, without third-party certification |
| [Transfer and content policy](RECORDS.md) | Old pointers and specific approvals invalidated. Prior account-wide approvals can still authorize transfers. Reject stale application authority and malformed references |
| [MOOP](MOOP.md) | Two providers agreed at block 26,632,368. Fork and isolated execution tests passed. The real runtime returned 18 decimals and handled the exact threshold under the existing gas cap |
| [Scale and dormancy](SCALE.md) · [projections](PROJECTIONS.md) | Samples up to 1,000 prior names and 1,000 synthetic extensions. Four idle intervals passed. Arithmetic through 100 million names, with explicit assumptions and no millions of mints |
| [Optional market](MARKETPLACE.md) | Compare single-item, fixed-price on-chain listings against signed orders. Keep the marketplace independent. No exchange, fee or signing code added |

## END executive summary

## START qualification results

| Check | Observed outcome |
|---|---|
| Forge `0x0510` | 60 passed, 0 failed, 0 skipped across 14 offline suites in 2.19 s |
| Forge `0x0511` | 60 passed, 0 failed, 0 skipped across 14 offline suites in 1.98 s |
| Fuzz and stateful | Six properties × 1,000 per seed, 12,000 total. Per seed 256 sequences × depth 64, 32,768 total calls. Zero handler reverts. No minimized counterexample required |
| Separate pinned Forge fork | 1 passed, 0 failed on corrected chain configuration, 2.04 s. The first attempt failed the chain context check under 31337. No registration or deployment on mainnet |
| Python | Four existing local guard tests and three new structural content tests passed |
| Build integrity | Existing tool and dependency verification passed. Creation and runtime-template hashes matched v0.5.0 for Registrar, DomainRegistry and DemoCatalog. Forge formatting passed |
| Preservation | All 162 prior nonignored files match the backup, including all 28 website files (98,526 bytes), the v0.3.2 presentation, README files, roadmap, production sources and earlier evidence |

17 offline tests were added to the existing 43, plus one separately selected fork test. The first adapted run passed 56 before the four catalog cases were added. Tests that confirm the permissive URI grammar and surviving global authority are demonstrations of limitations. They are not proof of protection. Existing Forge warnings about local metadata paths, optional handler getters and a missing signature cache were separate from assertion outcomes. Use of existing private local caches does not authorize publication.

**Measured** transfer with invalidation used 73,224 call-frame gas for both short and maximum records. Reading content rose from 11,879 to 20,451. First reveal used 223,663 versus 189,463 with existing balance and accrual. **Simulated** catalog occupancy from 1 through 1,000 produced the same 5,039-gas suffix lookup. **Projected** short-name value payload at ten million distinct holders is about 1.28 GB plus extensions, before database overhead. Stored history, portfolio enumeration, backfills, wide availability searches and RPC traffic grow with use. The small sample does not establish production performance at ten million names.

### Reproduction

Use the existing Windows environment with the pinned Forge executable on PATH and PowerShell 7. From the project root the first command makes explicit public reads and writes only to ignored local storage. An existing verified runtime file permits offline reuse. The separate fork requires public reads, even with offline compiler mode. Environment flags are process-local. The fork and runtime tests deliberately skip if their opt-in inputs are absent, so check the reported counts.

```powershell
& ./protocol/scripts/read_moop.ps1
$env:YD_MOOP_RUNTIME = Get-Content -Raw local/v050/moop-runtime.hex
Push-Location protocol
try {
    forge fmt --check
    forge test --offline --force --no-match-contract MoopForkTest --fuzz-seed 0x0510 -vv
    forge test --offline --no-match-contract MoopForkTest --fuzz-seed 0x0511 -vv
    $env:YD_READ_PINNED_FORK = 'true'
    forge test --offline --no-storage-caching --match-contract MoopForkTest --chain-id 1 -vv
} finally {
    Remove-Item Env:YD_READ_PINNED_FORK,Env:YD_MOOP_RUNTIME -ErrorAction SilentlyContinue
    Pop-Location
}
python -B protocol/scripts/test_chain.py
python -B protocol/scripts/test_content_profile.py
python -B protocol/scripts/review_scale.py
```

Only public contract observations and locally overridden balances were used. The actual zero and above-threshold reads are distinguished from constructed boundary values. Full registration used the pinned runtime on isolated 31337 fixtures. No full-state download, transaction broadcast, wallet access, tool installation, marketplace dependency or public release occurred. GitHub file indexes and selected raw sources were read with Windows certificate validation after Python could not verify the GitHub certificate. The four candidate Unstoppable repository endpoints returned 404. No matching UNS professional report, UNS/CNS contract test suite or local MintMachine deployment source was confirmed. The historical CNS audit and verified sources are separately identified. No external tests ran. No real marketplace, production recipient, chain reorganization, service uptime, future gas schedule or live ten-million-name dataset was evaluated.

## END qualification results

## START outstanding decisions

| Priority | Open issue | Recommendation for owner review |
|---|---|---|
| High | Unsafe payment inference and missing typed payment record | Approve ETH-only, owner-written, independently epoch-stamped records with no fallback and explicit invalidation on all transfer routes. Decide self-transfer policy. Preserve current conservative reset unless deliberately changed. |
| High | Shared immutable failure domain | Decide whether to benchmark integrated versus separate typed records. Review registrar failure, record replacement consent, provenance and voluntary successor limits. Require independent audit before production. |
| High | Admission and reserved claims | Choose a frozen set or strictly append-only delayed admission. Require unique immutable IDs and suffixes. Withhold one- and two-character public registration. No reserved-name authority by default. |
| High before navigation | Invalid website references and untrusted content | Decide narrow CIDv1 DAG-PB and Ed25519 IPNS profile, legacy exclusions, cryptographic validation responsibilities, origin isolation and resource limits. |
| Medium | Existing operators, custody, loss of control and stale listings | Disclose recipient-wide approvals, verify the intended beneficiary, protect commitment secrets, define finality and restore procedures. Keep any later order bound to ownership epoch. |
| Medium | Economic and operational sustainability | Choose permanent ETH amounts, treasury, surplus treatment, custody controls and independent distribution of manifests. Lost keys, unsupported clients and unavailable content remain real risks. |
| Medium | External token and fee behavior | Retain one optional 10% discount at 10^18 MOOP units. No further token. Preserve independent standard purchases, test code and gas before final build and model temporary balances. |

**GO recommendation** for a separately authorized design comparison and local test-first validation of payment, content and admission rules. **NO-GO** for freezing or changing the architecture now, v0.6.0 wallet integration, marketplace implementation, deployment or production. The hardware address has no newly assigned role. No implementation follows automatically.

## END outstanding decisions

## START checkpoint and files

The pre-review ZIP was created before test edits and verified by CRC and byte comparison. SHA-256 values for the ignored local backup are below. This is a same-machine recovery copy and does not create a Git commit.

| Path | Digest |
|---|---|
| `local/v050/checkpoint.zip` | `df048410c3e5f632a1ec98fec2df37a05b343f66fc96bb5544bab847b0431b1c` |
| `local/v050/sha256.json` | `3e1ee6a0d7916b982bcc4e616f1860d761bc0acb6d427ad0b833deea95a4db25` |

New nonignored files only, relative to that snapshot.

- `docs/review-v051/` contains `COMPLETION_REPORT.md`, `ARCHITECTURE.md`, `SECURITY.md`, `RECORDS.md`, `MOOP.md`, `SCALE.md`, `PROJECTIONS.md` and `MARKETPLACE.md`.
- `protocol/test/` contains new `Review.t.sol` and `MoopObservation.t.sol`.
- `protocol/scripts/` contains new `read_moop.ps1`, `review_scale.py` and `test_content_profile.py`.
- Local inspection material, public source samples, pinned runtime, two test logs and recovery files take approximately 1.58 MB under ignored `local/v050/`. Build and cache output also stayed ignored.

The local secret guard flagged the public MOOP constant assigned to a variable named `$token`. Renaming it `$moopContractAddress` preserved the address, with no exclusion or weakened guard. The pre-review snapshot and new files passed inspection. On branch `main` at `ed6b68850f7cd273b7fec3b66e32f2d0bdfa5d68` there are 19 pre-existing modified tracked paths and 60 untracked nonignored paths, including 13 new review files. No staged changes, commit, tag, remote, push or deployment. The owner retains publication control.

## END checkpoint and files
