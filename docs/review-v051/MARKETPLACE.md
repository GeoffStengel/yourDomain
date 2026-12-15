# Independent marketplace feasibility · research only

## START settlement boundary

A future marketplace should be optional, with the registry remaining usable if the market shuts down. Keep ERC-721 transfers, ownership history, permissionless reads, registration prices and MOOP eligibility independent. A purchase pays a seller for an NFT. The name's designated payment record has no role in sale proceeds. Neither a registry transfer fee nor mandatory royalties are justified.

| Approach | Benefit | Cost and failure mode |
|---|---|---|
| Signed single-item order, off-chain distribution | No listing-storage transaction, portable offers | Loss of a feed can hide orders. An off-chain delete cannot revoke distributed signatures. Requires strict typed data, contract-wallet checking, expiry, counters and reliable cancellation. |
| On-chain noncustodial listing | Public creation and cancellation logs, independently reconstructible feed, no order-signature parser | Seller pays gas for list, edit and cancel. Dormant state grows. Authorization, owner and epoch still need settlement checks. |

For a low-volume first design, **evaluate on-chain fixed-price listings first** if independent feed recovery and simpler revocation outweigh seller gas. Compare the all-in listing and cancellation cost before selecting. Signed orders suit high churn if the operator can maintain discoverability and cancellation UX. Neither design has been implemented, priced or approved. Seaport compatibility is a separate question. A generic exchange does not automatically enforce a YourDomain epoch check.

### Required properties for a later review

1. One exact token from a verified collection, one seller and a positive native ETH price in wei. Include chain, verifying exchange, version, seller, registry, token ID, ownership epoch, gross amount, proceeds recipient, fee amount or binding cap and destination, nonce, validity interval and any intended buyer. Never allow arbitrary calldata, criteria collections, bundles or partial fills in this scope.
2. A signed variant needs [EIP-712](https://eips.ethereum.org/EIPS/eip-712) domain separation plus independent replay state. Check canonical signatures and [ERC-1271](https://eips.ethereum.org/EIPS/eip-1271) with the current signing policy of contract accounts. Support single-order cancellation and bulk seller counters. A canceled or consumed order stays invalid even after approval returns. A fresh listing must have a fresh identity. An approval revocation temporarily blocks fill but need not permanently cancel an order.
3. At fill, require exact payment, current owner, matching epoch, active approval, unexpired order and unconsumed nonce. Require seller control over cancellation. The first valid transaction wins a cancellation versus fill race. Preserve explicit cancellation receipts and warn before public transactions. A transfer out and back, self-transfer or escrow round trip must permanently invalidate that order. No custody required. Avoid blanket operator approval by default.
4. Atomically consume the order, update accounting and transfer the NFT safely with reentrancy protection across all entry points. If transfer fails, roll back all effects. Treat receiver onward transfer as possible. Never infer current owner from a listing. If crediting proceeds for withdrawal, enforce conservation of seller net plus fee equal to gross, isolate failing recipients and audit outstanding obligations. Pull payment adds contract-held ETH and withdrawal risk even though NFTs remain noncustodial. Compare with immediate atomic payouts and explicit failure on incompatible recipients before choosing. No operator sweep of seller funds. No fee at list, cancel or ordinary transfer.
5. An on-chain feed should sort by canonical block, transaction and log position, persist block hashes and cursors, handle removals and reconcile with ownership, approval, nonce, expiry, cancellation and fills. Paginate by indexed cursor with bounded pages. Rebuild cost grows with event count. A signed feed additionally needs authenticated order intake, deduplication, bounded payloads, rate controls, expiry pruning and independent replicas. Off-chain publication time is not a chain timestamp. Always recheck on-chain before filling.

## END settlement boundary

## START evidence and tests to require

The [Seaport repository](https://github.com/ProjectOpenSea/seaport/tree/cb29ff3fe46784761669a02daa7c990e3eb969a1) and separate core snapshot are research references. No dependency was added. The following code observations refer to core `40b9947b3361068e9c68a967ca21f1187d7b445f`, without claiming that the test and core snapshots match a production deployment.

- [OrderValidator](https://github.com/ProjectOpenSea/seaport-core/blob/40b9947b3361068e9c68a967ca21f1187d7b445f/src/lib/OrderValidator.sol#L710-L792) derives cancellation hashes with the counter, checks caller authority and marks order status. [CounterManager](https://github.com/ProjectOpenSea/seaport-core/blob/40b9947b3361068e9c68a967ca21f1187d7b445f/src/lib/CounterManager.sol) manages seller-wide invalidation. A lightweight market has no demonstrated need for zones or conduits.
- [SignatureVerification](https://github.com/ProjectOpenSea/seaport-core/blob/40b9947b3361068e9c68a967ca21f1187d7b445f/src/lib/SignatureVerification.sol) handles contract signatures as well as ordinary signatures. [OrderFulfiller](https://github.com/ProjectOpenSea/seaport-core/blob/40b9947b3361068e9c68a967ca21f1187d7b445f/src/lib/OrderFulfiller.sol) applies its guard and state changes before transfers in the reviewed path. [Executor](https://github.com/ProjectOpenSea/seaport-core/blob/40b9947b3361068e9c68a967ca21f1187d7b445f/src/lib/Executor.sol) separates native and token transfers. Its complexity is unnecessary for an ETH-only, single-NFT design.
- [Audit and incident references](SECURITY.md) support later regression cases for wrong-hash cancellation, duplicate fill, revoked signer, changed chain or market, old listing after reacquisition, cancellation ordering, reentrant callback, failed payout, stale feed, fee rounding, changed fee destination, duplicate indexing and reorganizations. No such exchange tests ran against YourDomain because it has no exchange.

## END evidence and tests to require
