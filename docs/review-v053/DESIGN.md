# Design decision record · v0.5.3

## START 5 · Independent assessment of the ten conclusions

The owner supplied conclusions, without Grok's underlying traces or proof assumptions. Agreement among reviewers adds no independent test coverage. These judgments use the [prior comparison](../qualification-v052/COMPLETION_REPORT.md), [identified external sources](../review-v051/ARCHITECTURE.md), the [dependency review](DEPENDENCIES.md) and [new local evidence](QUALIFICATION.md).

| Conclusion | Judgment | Reason and limit |
|---|---|---|
| A+ preferred | Conditional agreement for design selection | One token authority and two scalar lookups fit the small feature set. A shared storage context makes record defects potentially more serious. Choose B if structural separation is mandatory. |
| ENS v1 more mature | Agree for operating history | Long-lived live registrations, renewals and migration experience outweigh a local prototype's tests. Differences in rights and upgrade paths preclude a ranking of defect probabilities. |
| ENS v2 too complex here | Agree for the current flat namespace | Hierarchical registries and role delegation buy real independent subdomain management. There is no requirement for those rights. Revisit only if that changes. |
| UNS useful precedent | Partial agreement | Combined resolution and transfer reset are useful. Permanent product language cannot prove an immutable, seizure-free policy across proxy, manager and bridge paths. |
| Independent epochs preferable | Agree after clarification | A+ has **one ownership generation** per ID. Each record saves its own last-written generation. Two independent ownership counters would add synchronization risk. C is viable with a proven sibling reset. |
| Immutable recovery difficult | Agree | An operator cannot patch a flawed authorization rule. A new interface can work around a reader problem. A replacement registry cannot silently acquire authority over existing tokens. |
| Extension and reserve authority material | Agree | Admitting suffixes defines new saleable rights. An unrestricted claim path defeats scarcity, fixed-price or launch commitments even if existing tokens cannot move. |
| Structural checks need cryptographic retrieval | Agree | A correctly shaped root may be unavailable, malicious or reference a key with no valid signature. Reader obligations follow below. |
| Registrar pause worth considering | Considered, recommend against by default | A temporary stop can limit new issuance during diagnosis. There is no authorized repair path for bad immutable code. |
| Formal work, public review and independent audit improve confidence | Agree conditionally | Require precise properties, reproducible builds, competent independent reviewers, published scope and retesting. Neither the amount of tooling nor reviewer count guarantees security. |

## END 5

## START 6 · Four retained comparators

