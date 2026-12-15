# Browser resolution and service capacity

## START finding on address-bar identity

**A user can enter a blockchain name in a supported client today. An ordinary extension cannot guarantee that an arbitrary non-DNS name stays in the normal HTTPS address bar as an authenticated origin.** Use a visible, valid HTTPS fallback for ordinary browsers. Pursue native navigation only with an explicit security and origin model. No browser integration or certificate issuance was tested here.

| Approach | Entry and resulting identity | Implication |
| --- | --- | --- |
| ENS | The resolver's [contenthash](https://docs.ens.domains/dweb/intro/) describes content. A compatible client or a gateway retrieves it. | A record format enables resolution. It does not by itself teach a browser a new namespace. |
| Brave | Brave [documented built-in ENS and Unstoppable recognition](https://brave.com/blog/brave-crypto-dns-strategy/) and [ENS off-chain lookup](https://github.com/brave/brave-browser/wiki/ENS-offchain-lookup). Its [IPFS update](https://brave.com/blog/ipfs-support/) reports local node and protocol deprecation in 1.69.153. | Native recognition, retrieval and the displayed destination are separate product choices. Do not assume current support for every platform or arbitrary new suffixes. |
| Opera | Its [integration announcement](https://blogs.opera.com/desktop/2021/04/opera-web3-support-unstoppable-domains-nft/) described typing a blockchain name and seeing an IPFS scheme. [Later coverage](https://blogs.opera.com/crypto/2023/02/opera-partners-unstoppable-domains/) extended supported names. | Recognizing input can lead to a different final URL. Historical support does not verify a present-day browser build or retained HTTPS host. |
| eth.limo | The [ENS gateway](https://eth.limo/) exposes a conventional DNS host with an extra suffix. The [prior source review](../GATEWAY_REFERENCE_ANALYSIS.md) covers cache and upstream behavior. | Straightforward HTTPS compatibility. Users see and trust the gateway origin. TLS authenticates that origin. Verified content retrieval is a separate control. |
| Unstoppable | The [reviewed extension](../GATEWAY_REFERENCE_ANALYSIS.md) uses supported-ending rules, redirects and configurable resolution targets. [Direct registry reading](https://docs.unstoppabledomains.com/web3/smart-contracts/quick-start/resolve-domains) is also available. | Extension navigation is a useful shortcut. Native browser integration and a redirecting extension offer different address-bar guarantees. No universal gateway suffix follows from the registry name. |

**Practical choices**

1. An extension can offer an explicit [omnibox keyword](https://developer.chrome.com/docs/extensions/reference/api/omnibox), paste box or selected-text action, read a registry and [redirect eligible requests](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest). Bare text can become a search before any hostname request. Prefer opt-in invocation over broad interception. An extension page has its own origin. A [custom protocol handler](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/protocol_handlers) may route a supported custom scheme into a handler URL. Neither provides a general ability to rewrite trusted browser chrome. [History replacement](https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState) is restricted to the same origin.
2. A DNS override, encrypted resolver or local proxy may select a destination but cannot by itself authenticate a blockchain-only hostname. [Public TLS requirements](https://cabforum.org/working-groups/server/baseline-requirements/requirements/) exclude internal names and require validated DNS identifiers. If the original host is also publicly delegated and independently controlled, ordinary DNS and a valid certificate can preserve it. That creates another ownership and renewal dependency. Blockchain control alone does not establish DNS control. Do not install a root CA, suppress warnings, spoof the location bar or downgrade transport.
3. For a blockchain-only name, a trusted browser or purpose-built client could recognize an explicit namespace, maintain the human-readable name in its own location UI, verify registry and content bindings and assign an isolated origin. A distinct scheme or visible namespace indicator avoids implying ordinary Web PKI authentication. Native handling is needed for dependable integrated address-bar behavior under these conditions. An extension remains useful for entry and fallback. Secure-context APIs, cookies, permissions, service workers, navigation history and mobile behavior require separate browser qualification.

### Resolver and gateway rules

- Keep signed, versioned configuration outside the ownership contracts. Pin chain 1, registry, deployment block, ABI, code identities, canonicalization, catalog and resolver version. Make the configuration reproducible through independent sources. Let users choose a node, local resolver or independently operated gateway. Accept no untrusted page-supplied wallet or network changes.
- Treat a collision with DNS, another chain registry or a future root delegation as ambiguous. Require explicit namespace selection and show the full canonical name and chain. Do not silently replace a DNS destination, leak private queries to a search engine or try another namespace when one fails. No availability or suffix search was made.
- Read owner, epoch and typed pointer consistently at one block. Reject wrong network, incompatible registry, expired or stale records and unknown names. Verify content against its CID through a verified transport or local retrieval. For [IPNS](https://docs.ipfs.tech/concepts/ipns/) validate the signed record, sequence, validity and resolved CID. The current alphanumeric pointer check is only syntax. Plain HTTP gateway output without independent verification adds operator trust.
- Discover alternatives from explicit client preferences or an independently verifiable list. Validate HTTPS host and certificate, restrict redirects, bound request bytes, duration and retries, and surface the operator and final URL. Fall back only for transport availability with the same verified target. An identity mismatch or contradictory chain state must fail closed. Provide direct content references when gateways fail. No mandatory PinHive, central API, designated host or permanent pinning provider.
- Serve untrusted sites on dedicated content domains separated from wallet, checkout and administrative interfaces. [Per-CID subdomains](https://docs.ipfs.tech/concepts/ipfs-gateway/) isolate origins better than paths. A tenant host should also change when ownership changes. Use an epoch-bound host or fresh origin, invalidate redirects and isolate [local storage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) and [worker scope](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register). A former owner's persistent worker could otherwise serve stale content after transfer. CID-only hosts intentionally share an origin for identical content. Avoid treating that as tenant identity.
- Different origins can still share a parent site's cookie scope. Avoid parent-domain cookies. Use separate registrable domains for privileged apps, [host-only cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie) and restrictive browser policies. Prevent sibling cookie injection and cross-tenant requests. Consider public-suffix treatment before multi-tenant operation. A browser's [same-origin policy](https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy) alone does not separate sites by URL path.

## END finding on address-bar identity

## START infrastructure results

**Registered names, daily active application users and gateway visitors are independent variables.** A passive holding creates state but need not generate daily traffic. A popular website can exhaust gateway capacity with one name. The [workload tables](SCENARIOS.md) assume four queried suffixes for a future search scenario. The current demo supports three. One static load uses a rounded 100 kB, close to the historical 98,526-byte whole website, not a measured page transfer.

| Daily app users | Static GB/day | Raw calls/day | 10× peak calls/s | Candidate operations under this workload |
| ---: | ---: | ---: | ---: | --- |
| 1,000 | 0.1 | 62,000 | 7 | Static mirror, caller-selected RPC and small incremental event index for dashboard users. |
| 10,000 | 1 | 620,000 | 72 | Debounce search, cap suffixes and pages, reuse block-consistent reads and monitor provider quotas. |
| 100,000 | 10 | 6.2M | 718 | Independent RPC pools, indexed dashboard reads, bounded queues, rollback checkpoints, edge caching and overload tests. |
| 1,000,000 | 100 | 62M | 7,176 | Partition served indexes, test replicated reads and catch-up, budget peak RPC and storage, maintain alternative access paths and degrade optional features first. |

Per daily user, 24 search reads, eight resolution reads and 30 dashboard reads form the uncached baseline. Dashboard page fetches are extra. At one million users a 75% effective read reduction would leave 15.5M logical calls/day. Two-source checks on every remaining read would bring that to 31M. Batching reduces round trips without necessarily reducing upstream work. Never treat a cached absence as a reservation or stale owner data as payment authority.

### Dashboard and index benchmark

[Local SQLite 3.45.3 benchmark](../../protocol/scripts/index_benchmark.py), in memory, synthetic integer IDs, one owner holding 10%, covering index on owner and ID, last page of 25 rows. Median of 101 warm queries per method, in microseconds. Equal page contents and a simulated update/rollback were checked. One run on this machine follows.

| Rows | Owner rows | Database pages in bytes | Seek after ID | Offset |
| ---: | ---: | ---: | ---: | ---: |
| 1,000 | 100 | 36,864 | 9.7 | 10.5 |
| 10,000 | 1,000 | 237,568 | 8.2 | 23.1 |
| 100,000 | 10,000 | 2,453,504 | 8.3 | 151.5 |
| 1,000,000 | 100,000 | 25,161,728 | 8.4 | 1,459.2 |

At one million synthetic rows the deep offset took about 174 times the seek time. Use bounded cursor pages keyed by namespace, registry, owner, snapshot block hash and last token ID. Pin the snapshot or restart on reorg. The benchmark excludes real 256-bit IDs, names, Ethereum node latency, log history, disk I/O and concurrency. It cannot size a production database or prove service latency.

Index mint and transfer logs in block, transaction and log order from the verified deployment block. Use block hash and log identity for deduplication and rollback. A receiver can transfer onward before the registration event. Use Transfer events for ownership and reconcile with direct reads. Index catalog and website events separately. Fetch artwork on demand. A useful sizing assumption is 256 bytes per current holding and 160 bytes per retained transfer event, including mint. Ten million holdings plus 20 million events would need 5.76 GB before indexes, replication or backups. A full portfolio needs either log reconstruction or a known-ID list. No hosted index is required for a known-name lookup.

### Gateway operation

At 1k, 10k, 100k and 1M independent daily visitors, two 2 MB pages each imply respectively 120, 1,200, 12,000 and 120,000 GB per 30-day month. Illustrative monthly delivery plus a $100 fixed allowance ranges from $102.40–$109.60, $124–$196, $340–$1,060 and $2,500–$9,700. These scenarios assume $0.02–$0.08 per delivered GB. At 1M visitors a 90% byte cache hit rate still requires 12,000 GB/month upstream and roughly 3.70 Gbit/s at the illustrative delivery peak. A 10 MB page increases the variable component fivefold.

A cache reduces origin fetches while client egress still incurs costs. Add RPC, request fees, replicas, content retention, abuse response, staffing and monitoring as separate cost drivers. Cap concurrent upstream requests, per-tenant bytes and recursion. Cache immutable content by verified hash and mutable pointers briefly with epoch invalidation. Keep payment confirmations off gateway caches.

**Required** for direct use are compatible client logic, correct contract identities, Ethereum access and transaction signing only for writes. Available content additionally requires someone to retain and serve the bytes. **Optional** are an official website, hosted RPC, dashboard index service, search API, redundant gateways, CDN and commercial pinning. Their loss may remove convenience or content availability without changing the registered owner.

## END infrastructure results
