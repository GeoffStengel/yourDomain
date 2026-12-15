# Integrated responsibilities and security boundaries · v0.5.4

## START 2 · Local A+ architecture

[Registrar](../../protocol/src/Registrar.sol) constructs the [registry and catalog](../../protocol/src/DomainRegistry.sol) as a single bound stack. DemoCatalog stores suffixes and activation heights. The registry holds ownership, both record mappings, name material, ownership generations and deterministic on-chain metadata. [Records.sol](../../protocol/src/Records.sol) is inherited code within that registry. There is no addressable record service or external resolver call. All constructors remain restricted to chain 31337. One genuine pair must still be authenticated independently in any future release. Anyone can create an unrelated lookalike stack.

1. The catalog accepts each of three predetermined local entries once. Anyone can execute a due opening. There is no rename, replacement, deletion or price setter. A commitment must be mined strictly after the extension's activation block. Identity hashes a domain tag, numeric extension and a restricted lowercase ASCII label. No label enumeration is required.
2. The registrar binds sender, recipient, chain, pair, name, secret, price mode, ceiling and deadline. Minimum wait is 120 seconds. The maximum age is one day exclusive, with an inclusive user deadline. Exact ETH is required. A successful reveal consumes the entry and credits the pull ledger before issuance. Expired entries can be cleared individually. A failed reveal rolls back. A correct commitment does not guarantee first inclusion.
3. Immutable local rates in ETH for 3/4/5/6/7/8–63 characters are 0.5/0.2/0.075/0.04/0.02/0.01 across every demo extension. **These are provisional lab amounts.** The qualifying payer receives a permanent 1,000 basis point reduction at reveal for at least 10¹⁸ MOOP units. All test tiers divide exactly by ten wei. No alternative token, approval, transfer, oracle, adjustment or spending. Temporary balances can qualify repeatedly. The standard path does not read MOOP. A failed discounted intent must not be silently repriced. A new standard commitment can be made independently.
4. Only the bound issuer can issue an unowned canonical ID for an active extension and at least three characters. No burn, seizure, upgrade, pause, renewal, expiration, royalty or platform transfer fee. Only the current owner can set records, using the observed ownership generation. Payment and content each store a separate last-write stamp against that generation. Old bytes can remain in storage but cannot resolve through either typed getter after a transfer.
5. Every successful mint or transfer, including self-transfer, advances the generation after OpenZeppelin updates ownership and before any receiver callback. The prior token approval clears. No previous manager role persists. An account-wide grant from a recipient to an earlier owner can authorize that person to transfer again. It cannot directly authorize a record edit. An approved operator can transfer to itself and then act as owner. Changing control of an account without an NFT transfer cannot trigger automatic invalidation.

## END 2

## START 3 · File-level changes from v0.5.3

Paths are relative to the repository root. Eleven existing files changed. Five new protocol files and four new evidence files were added. No prior experiment or qualification document was edited.

| File | Change |
|---|---|
| `protocol/src/DomainRegistry.sol` | Replace the Website struct, text setter, getter and event with inherited Stamped and an ownerOf/epoch snapshot. Document owner-only lookup semantics. Use string.concat for JSON construction. |
| `protocol/src/Records.sol`, new | Port qualified IRecords, RecordRules and Stamped. Drop separate-store and compact alternatives. Add interface guidance. |
| `protocol/src/Registrar.sol` | Replace custom bool lock with OZ nonReentrant on reveal and withdraw, type the balance query, check narrowing and identify the historical initialRecipient in ABI documentation. No role or pricing change. |
| `protocol/test/Fixtures.sol` | Common binary examples and receiver assertions on both empty fields. |
| `protocol/test/Ownership.t.sol` | Epoch-aware writes, explicit custodian payment choice, art stability, clearing and size boundaries. |
| `protocol/test/Qualification.t.sol` | Explicit stale payment and unsafe owner assumption illustrations. Adapt lifecycle handler and ledger assertions. |
| `protocol/test/Review.t.sol` | Intermediate callback writes, operator scope, rejection of legacy strings, inactivity and binary measurement samples. |
| `protocol/test/Scale.t.sol` | Custody transitions with both records during simulated token failure. |
| `protocol/test/Security.t.sol` | Fuzz digest bytes and metadata separation. |
| `protocol/test/Foundation.t.sol`, new | Make v0.5.3 event, cross-ID, interface, tier and Base64 controls permanent. Exercise a mint recipient writing, forwarding and probing guard scope. |
| `protocol/test/Records.t.sol`, new | Permanent authority, malformed-input and no-revival tests. Independent reference models for two IDs across extensions. |
| `protocol/scripts/local.py` | Encode binary records, read both fields and check canonical post-transfer ownership, generation and invalidation. |
| `protocol/scripts/measure.py` and `protocol/scripts/report.py` | Measure binary records and explicit payment, classify new source, keep current output in ignored local/v054 separate from prior reports. |
| `protocol/scripts/qualify.py`, new | Two clean integrated Forge runs, reuse original gates and meter in a separate lab and compare compiled artifacts. |
| `protocol/scripts/record_probe.py`, new | Generate ownership and epoch verification conditions with a deliberately faulty control. |
| `docs/integration-v054/` | This file, [completion](COMPLETION_REPORT.md), [qualification](QUALIFICATION.md) and [machine-readable results](results.json). |

