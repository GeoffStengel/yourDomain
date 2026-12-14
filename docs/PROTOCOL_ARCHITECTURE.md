# YourDomain protocol architecture

## Scope and status

The product requirements are Ethereum mainnet chain ID 1, one-time native ETH registration with separate network gas, non-expiring ERC-721 ownership, owner-controlled records, fully on-chain essential state and NFT metadata, and public independently implementable resolution. Standard registration is open and has no MOOP dependency. Only an explicitly chosen discounted reveal checks the paying registrant's MOOP balance. Existing ownership is independent of registration pricing, MOOP and YourDomain-operated services.

The browser prototype uses local simulated data. This document recommends a production architecture for owner review. The design, interfaces and performance estimates have yet to be implemented or independently audited. The [decision register](ARCHITECTURE_DECISIONS.md) records approvals and open choices.

## Recommended design

One immutable ERC-721 registry serves an append-only catalog of extensions. It derives token IDs, enforces uniqueness, stores canonical name data and advances a record epoch on transfer. One fixed public registrar is the only calling contract allowed to issue a new token. Its public entry point applies the same name, commitment and exact payment rules to every account. Discount mode adds a bounded MOOP read and provides the same ownership outcome. A separate fixed resolver stores bounded records associated with the current owner epoch. The registry derives artwork and metadata from immutable name data. An independently readable universal schedule prices the validated normalized label length. Its governance depends on the [pricing model selected](PRICING_MODEL_COMPARISON.md).

```mermaid
flowchart LR
  Wallet["Registrant wallet"] -->|"Commit, then reveal + ETH"| Registrar["Fixed registrar"]
  Registrar -->|"Discount mode only: bounded balance read"| MOOP["External MOOP contract"]
  Policies["Timelocked business roles"] -->|"Add validated extension"| Catalog["Append-only extension catalog"]
  Registrar -->|"Read extension"| Catalog
  Registrar -->|"Quote validated label length and mode"| Pricing["Universal ETH schedule"]
  Policies -.->|"Base only if Option B is approved"| Pricing
  Registrar -->|"Mint through shared rules"| Registry["Immutable ERC-721 registry"]
  Registrar -->|"Accounted revenue withdrawals"| Treasury["Designated treasury"]
  Owner["Domain owner or approved transferrer"] -->|"ERC-721 transfer"| Registry
  Owner -->|"Owner-only record write"| Records["Fixed record resolver"]
  Records -->|"Read current owner and epoch"| Registry
  Reader["Any Ethereum client"] -->|"Read ownership and epoch"| Registry
  Reader -->|"Use owner for proposed ETH lookup"| Payment["Display recipient for review"]
  Reader -->|"Read active records"| Records
  Registry -->|"Generate tokenURI"| Metadata["On-chain JSON and SVG"]
```

Use the [contract design](SMART_CONTRACT_DESIGN.md) for contract surfaces, lifecycle, storage and immutable binding. See [registration security](REGISTRATION_SECURITY.md), [permissions](ADMINISTRATIVE_PERMISSIONS.md), [resolution](DOMAIN_RESOLUTION.md) and [metadata](ONCHAIN_METADATA.md) for interface-specific design.

## Payment and website boundaries under review

The recommended payment lookup derives the ETH address from the current ERC-721 owner. Website records carry IPFS or IPNS information scoped to the ownership epoch. A compatible sender handles the actual payment directly. YourDomain collects no ordinary resolution or forwarding fee. Escrow can become the owner, so payment clients must review the full address, custody and freshness. The independent reader and optional gateways have no signing or ownership authority. There is no bridge or required hosting provider. [Payment comparison](PAYMENT_RESOLUTION_COMPARISON.md) · [Gateway architecture](GATEWAY_ARCHITECTURE.md) · [Transfer review](OWNERSHIP_TRANSFER_SECURITY.md)

## Alternatives

| Architecture | Advantages | Disadvantages and decision |
| --- | --- | --- |
| Ownership, records and issuance in one immutable contract | Fewer external calls, simple address discovery and direct reads | Mixes business and ownership code, raises size and audit pressure. Benchmark essential records inside the core against the proposed fixed resolver. |
| Shared immutable ownership with narrow fixed supporting contracts | Reuses one ERC-721, isolates fee and MOOP failures, limits privileges and supports public reads | More interfaces, cold accesses and deployment wiring. A registry defect could reach every extension. Recommended subject to local measurements and review. |
| Separate immutable ERC-721 per extension | Separates storage and some failures between extensions | Adds deployment cost and address discovery, fragments listings and violates the preferred shared model. Retain as a comparison for systemic risk. |
| Upgradeable ownership | Can replace faulty logic and adjust behavior | Upgrade power can change owner and record rules. Reject as the default for permanent ownership. A successor needs a distinct manifest and owner-directed opt-in, with no forced migration. |

Shared ownership has a common failure domain even if policy and records are split. Keep core code small, avoid shared hot-path administrative calls, verify immutable code and address wiring, and test every invariant across multiple extension IDs before deployment. If issuance ceases, existing ownership, record changes, transfers, resolution and metadata should remain usable. A critical immutable core defect could still be irreversible.

## External dependencies

Ethereum consensus and access to a suitable node underpin chain reads and writes. Wallets supply user authorization. MOOP is external and affects only discounted reveal. Timelock signers can influence future extension additions and the universal price base if Option B is approved. Treasury signers can withdraw accounted revenue. Indexers, hosted frontends, RPC providers and gateways are replaceable. IPFS and IPNS availability depends on independent publication and hosting, so a permanent token does not promise a working website. [Threat model](THREAT_MODEL.md) · [Independent resolution](DOMAIN_RESOLUTION.md)

