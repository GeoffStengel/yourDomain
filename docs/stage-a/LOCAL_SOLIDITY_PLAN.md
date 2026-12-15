# Stage B proposal · Disposable local Solidity experiments

**Status on 14 December 2026.** Planning only. No implementation is authorized. This supplements the [v0.3.2 plan](../LOCAL_DEVELOPMENT_PLAN_V0_4_0.md). The review decisions below apply to experiments. Production parameters, live operations and contract deployment require separate decisions.

## 0 · Preserve the baseline and isolate the laboratory

**Owner decision before entry.** Approve Stage B scope, [backup and Git controls](GIT_BASELINE.md), individual [tool pins, trust evidence and caps](TOOLCHAIN_INVENTORY.md), and an isolated local directory. Keep permissions for initialization, staging, commit and tag distinct. Do not modify the website.

- Verify the backup and approved v0.3.2 baseline. Check package digests and provenance before use. Capture the source hashes, exact dependency closure, licenses, EVM target, tool hashes and compiler input. Use the pinned compiler path and offline builds with automatic installs, updates and external commands disabled. Begin with Cancun, ABI coder v2, optimizer off, Yul optimization explicitly off, IR pipeline off. Inspect effective settings in every build.
- Use Forge's local VM and a fresh loopback-only Anvil node on proposed chain ID 31337. Verify endpoint and chain before every write and reject chain 1, unknown providers, inherited wallet configuration and fork URLs. Use disposable accounts exclusively, empty chain state, local fixtures and no public broadcasts. Keep local secrets and traces outside tracked files. No wallet extension, external RPC, real MOOP interaction, bridge or mainnet fork.
- Require a repeatable empty-state smoke run, matching tool versions and no unexpected network requests. Stop on a mismatched digest, unavailable verification, known compiler condition, automatic fetch or unresolved permissions.

## 1 · Canonical identity and append-only catalog

**Owner decision.** Select provisional alphabet, bounds, empty reservation policy, tag, encoding, catalog ID allocation and who may append under which delay. Use synthetic suffixes and IDs exclusively. Prefer a fixed test catalog first.

Use the [existing normalization proposal](../DOMAIN_NORMALIZATION.md). Clients fold ASCII uppercase. Contracts validate lowercase canonical bytes, suffix syntax and active catalog mapping. Test structural label bounds 1–63 bytes separately from the launch minimum of three. Reject dots within components, empty parts, whitespace, non-ASCII, Punycode prefixes and edge hyphens. Cover 0/1/2/3/4/5/6/7/8/63/64 label bytes and 1/2/32/33 suffix bytes. Reject duplicate IDs or spellings, deletion, reassignment and aliasing. Appending a suffix grants no names or control over existing holdings.

For the candidate `tokenDomain` hash the exact UTF-8 string `YourDomain:TopLevel:v1` with Ethereum Keccak-256. Derive the unsigned token ID using `uint256(keccak256(abi.encode(bytes32 tokenDomain, uint32 extensionId, bytes canonicalLabel)))` as a typed specification. Publish input, type order, normalized bytes, domain hash, full ABI bytes, digest, decimal ID and expected rejection or success. Cross-check independent Cast encoding and Solidity test outputs. Different suffix IDs must separate equal labels. The historical Node model uses a test digest and cannot validate Ethereum vectors. Identify assets by chain, registry and ID together. Stop before mint design if implementations disagree.

## 2 · Ownership and issuance boundary

**Owner decision.** Compare integrated issuance against one permanently bound registrar. Select atomic construction, receiver policy, self-transfer semantics, no-burn rule and whether gifts are excluded. Prefer paying registrant as owner first.

Use one immutable shared ERC-721 registry. Validate canonical identity and uniqueness at issuance. Verify immutable references in both directions before opening calls. Test failed wiring and initialization order, including every optional role. No mutable minter, delegated core logic, administrative mint, confiscation, expiry, transfer freeze or owner recovery. A replaceable client must use the same public path. Test-only setup helpers must be absent from the actual candidate bytecode.

Run [transfer checks](../OWNERSHIP_TRANSFER_SECURITY.md) for owners, current and revoked operators, per-token approvals, stale approvals, previous holders, unrelated callers, zero address, registry recipient, safe and ordinary transfers. Clear token approval and advance epoch exactly once per transfer including self-transfer, before receiver interaction. Preserve account-level approval semantics on reacquisition. Test rejection rollback, authorized onward transfer during callback and final owner/event consistency. A transfer approval confers no direct record or treasury authority.

