# ETH pricing and accounting

## Approved direction

The owner selected permanent hardcoded native ETH prices in [ADR 0011](decisions/ADR-0011-OWNER_QUALIFICATION_DECISIONS.md). One schedule uses validated normalized label length alone across all extensions. No administrative pricing authority, adjustable base, per-name override or external oracle. Exact production amounts remain under review. Registration is a one-time payment plus separate network gas. Resale prices are independent.

Standard mode makes no token call. For an explicitly authorized eligible MOOP registration, the permanent discount is 10%. Use integer wei and subtract `floor(standardWei × 1,000 / 10,000)` once. Check multiplication bounds, a positive final price and exact payment. See [MOOP eligibility](MOOP_INTEGRATION.md).

## Historical v0.3.2 website fixtures

The following 20% examples describe the unchanged simulation. The [later experimental tiers](stage-a/PRICING_MODEL_COMPARISON.md) also remain unapproved for production.

| Normalized label length | Standard ETH | Standard wei | Discounted ETH at 20% |
| --- | ---: | ---: | ---: |
| 1–2 | 0.200 | 200000000000000000 | 0.160 |
| 3 | 0.100 | 100000000000000000 | 0.080 |
| 4 | 0.050 | 50000000000000000 | 0.040 |
| 5 | 0.020 | 20000000000000000 | 0.016 |
| 6 | 0.010 | 10000000000000000 | 0.008 |
| 7 | 0.008 | 8000000000000000 | 0.0064 |
| 8+ | 0.004 | 4000000000000000 | 0.0032 |

The simulation validates and normalizes ASCII labels before deriving length. Its 1–63 character limits and the price rows establish test vectors. The owner still decides permitted production lengths, including whether to allow one- and two-character names. The six-letter label `future` has the same experimental fee across all reserved demo suffixes. Its hypothetical counterparts under `.agent`, `.quantum`, `.asi` and `.own` illustrate the same rule and imply no suffix availability or activation.

The browser model uses integer `BigInt` arithmetic and 2,000 basis points for these historical rows. Use the approved 1,000 basis points for security qualification. [Historical comparison](PRICING_MODEL_COMPARISON.md) · [Solidity integer types](https://docs.soliditylang.org/en/latest/types.html)

## Payment and revenue

Bind the authorized mode, fee ceiling and quote deadline to the commitment. Recompute the active fee at reveal, verify eligibility in discount mode, and require exact native ETH at or below the committed ceiling. An underpayment, overpayment, invalid discount or fee above the cap reverts. No refund, credit or other payment happens in the reveal path. Within a valid commitment, retry the selected mode with the exact active fee and valid eligibility. Obtain a new commitment to change the mode or raise the ceiling. A failed transaction can still consume network gas. [Registration security](REGISTRATION_SECURITY.md)

Log accounted fees only on successful mint. Allow the designated treasury role to withdraw at most accrued revenue to the approved receiver. Update accounting before external payment, guard reentrancy and revert the accounting if the payment fails. Keep unsolicited or forced ETH outside the recorded revenue and leave any separate surplus policy for owner review. Pricing and withdrawal remain independent of ownership, transfers and records.

## Historical gas and storage research

The [v0.3.0 report](COMPLETION_REPORT_V0.3.0.md) records the previous design. Its pre-discount gas estimates below remain historical planning ranges. No contract was compiled, deployed or benchmarked. They exclude unbounded receiver behavior and are unsuitable as checkout quotes.

| Operation | Historical provisional gas | Main assumptions |
| --- | ---: | --- |
| Deploy complete contract set | 5.7–11.6 million aggregate | 26–49 KiB aggregate runtime at 200 gas/byte, plus initialization and deployment transactions. Per-contract limits apply. |
| Activate one extension | 95,000–170,000 | Counter, reciprocal mappings, bounded suffix and event. Previous design considered separate fee configuration. |
| Commit | 45,000–65,000 | Timestamp slot, transaction, checks and event. Expiry cleanup measured separately. |
| Reveal and register | 120,000–250,000 | Ownership, name, commitment, token read, fee ledger and events. Standard-mode reveal in the new model skips the token read. |
| Set or replace records | 45,000–280,000 | One packed owner epoch/address/kind word and up to nine additional storage words under previous provisional caps. |
| Transfer with record invalidation | 55,000–115,000 | EOA receiver, ERC-721 state transitions and one epoch update. |
| Possible parent-managed child record | 90,000–310,000 | Separate researcher proposal with bounded child data and parent epoch read. |

The historical combined 165,000–315,000 gas at hypothetical 20 gwei would be 0.0033–0.0063 ETH, separate from registration. A basic Ethereum transaction starts at 21,000 gas plus calldata and execution. Fresh slots, warm accesses, overwrites and limited refunds differ. Off-chain `eth_call` costs the customer no transaction fee. On-chain external view calls consume gas. Measure both modes, each length class, cold and warm state, EOA and contract receivers, record limits and repeated transfer epochs on any future approved local EVM build. Record compiler settings and raw receipts. [EIP-1559](https://eips.ethereum.org/EIPS/eip-1559) · [EIP-2200](https://eips.ethereum.org/EIPS/eip-2200) · [EIP-2929](https://eips.ethereum.org/EIPS/eip-2929) · [EIP-3529](https://eips.ethereum.org/EIPS/eip-3529)

