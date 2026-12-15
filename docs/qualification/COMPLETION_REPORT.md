# YourDomain v0.4.0 · Outstanding qualification results

14 December 2026 · **GO for a separately authorized v0.5.0 local security qualification. NO-GO for production.** The reference has bounded per-name work and useful regression coverage. The deployment boundary, launch fairness and production configuration need review before relying on immutable guarantees. No change to Solidity implementation, website or approved pricing policy was made.

## START what the evidence supports

| Evidence | Finding |
| --- | --- |
| [Registry benchmarks and ordering](REGISTRY.md) | Under identical input and holder conditions, all six call measurements matched at 1, 100 and 1,000 prior names. 32 distinct reveals succeeded in reverse order. For competing claims the first valid reveal won and only one payment accrued. No operator action per sale. |
| [Stored state and capacity projections](SCENARIOS.md) | At ten million names the illustrative one-owner and distinct-owner cases require 0.96 and 1.28 GB of raw value payload. Dense records and long names reach 4.16 GB before overhead. Expired commitments persist separately. |
| [Measured transactions](../stage-d/receipts.csv) | First standard eight-character commit 46,877 gas and reveal 185,419, total 232,296. Subsequent same-owner total 198,096. First 10% MOOP total 241,104. Using 10% of a hypothetical 60M gas block every 12 seconds implies roughly 2.15 first-sale equivalents/s after pipeline warm-up. |
| [Browser and service feasibility](DELIVERY.md) | Native integration is the preferred way to retain a blockchain-only name in trusted browser UI. Use visible HTTPS fallbacks in ordinary browsers. A 1M-daily-user scenario yields 62M logical reads/day. A separate 1M-daily-visitor gateway scenario yields 120 TB/month. A synthetic million-row local index returned a deep page about 174 times faster by cursor than offset. |
| [New local tests](../../protocol/test/Scale.t.sol) | 10 focused cases passed. The combined offline suite passed 40 tests with zero failures or skips, including 4,000 fuzz cases and 16,384 stateful handler calls at seed 0x5944. The 10 tests are part of the 40. One initial deadline-fixture error was corrected and rerun. |

The test harness uses the existing disposable VM and synthetic fixtures only. The one-thousand-name setup is an aggregate test workload, never proposed as a single block. Registry sizes above that are mathematical projections. The million-row SQLite run created no blockchain assets. No public network performance, live token, actual marketplace, real browser compatibility, gateway deployment or product demand was tested.

## END what the evidence supports

## START fixed ETH decision support

[All tier and discount results](SCENARIOS.md) apply the [approved 10% rule](../decisions/ADR-0011-OWNER_QUALIFICATION_DECISIONS.md) across $500, $2,500, $5,000, $10,000, $20,000 and $50,000 per ETH. Schedules below are immutable comparison inputs only. Every extension would use the same length rule. No oracle, administrator, adjustable rate or new production constant is proposed.

| Schedule | 3 characters | 8–9 | 10+ | 10+ at $20k, standard / MOOP | 10+ at $50k, standard / MOOP |
| --- | ---: | ---: | ---: | ---: | ---: |
| A · current experiment | 0.500 ETH | 0.010 | 0.010 | $200 / $180 | $500 / $450 |
| B · lower across tiers | 0.250 ETH | 0.005 | 0.0025 | $50 / $45 | $125 / $112.50 |
| C · lower long tier only | 0.500 ETH | 0.010 | 0.001 | $20 / $18 | $50 / $45 |

**Affordability.** At $500/ETH, a 10+ label costs $5 in A and $0.50 in C before gas. At $20,000/ETH the measured eight-character first-sale gas proxy at 10 gwei adds $46.46 standard or $48.22 discounted. C would cost about $66.46 standard or $66.22 discounted. At 50 gwei the 8,808 extra gas proxy costs about $8.81 versus $2 saved. A voluntary discount can increase all-in cost. Display both totals and require an explicit choice. Actual ten-character gas and live MOOP gas are unmeasured.

