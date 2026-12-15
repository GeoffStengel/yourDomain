# Integrated security and performance evidence · v0.5.5

## START 6 · Warning-by-warning disposition

Fresh offline Forge lint returned 0 with **16 warnings** on the three integrated sources. The set agrees with v0.5.4. Locations below are line and column. The warnings remain visible. No lint suppression or formatting workaround was added.

| # | File and position | Rule | Classification | Reason for retaining the code |
|---:|---|---|---|---|
| 1 | Registrar 136:9 | missing-events-access-control | Maintainability concern | Accrued increases before issuance. Registered emits the fee after successful issuance. Document ordering for ledger consumers. |
| 2 | Registrar 144:9 | missing-events-access-control | Maintainability concern | Accrued decreases before treasury interaction. Withdrawn reports the amount on success. Failed calls revert. No privilege changes. |
| 3 | Registrar 73:41 | block-timestamp | Correctness relevant | Recommitment is allowed only at or beyond the expiry boundary. Test the inclusive comparison. |
| 4 | Registrar 81:38 | block-timestamp | Correctness relevant | A third party can clear only an expired entry. A new commitment restarts time. Early and copied-key cleanup tested. |
| 5 | Registrar 121:9 | unused-return | Informational | identify validates the catalog and grammar by reverting. The quote needs no token ID to compute its price. |
| 6 | Registrar 131:17 | block-timestamp | Security relevant | Minimum age is intentional commitment protection. Validators can affect inclusion time. Test the first eligible timestamp. |
| 7 | Registrar 132:17 | block-timestamp | Security relevant | Maximum age is exclusive and must agree with cleanup. No user can force inclusion before expiry. |
| 8 | Registrar 132:76 | block-timestamp | Correctness relevant | The caller's deadline is inclusive and separate from the commitment lifetime. Boundary regression retained. |
| 9 | Registrar 139:9 | reentrancy-events | Security relevant | A receiver can forward before Registered. Initial recipient is historical. Use canonical ownerOf, ordered Transfer logs and generation for current state. |
| 10 | Registrar 147:9 | reentrancy-events | Security relevant | A treasury can execute unrelated actions before Withdrawn. Guard blocks nested paid operations. Reconcile by emitter, log order and final ledger state. |
| 11 | DomainRegistry 19:13 | require-revert-in-loop | Informational | Deliberate rejection of the first invalid character. At most 63 bytes and no population scan. |
| 12 | DomainRegistry 16:31 | unsafe-typecast | Correctness relevant | Truncation deliberately examines the first four label bytes to exclude the reserved ASCII prefix. Short labels short-circuit. |
| 13 | DomainRegistry 16:48 | unsafe-typecast | Verified false positive | The literal `xn--` is exactly four ASCII bytes. The cast discards nothing. |
| 14 | DomainRegistry 41:35 | block-timestamp | Security relevant | Third demo opening uses an earliest timestamp. Actual activation height, rather than a predicted clock, gates commitments. |
| 15 | Records 30:37 | unsafe-typecast | Verified false positive | After exact 42-byte validation, slice [11,41) is exactly 30 bytes. No truncation. |
| 16 | Records 31:41 | unsafe-typecast | Verified false positive | The indexed byte converted to uint8 is exactly eight bits. Masking the sign bit for the y range check is deliberate. |

## END 6

## START 7 · Dependency and compatibility review

