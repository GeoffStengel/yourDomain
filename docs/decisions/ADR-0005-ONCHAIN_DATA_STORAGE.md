# ADR 0005 — On-chain data storage

**Status** Accepted storage direction. Exact layouts and batching remain experimental.

Keep canonical name, ownership and essential resolution records authoritative on Ethereum. Store bounded IPFS or IPNS references and receiving addresses. Keep website files, credentials and personal contact information off-chain. Preserve a stable on-chain read path through transfer. Evaluate active record invalidation by transfer epoch.

This makes independent resolution possible and adds gas and permanence considerations. Compare a built-in record store and a separate immutable resolver under the same workload before freezing the interfaces. [Contract design](../BLOCKCHAIN_ARCHITECTURE.md)
