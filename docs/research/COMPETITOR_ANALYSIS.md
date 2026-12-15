# Naming architecture comparison

| Model | Ownership and records | Product implication |
| --- | --- | --- |
| Unstoppable CNS | ERC-721 registry, separate resolver contracts, controlled issuance | Useful prior art for resolver interfaces and owner control |
| Unstoppable UNS | ERC-721 registry with built-in records and consolidated issuance management | Useful comparison for contract call count, storage and authorization |
| ENS .eth registrar | Term-based registration with commit and reveal | Useful issuance timing precedent, with distinct expiry and naming rules |
| YourDomain proposal | Mainnet ERC-721, permanent registration, on-chain essential data and generated metadata | Own namespace and interfaces, with independent resolution and open registration. v0.3.1 replaces the original MOOP gate with an optional discount. |

References and implications are in the [technical research dossier](ETHEREUM_NAMING_RESEARCH.md). The comparison concerns design and standards. No market pricing, brand or extension availability research was performed.