No migration of live state exists. The registry storage layout changed relative to the pre-integration reference. It is intended for a fresh local instance. Legacy `setWebsite`, `website` and `WebsiteChanged` consumers must use the typed interface. The v0.5.2 generator and v0.5.3 checker intentionally expect their old baseline hash. Use the preserved checkpoint for historical reconstruction. The new runner reuses their probes without regenerating the registry.

## END 3

## START 4 · OpenZeppelin and custom boundaries

**Verified.** The [5.7.0 package and provenance](../review-v053/DEPENDENCIES.md) remain pinned. Rechecked binary pins, cached npm SHA-512, all 249 installed files against archive members, sorted dependency tree digest and compiler input. The AST closure from Registrar contains three first-party files and 19 OZ files. The [results](results.json) include each upstream SHA-256. New upstream sources relative to experimental A+ are `token/ERC20/IERC20.sol`, `utils/ReentrancyGuardTransient.sol` and `utils/TransientSlot.sol`. SafeCast was already transitive. No installed package changed.

Compiler linearization is `DomainRegistry → Stamped → RecordRules → IRecords → ERC721 → IERC721Errors → IERC721Metadata → IERC721 → ERC165 → IERC165 → Context` and `Registrar → ReentrancyGuardTransient`. All three deployed contracts have the same public function selector maps as experimental A+. ERC-721 remains responsible for balances, approvals, transfer authorization, safe receivers and interface discovery. The registry override forwards unchanged authorization to super, excludes zero and registry destinations and increments the epoch. Zero-authority internal minting stays behind the issuer boundary. tokenURI derives inert SVG and JSON from the fixed name, independent of record data. Future suffix policy must preserve safe rendering.

