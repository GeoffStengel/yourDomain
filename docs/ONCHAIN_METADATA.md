# Fully on-chain NFT metadata

## Proposed interface

Existing ERC-721 tokens expose a deterministic `tokenURI` generated from canonical label, immutable extension and a bounded versioned art template. The function returns `data:application/json;base64,…`. The JSON includes an exact readable full name and an image as `data:image/svg+xml;base64,…`. Keep artwork in the YourDomain visual identity and legible at short and maximum names. Initial art and marketplace compatibility remain open decisions. Browser-prototype SVG previews remain local demonstrations.

Build JSON and SVG from constants and tightly validated name data. The initial canonical alphabet permits no JSON quotes, XML delimiters or control characters. Enforce it at mint, even for clients that bypass the frontend. Escape for the exact serialization context if later inputs expand. Keep editable public records, content paths and HTML out of metadata. Prohibit scripts, event attributes, external references, remote fonts, foreign objects and runtime HTML. Use bounded element count, bounded text splicing and deterministic layout. Keep the template stable across record edits and ownership transfers, so preview identity does not rely on any external renderer or mutable admin choice.

## Implementation choices

| Design | Benefits | Cost and risk |
| --- | --- | --- |
| Generate from compact inputs in a stateless in-core library | Shared template with per-token storage limited to canonical data. No external calls for generation apart from immutable data lookup. | Adds core runtime bytes and harder-to-change render code. Limits need local measurement. |
| Fixed external stateless renderer | Isolates renderer code size and keeps ownership paths small. | Extra call and immutable dependency. Verify its exact code, output and liveness before binding it. |
| Store full SVG and JSON per token | Simple reads and potentially richer per-name assets. | High write cost and state growth. Repeated data and large inputs increase failure modes. Do not adopt for initial design. |

Mainnet caps deployed runtime size per contract at 24,576 bytes under EIP-170 and initcode at 49,152 bytes under EIP-3860. Plan size headroom on both. A provisional engineering target is raw SVG ≤ 3 KiB and outer data URI ≤ 8 KiB, to be validated under maximum label lengths. Base64 increases size, with additional overhead from nested image encoding. Measure compilation size, view call gas, response bytes and consumer display. An off-chain read has no user-paid chain transaction fee, while composing `tokenURI` into an on-chain transaction consumes gas.

Verify runtime paths on maximum label and extension length, deterministic bytes, JSON decoding, SVG parsing, image isolation, and behavior for missing tokens. Review wallet and marketplace handling of embedded SVG and large responses before finalizing artwork. [ERC-721](https://eips.ethereum.org/EIPS/eip-721) · [EIP-170](https://eips.ethereum.org/EIPS/eip-170) · [EIP-3860](https://eips.ethereum.org/EIPS/eip-3860) · [OpenZeppelin Base64 reference](https://docs.openzeppelin.com/contracts/5.x/api/utils)