## 3 · Commit, reveal and fee settlement

**Owner decision.** Approve field order, sender and recipient policy, commitment retention, timing, cleanup, pricing experiments, MOOP fixtures and treasury receiver. Start with [fixed A](PRICING_MODEL_COMPARISON.md) and standard registration. Add discounts, then bounded B in isolated variants. Decide whether B binds exact quote revision in addition to mode and cap.

1. Bind a version, canonical identity, intended owner, paying sender, fresh secret of 32 bytes, mode, maximum fee in wei, quote deadline, chain ID, registry, registrar and applicable activation context. Store commit time and block keyed by sender and digest. No reservation or fee at commit. Customer pays gas on both calls and one native ETH fee on successful reveal. No operator action per sale. Reject live replacement, allow reviewed expiry cleanup.
2. Test the [prior age candidate](../REGISTRATION_SECURITY.md) from 120 seconds inclusive to 24 hours exclusive and an inclusive independent deadline. Exercise one unit either side, expired and orphaned commits, duplicate or copied digests, wrong preimages, altered field values, cross-context replay, interrupted recovery and competing reveals. Confirm that at most one eligible reveal wins. Test recovery without writing secrets to logs.
3. Recompute availability, active length, mode, current price, cap and deadline at reveal. Test every revised tier in integer wei and all three independent fixed discount rates. For B check rounding, overflow, execution delay, rate and absolute bounds, concurrent changes, signer failure and stale quotes. Require renewed buyer confirmation on change. Changing mode or raising the cap always needs a new commitment. No oracle.
4. Standard mode must make **zero** MOOP calls even against a failing fixture. In explicit discount mode check the paying registrant at reveal with bounded gas and bounded return copying. Use local mocks at 0, 10¹⁸ − 1, 10¹⁸ and 10¹⁸ + 1. Include transfer between calls, repeated qualification, no code, revert, exhausted gas, empty, short and oversized returns. Fail without repricing, mint, charge or fallback. Compare rights after both routes. No token movement or approval.
5. Reject underpayment and excess by even one wei. Consume commitment, book revenue and mint atomically. Revert everything on failure, including a rejected receiver. Guard issuance and withdrawal callbacks. Check that failed transactions can still cost network gas. Retry a valid commitment only under its original authorization.
6. Restrict pull withdrawals to accrued fees and the approved recipient. Exercise wrong caller, recipient failure, reentry, zero, partial and excess withdrawal, unsolicited ETH and forced surplus. Require successful fees minus successful withdrawals to equal the ledger, with actual balance at least that amount. Never count forced ETH as sales. Treasury unavailability must leave registration independent.

## 4 · Independent resolution and records

**Owner decision.** Select record encoding, size bounds, epoch behavior, client confirmation policy and unsupported-recipient behavior. Keep [current NFT owner](../PAYMENT_RESOLUTION_COMPARISON.md) experimental. Defer any production payment default.

Use a public ABI and registry manifest without the app, index, operator or gateway. Read chain, canonical name, registry, ID, owner and epoch at a common block hash. Display the full destination and asset context. Recheck immediately before signing and invalidate stale confirmations. Simulate direct transfers only in local fixtures. Charge zero platform fee. A direct transaction retains its signed recipient through later ownership changes.

| Local test | Expected behavior |
| --- | --- |
| Ordinary wallet | Match current owner and confirm exact destination, asset and amount. No routing through a platform account. |
| Smart wallet and threshold multisig | Exercise payable and nonpayable behavior, gas requirements, pending approvals and ability to move received funds. Refresh at execution where the wallet can do so. |
| Marketplace escrow or custody | Owner can be an intermediary. Suppress automatic payment on known custody or uncertain attribution. Never infer a seller payout address. Unknown custody may be undetectable. |
| ETH rejection or acceptance without a withdrawal path | Verify rejection and unchanged balances. An accepting simulation cannot prove recoverability. Flag unsupported recipients and model an irretrievable payment. |
| Token and NFT receipt | Model a token transfer to a contract unable to return it and safe NFT rejection versus unsafe delivery. No asset-support inference from ETH success and no platform recovery power. |
| Transfer between lookup and signing, including transfer back | Compare owner and epoch. Clear confirmation on either change. Test cached values, delayed multisig execution and a sale after signing but before inclusion. Report the residual race. |
| Stale cache, conflicting providers or reorg | Invalidate by registry, block and epoch. Require fresh canonical agreement. Block confirmation during disagreement. |
| Unknown extension, unregistered identity, withheld name or failed lookup | Distinct errors, no zero-address fallback, no stale recipient and no suggested payment. |

