# ADR 0002 — Ethereum mainnet only

**Status** Accepted architecture direction.

Use Ethereum mainnet, chain ID 1, as the sole production chain for ownership, essential records, eligibility and payment. Clients will verify chain and contract identifiers and bind signed registration data to that context.

This avoids cross-chain ownership and bridge trust. Mainnet fees are a product and design constraint. Tests and experiments can use an isolated local EVM. The v0.2.0 browser does not access chain data. [EIP-155](https://eips.ethereum.org/EIPS/eip-155)
