# Domain normalization and identity

## Recommended launch candidate

Public client input is a fully qualified `label.extension`. A client may present separate label and extension controls and join the values. Convert only ASCII uppercase A–Z to lowercase for display and submission. Reject whitespace, trailing dots, empty components and more than one separator at launch. A contract accepts only canonical bytes, rejects uppercase input and derives the ID from the bytes it validates, so independent clients can agree on the same token.

| Field | Proposed rule |
| --- | --- |
| Label | 1–63 ASCII bytes. Start and end with a lowercase letter or digit. Internal characters may be lowercase letters, digits or hyphens. |
| Extension | 2–32 ASCII bytes. Start with a lowercase letter and end with a lowercase letter or digit. Internal characters follow the label alphabet. Must resolve to an active, immutable catalog ID. |
| IDNA | Reject the `xn--` prefix in either component at launch. No Punycode decoding or Unicode normalization in contracts. |
| Reserved names | Decide a published, explicit policy before activation. Prefer an empty reserved list absent a documented reason. Any approved per-extension exclusions should be fixed at activation and govern only new issuance. |

Examples below use reserved demo suffixes solely to illustrate rules.

| Input | Expected client result |
| --- | --- |
| `ALPHA.example` | `alpha.example`, then resolve catalog ID |
| `a-2.test` | Accepted as written |
| `-alpha.example`, `alpha-.example` | Rejected for boundary hyphens |
| `alpha..example`, `alpha.example.` | Rejected for incorrect component structure |
| `xn--example.test` or a non-ASCII label | Rejected by the launch rules |

## Identifier choice

Propose `uint256(keccak256(abi.encode(bytes32 tokenDomain, uint32 extensionId, bytes canonicalLabel)))` with one immutable `tokenDomain`. A candidate tag is the Keccak-256 digest of the literal UTF-8 string `YourDomain:TopLevel:v1`. Owner approval is required before freezing it. The registry receives the canonical values and recomputes the ID, then checks that no owner exists for it. Consumers identify the asset by chain ID, registry address and token ID together. Do not change the ID encoding for an existing registry. Use ABI encoding with explicit types and publish path, intermediate value and digest vectors before release.

| Scheme | Benefits | Trade-offs |
| --- | --- | --- |
| Hash the canonical full name | Simple for clients, readable input | Delimiter and encoding rules become critical. Can still be safe with strict syntax. |
| Hash extension ID and label | Fits append-only catalog, compact stable identity, indexed validation | Requires an extension lookup or manifest entry. Use the catalog as authority. |
| Hierarchical namehash | Naturally supports delegated child names | More complexity and a different authorization model. Investigate a separate child namespace that binds parent registry and token ID. |

## Security and limitations

ASCII validation minimizes ambiguity, on-chain validation cost and implementation differences, while limiting languages and identifiers users can express. ASCII can still contain visually similar names. Show the complete canonical name, namespace and chain before approval and avoid trusting search results, reverse names or screenshots as payment identity. Confusable detection in clients can warn without changing canonical ownership. A later Unicode scheme would require a pinned normalization version, cross-language vectors, a confusable and display policy, and an additive compatibility design that leaves all existing IDs intact. Study hierarchical namehash and Unicode policies as references. [ENSIP-1](https://docs.ens.domains/ensip/1/) · [ENSIP-15](https://docs.ens.domains/ensip/15/) · [Unicode UTS #39](https://www.unicode.org/reports/tr39/) · [RFC 2606](https://www.rfc-editor.org/rfc/rfc2606)

Cross-namespace collisions can arise even with fully canonical ASCII. Show the namespace and use explicit client resolution. Candidate extension names have not been searched for collisions or availability.
