# Registry size, ordering and Ethereum capacity

**Verdict.** No tested operation showed a registry-count gas increase. Direct lookups remain practical in the reviewed design. Storage and event history grow with usage. A complete portfolio requires an off-chain view or user-maintained IDs. The tests establish neither mainnet latency nor production readiness.

## START observed local behavior

[Ten new cases](../../protocol/test/Scale.t.sol) use the existing in-memory Forge harness, chain 31337, mock token and 1,000 basis points. The controlled runs populated eight-byte labels under the same suffix with a common owner. The sample reads the same first name, checks the same missing name, registers the same next name and transfers the same existing ID to a fresh recipient. A separate call frame contains the setup loop. These are **gasleft differences around calls**, including caller and ABI work and Forge's isolation behavior. Only compare columns vertically. Use [receipts](../stage-d/receipts.csv) for transaction budgets.

| Prior names | Resolve | Identify + absent owner check | tokenURI | Commit | Reveal | Transfer |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 19,779 | 25,590 | 80,765 | 52,002 | 184,089 | 68,636 |
| 100 | 19,779 | 25,590 | 80,765 | 52,002 | 184,089 | 68,636 |
| 1,000 | 19,779 | 25,590 | 80,765 | 52,002 | 184,089 | 68,636 |

- **Different names.** 32 funded synthetic senders committed at the same height. After 120 seconds the harness processed all 32 reveals at the next simulated height in reverse order. Every recipient matched. The ledger and registrar balance rose from zero to 0.32 ETH. Advancing one simulated block by 120 seconds tests age boundaries, not realistic slot cadence.
- **One name.** Reversing two valid reveal orders reversed the winner. First valid execution wins, regardless of commit order. Only 0.010 ETH accrued. The winning entry cleared. The loser's reverted call left its pending entry intact. A mined failure can still cost gas. The original quote remained available even after sale.
- **Congestion.** 256 unrelated commitments still occupied their keys exactly one day later. An expired target failed reveal. The same sender could overwrite the expired digest, wait and successfully reveal. Another sender's old key remained unchanged. An abandoned digest is never globally swept. Failed or expired work is a cost to users and the network, without a global queue blocking other names.
- **Opening fairness.** The test for the third reserved catalog ID confirmed that an opaque commitment made before the ID existed could mature and win in the same simulated block as its addition. It still required exact ETH and caller binding. If launch fairness requires a new public starting line, reject commits at or before the actual activation block for each extension, as in the separate short-length experiment. Test reorgs, opening-block ordering and simultaneous suffix and length releases before enabling additions.
- **Fixture correction.** The first 32-name batch recreated deadlines after moving the clock and failed. Retaining the original intent produced 32 successes. A real client must retain the exact preimage and deadline through waiting and retries. The final focused and combined runs agree.

Customers submit and pay gas for both phases. Neither operator approval nor an operator-funded transaction is required per sale. Catalog setup and periodic treasury withdrawals are separate. Ethereum executes transactions in order. Simultaneous user submissions do not make state updates parallel. Tests prescribe execution order. They do not simulate a public mempool, transaction replacement, censorship, private ordering, reorgs or fee competition.

## END observed local behavior

## START source-level bounds

| Path | Reason for bounded work and residual risk |
| --- | --- |
| [Identity and registry](../../protocol/src/DomainRegistry.sol) | One suffix mapping and a length-limited validation loop over at most 63 accepted ASCII bytes. IDs hash the tag, extension ID and label. No suffix or token iteration. The demo catalog only accepts three IDs. Its lookup shape could support more, but a larger catalog, reverse suffix lookup and governance are untested. |
| Availability | No dedicated availability function. Validate syntax, minimum length and active suffix, then call identify and ownerOf at one block. Only a verified registry's exact nonexistent-token error for that ID indicates unissued status. Separately check issuance rules. A quote alone can succeed for a taken name. A timeout, unknown suffix, generic revert, stale cache or unsupported length must never appear available. A search is advisory until successful reveal. |
| [Registration](../../protocol/src/Registrar.sol) | One sender/digest entry and direct fee, token and owner lookups. Repeated validation adds a bounded cost per accepted label. One optional 30,000-gas static call copies one word. Standard mode makes no token read. No bulk close, cleanup loop, refund list or payout during reference issuance. A recipient callback can consume gas or reject its own safe mint. |
| Transfers and approvals | OpenZeppelin mappings update balances, owner and approvals. One epoch increment invalidates previous website values without scanning history. No transfer tax, royalty collection, MOOP read, fee lookup or treasury call. Safe receiver behavior depends on the destination. ERC-721 account-wide approvals can matter again on reacquisition. |
| Website and art | Website input is capped at 128 bytes. Metadata builds SVG and JSON from fixed strings and bounded name bytes. The earlier 63-byte label yielded 420 SVG bytes, a 937-byte URI and 1,024 ABI return bytes. Rendering is independent of registry count. Reads at high volume can still exhaust RPC quota. |
| Enumeration | No enumerable ERC-721 interface, owner ID list, total-supply loop or on-chain pagination. balanceOf gives a count only. Scanning the ID space is infeasible. Keep transfers independent of index health. See [off-chain delivery](DELIVERY.md). |

