# Transfer, payment and content boundaries

## START behavior verified locally

All methods below are in the [unchanged v0.5.0 registry](../../protocol/src/DomainRegistry.sol). On mint and every transfer, `_update` rejects zero and the registry itself, calls inherited ERC-721 authorization and approval clearing, then increments `epoch[id]` before safe-receiver code runs. A reverted receipt rolls the transaction back. Token ID, extension, saved full name and embedded metadata stay unchanged. Ordered Transfer logs preserve history for reconstruction. A user can query current state directly. There is no enumerable on-chain ownership history.

[New local tests](../../protocol/test/Review.t.sol) include full-data safe transfer into a receiver that writes a pointer, approves the previous owner and transfers onward. The final recipient starts with empty content and no token approval. Both prior parties lose owner-only writing rights. A self-transfer also invalidates the pointer and specific approval. Transfers out and back never revive an old record. A safe receiver can write **fresh** records when it becomes owner. A marketplace using ordinary transfers reaches the same hook. A change of economic beneficiary inside an escrow without an NFT transfer cannot trigger this protection.

**Can the former owner regain authority?** Token-specific approval and website control do not survive the ownership transition. A former owner without a grant from the new owner cannot transfer the new owner's token. However, [ERC-721](https://eips.ethereum.org/EIPS/eip-721) also has account-wide operators. If the recipient previously authorized the seller for all tokens, that seller can transfer this newly acquired token without a new signature. This was reproduced, then blocked after revocation. If a token returns to its original holder, that holder's outstanding global operator approval applies again. Neither grant authorizes direct record edits, although an operator can move the NFT and thereby gain ownership. Warn about existing grants, review them before acquisition, prefer token-specific approvals and never attempt an unbounded operator purge.

## END behavior verified locally

## START owner decisions and proposed implementation

**Payment is separate from ownership.** The current `resolve` returns an owner and must never supply a default payment destination. The old simulation is unchanged. Require a single explicit owner-set ETH destination scoped to this chain, registry, token and current epoch. Missing, cleared, zero, expired-epoch, conflicting or failed reads mean **no payment destination**. Never fall back to owner, seller, escrow, treasury or a previous record. Make deletion explicit. Read owner and epoch together at a consistent block. Before a write, check current owner and expected epoch, preventing a delayed instruction from a previous holding period. Use direct owner calls initially. No operator-as-editor, delegated record rights, signatures or arbitrary fallback resolver.

At transfer, require an epoch mismatch for payment, content and any eventual record-management grant. Event consumers must invalidate cached values on every transfer, including self-transfer and intermediate callback transfers. A separate record store must query canonical ownership and epoch on-chain on every authorization and never depend on event delivery. Store an epoch **per independently written field**, or atomically reset all fields on the first write of a new epoch. Sharing a refreshed epoch over untouched old fields can resurrect a previous payee on a content-only write. Future regression must cover both write orders, reacquisition and failed callbacks.

A designated address may be unrelated, compromised, unable to receive ETH or unable to release it. Contract wallets and multisignatures can be appropriate. Code absence cannot prove control. Require independent destination confirmation, re-read immediately before signing, discard stale preparation and decline on ambiguity. A direct ETH transfer still races later state changes. Any conditional payment contract would require separate authorization and review.

| Strategy | State, cost and residual risk |
|---|---|
| Physical deletion | A fixed address and bounded pointer can be deleted in bounded work. Gas depends on occupied words, slots and refunds. Enumerating future arbitrary keys is unsafe. A missed field is immediately dangerous. History remains. |
| Fresh mapping for every epoch | Constant-time invalidation. Every populated generation adds live keys with no automatic reclamation. Avoid unless history must be contract-readable. |
| Fixed per-token cells stamped with the current epoch | Current website design. One epoch increment invalidates all stamped fields. Reads require comparison. Stale bytes remain until overwritten. Bounded occupied slots per token, without growth per transfer. Preferred for the proposed two fields. |

