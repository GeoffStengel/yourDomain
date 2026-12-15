# Design comparison and recovery boundaries

## START architecture diagrams

These are isolated Forge fixtures on 31337. They inherit the same experimental price schedule and three demonstration suffixes. Production remains Ethereum mainnet only. No candidate is configured for a live network.

### A, A+ and C · one ownership and record contract

```mermaid
flowchart LR
    Buyer -->|commit and reveal| R[Fixed registrar]
    R -->|discount only, bounded read| M[MOOP]
    R -->|issue| Core[ERC-721 core]
    Core -->|read| Cat[Append-only catalog]
    Owner -->|direct record writes| Core
    Reader -->|direct reads| Core
    Core -->|internal| Data[Record slots in core]
    Core -->|safe receipt only| Receiver
    Treasury -->|withdraw accrual| R
```

- **A** uses the [unchanged registry](../../protocol/src/DomainRegistry.sol) with one capped URI and a transfer epoch. Its address lookup identifies the owner. There is no designated payment record. The original URI grammar accepts invalid identifiers. It remains a useful historical control and fails the revised gate.
- **A+** preserves A's integrated architecture and applies the same stamp-per-field pattern independently to payment and binary content. Writing either field cannot refresh the other. It is the policy-complete comparison version of A. All differences are confined to generated fixtures. `Ap` in results means A+.
- **C** uses one full-width epoch for the pair. If the stored version differs from the owner epoch, the first writer deletes the sibling field before publishing the new version. This bounds storage and makes both writes together cheaper. Forgetting either reset would silently reactivate old data. Every future field would add a reset obligation.

### B · one-way record dependency

```mermaid
flowchart LR
    Buyer --> R[Fixed registrar]
    R -->|optional eligibility| M[MOOP]
    R -->|issue only| Core[ERC-721 core and epoch]
    Core --> Cat[Append-only catalog]
    Owner -->|write| S[Immutable typed record store]
    Reader -->|read| S
    S -->|one STATICCALL for owner and epoch| Core
    Reader -->|direct ownership and metadata| Core
    Alt[Opt-in alternative store] -.->|same snapshot interface| Core
    Treasury -->|withdraw accrual| R
```

B uses the same two independent field stamps as A+. The record contract stores one immutable core address. The core does not know the store, call it on transfers or delegate execution to it. An alternative instance can be constructed independently. **Bᶜ** repeats B with C's pair format to control for layout. It is a sensitivity test, outside the three-way decision. It does not require a control or upgrade role.

### Common transfer and invalidation order

```mermaid
sequenceDiagram
    participant Caller
    participant Core
    participant Store as Record logic
    participant Receiver
    Caller->>Core: ERC-721 transfer
    Core->>Core: Check authority, clear single-token approval, change owner
    Core->>Core: Increment epoch, including self-transfer
    opt Safe receipt to contract
        Core->>Receiver: Invoke receiver
        Receiver->>Store: Read records
        Store-->>Receiver: Empty on epoch mismatch
    end
    Note over Core,Receiver: Rejection rolls back all effects. An onward transfer advances the epoch again.
```

The stored canonical name, suffix, token ID and deterministic artwork survive. The chain's ordered Transfer logs preserve history. No on-chain array of owners is maintained. A custody platform that changes beneficiaries without moving the NFT cannot trigger the hook.

## END architecture diagrams

## START common security boundary

[Assembly of the fixtures](../../experiments/v052/prepare.py) retains the reference [registrar](../../protocol/src/Registrar.sol), catalog, identity, minimum issuance length, transfer hook and renderer. Only the generated registry's record logic or snapshot interface changes. [Record policies](../../experiments/v052/Records.sol) use direct callers and an expected ownership epoch. Missing token reads revert. An absent, cleared or stale payment returns zero, which clients must treat as **no destination**. No record falls back to ownership. Owners may explicitly select their own address. Zero clears the record. A validly stored address still does not prove intended control or ETH recoverability.

