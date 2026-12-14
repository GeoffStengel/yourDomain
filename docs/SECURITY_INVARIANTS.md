# Security invariants

These are intended contract properties and release criteria. The v0.3.2 simulations run locally. Production contract properties still require verification with stateful local tests, independent review and deployed-code verification at the appropriate phase.

| Invariant | Observable property |
| --- | --- |
| Ownership permanence | Advancing time, closing the business or changing policies never removes ownership, creates rent or changes a token ID. |
| Global uniqueness | A canonical extension receives one stable ID. A canonical pair of extension and label is minted at most once, including from competing commitments and repeated calls. |
| Owner and approval authority | Only the owner or an ERC-721 authorized transferrer can transfer. No administrator or registrar can seize, force transfer, pause an existing token or create an approval. |
| Extension and fee isolation | New extensions and scheduled price changes leave existing owners, name data, epochs and records unchanged. No suffix can be deleted or renamed. |
| MOOP isolation | Standard-mode registration never calls MOOP. In discount mode, insufficient balance or a failed bounded read rejects reveal without falling back. Transfers, records, metadata and public resolution remain independent. |
| Public issuance rule | Mint requires a valid reveal in the committed mode with its exact fee through the unique fixed registrar. Administrator, treasury and extension roles confer no bypass. |
| Commitment isolation | A commitment is bound to one registrant and context. It cannot be overwritten prematurely, replayed or consumed twice. Failed reveals leave commitments and ownership consistent. |
| Deterministic fee and user authorization | Only normalized label length and the active schedule determine the standard fee. Discount uses a single basis-point rule. No reveal can exceed the committed cap, accept excess payment or switch mode. |
| ETH conservation | Successful fees minus successful withdrawals equals accrued revenue. Forced or unsolicited balance never increases revenue. Accrued revenue remains at most contract balance. |
| Record authorization | Only the current owner writes valid bounded records. After transfer old records do not resolve, previous owner rights end and approved transferrers gain no record-writing right by approval alone. |
| Safe receiver behavior | Receiver rejection rolls back mint or safe transfer. A callback sees completed ownership and epoch state and cannot bypass rules during nested calls. |
| Artwork safety and stability | Accepted canonical bytes cannot introduce active or external content. Existing token metadata is deterministic and stays stable when records, owner, price or policy changes. |
| Public, independent availability | Resolution, ownership and record reads are independent of membership and company endpoints. ABI-level owner operations can proceed without a hosted frontend or indexer. |
| Owner-only payment candidate | At a fixed canonical block, a successful ETH lookup equals the current nonzero NFT owner. Missing tokens and failed reads yield no destination. Website writes, approvals, discounts and legacy addresses cannot redirect it. |
| Freshness and payment isolation | A fresh post-transfer read identifies the new owner. Clients discard contradictory or obsolete results before confirmation. Resolution has no payment, platform fee, approval or signing path. |
| Bounded work | One activation or record update uses declared caps. Transfer and direct lookup do not scan extensions, labels, record keys or children. |

For release review, each invariant should have an automated check with positive and negative controls, a human authority and call-graph review, and a documented residual risk. [Security testing plan](SECURITY_TESTING_PLAN.md) · [Threat model](THREAT_MODEL.md)