The earlier [clear transaction](../security-v050/receipts.json) used 48,509 gas after a maximum pointer. That transaction includes its own overhead and is not an estimate of extra transfer gas. [EIP-3529](https://eips.ethereum.org/EIPS/eip-3529) limits refunds. [New samples](SCALE.md) measured the same transfer gas with short and maximum records. No competing deletion implementation was benchmarked.

## END owner decisions and proposed implementation

## START minimal content profile for review

[ERC-1577](https://eips.ethereum.org/EIPS/eip-1577) defines a binary namespace plus value. [ENSv1 ContentHashResolver](https://github.com/ensdomains/ens-contracts/blob/9b034936a42f462fc04bc0a929a419ede5e18d59/contracts/resolvers/profiles/ContentHashResolver.sol) stores authorized bytes by node and record version. [ENSv2 PermissionedResolver](https://github.com/ensdomains/contracts-v2/blob/62778d80038e50cb23514eab1b7d66ceb8a41e1c/contracts/src/resolver/PermissionedResolver.sol) stores contenthash by record ID under a role. Neither setter alone establishes content authenticity. [Unstoppable browser guidance](https://docs.unstoppabledomains.com/web3/resolution/guides/browser-resolution/algorithm) uses string-keyed `dweb.ipfs.hash`, superseding `ipfs.html.value`. The [verified UNS RecordStorage](https://eth.blockscout.com/address/0xCd451149ffa9d059030528917842bcE14327DfD6?tab=contract) is general key-value infrastructure.

Current grammar accepts 8–128 alphanumeric URI bytes with a scheme and allows malformed `ipfs://a` and `ipns://a`. A passing regression records this defect. It must be inverted after remediation. The smallest profile for website roots can use a single optional binary field with two exact forms. The IPNS envelope is a proposed use of the [multicodec table](https://github.com/multiformats/multicodec/blob/master/table.csv), beyond ERC-1577's explicit IPFS example.

| Acceptable candidate | Exact bytes before 32-byte payload | Total | Consequence |
|---|---|---:|---|
| IPFS CIDv1, DAG-PB, SHA2-256 | `e3 01 01 70 12 20` | 38 | Fits common UnixFS directory roots. Convert valid CIDv0 at the client. Reject raw and other codecs initially. |
| IPNS CIDv1, libp2p-key, inline Ed25519 | `e5 01 01 72 00 24 08 01 12 20` | 42 | Identity multihash of a 36-byte serialized public key. Excludes legacy RSA, DNSLink and other encodings. |

- Contract proposal. Bound calldata first. Require the exact byte count and fixed canonical prefix, disallow trailing bytes, overlong varints, alternate codecs, text, paths, query strings and embedded hosts. Empty is only a clear instruction. Fixed byte comparison avoids generic decoding. A valid shape cannot attest to a key, signed record or retrievable directory. Do not classify either field as safe-to-open solely on this check.
- Client proposal. Decode and re-encode canonically per the [CID specification](https://specs.ipfs.tech/cid/). Display lower-case base32 for IPFS and lower-case base36 for IPNS. Reject invalid key material. Validate [IPNS](https://specs.ipfs.tech/ipns/ipns-record/) name/key binding, signature, validity, sequence and cache policy. Bound recursion, redirects, returned bytes, time and decompression. Verify IPFS block hashes and actual DAG structure. A digest can identify hostile content. Isolate untrusted origins and retain ordinary HTTPS certificate checks. Content still needs an available provider. IPNS needs continuing signed publication.
- [Solidity storage layout](https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html). Either envelope needs a dynamic length word and two data words, plus one epoch word. The 128-byte pointer currently takes up to six including epoch. The candidate saves two words at that maximum but costs more than a short inline placeholder. A custom packed format might save another word at additional decoding risk. Candidate gas remains unmeasured. No standard or binary schema frozen.
- [Research-only vectors](../../protocol/scripts/test_content_profile.py) passed exact length, altered header, trailing bytes, unsupported codec, noncanonical form and false-confidence controls. They deliberately demonstrate that structural checks also accept unverified payloads. They are not a production validator.

## END minimal content profile for review
