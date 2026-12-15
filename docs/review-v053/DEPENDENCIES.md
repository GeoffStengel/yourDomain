# OpenZeppelin and compiler review · v0.5.3

## START 2 · Exact dependency inventory

**Verified locally, 14 December 2026.** The [reference registry](../../protocol/src/DomainRegistry.sol) imports `ERC721` and `Base64`. [Registrar](../../protocol/src/Registrar.sol) imports the registry. The [A+ generator](../../experiments/v052/prepare.py) adds only the local `Stamped` mixin from [Records.sol](../../experiments/v052/Records.sol). The [fixture](../../protocol/test/Fixtures.sol) directly imports `IERC721Receiver` for test doubles. Its source is already in the registry graph. No runtime package manager, linked external OZ library address, proxy package, forge-std or separate OZ version is required.

| Evidence | Identity |
|---|---|
| Package | [@openzeppelin/contracts 5.7.0](https://www.npmjs.com/package/@openzeppelin/contracts/v/5.7.0), MIT, non-upgradeable [release](https://github.com/OpenZeppelin/openzeppelin-contracts/releases/tag/v5.7.0) |
| Source | [cab19933c33c2ad1d4c7a84864a3601dddfd16f3](https://github.com/OpenZeppelin/openzeppelin-contracts/tree/cab19933c33c2ad1d4c7a84864a3601dddfd16f3), cached npm SLSA resolved dependency, `release-v5.7` GitHub Actions `.github/workflows/release-cycle.yml`. The metadata lacks a gitHead. |
| Artifact | `https://registry.npmjs.org/@openzeppelin/contracts/-/contracts-5.7.0.tgz` |
| Integrity | `sha512-IL2AZpI+7THMzt1u6Cxmc1zLwVnudtUGvrqXQ/HnbLKfQ/8dIWMMQPDwPIjRQzNrlAo4cxZaCGRB/XvwPo9ILA==` |
| Local copy | Private, external `YourDomain/v0.4.0/openzeppelin/` remapping. 248 Solidity files and package.json match the archive member bytes. No local patches or in-repository vendored implementation identified. |
| [Pins](../../protocol/pins.json) | SHA-256 of compact sorted JSON mapping `openzeppelin/` relative paths to SHA-256 digests is `1cfa484b1f0c8d266a8c166e1604eb4cc38b84c1feb82de0c13efd2f568c46f0` |
| [Build](../../protocol/foundry.toml) | Forge 1.10.1, native solc 0.8.39+commit.ce47f2c8.Windows.msvc, Cancun, ABI v2, via-IR off, optimizer and Yul optimization off, metadata hash none, FFI off, offline, chain 31337 |

[Stage B](../stage-b/COMPLETION_REPORT.md) verified registry signature, trusted roots, Sigstore, transparency and provenance. This review decoded the cached attestation and rechecked local hashes and archive contents. It did not renew trust roots or repeat online signature verification. A local hash comparison assumes intact pins. Preserve an independently authenticated copy before release.

### Import closure

Compiler input bytes and AST edges agree between the cached reference and the newly compiled A+ for these 16 files. Banners identify upstream edits within the same 5.7.0 package. An import does not establish that every function survives code generation. Paths start below `@openzeppelin/contracts/`. Edges use file stems.

| File | Last updated banner | Imports | SHA-256 |
|---|---|---|---|
| `interfaces/draft-IERC6093.sol` | v5.5.0 | — | `fa7068f56bc180571a6095be6eaef06d51dbe81e30cb128397d993c9599ecc30` |
| `token/ERC721/ERC721.sol` | v5.6.0 | IERC721, IERC721Metadata, ERC721Utils, Context, Strings, ERC165, draft-IERC6093 | `ef8e2398c78851bd2ec12bc48d923058c557889d5a3d5ee4919c17ff0fb3517e` |
| `token/ERC721/IERC721.sol` | v5.4.0 | IERC165 | `ff0eb9902bf0ac099205615fac90eacf34fae637571b05aab3ea35dea53d5f17` |
| `token/ERC721/IERC721Receiver.sol` | v5.4.0 | — | `eafee3ffdc7cb2fba4bf6bd16fb28f8e5b4679742e81c2ad42a1b1df5c179feb` |
| `token/ERC721/extensions/IERC721Metadata.sol` | v5.4.0 | IERC721 | `33223782ea652dca413702ce92f9f59d91d758a035065b24bbedb7dc60c63a78` |
| `token/ERC721/utils/ERC721Utils.sol` | v5.5.0 | IERC721Receiver, draft-IERC6093 | `b48e95db8c85866c1d88af8e82f346e0d22d24b5aac5b936079d958c72e13b9f` |
| `utils/Base64.sol` | v5.6.0 | SafeCast | `1c143572893f50f04fe8e507d89f9997cd3242102ba4200c8de0803ecbaf8cec` |
| `utils/Bytes.sol` | v5.7.0 | Math | `78b01e1da6f6e6aaa8ef97b5d5ed885f638520bfdafb65e813b900a14c9d4eac` |
| `utils/Context.sol` | v5.0.1 | — | `847fda5460fee70f56f4200f59b82ae622bb03c79c77e67af010e31b7e2cc5b6` |
| `utils/Panic.sol` | v5.1.0 | — | `270fc8401c1a13fae6a7a4a2dd6e381b95d658896701e51f0d3e2688acab3dec` |
| `utils/Strings.sol` | v5.6.0 | Math, SafeCast, SignedMath, Bytes | `e318709bbe73a7831d64c1351e8bdc43780b245f25191234e361e6ab9b98c67b` |
| `utils/introspection/ERC165.sol` | v5.4.0 | IERC165 | `61a2b12c96857aaa35f48aeda67a4281637a42494c0b3795be0ae976aa7b3793` |
| `utils/introspection/IERC165.sol` | v5.4.0 | — | `9055c2994b37dea1a41b7b7926dcb510f05dbe2540b0aafc5fbee9558fffd0ca` |
| `utils/math/Math.sol` | v5.6.0 | Panic, SafeCast | `bdfdbe133991c0c78042957ff5cd97167926fcaf6d15664f3835a076cb066457` |
| `utils/math/SafeCast.sol` | v5.6.0 | — | `5779bc848bde39f1ad7bc02b4f708a0040888e0083b1a33f119cd94639350134` |
| `utils/math/SignedMath.sol` | v5.1.0 | SafeCast | `1ed50b1056af886752f0fb48a0165d381e69bb4a4b18b893b066dc144a7e08d7` |

Compiler linearization for A+ in order is `DomainRegistry → Stamped → RecordRules → IRecords → ERC721 → IERC721Errors → IERC721Metadata → IERC721 → ERC165 → IERC165 → Context`. The reference omits the three local record bases. Only `IERC721Errors` is inherited from draft-IERC6093. The presence of ERC-20 error declarations does not import `IERC20`. `ERC721Utils` handles safe acceptance. `Strings` enters via upstream ERC-721 even though the renderer replaces the default URI. Other experimental record implementations in the same input file do not become A+ bases.

## END 2

## START 3 · What to keep, simplify and exclude

| Surface | Observed behavior | Engineering recommendation for a later authorized change |
|---|---|---|
| [ERC-721](https://eips.ethereum.org/EIPS/eip-721) and [ERC-165](https://eips.ethereum.org/EIPS/eip-165) | Inherited balances, ownership, approval checks, transfer entry points, safe mint and receiver checks, name, symbol and interface discovery. No custom supportsInterface. | Keep [upstream implementation](https://docs.openzeppelin.com/contracts/5.x/api/token/erc721). No enumerable, royalty, burn, pausable, upgradeable or generic resolver extension. Never advertise a records interface without implementing and testing its actual ID. |
| Registry overrides | `_update` rejects zero and registry destinations, forwards unchanged authorization to super, then increments epoch, including mint and self-transfer. `tokenURI` requires existence and builds nested SVG/JSON data URIs with Base64. | Preserve a single hook. Check every new internal path, especially any zero-auth call. Keep rendering independent of mutable records and require a safe suffix alphabet as well as a safe label. URIStorage would add per-token state. |
| [Record rules](../../experiments/v052/Records.sol) | `_snapshot` supplies owner and epoch. `payment`, `content` and both setters implement local IRecords. Exact owner and expected generation gate writes. | Keep separate stamps. Never infer payee from legacy `resolve`, which returns the NFT owner. Remove ambiguity in the final ABI before clients exist. |
| Token query | No IERC20 import. Handwritten `0x70a08231` encodes balanceOf. Bounded staticcall forwards at most 30,000 gas, accepts success and exactly 32 return bytes, copies at most one word. | Prefer `abi.encodeCall(IERC20.balanceOf, (payer))` from `token/ERC20/IERC20.sol` for compile-time argument checks. Keep the bounded call and strict result policy. High-level decoding or unrestricted returndata copying changes failure behavior. SafeERC20 addresses token operations absent here. |
| Reentrancy | Custom storage boolean `locked` on reveal and withdraw. Effects precede the mint callback and treasury call. Commit and expiration cleanup remain callable. | First candidate for replacement is [ReentrancyGuard](https://docs.openzeppelin.com/contracts/5.x/api/utils) on the same two entry points. Compare storage, creation/runtime cost, nested reverts, callback view consistency and unlock behavior before adoption. Consider ReentrancyGuardTransient only with explicit EIP-1153 target and same-transaction composability tests. Never lock ordinary NFT forwarding just to silence lint. |
| Authority | Immutable issuer and treasury, public execution of fixed demo openings, owner-only records. No Ownable, AccessControl, AccessManager, proxy admin or account abstraction. | Preserve capability limits directly. A role administrator would add escalation and succession obligations. A multisig, if approved, should only be a caller of a constrained catalog method. |
| Signatures | No ECDSA, EIP-712, ERC-1271, SignatureChecker, permits or custom signature recovery. Commit digest binds chain, contracts, token ID, sender, recipient, secret, price mode, ceiling and deadline. | A commitment is a binding hash. It grants no delegated signature authority. Keep signed orders outside the protocol. If separately approved later, assess typed data, contract signers, nonce, cancellation and replay together. |
| Custom economics and identity | Label grammar and tagged ID, catalog, timing and cleanup, once-only issuance, immutable length tiers, discount path, exact ETH and treasury ledger. | No generic OZ substitute expresses these rules. Keep bounded custom logic. Evaluate checked casts or explicit block/time bounds where the uint64 packing assumption matters. No oracle, split payment library or adjustable fees. |

Immutable deployments can embed this pinned code without an ongoing upstream operator. The consequence is that a future upstream fix cannot repair an existing instance. Recheck actual call paths after **every** dependency or compiler change. No replacement or upgrade was applied.

## END 3

## START 4 · Advisories and assurance boundaries

Reviewed the [upstream advisory list](https://github.com/OpenZeppelin/openzeppelin-contracts/security/advisories), release, [security center](https://contracts.openzeppelin.com/security) and [tagged audit index](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v5.7.0/audits/README.md). The center snapshot showed an older release, so use the tagged sources for version identity. No matching published issue was identified for the inspected imported paths at the pin. This is a targeted manual check with potentially stale indexes. No complete vulnerability database scan ran.

| Relevant historical issue | Applicability and regression to keep |
|---|---|
| [Base64 dirty memory](https://github.com/OpenZeppelin/openzeppelin-contracts/security/advisories/GHSA-9vx6-7xxf-x967) | Renderer uses encode. Fixed in 5.0.2 and 4.9.6. Compare decoded nested output to independent bytes across all padding residues and maximal labels. |
| [Bytes.lastIndexOf](https://github.com/OpenZeppelin/openzeppelin-contracts/security/advisories/GHSA-9rcw-c2f9-2j55) | Fixed in 5.4.0. Bytes is transitive, no positional search on the reviewed path. Keep empty-input coverage if parsing changes. |
| [ERC721Consecutive batch accounting](https://github.com/OpenZeppelin/openzeppelin-contracts/security/advisories/GHSA-878m-3g6q-594q) | Fixed in 4.8.2. No consecutive mint extension. Retain one-at-a-time balance and existence checks. |

**Compiler exposure.** Both cached and current [version lists](https://raw.githubusercontent.com/argotorg/solidity/develop/docs/bugs_by_version.json) associate 0.8.39 with two [known bugs](https://raw.githubusercontent.com/argotorg/solidity/develop/docs/bugs.json). SOL-2026-10 requires Yul optimization, disabled here. SOL-2026-9 involves ABI coder v1 static-array memory decode aliasing. This build uses v2 and no corresponding application decode. Neither trigger was identified. Reassess immediately if flags or decoder paths change. Do not infer that every compiler bug is known.

**Professional upstream work.** The tagged index lists OpenZeppelin's v5.0 changes at `b5a3e69`, v5.4 at `f6fea85` and v5.5/v5.6 changes at `68e4095`. Its separate `f5edfc0` scope for SafeERC20, ECDSA and SignatureChecker does not cover this custom staticcall or commitment. No full v5.7.0 review at `cab1993` was established. Direct PDF retrieval failed during this review. Exact file-level scope and unchanged audited lines remain unverified. In particular, the Bytes banner postdates the latest indexed changes report. Treat the register as historical upstream evidence only. Before freezing, compare each reachable file against the relevant audited revision and disposition every delta.

**YourDomain has no independent professional audit.** No upstream review establishes safe composition of the transfer hook, callbacks, authorization, rendering, registration economics, catalog, record freshness, treasury, compiled artifacts, external token behavior or future readers.

## END 4