**Official status checked 14 December 2026.** [ENS Labs announced ENSv2 live on Ethereum Mainnet on 27 October 2026](https://ens.domains/blog/post/ensv2-live-on-mainnet). The [official deployments page](https://docs.ens.domains/learn/deployments/) identifies v2 as default, lists ETHRegistry at `0xf60aba43e1f7f3dab1186ff03b561401c9df85e2` and directs new .eth registrations to v2. Legacy v1 registration is disabled. Unmigrated names can still resolve and renew. Earlier projections of a future launch are superseded. The supplied synopsis did not give the exact status wording to attribute to Grok. No live bytecode equivalence to the following research snapshots was tested.

| System and evidence | Rights and authority | Resolution and lesson |
|---|---|---|
| [ENS v1](https://github.com/ensdomains/ens-contracts/blob/9b034936a42f462fc04bc0a929a419ede5e18d59/contracts/ethregistrar/BaseRegistrarImplementation.sol) | Renewable .eth ERC-721, controller issuance, expiry and separate registry control | Resolver choice and approvals require tracking multiple rights. Keep commitment and timing tests. Avoid separate lease and management lifetimes. |
| [ENS v2](https://github.com/ensdomains/contracts-v2/blob/62778d80038e50cb23514eab1b7d66ceb8a41e1c/contracts/src/registry/PermissionedRegistry.sol) | Hierarchical singleton ERC-1155 resources, versions, expiry and roles | Subregistry and resolver pointers support delegated operation. Useful authority invalidation reference with more traversal and lifecycle policy than needed here. |
| [Unstoppable UNS](https://eth.blockscout.com/address/0xCd451149ffa9d059030528917842bcE14327DfD6?tab=contract) | ERC-721 combined registry, manager and predicate pathways in the examined implementation behind a proxy | Logical record preset reset on examined transfer routes. Reuse invalidation idea only. Do not infer identical semantics on all routes or networks. See [documented contract roles](https://docs.unstoppabledomains.com/web3/smart-contracts/contract-reference/uns-smart-contracts). |
| [YourDomain A+](../../experiments/v052/Records.sol) | Local permanent ERC-721, immutable paired issuer and test catalog. No live deployment. | Two typed owner-written records with individual stamps, fixed lookup depth and no resolver callback. Entire namespace shares one core and account-wide approvals. |

**Strongest case against A+.** B's ownership runtime shrank from 17,635 to 14,457 bytes. A separate store cannot write core storage through an ordinary call, provided there is no delegatecall or privileged route. Its outage need not stop transfers. Two reads cost 32,612 versus 24,446 measured execution gas. This premium matters less for free off-chain reads. The better arguments for A+ are fewer authentic addresses and no external record dependency. The previous injected reader failure does not simulate arbitrary storage corruption. C used five occupied words against six and saved 9.10% on payment-first paired writes. That advantage depends on usage mix. A missed reset branch is enough to make the shared stamp dangerous. **Prefer A+ with narrow typed operations.** Reopen placement if a new writer, arbitrary plugin, mandatory isolation or a credible storage hazard changes that trade. [Measured controls](../qualification-v052/BENCHMARKS.md)

## END 6

## START 7 · Emergency registrar pause, research only

All three alternatives preserve reads, transfers, approvals, record management and metadata unconditionally with respect to pause. No catalog power or emergency control may bypass those limits. For comparison only, B and C gate new commits and reveals. Cleanup and treasury settlement remain independent. Gating only commits leaves already committed issuance live. Gating only reveals invites unusable commitments.

| Choice | Benefit and recovery | Compromise, dormancy and resumption | Relative overhead, unmeasured |
|---|---|---|---|
| A · no switch | No privileged denial. Users can stop submitting after warnings. Defective issuance may continue indefinitely. | No pause key to lose or misuse. Abandonment leaves sound code callable and flawed code unchanged. No resume transaction. | No extra state, branches or privileged writes. |
| B · indefinite registrar switch | Stops new issuance while diagnosing client, dependency or economic errors. Does not undo prior registrations. | A malicious key can censor launches, repeatedly halt or resume too early. Loss of quorum while halted can strand every future registration. Explicit authorized resume required. | Authority check and flag, read and branch on both paths, state writes, events, access and recovery tests. |
| C · automatic expiry | Limits each intervention. Can buy communication time while a transient incident clears. Reopens even if a permanent defect remains. | Deadline checked on access, no keeper. Repeated resets can simulate permanent denial. Require a non-extendable hard limit plus one-shot lifetime budget or enforced open intervals. A compromised key can still spend that budget at launch. Lost key cannot prolong an existing deadline. | Deadline, time check, bounded reuse state and rules, events and privileged writes. Packing may reduce slots. Extra boundary tests and monitoring. |

Storage reads can be cold or warm. Zero-to-nonzero, reset and packed updates differ. No pause bytecode or fabricated gas measurements. A pause also spends users' reveal windows. Expired or already exposed commitments may require fresh secrets and transactions. Freezing time would complicate deadlines, cleanup, priority and fairness. None of the choices rescues stolen tokens, corrects invalid records or patches an immutable registrar.

**Recommendation A.** Document an incident channel, suspend affected hosted flows, disclose public contract risks, provide independent readers and let holders choose their response. Interfaces cannot enforce a protocol halt. Reconsider C only with a specific containable incident, intervention time, accountable quorum, maximum duration, immutable reuse limits and explicit handling of pending commitments. Reject B. No pause approved or implemented.

## END 7

## START 8 · Extension admission and short names

**Observed.** DemoCatalog encodes just three fixed test IDs and spellings. Anyone may execute a due entry. Commits must be in a block strictly after actual activation to reveal. The identity function accepts short labels, while quote and issuance reject lengths below three. Computing an ID does not reserve or mint it. There is no production addition or short-name claim authority.

| Admission option | Compromise or loss | Recommendation for owner review |
|---|---|---|
| Immutable list or precommitted schedule, public execution | No standing addition key. A bad initial spelling is permanent. Unforeseen extensions cannot be added. | Smallest if future inventory can be defined up front. Verify bidirectional uniqueness and the initial set before freeze. |
| One key for append-only additions | Theft permits unlimited confusing inventory within grammar and censorship of additions. Loss freezes growth. | Avoid for an open-ended commercial namespace. |
| Immutable, constrained append-only catalog called by independent quorum | A compromised quorum can admit bad new entries or withhold additions. Lost quorum stops growth only. | Preferred if unforeseen additions are necessary. Constrain the catalog itself even if the caller's signing policy changes. |
| Permissionless first claim or general role manager | First claim invites squatting, and general role administration risks new issuers or policy changes. | Poor fit for a curated namespace. |

**Narrow capability for an open list.** Allocate the next nonzero ID internally with overflow rejection. Accept one bounded canonical ASCII suffix under an agreed grammar. Reject aliases, duplicate reverse keys, separators, control bytes, unsafe renderer characters and unsupported IDNA encodings. Publish exact ID, suffix, fixed eligibility policy and earliest opening. Make delayed execution permissionless with uniqueness rechecked at activation. Prevent indefinite pending reservations, front-running of a different proposal and ID exhaustion. Define who may cancel a pending proposal and when it expires. A delay without an objection mechanism only provides notice. Review lookalikes and conflicting namespaces separately.

Activated entries never expire, rename, redirect or deactivate. Do not permit arbitrary external calls, delegatecall, role grants, fee parameters, minting, hooks or setters for the issuer, customer data or ownership. Derive rates solely from immutable label lengths. Keep existing registration and lookup independent of any functioning operator. Prove append monotonicity even with hostile inputs and lost or fully compromised signers. A compromised key may only affect **future entries**, although a confusing new suffix can still harm customers socially.

| Reserved mechanism | Boundary and residual risk |
|---|---|
| Withhold all one- and two-character names indefinitely | Smallest. No bypass and no later recovery of inventory without a predesigned path. Recommended default pending explicit approval. |
| Fixed exact allocation or immutable proof root | If essential, freeze a separate allocation before activation, bind chain, registry, extension, canonical ID, beneficiary, terms and one-time claim. Anyone may submit only for the bound recipient. Require the same uniqueness, receiver and epoch path. No mutable root, public short-name reveal or signer reset. Misallocation is permanent and lost proofs can strand names. |
| Discretionary administrator mint, changeable list or signed vouchers | Theft enables arbitrary allocations, preferential timing or replay if binding is incomplete. Even a short-name-only authority can capture scarce stock. Avoid. |

Never give the catalog a second general mint path. Under an approved exception the registrar must still enforce the disjoint length class, immutable recipient, price/payment rule, no duplicate, no reissue and no effect on public inventory. A per-extension root chosen at admission effectively gives the proposer that extension's reserved inventory. Treat this as new authority requiring separate consent. No final model, names, claim terms or signer choices selected.

## END 8

## START Content verification and browser boundaries

1. **On chain.** Retain a narrow, explicitly versioned [ERC-1577](https://eips.ethereum.org/EIPS/eip-1577) compatible binary subset, without promising full ENS resolver support. Empty clears. A+ accepts exactly 38 bytes with `e30101701220` followed by the 32-byte SHA-256 digest of a CIDv1 DAG-PB root, or 42 bytes with `e5010172002408011220` and a 32-byte inline Ed25519 public key in a libp2p-key CID. Reject extra bytes, paths, string URLs, alternative encodings and unsupported codecs. The key check masks the sign bit, bounds y and excludes 0, 1 and −1. It cannot establish valid point, subgroup, control, publication or safety. Decide if this narrow profile justifies permanent exclusion of other valid content types. No on-chain network retrieval or signature processing.
2. **Read authority first.** Verify chain 1, canonical contracts, extension and ID, owner, current generation and exact typed value at a consistent block. Handle reorgs and transfers during retrieval. Invalidate cached associations on change. For payments, refuse an unset, stale or failed lookup. Never substitute ownership, a website instruction or an indexer's cached payee. Independent RPC agreement is weaker than a verified state proof.
3. **IPFS integrity.** Use a verifying node or [trustless block/CAR response](https://specs.ipfs.tech/http-gateways/trustless-gateway/). Anchor traversal to the requested CID, recompute each needed block's multihash and verify every link and UnixFS path through the DAG. Hashing the rendered web page alone is insufficient. Reject missing links, path escape, unsupported codecs, excessive depth, size or decompression. Reverify subresources or clearly isolate external resources.
4. **IPNS authenticity and freshness.** Follow the [IPNS spec](https://specs.ipfs.tech/ipns/ipns-record/). Bind the key to the requested name, validate the Ed25519 key and signatureV2 over the domain-separated signed data, check required fields, consistency with any legacy fields, supported validity type and expiration. Compare only valid records by sequence and validity, remember the highest accepted sequence, detect conflicts and bound TTL by expiry. Reject rollback, loops and unsupported destinations. Resolve to an authenticated CID and perform the same DAG checks. A single provider can hide a newer valid record. A valid publisher can change the site without an NFT transaction.
5. **Availability and safety.** Independent gateways, nodes and optional redundant pinning improve availability without guarantees. Distinguish unavailable, invalid, stale, unset and verified. Fail closed on invalid content. Even authenticated content may execute harmful code. Prefer isolated origins per site or content root, restrictive sandbox and CSP, no access to application cookies, service workers, wallet APIs or top navigation. Keep HTTPS identity honest, avoid shared-origin path hosting and avoid a mandatory gateway or suffix. See [IPFS web addressing](https://docs.ipfs.tech/how-to/address-ipfs-on-web/). Native resolution is a future client goal. No browser or retrieval implementation was tested here.

## END Content verification and browser boundaries
