# Smart contract design

This is a proposed interface and storage design for local experiments. Contract names organize responsibilities pending owner approval and code-size measurements.

| Component | Proposed responsibilities |
| --- | --- |
| `DomainOwnershipRegistry` | Immutable ERC-721 with one fixed registrar, canonical token IDs, registration data and transfer epoch. Enforce token uniqueness and active extension at the mint boundary. Expose ownership and essential identity reads. |
| `DomainExtensionCatalog` | Append-only suffix-to-ID and ID-to-suffix lookups. Activation only through a bounded, timelocked role. |
| `DomainRegistrationManager` | Public commit and reveal, universal label-length pricing, a fail-closed MOOP balance read in explicitly selected discount mode, unique mint initiation and ETH revenue accounting. The active quote mechanism depends on the owner-approved pricing model. |
| `DomainRecordResolver` | Fixed reference to the registry. Store validated, epoch-tagged typed records, accept writes only from the current owner and return empty active records on an epoch mismatch. |
| `DomainMetadataGenerator` | Prefer a stateless internal renderer. Consider a fixed external renderer only if measured runtime size or deployment costs justify the extra dependency. |
| Treasury | Designated multisig collects accounted ETH fees through the registrar withdrawal path. Its roles have no authority over tokens or records. |

## Shared extension catalog

Reserve ID zero as unknown. Assign monotonically increasing IDs to validated, unique canonical suffix bytes and store reciprocal mappings. Use constant-time indexed lookup for issuance and resolution. Store the exact immutable suffix and publish an activation event. The catalog has no rename, deletion, ID reassignment or deactivation path. Pricing is independent of the catalog identity. Every active extension uses the same label-length fee schedule. Activation requires no separate fee configuration.

Start with a single activation call. A timelock may execute an atomic bundle of individually validated calls if useful for rollout. Consider a bounded activation batch only after cost, duplicate-in-batch, rollback and role checks. Never scan the catalog to decide whether a new suffix or domain exists. No candidate from the [shortlist](EXTENSION_CANDIDATES.md) is part of the design constants.

## Ownership and immutable wiring

Store the ERC-721 owner and approvals using standard semantics. The registry derives the token ID again from the accepted extension ID and canonical label. Store label bytes and pack fixed-width extension ID, timestamp and transfer epoch if benchmarked. Mint sets epoch to one. Every later successful transfer, including self-transfer, advances it exactly once in the owner update, before any receiver callback. Keep transfer paths free of pricing, MOOP, gateway and record-resolver calls. Use safe mint and recommend safe transfer for contract destinations. Evaluate rejecting the registry itself as a recipient as a narrow self-lock safeguard. No owner burn is recommended for the initial design, subject to approval. There is no administrative recovery, mint bypass or transfer role.

A receiver may exercise legitimate owner authority during its callback, including transferring onward. Complete issuance effects before invoking the callback and avoid post-callback writes that restore permissions or records for the initial receiver. Clients should use the receipt and latest ownership state to describe the result.

Bind the registrar and registry addresses without a lasting setup key. Compare a registry constructor that creates the registrar and passes its own address with an atomic deployment factory that precomputes the needed address pair and verifies the resulting links. Constructor nesting must fit initcode limits. An atomic factory must prove nonce and address wiring and fail on any mismatch. Publish component addresses, init arguments, deployed bytecode hashes, compiler settings and reproducible artifacts before any use. [EIP-170](https://eips.ethereum.org/EIPS/eip-170) · [EIP-3860](https://eips.ethereum.org/EIPS/eip-3860)

## Complete lifecycle

1. Public client searches and normalizes a name, resolves its extension and checks availability at a known chain view.
2. Registrant explicitly selects standard or MOOP-discounted pricing and reviews the ETH registration fee and separate gas estimates for both transactions. An optional preflight balance check helps the discounted path.
3. Registrant creates a commitment, saves the recovery data, submits it and waits for the permitted window.
4. Registrant reveals. The manager checks identity, commitment, mode, availability, authorized maximum and exact ETH. Discount mode independently verifies the registrant's current balance. Standard mode has no token call. It consumes the commitment, accounts for the payment and mints in one transaction. Any failure rolls back these effects.
5. The intended owner receives the non-expiring ERC-721 and may configure records without MOOP.
6. Anyone reads ownership and active records independently. Owners may transfer under ERC-721 rules, which invalidates old records by epoch, then the recipient can set fresh records.

Use permanently hardcoded universal ETH tiers and the permanently fixed 10% optional MOOP discount under [ADR 0011](decisions/ADR-0011-OWNER_QUALIFICATION_DECISIONS.md). No configurable token, price authority, oracle or one-way increase. Verify the bounded one-word read, exact wei arithmetic and unchanged mode after failed reveals. The one-MOOP threshold and tier amounts remain under review. [Pricing](PRICING_ARCHITECTURE.md) · [Registration security](REGISTRATION_SECURITY.md)

## Records and validation

Start with one atomic record bundle per token. Use an epoch, content kind and bounded content identifier and path. The earlier optional receiving-address field is superseded in the candidate design by a direct [current-owner lookup](PAYMENT_RESOLUTION.md), subject to approval. Treat website reference as the IPFS or IPNS pointer in this schema. Canonical binary CIDs and IPNS public-key IDs are preferred. A provisional cap is 96 identifier bytes and 128 path bytes. Validate kind, byte length and canonical path format with no empty, dot or dot-dot segments, delimiters or ambiguous encodings. Specify exact codec and identifier checks in interface vectors. Clear a value with an explicit empty representation. Evaluate standalone HTTPS, other assets and additional public fields after security and privacy review.

Reconfirm `ownerOf` and epoch through the fixed registry for every write. An ERC-721 approved transferrer has standard transfer authority and cannot edit records solely under that approval. Replacing the whole bounded bundle avoids carrying old fields into a new epoch. A single overwriteable slot group per token avoids per-transfer storage growth and unbounded loops. Old data may remain visible in historical blocks and raw storage. Emit a token ID and epoch in record-update events. Manageability depends on keys or owner-chosen wallet recovery, with no registrar seizure or recovery path.

Publish typed interfaces for extension ID lookup, token derivation, existence and owner plus epoch, validated record get/set, commitment and fee quoting, issuance receipt and `tokenURI`. Pin ABI and event semantics in [public resolution](DOMAIN_RESOLUTION.md).

