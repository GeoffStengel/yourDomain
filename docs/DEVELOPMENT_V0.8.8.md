# v0.8.8 · Content verification and persistence

## Scope

The qualified on-chain format remains a DAG-PB SHA-256 CIDv1 root or the existing inline Ed25519 IPNS name. A signed mutable target can now also name a canonical base58btc CIDv0 DAG-PB root or a base32 CIDv1 raw SHA-256 root. The gateway validates identifier syntax and binary shape before retrieval. The CAR header must bind the exact expected root type and digest. New forms do not broaden the Solidity record writer.

[UnixFS decoding](../js/unixfs.js) supports ordinary sorted directories, files, file chunks, legacy wrapped Raw nodes, raw leaves and bounded optional mode and modification time fields. Metadata is never applied to the host. The site panel accepts an optional relative archive path, e.g. `docs/` resolves to `docs/index.html`, and `assets/main.css` selects that file. Leave the field blank for the root index or root file. Select the archive again or request the root from a gateway after a path change. Path selection is local. No arbitrary suffix is appended to gateway URLs.

The full graph must validate before any preview. Invalid, missing, extra, duplicate or corrupted blocks, inconsistent file sizes, unsafe path components and unsupported wire forms fail closed. The browser worker returns only counts and an inert 4 KiB text excerpt. It never mounts a page, creates a content URL or executes script on the wallet or application origin. No website browsing or asset execution is provided. Limits remain 4 MiB CAR and expanded graph, 2 MiB per block, 256 blocks, 512 visits, 128 links per node, depth 16 and a 512-character relative input. See [prior transport limits](DEVELOPMENT_V0.8.5.md). HAMTs, symlinks, non-ASCII filenames, arbitrary hashes, other metadata and unbounded trees remain excluded.

## Reproducible evidence

The disposable browser test registers a supported publisher for studio.example in local fixture state. Separate gateway listeners on 8080 and 8081 serve small signed responses. A six-block tree contains three files. The browser checked the whole graph, showed markup as text, canceled and retried, then read the nested style file. Node tests checked nested index resolution, alternate root formats, malformed metadata, unsafe paths, a damaged unselected subtree, wrong publishers, expiration and signed disagreement. Gateway checks exercise size, timeout, type, encoding, truncation, redirect and endpoint rejection.

| Occurrence | Result |
| --- | --- |
| Signed sequence 9 from both local endpoints | Accepted and persisted under the publisher key |
| Full Edge restart with same origin, then sequence 8 | Rejected |
| Clear only fixture IndexedDB, then repeat 8 | Accepted with a no-history warning |
| Two valid different paths at sequence 10 | Blocked |
| Both sources later agree at 10 | Still blocked |
| Both agree at 11 | Accepted |

The browser stores a sequence floor and conflict state in strict IndexedDB transactions. The signed TTL is a cache hint. Each check authenticates fresh input and checks clock expiry. A second source is useful evidence but may share upstream state. First observations, private profiles, new ports, deleted storage and new devices lack the prior floor. Neither source agreement nor a signature demonstrates globally latest content. Cross-device continuity needs authenticated checkpoint transfer or an independently reviewed synchronization mechanism, trustworthy time and routing diversity. No synchronization service was enabled.

## Interoperability boundaries

Use a local file for offline verification. Run `python -B protocol/scripts/lab_site.py --gateways --port 18786` only with trusted loopback listeners. [Kubo](https://docs.ipfs.tech/how-to/replace-public-gateways-with-self-hosted-ipfs/) conventionally serves the gateway on 8080. Keep RPC port 5001 private. A second independent gateway must be configured explicitly on 8081 for comparison. [IPFS Desktop](https://docs.ipfs.tech/install/ipfs-desktop/) is optional. No available Kubo command or Desktop executable was found in the checked locations. These products, external routing, live gateways and cross-device synchronization remain unqualified.

PinHive could retain a copy and provide retrieval probes or exportable CARs. No authenticated service contract was established. Keep a second copy elsewhere, verify returned bytes locally, evaluate retention, deletion and metadata disclosure, and leave service authorization outside this app. No PinHive change, automatic pin request, upload or mandatory dependency.

Reference profiles include [UnixFS](https://specs.ipfs.tech/unixfs/), [CARv1](https://ipld.io/specs/transport/car/carv1/), [trustless HTTP](https://specs.ipfs.tech/http-gateways/trustless-gateway/) and [IPNS](https://specs.ipfs.tech/ipns/ipns-record/).