These bounds describe valid calls as the registry grows. Inputs can still consume calldata, decoding and memory-copy work before a length rejection, especially when ABI data moves into memory or another call. Set request, batch, result, time and concurrency limits. Treat external callbacks separately. Constant EVM access patterns do not imply constant physical database latency or cost for full nodes.

### Storage

[Measured state differences](../stage-d/storage.json) show one packed slot per live pending entry, cleared on success. The first short-string reveal created five nonzero values and removed one pending value. Repetition created three, updated two and removed one. A later 63-byte label created six, updated two and removed one.

For N names with a short full name (at most 31 bytes including dot and suffix), H nonempty holders, a positive treasury ledger and no website records, count **3N + H + 1** nonzero values for owner, epoch, full name, balance and ledger. A 71-byte full name adds three words beyond the root. A maximal website adds six for epoch, length and four data words. Transfers invalidate old website state logically and do not necessarily free it. Add one word per unconsumed commitment, even after expiry. The model excludes contract constants, catalog overhead, approvals, events, transaction data, indexes and database replication. Nonzero approvals can also accumulate independently of registrations.

At 10 million names this gives about **0.96 GB** for one holder, **1.28 GB** for distinct holders or **4.16 GB** for the illustrated dense case. One million abandoned keys add 32 MB of value payload alone. These are logical bytes, not disk requirements or upper bounds. The [five-scale table](SCENARIOS.md) includes cumulative gas, transaction counts and 10% abandoned keys. That cumulative gas assumes successful same-owner repeats only. Add about 46.9 billion gas for a million extra commits using the sample receipt. No fixed protocol ceiling on accumulated unique commitments was found. Consider individually reclaimable expired entries with no privileged deletion of valid ones. Evaluate cleanup incentives, gas and exact boundary semantics first. Avoid requiring a global sweep or an operator to advance issuance.

## END source-level bounds

## START throughput assumptions

The [scenario tables](SCENARIOS.md) preserve transaction gas separately. A first standard eight-character registration costs 46,877 + 185,419 = **232,296 gas**. The same holder's next example costs 46,877 + 151,219 = **198,096**. First 10% discounted costs 46,877 + 194,227 = **241,104**. The later 63-character case costs 46,877 + 256,285 = **303,162**. New balance slots, calldata and recipients matter. These transactions used the experimental unoptimized reference. Treat the cheaper repeat as a particular workload.

Assume [12-second Ethereum slots](https://ethereum.org/developers/docs/consensus-mechanisms/pos/), a block in every slot and 30M, 60M or 90M gas per block, with 1%, 10% or 100% available to this application. These are hypothetical budgets. No live gas limit or capacity reservation is assumed. Divide available gas by total lifecycle gas and 12 for a steady-state fractional ceiling. Commit-only and reveal-only bursts compete for the same budget.

At 60M and 10% share, the 6M budget fits 127 commits alone or 32 first standard reveals alone. It supports approximately **2.15 first-sale equivalents/s** when pipelined, or 25 whole equivalent pairs per block and 180,000/day on that rounding convention. Ten million such sales would require about 56 days at sustained occupancy. The same model at 1% gives 14,400/day after per-block rounding. A 100% scenario is only an arithmetic ceiling. Persistent high utilization affects fee competition and demand.

The 120-second minimum introduces about ten slots of waiting even with capacity. Success also needs inclusion before both the exclusive 24-hour limit and the inclusive buyer deadline. A burst of 127 commits consumes nearly four reveal-only blocks at this share, after the wait. Leaving room for new commits, competing transactions and failures makes draining slower. Model separate queues, show expiry and use fresh owner/fee checks before reveal. Finality adds latency. There is no per-name operator bottleneck. Mainnet execution capacity, demand and fee volatility remain external constraints. No alternate chain or bridge is assumed.

## END throughput assumptions
