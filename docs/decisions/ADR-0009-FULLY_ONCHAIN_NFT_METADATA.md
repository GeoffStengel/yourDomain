# ADR 0009 — Fully on-chain NFT metadata

**Status** Accepted requirement. Contract performance and wallet/marketplace interoperability remain open.

Have `tokenURI` generate JSON and a self-contained SVG from on-chain domain state. Return embedded data URIs and keep name rendering and per-extension themes deterministic. External image hosts, IPFS artwork and metadata databases cannot be prerequisites for viewing the artwork.

This avoids hosting dependencies while making bytecode size and view response limits important. Test generated output, rendering clients and immutable style choices. The prototype runs the concept in the browser. [Metadata research](../research/ETHEREUM_NAMING_RESEARCH.md)
