# Mandatory gates, references and marketplace scope

## START security gates

Pass means the named requirement held in the scoped code and local tests. A policy gap cannot be outweighed by a gas result. No passing experimental build has production authorization. [Test counts and reproducibility](METHOD.md) and [failure boundaries](DESIGNS.md) are part of this assessment.

| Gate | Unchanged A | A+ / B / C and Bᶜ | Evidence and qualification |
|---|---|---|---|
| Permanent authority, no seizure or forced expiry | Pass | Pass | Same ERC-721 update, no burn route or upgrade role. Age jumps and repeated approved transfers preserve identity. |
| Immutable issuance and constrained activation | Pass in fixture | Pass in fixture | Constructor-bound registry, catalog and registrar. No public initializer. Checked foreign registrar, unauthorized issue, early, same-block and replayed activation, 1–2 character rejection and repeated canonical IDs. Production admission and reserved claims remain open. |
| Commitment theft, replay and competition | Pass | Pass | Bound payer, owner, canonical name, chain, contracts, ceiling, mode, deadline and secret. Invalid attempts do not consume another user's entry. First valid reveal wins. No guarantee against censorship or ordering. |
| ETH and MOOP | Pass | Pass | Hardcoded length schedule, exact ETH, fixed 1,000 basis points on at least 10^18 MOOP at execution, absent or malformed token fails closed, standard mode independent. Temporary holdings qualify. No other token, recurring charge or price authority. Production amounts remain unset. |
| Separate payment record and no owner fallback | **Fail, missing** | Pass | Explicit destination, independent clear, zero on stale or unset, revert for absent token. Tests assert zero even with a valid owner. A's owner lookup must never be presented as payment. |
| Strict bounded binary content | **Fail, permissive URI** | Pass for defined wire format | Reject text, wrong sizes, unsupported identifiers, altered headers, nonminimal encodings and selected degenerate IPNS keys. No assertion of cryptographic validity, fetchability or safe rendering. |
| Transfer invalidation and revocation | Pass for website only | Pass for both fields | Stale epoch rejection on normalized writes. Tested self-transfer, transfer-back, safe callbacks, onward transfer, stale approvals, both write orders and clears. Current owner can deliberately set a fresh record. |
| Record authority | Pass for legacy field | Pass | Owner required. Token approval, account-wide approval, treasury, fixture deployer, registrar and store do not grant record access. Unauthorized calls preserve state. No administrator can edit records. |
| Callback, treasury and external failures | Pass on applicable paths | Pass | Safe rejection rolls back. Forwarding holder writes both records and transfers again. Withdrawal failure and nested callbacks obey the existing lock. Direct record getters cannot trigger arbitrary code selected by customers. |
| Record-layer outage | Combined runtime | B and Bᶜ isolated, A+ and C combined | A mocked payment-selector failure preserves other paths on normalized builds. Replacing the entire store code with a reverting stub leaves B's ownership and issuance working. Losing the entire combined runtime is a much stronger failure than a single bad selector. This is a fault model, not a public code-replacement capability. |
| Network and release | Unqualified | Unqualified | Only disposable local chain 31337 constructors are present. No production build, address, deployer, recipient, chain-ID-1 construction, final parameters or independent audit approved. |

### Residual risk by impact

