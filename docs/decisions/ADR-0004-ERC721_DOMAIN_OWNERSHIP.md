# ADR 0004 — ERC-721 domain ownership

**Status** Accepted architecture direction.

Represent each canonical name with one ERC-721. Owners hold the token directly and standard ERC-721 approvals authorize transfers. The registry must have no administrative transfer, seizure or arbitrary mint path. Prefer a deterministic token ID and keep record delegation distinct from token transfer approvals.

This enables portable ownership while requiring clear approval and transfer disclosures, immutable permission tests and safe receiver handling. [ERC-721](https://eips.ethereum.org/EIPS/eip-721)