**Scarcity and acquisition.** With the present ASCII alphabet there are at most 36 × 37 × 36 = 47,952 valid three-character labels per extension before exclusions. At $20,000/ETH A and C ask $10,000 before gas, B asks $5,000. Lowering scarce tiers risks early concentration and permanent loss of unsold inventory. High tiers can also exclude legitimate demand. A sharp 10+ break favors longer names and may shift demand from 8–9. Test conversion, abandonment, concentration and substitution against the total price. Low pricing alone does not establish demand.

**Sustainability.** Using the stated tier mix, 50% uptake and $2,500/ETH, 1,000 sales gross about $64,719 in A, $29,984 in B and $56,169 in C. Against the prior illustrative $31,000 expense case ($25,000 review plus $500/month infrastructure), coverage takes 479, 1,034 and 552 sales respectively. B needs about 116% more unit sales than A at the same mix to match gross revenue. C needs about 15% more. If demand shifts entirely to 10+, A requires 1,306 sales for that cost case and C requires 13,053. A high-traffic gateway may exceed the assumed infrastructure allowance by itself. Do not double-count its expense when replacing the allowance. One-time sales provide no renewal floor. Stress-test reserve runway under declining inventory, recurring reviews, exhausted promotional funding and falling ETH.

**Recommendation.** Compare A with C in acquisition research before freezing amounts. B is useful as a broad downside case. Keep one- and two-character names withheld. Secondary-market prices and proceeds belong to separate negotiations. They contribute no assumed royalty, transfer fee or recurring protocol revenue.

## END fixed ETH decision support

## START secondary sales and independent rebates

**Verified locally.** A synthetic 0.37 ETH payment and an approved operator transfer changed buyer and seller balances by the agreed price while registration accrual stayed at 0.01 ETH. With the token mock reverting, another test moved a 10%-discounted domain through a custody receiver and on to a new holder after eligibility disappeared. Approval, safe transfer, record invalidation, subsequent record writes and direct resolution worked without a balance read. The experiment impersonated escrow for release. It did not implement actual exchange settlement, NFT withdrawal support or a live marketplace order.

**Source conclusion.** The ERC-721 owner and approval paths do not consult pricing or MOOP. Neither the registrar nor a sale needs a transfer fee or mandatory royalty. Ordinary safe transfers still require receiver compatibility. Account-wide approvals remain tied to the approving account even when a domain leaves it. Reacquisition can revive a previously granted operator's effective authority.

**Custody risk.** Resolution followed escrow during custody and the receiver rejected ETH. A different custody contract can accept and strand funds. Do not guess the seller's payout address or use a gateway's cached destination. Refresh owner and epoch before confirmation, suppress automatic sending during recognized custody, require a new confirmation after change and disclose that unknown contracts or post-signature sales can still misdirect funds. Keep owner resolution experimental. Compare explicit opt-in payment instructions only in a future review.

**Promotion feasibility.** A separately funded sponsor could evaluate a finalized successful registration off the critical path and offer a later payment. Treat participation as optional and conditional. No sponsor contract, new asset, discount selector or claim service was implemented.

- Require independent funding, a capped liability budget and published stop conditions. At 1,000 hypothetical qualifying claims of 0.001 ETH each the sponsor needs 1 ETH plus distribution and operating costs. Who pays claim gas can determine whether small benefits have any value. Keep proceeds, treasury permissions and ownership separate.
- Define eligibility block, one beneficiary policy for payer versus gift recipient, appeal window and finality. Use canonical chain, registry, registrar version, campaign, transaction hash and log index to identify an event. Reconcile reorgs before payout. Combine a unique consumed-claim record with a campaign/domain limit where appropriate. Account for retries and concurrent claims atomically. A resale is not a new registration.
- A one-block token balance can be borrowed, moved or reused across wallets. Model maximum participation and sponsor losses. A historical holding-period check would add archival data dependence, privacy costs and possible false exclusions. Never introduce a lock, token spend or operator approval into registration.
- Isolate claim origins and signers. Avoid wallet-wide approvals, secret collection, arbitrary signatures and untrusted callbacks. Limit data retention. Missing eligibility evidence, exhausted funds, compromise or fraud must affect only sponsor payouts. Never delay issuance, charge the difference, reverse transfers or revoke a record. Treat any future program as a separate approval and security scope.

