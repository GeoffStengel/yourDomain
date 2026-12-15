# Scalability and dormancy qualification

## START measured calls

[Review.t.sol](../../protocol/test/Review.t.sol) uses the unchanged test fixture. Gas is measured with `gasleft` around local calls including caller overhead. Compare corresponding columns vertically only. A separate frame populates prior names. Each row probes a missing ID, then registers one more eight-byte label and reads and transfers it. Thus the zero row starts empty and exercises a real first registration. Every row uses the same initial holder and recipient pattern. Payment record resolution has **no implementation or measured cost**.

| Prior registrations | Catalog | Missing | Commit | Reveal | Owner resolve | URI | Content read | Transfer with invalidation | Single cleanup |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 9,665 | 25,814 | 51,931 | 223,663 | 17,354 | 82,847 | 11,879 | 73,224 | 31,102 |
| 100 | 9,665 | 25,814 | 51,919 | 189,463 | 17,354 | 82,847 | 11,879 | 73,224 | 31,090 |
| 1,000 | 9,665 | 25,814 | 51,931 | 189,463 | 17,354 | 82,847 | 11,879 | 73,224 | 31,102 |
| 1,000 with 128-byte pointer | 9,665 | 25,814 | 51,931 | 189,463 | 17,354 | 82,847 | 20,451 | 73,224 | 31,103 |

First issuance initializes balance and revenue slots. Later issuance to the same address costs less. Small commit and cleanup differences show no monotonic trend. The pointer read changes with bounded data length. Invalidation did not. The [v0.5.0 samples](../security-v050/COMPLETION_REPORT.md) used a different operation order and memory state. Their original harness also ran. Do not compare call-frame numbers with receipt totals. Previous real **local** receipts measured 237,599 gas for the first standard commit plus reveal, 203,399 for the repeat, 29,690 for key reuse and 25,370 for cleanup. No fresh deployments or receipt collection in this stage.

### Synthetic extension density

The demo admits just three reserved values. Test-only storage writes simulate the published [mapping layout](../security-v050/compiler.json), keeping equal seven-byte suffix lengths and a common activation height. The simulation checks the last entry and absence of the next, quotes, registers and resolves locally. No production identifier selection or admission rule was simulated.

| Occupied entries | Last suffix lookup | Standard quote | Resolve last |
|---:|---:|---:|---:|
| 1 | 5,039 | 22,099 | 17,228 |
| 10 | 5,039 | 22,099 | 17,228 |
| 100 | 5,039 | 22,099 | 17,228 |
| 1,000 | 5,039 | 22,099 | 17,228 |

Setup writes scale with entry count and are excluded. This measures mapping access under synthetic occupancy. It cannot establish a production catalog's governance, duplicate prevention, suffix-to-ID lookup or admission cost.

## END measured calls

## START projections and limits

[All 32 combinations](PROJECTIONS.md) cover 0 through 100 million names and 1 through 1,000 entries. Beyond 1,000 prior registrations these are arithmetic projections. No population of millions. Constants use observed layouts and v0.5.0 receipts. The extrapolation assumes fixed label and suffix bounds, code, gas rules and transaction mix. It cannot measure node cache pressure, trie access latency, reorganizations, real adoption or fee markets.

- Direct ID lookup, registration, transfer, missing-owner check, epoch, bounded URI and content, commit and one-key cleanup have no loop over holders, registrations or all pending keys. Canonicalization scales with up to 63 label bytes. Content processing scales with up to 128 bytes. A proposed payment record adds a bounded lookup and epoch check. Its gas is unknown. Safe receiver behavior and external read failures remain transaction-specific.
- A textual extension needs a bounded reverse mapping or authenticated local dictionary. Scanning 1,000 choices at checkout is linear. A request for every extension still costs O(E). At two logical availability reads each, 1,000 suffixes could require 2,000 calls per query. Avoid automatic exhaustive search. Distinguish a confirmed nonexistent token from invalid input, unsupported extension or provider error.
- Per-name base payload for short names is three words (owner, full name and epoch) plus one balance per distinct holder. A maximum 71-byte full name adds three data words. A populated 128-byte pointer plus epoch adds six. Thus 10 million distinct holders imply about **1.28 GB** short or **4.16 GB** dense before overhead. Add 32 bytes per unreclaimed commitment, 64 per short extension, approvals and any future payment state separately. Physical deletion cannot erase event history.
- At 10 million names the illustrative five-log history gives 50 million rows or 12.8 GB at 256 bytes each before indexes and replicas. Registration contributes Committed, mint Transfer and Registered. The scenario adds one WebsiteChanged and one resale Transfer. Failed transactions contribute no surviving logs. Real activity, approvals, cancellations and repeated transfers vary. Backfill and full reconciliation grow with history. Process canonical order by block, transaction and log index with block hash, checkpoint, deduplicate, roll back reorgs and check finalized owner, epoch and records. An onward transfer can precede Registered in logs. Use Transfer for ownership. Cursor pagination and per-owner indexes avoid rescanning the chain. The [prior synthetic index exercise](../qualification/DELIVERY.md) is separate evidence.
- Three reads per name mean 30 million for a full reconciliation at 10 million names. At a hypothetical 100 logical calls/s that takes about 83.3 hours before retries. The daily scenario implies 4 million calls/day or 46.3/s on average. Bursts, provider limits and cache freshness matter. Batching reduces round trips while preserving node work. Count-independent gas does not imply constant end-to-end service latency.
- With a purely assumed 6 million gas every 12 seconds dedicated to a mature registration pipeline, 237,599 gas per purchase gives about 2.10 first-sale equivalents/s and at least roughly 46 days for 10 million at continuous utilization. This excludes congestion, retries, other activity and per-user wait. A shared mainnet remains the bottleneck. The uint32 extension space, uint64 time/height fields and hash space are theoretical bounds. Host capacity and maintenance arise far earlier.

## END projections and limits

## START zero adoption and dormancy

`testOneYear`, `testFiveYears`, `testTenYears` and `testTwentyFiveYears` each started from zero owners and zero revenue. Each advanced the timestamp by the named interval at 365 days/year, registered at standard price with an unavailable token and refusing treasury, wrote content and left a pending commitment. Each advanced **another** equal interval, rejected the stale reveal, read owner, artwork and records, cleared one expired key, transferred and published as the new owner. All passed on both seeds. These are clock jumps on local EVM semantics. No decades of blocks, network evolution, key durability or pinning were simulated.

There is no scheduled protocol transaction, recurring contract invoice, mandatory cleanup, annual fee, heartbeat, operator mint or website call in this implementation. A customer still needs Ethereum access and gas. A node or RPC service is necessary for interaction, but no particular provider is mandatory. A lost treasury can strand withdrawals. A lost user key can strand the NFT. An unavailable MOOP read prevents only discounted purchases. A lost catalog quorum in a future design must leave previously active names open. No adoption means no income to fund support, security work, monitoring, independent indexing or public hosting.

Self-hostable readers need durable publication of chain, addresses, ABI, canonical encoding, deployment provenance and instructions. IPFS references require available providers and IPNS records need renewal of signed publications. Even with permanent ownership, unavailable content, obsolete clients, changed network costs or a lost deployment manifest can make a service unusable. Treat a decade-scale continuity claim as conditional on Ethereum, accessible code and keys.

## END zero adoption and dormancy
