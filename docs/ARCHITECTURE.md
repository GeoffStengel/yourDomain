# Architecture

| Layer | v0.3.1 website | Production direction |
| --- | --- | --- |
| Website | Mobile-first search, checkout and dashboard using relative-path static HTML, CSS and ES modules | Interchangeable and self-hostable clients |
| Data | Reserved suffix fixtures and browser-local cart, wallet state and holdings | Ethereum mainnet, chain ID 1, as ownership and essential record authority |
| Registration | Simulated wallet, standard and optional discount modes, and exact ETH/gas display | Public commit and reveal with a universal fee and a MOOP read only for discounted reveal |
| Ownership and records | Local holdings, record edit and transfer simulation | Immutable shared ERC-721 registry with owner-only typed records and transfer epochs |
| Resolution | Read demo records from local holdings | Open protocol and verified ABI with configurable RPC and a self-hosted path |
| Artwork | Browser-generated SVG and JSON data URIs | Deterministic contract-generated `tokenURI` |
| Hosting | Local text references | Typed IPFS or IPNS pointers on-chain with independent file providers |

The [protocol architecture](PROTOCOL_ARCHITECTURE.md) defines the recommended contract boundaries, trust assumptions and alternatives. See [smart contract design](SMART_CONTRACT_DESIGN.md), [architecture decisions](ARCHITECTURE_DECISIONS.md) and [security invariants](SECURITY_INVARIANTS.md). Earlier [decision records](decisions/) document the product constraints.