Use owner-only bounded IPFS/IPNS writes keyed to the current ownership epoch. Test set, replace, clear, malformed, maximum and excessive data. Ignore all prior values on sale, self-transfer, callback, transfer back or reacquisition. Compare event reconstruction with direct reads through local rollbacks. Transfers and edits require no platform fee. Test independent reads with the registrar, preferred gateway and MOOP unavailable. Content availability and IPNS freshness remain separate from ownership.

## 5 · Embedded metadata

**Owner decision.** Select a deterministic template and provisional [size bounds](../ONCHAIN_METADATA.md). Keep website previews independent.

Generate bounded JSON and SVG fully on-chain with nested Base64 data URIs and no network resources. Decode, parse and render min/max labels and suffixes. Test escaping, missing token behavior, no active content, readable artwork and identical bytes across transfers and record changes. Measure view gas and encoded size against candidate 3 KiB raw SVG and 8 KiB outer URI targets. Hold for review on wallet incompatibility or excessive size.

## 6 · Optional policy and recovery experiments

**Owner decision.** Approve each comparison separately, including simulated opening prices and delays, business powers and emergency limits. No activation authority is selected here.

- Start with withheld short names. Compare [permanent exclusion, one-way opening and immediate high pricing](SHORT_NAME_POLICY.md). Exercise combined and separate releases, earlier hidden commitments, actual opening block, post-opening age checks and identical treatment of every caller.
- Compare [fully fixed and immutable-core designs](UPGRADEABILITY_ANALYSIS.md). Model a compromised adapter, reader, catalog proposer, multisig and timelock. Demonstrate that none can assign assets, bypass issuance, mutate records, lift a fee ceiling or prevent existing transfers. Keep proxies outside the ownership experiment.
- Apply the [incident drills](EMERGENCY_RESPONSE_POLICY.md) and [migration rejection tests](CONTRACT_MIGRATION_STRATEGY.md). Compare no pause with strictly bounded registration-only interruption. Reject duplicate canonical claims, forced migration, disputed data imports and any administrative recovery path that weakens ownership. Treat unresolved exclusivity as a reason to keep the original registry.

## 7 · Regression, invariants and costs

**Owner decision.** Approve test effort, seeds, budget thresholds, retained evidence and release-blocking criteria. Tests accompany each earlier stage. This gate reruns all variants from clean state.

- Map the [historical findings](../HISTORICAL_VULNERABILITY_ANALYSIS.md) to named cases. Cover ENS owner-intent binding, multiplication and buffer boundaries, durable callback roles, identifier stability and transfer independence. Cover CNS excessive minter scope, separator rejection, missed cleanup, trapped recipients, signature context, forced ETH and event reconciliation. Include the [compiler regressions](TOOLCHAIN_INVENTORY.md). Keep external proof and child-name features out of scope.
- Compare independent arithmetic and identity vectors with unit and integration results. Fuzz label bytes, times, fee inputs, receiver behavior and permission sequences. Proposed initial effort is 1,000 inputs per property and 256 sequences of 64 actions per variant. Track exercised transitions and rejected inputs to catch vacuous passes. Minimize failures, save reproducible seeds without secrets and add regression fixtures.
- Assert one live claim per identity, no unauthorized mutation, no expiry, conserved balances and ledger, consumed commitments only on success, exact fee bounded by consent, no standard token dependence, epoch isolation and deterministic metadata. Interleave transfers, callbacks, record updates, approvals, registration, treasury calls and time changes with every actor.
- Capture `forge test`, `forge test --gas-report`, `forge snapshot`, `forge build --sizes` and `forge inspect <contract> storageLayout` with local receipts and traces. Compare first and later mint, both transactions, cold and warm reads, failure paths, all tiers and modes, both pricing models, receivers, records, metadata and transfers. Separate fee wei from gas units. Report slots changed, persistent growth per name and abandoned commitment, creation gas, initcode including constructor inputs and deployed bytes per contract. Check Cancun's [24,576-byte runtime](https://eips.ethereum.org/EIPS/eip-170) and [49,152-byte initcode](https://eips.ethereum.org/EIPS/eip-3860) limits without relaxing them.
- Restart from empty state, repeat the pinned build and compare hashes under identical constructor inputs, layouts, vectors, seeds and receipts. Record unexplained drift, known limitations and unresolved dependencies. Stop on any invariant violation, missing evidence or size overrun. Return the local report for owner review. No deployment or production readiness follows from passing.
