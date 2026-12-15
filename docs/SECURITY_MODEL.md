# Security model

## Trust boundaries

| Actor or system | Proposed authority and assumptions |
| --- | --- |
| Token owner | Holds the signing keys and controls transfers and record writes. Key compromise or loss has lasting consequences. |
| ERC-721 approved party | Can transfer within standard token approvals. The design recommends owner-only record updates. |
| Registration manager | Validates public issuance and may mint unique names only through the documented route. Pricing affects issuance only. Only discounted issuance depends on MOOP. |
| Administrator or treasury | Treasury can receive authorized proceeds only. No pricing or discount control, token substitution, seizure, owner or record edits, arbitrary mint or forced renewal. |
| Ethereum mainnet | Authoritative for current and historical state, subject to consensus, finality and availability. |
| MOOP | External ERC-20 contract and any upstream privileges affect only the optional discount. Precision was verified at a pinned block, and independent bytecode and privilege review remains a deployment gate. |
| RPC, browser and gateway | Can mislead clients, filter or lag. Use configurable endpoints, block-aware checks, verified manifests, origin isolation and independent operation. |
| IPFS provider and IPNS publisher | Control file supply and mutable pointer freshness. Wallet ownership cannot guarantee their availability. |

## Prototype controls

No wallet provider, signatures, transfers of value or network fetches. Input is rendered through text nodes. The image is generated from a bounded, canonical name and loaded as an image data URI. A restrictive content security policy blocks third-party scripts, connections, and form destinations. The demo stores cart and holdings together during checkout and serializes local updates with Web Locks when available. Browser storage remains editable and does not prove identity or ownership.

Production requires public source and verification, contract invariant testing, review of owner and administrative permissions, independent audit, incident plans and an authorized deployment decision. See [threat model](THREAT_MODEL.md), [risk register](RISK_REGISTER.md) and [security testing plan](SECURITY_TESTING_PLAN.md).

