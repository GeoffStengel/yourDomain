# Security invariants

These are intended contract properties and release criteria. The v0.3.2 simulations run locally. Production contract properties still require verification with stateful local tests, independent review and deployed-code verification at the appropriate phase.

| Invariant | Observable property |
| --- | --- |
| Ownership permanence | Advancing time, closing the business or changing policies never removes ownership, creates rent or changes a token ID. |
| Global uniqueness | A canonical extension receives one stable ID. A canonical pair of extension and label is minted at most once, including from competing commitments and repeated calls. |
| Owner and approval authority | Only the owner or an ERC-721 authorized transferrer can transfer. No administrator or registrar can seize, force transfer, pause an existing token or create an approval. |
| Extension and fee isolation | Every extension uses the same permanent hardcoded length schedule. No pricing role, mutable base or oracle. New extensions cannot rewrite existing entries, owners, epochs or records. |
| MOOP isolation | Standard registration never calls MOOP. Only MOOP qualifies, at a minimum of 10^18 base units. A failed or insufficient discounted read rejects reveal without fallback. No token selector or discount adjustment. Ownership, approvals, transfers, resale, records, metadata and resolution remain independent. |
| Public issuance rule | Mint requires a valid reveal in the committed mode with its exact fee through the unique fixed registrar. Administrator, treasury and extension roles confer no bypass. |
| Commitment isolation | A commitment is bound to one registrant and context. Its height must follow actual activation. A live entry cannot be overwritten, cleared early or consumed twice. Failed reveals leave commitments and ownership consistent. |
| Deterministic fee and user authorization | Only validated label length determines the standard fee. A qualified discount subtracts 1,000 basis points once, rounding savings down in wei. No reveal may exceed the committed cap, accept excess payment or switch mode. |
| ETH conservation | Successful fees minus successful withdrawals equals accrued revenue. Forced or unsolicited balance never increases revenue. Accrued revenue remains at most contract balance. |
| Record authorization | Only the current owner writes valid bounded records. After transfer old records do not resolve, previous owner rights end and approved transferrers gain no record-writing right by approval alone. |
| Safe receiver behavior | Receiver rejection rolls back mint or safe transfer. A callback sees completed ownership and epoch state and cannot bypass rules during nested calls. |
| Artwork safety and stability | Accepted canonical bytes cannot introduce active or external content. Existing token metadata is deterministic and stays stable when records, owner, price or policy changes. |
| Public, independent availability | Anyone can resolve without a mandatory gateway, hosting or pinning provider. Gateway addresses and routing suffixes cannot affect ownership, token identity or direct resolution. |
| Secondary-market independence | No mandatory royalties, platform transfer fee, registration-tier resale pricing or MOOP-dependent approval checks. |
| Promotion isolation | No sponsor call, funding dependency or claim authorization may enter registration or ownership. Missing or failed promotions have no protocol effect. |
| Owner-only payment candidate | At a fixed canonical block, a successful ETH lookup equals the current nonzero NFT owner. Missing tokens and failed reads yield no destination. Website writes, approvals, discounts and legacy addresses cannot redirect it. |
| Freshness and payment isolation | A fresh post-transfer read identifies the new owner. Clients discard contradictory or obsolete results before confirmation. Resolution has no payment, platform fee, approval or signing path. |
| Bounded work | One activation or record update uses declared caps. Transfer and direct lookup do not scan extensions, labels, record keys or children. |

For release review, each invariant should have an automated check with positive and negative controls, a human authority and call-graph review, and a documented residual risk. [Security testing plan](SECURITY_TESTING_PLAN.md) · [Threat model](THREAT_MODEL.md)

