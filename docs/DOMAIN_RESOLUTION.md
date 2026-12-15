# Independent public resolution

## v0.3.2 recommendation for review

Read the current NFT owner directly for ETH payment resolution. This candidate supersedes the separate payment field in the prototype's active lookup. A successful website lookup grants no payment authority. If the name is absent, the owner cannot be verified or the canonical block changes, clear the destination and require a fresh lookup. The user reviews the actual address before sending through a compatible application. The read-only library needs neither a signing account nor any YourDomain gateway. [Sender protocol](PAYMENT_RESOLUTION.md) · [Gateway design](GATEWAY_ARCHITECTURE.md)

## Proposed resolution protocol

Publish an openly licensed protocol document and verified deployment manifest for Ethereum mainnet chain ID 1. Include the registry, catalog and record resolver addresses, deployment block and source hashes, ABI, versioned normalization and ID vectors, typed record schema and event definitions. Publish deterministic client examples and make exports available from independent mirrors. An open reference CLI and library may be implemented later and should accept a caller-selected Ethereum RPC or local node.

1. Parse and canonicalize the two labels using the frozen specification. Look up the exact suffix in the catalog and reject unknown extensions.
2. Derive the token ID with the published encoding. Verify existence and read the ERC-721 owner and record epoch.
3. Read the fixed resolver at the same block. Accept records only for the current epoch. Return canonical name, chain ID, registry, token ID, owner, network block identifier and typed records. Distinguish unknown extension, unregistered name, unset records and temporarily unavailable reads.
4. Serve public ownership and record results without wallet connection or MOOP. A connected wallet is used only when signing an authorized write.

Resolve critical payment or transfer displays against a chosen finalized view or another explicitly disclosed freshness policy. Use a pinned block hash where supported, and verify consistency across calls or providers when possible. Indexers consume events and rebuild from the published deployment block, with reorg handling and cache invalidation on owner and record changes. An index is a convenience for discovery, not the authority for owner or receiving address. If provider results materially disagree, surface the mismatch and avoid presenting a trusted payment destination. [Ethereum JSON-RPC](https://ethereum.org/en/developers/docs/apis/json-rpc/) · [EIP-1898](https://eips.ethereum.org/EIPS/eip-1898)

## Website access and availability

YourDomain blockchain suffixes do not automatically resolve through conventional DNS or a standard browser address bar. A compatible application, browser extension or HTTPS gateway can resolve the namespace explicitly and show the selected namespace and destination. Avoid silently mapping a blockchain name to an unrelated DNS hostname. Namespace collisions and lookalikes remain possible. Candidate availability and collision research were outside this phase.

An IPFS CID identifies content, while IPNS is mutable and requires active publication. Resolve the pointer independently, verify content bytes against the CID when supported, and validate IPNS signature, expiration and sequence where clients can. Use origin isolation for untrusted content and keep it separate from wallet UI. Third-party gateways can block, log, alter or lag responses. Support different gateways and self-hosting. Domain permanence concerns on-chain ownership. Files may disappear when providers stop serving them, and naming software or HTTPS providers may cease operation. [IPFS gateway](https://docs.ipfs.tech/concepts/ipfs-gateway/) · [IPNS](https://docs.ipfs.tech/concepts/ipns/) · [IPFS persistence](https://docs.ipfs.tech/concepts/persistence/)

## Whole-system checks

Exercise independent resolution and owner writes using only the public manifest, ABI and an independently operated Ethereum node, with the official site, hosted index and preferred gateway offline. Verify public reads with zero MOOP, blocked registrar calls and a missing price feed. Future subdomain lookup can be an additive supporting resolver path tied to a verified parent epoch. See [subdomain feasibility](SUBDOMAIN_FEASIBILITY.md).
