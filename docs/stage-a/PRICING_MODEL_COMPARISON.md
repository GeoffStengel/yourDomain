# Stage A · ETH pricing and MOOP sensitivity

**Status.** Experimental inputs for the next local comparison. The owner's preferred pricing model is A. The [v0.3.2 prototype schedule](../PRICING_ARCHITECTURE.md) and its tests remain the historical baseline. No production price, discount, short-name price or change authority has been approved.

## Registration fee in ETH, before gas

The final three columns show what the buyer pays under **separate fixed variants**. Each registration receives at most one discount. Prices apply equally across all extensions.

| Normalized length | Previous | Proposed A | Multiple | 10% off | 15% off | 20% off |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–2 | 0.200 | Unavailable at launch | — | — | — | — |
| 3 | 0.100 | 0.500 | 5× | 0.450 | 0.425 | 0.400 |
| 4 | 0.050 | 0.200 | 4× | 0.180 | 0.170 | 0.160 |
| 5 | 0.020 | 0.075 | 3.75× | 0.0675 | 0.06375 | 0.060 |
| 6 | 0.010 | 0.040 | 4× | 0.036 | 0.034 | 0.032 |
| 7 | 0.008 | 0.020 | 2.5× | 0.018 | 0.017 | 0.016 |
| 8+ | 0.004 | 0.010 | 2.5× | 0.009 | 0.0085 | 0.008 |

Calculate length from validated canonical bytes and check the allowed range before lookup. Exclude the suffix, keep the prior maximum provisional, and reject unavailable lengths explicitly. A disabled length has no payable quote. Calculate savings as `floor(standardWei × basisPoints / 10,000)` with checked bounds or full-precision math. Subtract once from a strictly positive standard fee. For example, five characters at 15% cost 63,750,000,000,000,000 wei. Check every boundary, one-wei rounding, unknown modes and overflow before testing real contract code.

**A — immutable ETH.** Use fixed tiers without a price administrator, external quote or per-name discretion. Keep the schedule inside the immutable issuance boundary so replacing a client or registrar cannot change it. Buyers can predict ETH cost. That permanence also fixes any underpricing for the remaining supply and prevents responding to a long rise in ETH prices.

**B — local comparator.** At a base of 10,000,000,000,000,000 wei, multiply by `100, 40, 15, 8, 4, 2` respectively for lengths three through eight-plus and divide by two, rounding up before discounting. Unlike the [previous ratios](../PRICING_MODEL_COMPARISON.md), these reproduce the revised schedule. Model only one bounded base with fixed ratios. Test absolute min/max, rate and step limits, one outstanding change, public notice, delayed execution, execution-time bounds and cancellation. Signer loss freezes the last base. Compromise could still move fees within bounds. No external price oracle is proposed.

## Sensitivity to hypothetical ETH prices

| ETH price in USD | Three characters | Five characters | Eight or more | Eight or more at 15% off |
| ---: | ---: | ---: | ---: | ---: |
| $100 | $50 | $7.50 | $1 | $0.85 |
| $500 | $250 | $37.50 | $5 | $4.25 |
| $2,500 | $1,250 | $187.50 | $25 | $21.25 |
| $10,000 | $5,000 | $750 | $100 | $85 |
| $50,000 | $25,000 | $3,750 | $500 | $425 |

These are scenario conversions, with no live market input. At $2,500/ETH the entry tier rises from $10 to $25, and three characters from $250 to $1,250. The steeper short tier may slow early bulk acquisition. A price cannot allocate names by legitimate need, and completed sales permanently remove supply. At equal discount mix and ETH price, the new entry tier needs 40% of prior unit volume to maintain gross receipts. The three-character tier needs 20%. These break-even ratios assume unchanged product mix and exclude the withheld inventory. Actual demand, discount uptake and long-term operating costs are unknown. A one-time sale supplies no recurring funding for support, audit or optional gateways. [Operating scenarios](../GATEWAY_ARCHITECTURE.md)

## Discount economics and authorization

The [prior two-provider snapshot](../MOOP_INTEGRATION.md) at mainnet block 26,569,135 found 18 decimals for `0x75965BE2a4C8bA0E9003A512c1914B71e4101EF0`. Use a provisional threshold of 10¹⁸ base units. Preserve the pinned evidence and repeat independent review before any future production decision. This assignment made no token call.

For 1,000 entry-tier registrations, revenue before costs is 10 ETH times `(1 − eligible fee share × discount rate)`. Use the **fee-weighted** share across mixed lengths. A wallet can qualify repeatedly or move or borrow the balance. No holding period, identity or unique-customer assumption underpins these figures.

| Fixed discount | 0% qualifying | 50% qualifying | 100% qualifying | Extra volume for parity at 100% |
| --- | ---: | ---: | ---: | ---: |
| 10% | 10 ETH | 9.5 ETH | 9 ETH | 11.11% |
| 15% | 10 ETH | 9.25 ETH | 8.5 ETH | 17.65% |
| 20% | 10 ETH | 9 ETH | 8 ETH | 25% |

Ten percent limits revenue exposure. Twenty percent provides the largest saving and retains the existing prototype's reference rate. Use 15% as the midpoint in sensitivity tests, with all three as distinct builds or fixtures. Stress-test 100% repeat qualification before selecting a rate. Per-wallet caps add state and can be avoided with additional wallets. Avoid them in this comparison.

Commit the chosen mode, fee ceiling and deadline with the full [registration context](../REGISTRATION_SECURITY.md). Standard mode performs zero token reads. Discount mode checks the paying registrant at reveal using a bounded read-only call and a strict one-word return. Reject insufficient, malformed, unavailable or reverting reads. No token transfer, spending approval, burn, lock or staking. Require the current exact fee and enforce the cap. For B, refresh and require renewed confirmation for a changed quote, even within the cap. An optional exact quote or pricing revision commitment can enforce this conservatively. A different mode or higher cap requires a new commitment. A failed reveal preserves a still-valid commitment and may consume gas. Both modes confer identical rights.

**Recommendation.** Compare A first against B with the same vectors. The evidence supports A's simpler authority model. It cannot establish permanent affordability or sustainable revenue. Decide the tolerance for extreme prices, short-name release, cost reserves and repeated use before freezing any amounts.
