# IPFS and IPNS integration

On Ethereum, consider a typed record for a canonical CID plus optional path, or an IPNS identifier plus path. Prefer native IPNS public-key identifiers for the independent path. Resolve a fixed CID directly and verify retrieved blocks where the client supports it. For IPNS, verify signature, lifetime and sequence where possible, track updates and keep TTL distinct from record expiry. Terminate invalid or cyclic lookups and cap record length and fetch time.

Customers control content hosting and can pin on multiple independently operated nodes. IPNS keys must be protected and current signed records republished. Owners can change the content pointer without changing ERC-721 ownership. HTTPS gateways are optional, replaceable access mechanisms. Use subdomain origins or equivalent site isolation.

The demo accepts a bounded path-shaped string and renders it as inert text. Real multibase, multicodec, CID, IPNS and persistence checks remain future work. [IPFS address conventions](https://docs.ipfs.tech/how-to/address-ipfs-on-web/) · [IPNS](https://docs.ipfs.tech/concepts/ipns/) · [Persistence](https://docs.ipfs.tech/concepts/persistence/)