- **Critical potential impact, structural.** Defective immutable ownership or privileged issuance code could affect every extension. A valid pair requires trusted addresses and artifact provenance. A different registry can issue the same ID. Test the final deployment manifest independently. No emergency ownership rewrite is proposed.
- **High potential impact, consumer-side.** A compromised reader, mistaken payee, obsolete store or stale wallet preparation can redirect funds. Treat zero as unavailable. Bind the precise registry and store, confirm recipient independently, recheck owner, epoch and destination at a consistent block and before signing. An ordinary send still races later changes. No customer-facing payment preparation is authorized.
- **High potential impact, authority.** [ERC-721](https://eips.ethereum.org/EIPS/eip-721) clears token approval on transfer. A recipient who already granted the seller collection-wide approval can still have the token moved by that seller. A prior operator becomes effective again if the NFT returns to the granting holder. Both cases were reproduced. This is a retained grant from that account, never direct record authority. A marketplace or custody service with a persistent grant can transfer the NFT and thereby change the owner. Prefer token-specific grants and explicit review of prior operator permissions.
- **Medium, resources and dependencies.** Failed external eligibility can deny the discount. Refusing recipients can fail their own transactions. Expired commitments remain until reused or cleared. Per-key cleanup and fixed record slots bound an operation but cannot limit total paid state growth, input traffic or downstream indexing load. No mandatory operator-funded sweep.
- **Medium, record semantics.** Correct wire shape can still identify hostile, missing or unverifiable data. The compact design is sensitive to any future field omitted from sibling clearing. Separate stores can diverge and require explicit version discovery. No runtime can guarantee durable content storage or private-key recovery.

### Scope of tests

The [new regressions](../../experiments/v052/Gates.t.sol) include `testNoFallbackAndNoPrivilegedWriter`, `testRecordsHaveNoIssuanceOrTransferGrant`, `testAlreadyApprovedPreviousOwner`, `testPriorOperatorOnlyWhenOriginalHolderReturns`, `testReceiverOnwardAndRejection`, `testFuzzNoRevival`, `testOnlyCanonicalWireForms`, `testFuzzBadHeader`, `testSelectedReadFailureCannotBlockCore`, `testRecordOutageAndAlternateLayer` and `testMissingCoreFailsClosed`. The side store was replaced by an opt-in second instance for the experiment. Its state began empty. The old instance stayed independent. No ownership, pointer redirect or migration privilege was added. Fault injection uses test-only cheatcodes.

No test models a stolen physical device, production RPC outage, malicious browser, actual 25-year chain development, live auction, deep reorganization, deliberately corrupted compiler or proof of absence of all bugs. Compromised business authority was modeled by attempting prohibited actions from the lab deployer and treasury. A real compromise would still endanger assets that the account legitimately controls.

## END security gates

## START source lessons reused from v0.5.1

This section reuses the [pinned architecture comparison](../review-v051/ARCHITECTURE.md), [advisory and audit register](../review-v051/SECURITY.md) and [content research](../review-v051/RECORDS.md). It does not represent a new external audit or a claim about current public deployments.

| Prior evidence | Application to the candidates |
|---|---|
| ENSv1 [BaseRegistrarImplementation](https://github.com/ensdomains/ens-contracts/blob/9b034936a42f462fc04bc0a929a419ede5e18d59/contracts/ethregistrar/BaseRegistrarImplementation.sol#L130-L175), [PublicResolver](https://github.com/ensdomains/ens-contracts/blob/9b034936a42f462fc04bc0a929a419ede5e18d59/contracts/resolvers/PublicResolver.sol#L114-L129) and [Diligence `3.3](https://diligence.security/audits/2019/03/ens-permanent-registrar/) | All retain separation of registration and ownership and bind recipient intent. B separates data but still queries the actual NFT owner. Avoid lease expiry, duplicated ownership state and editor grants unrelated to the current epoch. |
| ENSv2 [1.0.1 registration order](https://github.com/ensdomains/contracts-v2/blob/5026725d2a927f84de3a3a34b5bfe6cb92ae7cbb/contracts/src/registry/PermissionedRegistry.sol#L500-L508), [callback advisory](https://github.com/ensdomains/contracts-v2/security/advisories/GHSA-m38m-f6mf-qm3f) and [resolver-role transfer finding #89264](https://d3i212mgfwnkvq6l.public.blob.vercel-storage.com/ENS%20-%20Audit%20Competition%20Report.pdf#page=15) | Complete epoch changes before external callbacks in every candidate. B must never keep independent writer grants. A+ uses independent stamps. C needs both sibling resets. No hierarchical roles, token regeneration or resolver proxy administration. |
| [Verified CNS Registry](https://eth.blockscout.com/address/0xD1E5b0FF1287aA9f9A268759062E4Ab08b9Dacbe?tab=contract), `_transferFrom` lines 1121–1128, and [ChainSecurity Dot Crypto audit pp. 10–15](https://reports.chainsecurity.com/UnstoppableDomains/ChainSecurity_UnstoppableDomains_DOTCRYPTO_Audit.pdf#page=10) | Put invalidation in the single ownership transition. Do not depend on UI detach flows or a second cleanup function that an inherited route could skip. Retain a narrow mint boundary. |
| [Verified UNS implementation](https://eth.blockscout.com/address/0xCd451149ffa9d059030528917842bcE14327DfD6?tab=contract), `UNSRegistry.transferFrom` and `RecordStorage._reset` lines 96–100 | Logical preset changes motivate constant-cost invalidation. A+, B and C reuse bounded slots rather than indefinitely allocating old record maps. Generic string dictionaries, bridge roles, manager-selected prefixes and relayers would expand the attack surface without a present requirement. |

The earlier review could not verify official UNS/CNS contract tests or a matching professional report for that UNS implementation. The historical CNS report does not certify UNS. These sources were not re-downloaded. MintMachine investigation remained deferred.

## END source lessons reused from v0.5.1

## START future marketplace compatibility

All candidates expose ordinary ERC-721 approvals, transfers, owner, token ID and epoch. A separate noncustodial marketplace can bind an exact ETH listing to chain, exchange, collection, ID, seller, epoch, price, fees, recipients, nonce and deadline. Check current ownership, epoch, approval and cancellation on settlement. Owner equality alone cannot detect a sale out and back. Verify the precise canceled order. Consume the order before callbacks, protect settlement against reentry and revert the full purchase on failure. Do not derive sale proceeds from the website or payment record. No mint or ownership rule needs to change.

An optional fee on completed marketplace purchases belongs solely to that exchange and must be explicit in the authorized economics. Ordinary registry transfers remain fee-free. Build any recent-listings feed from authenticated listing events or signed-order intake, use bounded cursor pagination, process cancellations and canonical Transfer events, roll back reorganizations and check live validity before purchase. An off-chain delete is insufficient cancellation. Existing transfers outside this system cannot be forced to enforce optional epoch-bound orders.

See [the previous marketplace assessment](../review-v051/MARKETPLACE.md), [Seaport cancellation logic](https://github.com/ProjectOpenSea/seaport-core/blob/40b9947b3361068e9c68a967ca21f1187d7b445f/src/lib/OrderValidator.sol#L710-L792) and [OpenSea's historical reacquisition warning](https://opensea.io/blog/articles/important-updates-for-listing-and-delisting-your-nfts). This is compatibility analysis only. No marketplace, order signing, fee route or exchange integration was created or tested.

## END future marketplace compatibility
