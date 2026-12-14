# Subdomain feasibility

## Recommendation for owner approval

Launch the initial ownership core with top-level registrations within each extension. Keep basic owner-controlled child records open for a later, separately reviewed resolver. Treat independently transferable subdomain NFTs as a distinct product and security decision. This phase defines options. Existing simulated website functionality is unaffected.

| Approach | Customer value | Security and cost |
| --- | --- | --- |
| A. Top-level launch | Solves the core buy, hold, publish and transfer workflow. | Smallest authorization model, no inherited permissions or child state. Customers needing a subordinate name would use separate existing infrastructure pending a product decision. |
| B. Parent-managed subordinate records | Useful for project sites, teams or separate receiving addresses without a second ownership asset. | Parent may update or clear children. Requires canonical child IDs, current-parent authorization, bounded storage, explicit parent-transfer behavior and resolver adoption. Draft without an added platform fee or MOOP gate. The parent pays network gas. |
| C. Independent child ERC-721 assets | Supports delegated ownership, sale or transfer of child names. | Highest complexity. Must decide whether the parent can revise policy after sale, define child controls through parent transfer, prevent lockouts and stale approvals, and clarify permanent expectations. An additional registry and independent audit would be required. |

## Possible later parent-managed resolver

A supporting contract can derive a child ID with a versioned child scope, chain, parent registry address, parent token ID and canonical child label. Its storage and events remain separate from the core ERC-721. Permit only one level of child names at first, using the same bounded ASCII label rules. Public clients resolve the top-level parent first, then read a supporting resolver under a published protocol manifest. Adopting it remains explicit and independent. No change to the core registry or existing token IDs is required.

Write separate child ETH and IPFS/IPNS records only if the caller is the current parent owner. Store a parent epoch reference in every child record, and expose a child only when the current parent epoch matches. After a parent transfer the recipient starts with clean active children and can re-publish them. Old state remains historical. Do not iterate over children during a transfer or queries. Bound record lengths, direct lookup cost and batch size. Assess per-parent storage caps, cleanup and anti-spam rules. Gas limits state growth economically but do not make growth impossible.

## Feature preservation review

B improves content organization and named receiving aliases. It introduces hierarchical trust, parent-transfer invalidation and risks of stale links or abusive storage. B can mitigate these with explicit parent-control disclosures, one-level depth, current-epoch checks, bounded typed records and independently reproducible resolution. Measure additional write/read gas and event indexing before considering launch. [Planning estimates](PRICING_ARCHITECTURE.md)

Delaying B leaves a gap for organizations needing internal subordinate names. Allowing C initially would complicate permanence, receiver behavior, marketplace interoperability and custody guarantees. Compare approval-based delegations, bounded child records and child ownership separately. Do not implement, permanently exclude or represent a child name as independently owned without the owner's decision. See [historical findings](HISTORICAL_VULNERABILITY_ANALYSIS.md) for role and lifecycle lessons.
