# Independent name resolution and browser access

The proposed v0.3.0 ABI, manifest and fixed-block read policy are documented in [independent public resolution](DOMAIN_RESOLUTION.md).

A YourDomain name is identified by its canonical label, extension and registry. Resolution derives the token ID and reads the current owner and typed records from Ethereum chain ID 1. Dedicated clients should show the namespace and chain to avoid confusing cross-protocol lookalikes. An optional index accelerates discovery, with fresh authoritative reads for transfers and payments.

Ship an open resolver library and CLI with a verified chain manifest and configurable Ethereum RPC. Default to a documented local-node option and allow users to choose read endpoints. A browser extension can provide an explicit keyword or navigation surface. Native bare-name support needs a browser vendor to integrate the namespace, so treat it as optional. Browser access in the meantime can use a conventional HTTPS gateway URL with names encoded under its own DNS domain.

Operate or self-host an HTTPS gateway with known chain, registry, block policy and expiry-aware caches. Use per-site origin isolation, controlled TLS termination, canonical host routing, bounded lookups and safe response headers. Serve untrusted websites separately from wallet and account UI. Anyone can run a replacement gateway. Traditional DNS can be used by a gateway operator, with ordinary TLS and DNS obligations. Ownership and record resolution must also work without traditional DNS at the protocol layer.

The prototype resolves only locally simulated records in search results. It does not contact DNS, RPC or IPFS endpoints. See [resolution research](research/ETHEREUM_NAMING_RESEARCH.md).