**Pinned configuration verified.** Forge 1.10.1, solc 0.8.39+commit.ce47f2c8.Windows.msvc, Cancun, optimizer and Yul optimization disabled, via-IR off, ABI v2, no FFI, offline. The private MIT [OpenZeppelin 5.7.0 release](https://github.com/OpenZeppelin/openzeppelin-contracts/releases/tag/v5.7.0) remains at the [previously authenticated provenance](../review-v053/DEPENDENCIES.md). Rechecked tool hashes, source tree and npm archive SHA-512. All 249 installed files matched archive bytes. The 19 reachable upstream compiler inputs matched the [integrated per-file hashes](../integration-v054/results.json).

Compiler inheritance order is `DomainRegistry → Stamped → RecordRules → IRecords → ERC721 → IERC721Errors → IERC721Metadata → IERC721 → ERC165 → IERC165 → Context`. Registrar inherits ReentrancyGuardTransient. DemoCatalog has no base. The original selector maps and storage field locations matched across the three contracts. No upgrade path, delegated implementation, seizure method, administrator record setter, pause or discretionary authority was identified in the integrated call graph. Isolated comparison code and test-only proxies are outside this graph.

- [ERC-721](https://eips.ethereum.org/EIPS/eip-721) and [ERC-165](https://eips.ethereum.org/EIPS/eip-165) behavior comes from the pinned contracts. Ownership, balances, both approval classes, both safe transfer overloads, rejection rollback, metadata and interface reporting were exercised. Invalid, enumerable and royalty interface IDs were negative. The review is scoped compatibility evidence, not certification.
- [DomainRegistry](../../protocol/src/DomainRegistry.sol) passes authorization unchanged into the base update, rejects zero and registry destinations, increments generation after successful ownership mutation and before safe-receiver acceptance. Direct internal mint authorization is confined to issuance. The URI override requires an existing ID and uses the fixed full name. Suffix grammar must remain safe for JSON and SVG. [Records](../../protocol/src/Records.sol) checks owner and expected generation. No transfer approval or royalty policy was added.
- [Registrar](../../protocol/src/Registrar.sol) uses [OpenZeppelin's transient guard](https://docs.openzeppelin.com/contracts/5.x/api/utils) on reveal and withdraw. [EIP-1153](https://eips.ethereum.org/EIPS/eip-1153) became available with [Dencun on Ethereum mainnet](https://ethereum.org/ethereum-forks/), as specified in the [activation announcement](https://blog.ethereum.org/2024/02/27/dencun-mainnet-announcement). The existing Cancun target is compatible. The same contract's nested frames share transient state. Reverts roll back changes, normal return releases the lock and transaction end clears transient storage. The guard does not freeze owner operations or independent commitment cleanup. No pre-Cancun compatibility claim.
- [Published OZ advisories](https://github.com/OpenZeppelin/openzeppelin-contracts/security/advisories) were reviewed again. The previously documented Base64 dirty-memory and Bytes.lastIndexOf issues predate this pin. ERC721Consecutive is absent. No applicable new published issue was identified in this targeted check. The [solc version list](https://raw.githubusercontent.com/argotorg/solidity/develop/docs/bugs_by_version.json) still lists the Yul optimizer and ABI v1 static-array decoding issues. Their [trigger conditions](https://raw.githubusercontent.com/argotorg/solidity/develop/docs/bugs.json) do not match these inputs. No upgrade or blanket upstream audit claim.

## END 7

## START 8 · Integrated adversarial qualification

**Fresh evidence.** [One offline run](../../experiments/v055/qualify.py) under a new seed `0x0550` included all 71 baseline cases and four [new permanent regressions](../../protocol/test/Hardening.t.sol). All 75 passed across 19 suites with zero failures and zero skips. Eight fuzz properties ran 1,000 inputs each. Two invariants each ran 256 sequences at 64 calls per sequence, 32,768 calls in total, zero handler reverts. Seven Python endpoint and independent content-vector tests passed. Formatting passed. Absolute compiler metadata paths remain a disclosure risk if raw build artifacts are shared. The network-only fork suite was explicitly excluded. The pinned MOOP runtime was exercised locally alongside mock responses.

| New case | Observed result |
|---|---|
| Forward, reject, retry | A receiver wrote both records, attempted a fully funded nested reveal with a mature commitment, verified the exact OZ guard rejection, forwarded the NFT and then rejected the outer mint. Epoch, full name, ownership balance and accrual rolled back. Retry succeeded. Both records were stale and the nested commitment could later be used independently. |
| Copied commitment cleanup | A second sender committed the same key. Clearing that expired copy after purchase preserved owner, generation, payee, content and revenue. |
| Standard purchase after five token failure modes | Revert, empty data, 31 bytes, 64 bytes and exhausted token execution all denied the discount. A fresh standard intent succeeded with each failure still active. Replaying those consumed purchases failed. |
| Unsupported lengths | All 62 nonempty unsupported lengths through 64 bytes reverted with the expected reason and preserved prior fields. Existing tests exercise 1,024 bytes, noncanonical encoding, altered headers and malformed keys. |

The [original security research](../qualification-v052/SECURITY.md) guided regression selection. ENS v1 informed separation of ownership and management, ENS v2 informed stale-version and authorization tests, and Unstoppable UNS informed transfer reset and custody cases. No new comparative architecture decision or third-party deployment testing. Integrated A+ tests cover round trips, repeated self-transfers, sibling writes and clears, two same-label IDs, operator-for-all grants, exposed historical recipients, direct unauthorized issuance, grant revocation, duplicate reveal, treasury failure and inactive periods. [Detailed case list and measurements](tests.json).

**Available tools.** Used pinned Foundry, compiler, Z3, Python harnesses, package checks and local Gitleaks controls. No Slither, crytic-compile, Aderyn, Halmos, hevm, Echidna or Medusa was found on the checked paths. [Aderyn is retired](https://github.com/Cyfrin/aderyn). No additional installation recommended during this stage. If an independent static call-graph pass is separately approved later, [the previous Slither estimate](../review-v053/QUALIFICATION.md) was a 765 kB core wheel, 20–100 MB provisional total transfer and 250–500 MB provisional disk budget including dependencies. Revalidate the exact closure first. No remote analyzer received source code.

## END 8

## START 9 · Cost and storage comparison

The same [isolated probes](../../experiments/v052/Measure.t.sol) ran against byte-identical current source copies in a disposable project. All 12 probes passed. The deployment trace agreed with the measurement. All 70 reported meter entries, including derived totals, and their reported refunds matched [v0.5.4](../integration-v054/results.json). Values are measured Forge frame gas after reported refunds, not guaranteed transaction receipts.

| Operation | v0.5.4 | v0.5.5 | Difference |
|---|---:|---:|---:|
| First standard registration | 235,645 | 235,645 | 0 |
| First discounted registration | 244,441 | 244,441 | 0 |
| Transfer with records | 60,994 | 60,994 | 0 |
| Initial payment record | 73,901 | 73,901 | 0 |
| Initial IPFS / IPNS | 121,072 / 121,795 | 121,072 / 121,795 | 0 |
| Stack creation | 6,342,149 | 6,342,149 | 0 |

Both the direct build and measurement copy matched all six baseline creation/runtime SHA-256 templates. Runtime bytes remain registry 17,571, registrar 8,782 and catalog 2,197. Init including arguments remains 21,126, 30,767 and 2,375 bytes respectively. No new persistent field. Both populated records occupy six words, and one generation increment invalidates both. Empty and populated transfers cost the same under the matched state. Samples at 0, 100 and 1,000 prior names retained constant lookup work and expected balance/refund differences. No new population-dependent path. Arbitrary receiver behavior still prevents a global gas ceiling.

Retain the [existing capacity and dormancy interpretation](../integration-v054/QUALIFICATION.md). Keyed operations have no history scans. Overall chain state and indexing costs grow with use. No renewal or keeper obligation. No new extreme projection or public-network measurement.

## END 9
