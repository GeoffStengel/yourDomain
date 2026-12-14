# Threat model

## Assets and trust boundaries

The protected assets are canonical ownership, the owner's transfer and update authority, domain records, registration commitments, ETH accounting and deterministic metadata. The proposed protocol splits the public registrar, immutable ownership core, append-only catalog and fixed record resolver. Wallet signing, Ethereum consensus, business policy, the external token and web delivery sit across separate trust boundaries. [System diagram](PROTOCOL_ARCHITECTURE.md) · [Administrative permissions](ADMINISTRATIVE_PERMISSIONS.md)

| Threat or failure | Proposed defense | Residual exposure |
| --- | --- | --- |
| Public mempool interference, replay or commitment loss | Context- and sender-bound commitment, age bounds, secure client recovery and exact reveal checks | Censorship, competing prior commitments, lost secrets, interrupted workflow and finality uncertainty |
| Ambiguous names and spoofed payment identity | Enforce canonical labels at the contract, publish vectors, verify namespace/chain/registry and show full names | ASCII lookalikes and confusion with other namespaces |
| Compromised governance or registrar | Immutable ownership, issuance-only role, narrow timelocked permissions and no alternate mint path | A bad registrar can block issuance. A core bug can affect all extensions. Catalog signers can add confusing suffixes. Pricing signers could influence the universal base if Option B is approved. |
| Stale or unauthorized records | Owner-only writes, bounded typed records and epoch checks against one block | Reorgs, stale readers, public historical data and intentional owner edits |
| Lost owner key, malicious approvals or wrong receiver | Wallet custody, clear addresses, use safe transfer for contracts, review wallet-layer recovery | Key loss, malicious approvals or mistakes can remain irreversible. |
| Dependency on MOOP | Fixed token, bounded read-only call at discounted reveal and exact payment. Standard and ownership paths have no token call. | Token failure may interrupt the discount path. A transient or moved balance may qualify at reveal and conveys no identity assurance. |
| Fee or treasury failure | Commit the mode and fee cap. Enforce an exact payment in wei and isolate withdrawals. Option B would constrain delayed base changes. | Gas volatility, issuance at temporarily low fiat prices, shifting affordability and stuck unsolicited balance |
| Unsafe metadata or renderer failure | Bounded deterministic inputs and serialization, no external resources, review asset output | A renderer bug or incompatible client can hide artwork without changing ownership. |
| Stale, dishonest or unavailable RPC | Verified artifacts, fixed-block reads, explicit finality policy and configurable providers | Provider observation and disagreement, Ethereum consensus risks and access costs |
| Malicious gateway and website content | Isolate origins, verify content where possible and keep signing UI separate | IPNS staleness, provider loss, browser access gaps and untrusted website behavior |
| Child permissions and storage growth | Defer child model approval, require epochs and bounded operations for any later resolver | A child hierarchy necessarily changes customer promises, authority and liveness assumptions. |
| Browser demo tampering | Treat storage as a simulation, use inert rendering and CSP | Same-origin actors can edit demo state or influence the prototype. |

Recovery is owner-directed. The service cannot restore lost sole keys or reverse transferred tokens under the proposed guarantees. Build incidence detection and communication around public events, pricing changes and independent interfaces. Gate production on closed Critical and High findings and the [invariants](SECURITY_INVARIANTS.md).