## END secondary sales and independent rebates

## START v0.5.0 review priorities

These are ordered review priorities, not audited vulnerability severities.

| Priority | Finding or exposure | Evidence and next qualification gate |
| --- | --- | --- |
| P0 | Immutable wiring and unauthorized minting | [Registry](../../protocol/src/DomainRegistry.sol) trusts a nonzero fixed registrar for payment and time checks. The [registrar](../../protocol/src/Registrar.sol) checks the reverse address, but a predicted address alone proves no code identity. Test atomic, interrupted, wrong-code and wrong-nonce construction, verify runtime hashes, constructor inputs, sole issuance route, immutable catalog, and absence of bypass roles. |
| P0 | Production configuration differs from policy | The laboratory permits 10/15/20%, a caller-supplied token at construction, minimum one or three and isolated alternative issuers. No post-construction rate setter was found. Reject off-policy builds and dependency substitutions, lock the approved 10% path in the next authorized design and independently verify MOOP identity and call bounds. Preserve zero standard token calls and fail-closed discounts. |
| P0 | Launch ordering, replay and expiry | Pre-addition commitments matured in the demo. Decide whether to require a strictly post-activation commitment for every new suffix. Test distinct senders, chain/registrar/owner binding, copy attempts, expiry, reorgs, lost secrets, expired-key growth and competition under congestion. No reservation promise. |
| P0 | Ownership, callbacks and money | Repeat negative mint and operator tests on the intended build. Exercise stale approvals, transfer-back, escrow, callback onward transfers, refused and reentrant withdrawals, exact fee ceilings, forced ETH and conservation. Require a verified recipient and no transfer or record authority for treasury. |
| P1 | Record and artwork safety | Validate canonical CID and IPNS encodings beyond current syntax. Recheck all epoch boundaries, renderer byte limits, SVG/JSON parsing and origin changes. Include malicious payloads in inert local test fixtures. |
| P1 | Resource exhaustion and stale service data | Bound untrusted request sizes and lookup fan-out. Benchmark realistic RPC and index catch-up, pagination, rollback, event ordering, gateway egress and dependency outages. Decide whether individually expired commitments merit safe reclamation. No unbounded mandatory sweep. |
| P1 | Regression discipline | Retain the [historical cases](../HISTORICAL_VULNERABILITY_ANALYSIS.md) for owner binding, arithmetic, excess mint permissions, stale authority, missed cleanup, callbacks, malformed names and incompatible receivers. Assert expected errors and state deltas, run multiple reproducible seeds, examine compiler issues and obtain independent review before any release. |

Owner choices still include final fixed prices, one-MOOP threshold confirmation, catalog opening rules, atomic wiring and treasury policy, custody UX, browser namespace handling, support reserves and whether to investigate sponsorship further. No privileged recovery or alternative chain is proposed.

### Reproduction

From the project root, run the existing pinned Forge executable from inside `protocol` with `forge test --offline --match-contract ScaleTest --fuzz-seed 0x5944 -vv`. Omit the match filter for all seven suites. Absolute tool locations are in the [installation record](../stage-b/COMPLETION_REPORT.md). No Anvil process or deployment script is needed. From the project root, `python -B protocol/scripts/scenarios.py` rebuilds the tables and `python -B protocol/scripts/index_benchmark.py` repeats the in-memory paging comparison. Timing is machine-dependent. The existing warnings about compiler metadata paths, missing offline signature labels and unused optional selector getters remain separate from test failures.

## END v0.5.0 review priorities