All three normalized policies accept exactly one optional canonical binary field. An empty byte array clears it. IPFS is 38 bytes, `e30101701220` plus a 32-byte digest. IPNS is 42 bytes, `e5010172002408011220` plus a compressed Ed25519 key. The latter excludes noncanonical y coordinates and y equal to 0, 1 or −1. See [RFC 8032 `5.1.3](https://www.rfc-editor.org/rfc/rfc8032.html#section-5.1.3) and the [v0.5.1 profile and standards](../review-v051/RECORDS.md). Values are structurally constrained. They are not proofs of a valid curve point, subgroup membership, published signature, content integrity, availability or safety. Full validation and isolated browsing remain mandatory before use. Legacy CID text, other codecs, paths, RSA and DNSLink are outside this experiment. Approval of the final profile remains open.

| Path | A | A+ and C | B and Bᶜ |
|---|---|---|---|
| Core to record store on issue or transfer | 0 | 0 | 0 |
| Direct record operation by ID | Internal, website only | Internal | 1 read-only call to the immutable core per operation |
| Owner lookup by ID / by name | 0 / 1 catalog call | Same | Same |
| Ordinary execution of commit, one-key cleanup | No external contract | Same | Same |
| Standard successful reveal to ordinary account | 9 calls across registrar, registry and catalog | Same | Same |
| Additional optional interactions | 1 bounded token read for discount, receiver callback for safe delivery to code, treasury only during withdrawal | Same | Same |

Counts are from the source call graph, excluding the initiating user call, compiler helpers and operations inside recipients. Reveal performs two direct identifications, each reading the suffix, two activation-path reads and issuance with two more suffix reads. A repeated catalog read is an optimization opportunity after correctness is frozen. All fixtures retain the installed OpenZeppelin ERC-721 and Base64 dependency and the same compiler profile. No additional package, oracle, marketplace, gateway, operator, price setter or token selector.

## END common security boundary

## START failure and recovery matrix

| Scenario | Combined A / A+ / C | Separate B | Irrecoverable or residual cost |
|---|---|---|---|
| Format obsolete | Publish an optional external store that reads the existing owner and epoch. Existing getter and embedded code stay frozen. | New store can use the same one-call snapshot. Old and new versions coexist. | No automatic discovery or canonical change. Clients must pin a version and owners re-publish. Old data remains public. |
| Payment vulnerability | A has no payment record. Disable unsafe consumption in tools. A+ and C may use external alternatives if core reads still work. | Readers can reject a broken store and opt into another. Core is independent. | No unilateral revocation of faulty code, old client behavior or settled payments. A compromised record authority can still cause financial loss. |
| Record code unusable | A failure confined to a getter did not stop transfers. Full loss of the combined runtime also loses ownership access. | Disabled store did not prevent transfer or new registration. Second store began empty and followed the same epoch. | Faults in core ownership or the snapshot defeat every dependent store. Whole-code loss and one bad method are different assumptions. |
| Website disappears | Direct contract interaction remains possible for all candidates. | Also need the selected store address. | Lost manifests, unsupported software, lost keys and unavailable content affect real usability. |
| Business ceases | Previously active names remain registrable. Treasury failure can strand accrual. No membership service or renewal. | Same. No store operator. | No assured new extensions or funded public services. |
| Administrative key compromised | No business key can seize, mint specially, alter prices or write customer records. Treasury control exposes accrued funds. | Same. No proxy or store-routing administrator. | A future catalog authority could cause namespace harm if granted broad discretion. A compromised site can misdirect users even without a contract privilege. |
| RPC provider fails | Switch to a verified independent source or own node. Fail closed on ambiguous results. | Same, with the correct store and core at a consistent block. | No chain access means no authoritative live read or write. Never use a stale cached payee as fallback. |
| Critical ownership vulnerability | No privileged patch, rollback or safe forced migration. Publish warning and evidence. | Identical core risk. Replacing records cannot repair ownership. | Irreversible loss may be impossible to repair. Any voluntary successor requires explicit approval and independent conflict handling. |

**Isolation assessment.** In the separate design, ordinary record writes cannot touch registry storage. Even faulty store code has no automatic token authority. As with any other address, a store explicitly approved by a user could exercise that grant. In combined designs, current setters have only bounded writes to typed slots and no arbitrary calls. A future storage-corrupting defect or access bypass inside the shared runtime would have a larger potential impact. A simple display error does not itself grant ownership. C's stale-sibling failure mode could redirect payments while ERC-721 state remains correct. B materially isolates storage and failures, yet cannot protect consumers from false records, compromised clients or core defects. A+ and C can also support independent data layers without moving NFTs, at the cost of retaining their embedded legacy interface.

## END failure and recovery matrix