**Guard selection.** The pinned storage guard marks itself deprecated. [OZ's transient guard](https://docs.openzeppelin.com/contracts/5.x/api/utils) uses [EIP-1153](https://eips.ethereum.org/EIPS/eip-1153) on the existing Cancun target. It shares one lock across paid reveal and treasury withdrawal, clearing on normal return. Reverts roll back the frame. The same-transaction tests exercise both nested rejection and subsequent success. No pre-Cancun support is claimed. Commit and expired cleanup remain separate operations. NFT forwarding and new-owner edits during callbacks remain possible.

**Bounded external call.** `abi.encodeCall(IERC20.balanceOf, (payer))` replaces a selector literal. Retain the small custom staticcall to cap gas at 30,000, copy at most 32 bytes and require exactly one successful word. A failed, malformed or exhausted query cannot award a discount. SafeERC20, general access control and signature libraries have no required role here. Identity, registration policy, ledger, record rules and receiver ordering remain custom.

**Advisory scope.** Rechecked the [upstream index](https://github.com/OpenZeppelin/openzeppelin-contracts/security/advisories) and [compiler list](https://raw.githubusercontent.com/argotorg/solidity/develop/docs/bugs_by_version.json). No new applicable issue identified in this targeted review. The two listed compiler issues involve Yul optimization or ABI v1 static-array decode, excluded by these inputs. The [previous upstream coverage limits](../review-v053/DEPENDENCIES.md) still apply. No independent audit of YourDomain or verified coverage of every pinned line.

### Forge lint on the three integrated sources

| Rule | Before → now | Security disposition |
|---|---:|---|
| reentrancy-eth and reentrancy-no-eth | 2 → 0 | Standard guard replaces manual lock. Retain nested callback, rollback, refusal and unlock tests even though diagnostics ceased. |
| reentrancy-events | 2 → 2 | Material for consumers. Registered and Withdrawn follow external interactions. Process ordered canonical events and reconcile state. |
| unsafe-typecast | 6 → 4 | SafeCast now guards time and height. Two prefix casts in Identity and two fixed-width binary slices in RecordRules are intentional after length checks. |
| encode-packed-collision | 1 → 0 | Renderer uses string.concat. Identity and intent hashes use typed abi.encode. |
| block-timestamp | 6 → 6 | Timing and ordering exposure remains. Deadlines, launch boundaries, cleanup and expiry are tested. No guarantee of timely inclusion. |
| missing-events-access-control | 2 → 2 | Accrued limits withdrawal. Registered and Withdrawn report changes on successful completion. Ledger deltas require reconciliation. |
| require-revert-in-loop | 1 → 1 | Intentional rejection within the bounded 63-byte grammar scan. Low relevance. |
| unused-return | 1 → 1 | Quote calls identify to validate by revert. Only length and discount affect a valid fee. Low relevance. |

**21 → 16.** Exit 0, no warning suppressions. The reduction does not prove safety.

## END 4

## START 7 · Registration event remediation

**Observed and tested.** `Registered(id, registrant, initialRecipient, fee)` records a historical purchase. Renaming the indexed field changes the ABI label while preserving its types and topic signature. In the forwarding regression, the registry emitted mint Transfer then onward Transfer, followed by the registrar receipt naming the initial receiver. Final owner was the onward recipient at generation 2. A second regression wrote both fields during mint, rejected nested withdrawal with the exact guard error, forwarded, checked both blanks before returning, rejected the former receiver's write and updated payment without reviving content. Moving the receipt earlier would still leave it unsuitable for current ownership.

**Mandatory future reader behavior.** Pin chain and stack addresses. Authenticate emitters and process by block, transaction and log index, undoing orphaned histories. Use Transfer for ownership history, invalidate both cached fields even for self-transfer, and use Registered only for issuance attribution and fees. Check `ownerOf(id)`, `epoch(id)`, `payment(id)` and `content(id)` against a consistent canonical block before display or action. Treat `resolve(extension,label)` strictly as an ownership lookup. A missing, zero, stale or failed payment lookup stops payment. A later transfer can race an already signed transaction. Recheck and display the exact destination before any future signature. No indexer or wallet was added.

## END 7

## START 8 · Binary content boundary

| Form | Accepted shape and evidence |
|---|---|
| Clear | Empty bytes from current owner with exact generation. A zero address separately clears payment. |
| IPFS | Exactly 38 bytes, `e30101701220` plus 32 bytes of SHA-256 digest, CIDv1 DAG-PB. Digest changes preserve art. |
| IPNS | Exactly 42 bytes, `e5010172002408011220` plus 32 bytes of inline Ed25519 public key. Mask the x sign bit, exclude y = 0, 1, −1 and noncanonical y ≥ 2²⁵⁵ − 19. This is a limited encoding check. |

The [permanent tests](../../protocol/test/Records.t.sol) exercised canonical reads, headers with fuzzed changes, nonminimal encoding, unsupported codec, illegal key ranges, legacy strings, truncation, trailing bytes and oversized payloads including 1,024 bytes. Invalid writes reverted with prior state intact. No unbounded record history is kept. This intentionally narrow [ERC-1577](https://eips.ethereum.org/EIPS/eip-1577) profile excludes other valid codecs.

**Retrieval remains separate.** Verify the requested root, path and hashes of every required [IPFS block](https://specs.ipfs.tech/http-gateways/trustless-gateway/). Verify [IPNS](https://specs.ipfs.tech/ipns/ipns-record/) name/key binding, key validity, signed data, signatureV2, validity, sequence, rollback protection and target traversal. A publisher may change content without touching the chain. Integrity and publisher authenticity guarantee neither availability nor benign content. Independent nodes, gateways and optional pinning improve availability. Keep sites on isolated secure origins with sandboxing, no wallet or app privileges and no insecure HTTPS bypass. No retrieval or browser implementation was added or tested.

## END 8
