# v0.8.6 · Durable IPNS observations

## Profile and use

Start the lab with `python -B protocol/scripts/lab_site.py --port 18786` to reuse the same local origin. Choose an unused port you control. Add `--gateways` only if you operate or trust the two local endpoints. Default random ports separate sessions, including their saved IPNS histories. A fixed port preserves history only while the same browser profile and site data are retained. It does not preserve the disposable blockchain.

The [verifier](../js/lab-resolve.js) accepts the qualified lowercase base32 CIDv1 libp2p-key profile with inline Ed25519 public key, a v2-only signed protobuf record, canonical DAG-CBOR fields, direct IPFS root and UTC end-of-life. It rejects invalid public key ranges, small-order encodings, malformed lengths, unsupported fields, invalid signatures and expired records. WebCrypto verifies the domain-separated data with the key derived from the registry name. No private publisher key is needed to read. See the [IPNS specification](https://specs.ipfs.tech/ipns/ipns-record/).

The maximum record is 10 KiB. The signed TTL is parsed in nanoseconds. No record cache is served. Each check asks for bytes again and checks expiry using the system clock, conservatively rounded down to milliseconds. A signature is evidence of publisher authorization. Neither a long validity period nor a short TTL establishes currentness. Mixed v1/v2 envelopes, delegation, external public keys, arbitrary paths and general DNSLink are outside the supported profile.

## Durable state and failure cases

- Per publisher, an IndexedDB read/write transaction compares the signed sequence as an integer, root, expiry and conflict flag before writing. It rejects lower sequences and shorter validity on a repeated sequence. Same sequence and path with renewed expiry is acceptable. Conflicting equal-sequence paths mark that sequence unusable until a higher signed record arrives. Signed bytes and site contents are not saved.
- Two-gateway mode authenticates each response independently. Both must agree on sequence and target. An observed higher valid sequence raises the saved floor even if the other source is invalid, unreachable or older. A stale fallback cannot undo that observation. Both endpoints can still be operated or influenced by one party. File checks use a single signed record.
- Storage failure blocks acceptance. The browser rechecks saved history and validity before reporting content. An older success describes only that observation. No background service monitors updates. Untrusted local code, a compromised clock or a malicious publisher can defeat the assumptions. A signed extreme sequence can pin a key to an unusable state.
- Clearing storage, private browsing, quota eviction or a different device, host, port or profile can erase the floor. A fresh origin can accept an older still-valid signed record. Keeping the same loopback port also trusts whoever later controls that origin. Use a protected HTTPS origin, authenticated exportable checkpoints, independent routing observations and a documented recovery policy before promising stronger protection. Review privacy of stored publisher IDs and CIDs.

## Evidence

The Edge harness used a newly generated disposable Ed25519 publisher, two loopback gateways, a local registry entry and the same temporary profile across two browser processes. Both initial observations authenticated sequence 9. After restarting Edge, both endpoints returned sequence 8. The browser rejected it and displayed no site bytes. Node tests additionally exercised conflicts, rollback, signature tampering, expired and malformed records and partial source failure. The Node memory adapter alone provides no persistence evidence.
