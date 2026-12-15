# Pricing decision · v0.9.0

15 December 2026 · Owner decision pending · No price, token or Solidity changes

**Recommend taking 0.010 ETH for 8–63 characters to owner review.** This is qualification schedule A. At $3,000/ETH it is $30, just above five years of prepaid ENSv2 for 5+ characters ($27.50), below ten ($45). At $6,000/ETH it becomes $60. The earlier 0.005 ETH option is meaningful for adoption, but at $3,000 it collects only $15 for a permanent allocation before discount. There is no evidence yet that buyers value the two namespaces equally. Do not assume a higher price improves lifetime receipts.

## Exact historical comparison

Standard ETH per normalized label, suffix excluded. A dash indicates withheld. One and two characters remain reserved. The first row is historical only.

| Historical source | 1–2 | 3 | 4 | 5 | 6 | 7 | 8–9 | 10–11 | 12–14 | 15–63 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [v0.3.2 simulation](PRICING_ARCHITECTURE.md) | .200 | .100 | .050 | .020 | .010 | .008 | .004 | .004 | .004 | .004 |
| [Stage A revised proposal](stage-a/PRICING_MODEL_COMPARISON.md) | — | .500 | .200 | .075 | .040 | .020 | .010 | .010 | .010 | .010 |
| [Qualification A](qualification/SCENARIOS.md) | — | .500 | .200 | .075 | .040 | .020 | .010 | .010 | .010 | .010 |
| [Qualification B](qualification/SCENARIOS.md) | — | .250 | .100 | .0375 | .020 | .010 | .005 | .0025 | .0025 | .0025 |
| [Qualification C](qualification/SCENARIOS.md) | — | .500 | .200 | .075 | .040 | .020 | .010 | .001 | .001 | .001 |
| [v0.5.0 longer-name illustration](security-v050/PRICING.md) | — | .500 | .200 | .075 | .040 | .020 | .010 | .005 | .0025 | .001 |
| [v0.8.6 conservative](CATALOG_PRICING_V0.8.6.md) | — | .100 | .040 | .015 | .008 | .004 | .002 | .002 | .002 | .002 |
| v0.8.6 balanced | — | .250 | .100 | .0375 | .020 | .010 | .005 | .005 | .005 | .005 |
| v0.8.6 premium and [qualified v0.5.6](../protocol/src/Registrar.sol) | — | .500 | .200 | .075 | .040 | .020 | .010 | .010 | .010 | .010 |

The v0.3.2 simulation's historical 20% rows were .160, .080, .040, .016, .008, .0064 and .0032 ETH respectively for 1–2, 3, 4, 5, 6, 7 and 8+. Stage A compared 10%, 15% and 20%. Earlier [architecture options A/B/C](PRICING_MODEL_COMPARISON.md) described mechanisms, distinct from the three later qualification schedules. [ADR 0012](decisions/ADR-0012-FIXED_MOOP_AND_LOCAL_QUALIFICATION.md) supersedes the old discounts. Only the payer holding at least 1 MOOP at reveal may choose 10% off. Deduct floor(standard wei × 1,000 / 10,000) once. The standard route never requires the token.

## Published benchmarks and holding periods

The [ENSv2 fee schedule](https://support.ens.domains/en/articles/15180000-pricing-fees-and-multi-year-discounts) and [ENS explanation](https://ens.domains/blog/post/ensv2-eth-pricing-grace-period) confirm $8, $160 and $640 per year for 5+, four and three characters respectively. Two years together receive 12.5% off, three to five years 31.25%, and six or more 43.75% by the published per-year numbers. The qualifying rate applies to the whole prepaid term.

[Unstoppable's developer guide](https://docs.unstoppabledomains.com/web3/getting-started/overview) gives a $2 starting example for long .unstoppable names. An [Opera campaign](https://get.unstoppabledomains.com/opera/) advertises a $20 starting point. Its [Web3 terms](https://unstoppabledomains.com/en-us/terms) describe one-time ownership after purchase and claim. These are public examples, not universal prices, current quotes, aftermarket values or DNS renewal policies. No name search, registrar query or reservation was made.

Nominal total USD for uninterrupted holding, before gas, optional services, taxes, expiration premiums and secondary sales. ENS columns assume today's published prices continue. Each prepaid column buys the stated term together. One-time options assume a single purchase today. They do not guarantee permanent hosting or future adoption.

| Product or method | 1 year | 5 years | 10 years | 20 years |
| --- | ---: | ---: | ---: | ---: |
| ENSv2 5+, annual payments | 8 | 40 | 80 | 160 |
| ENSv2 5+, prepaid | 8 | 27.50 | 45 | 90 |
| ENSv2 4, annual payments | 160 | 800 | 1,600 | 3,200 |
| ENSv2 4, prepaid | 160 | 550 | 900 | 1,800 |
| ENSv2 3, annual payments | 640 | 3,200 | 6,400 | 12,800 |
| ENSv2 3, prepaid | 640 | 2,200 | 3,600 | 7,200 |
| Unstoppable Web3 published examples | 2 or 20 | 2 or 20 | 2 or 20 | 2 or 20 |
| YourDomain 8+ at $3,000/ETH, conservative | 15 | 15 | 15 | 15 |
| YourDomain 8+ at $3,000/ETH, balanced | 30 | 30 | 30 | 30 |
| YourDomain 8+ at $3,000/ETH, premium | 45 | 45 | 45 | 45 |

YourDomain's balanced four- and three-character fees at that ETH price equal $600 and $1,500 at all four horizons. A five-character YourDomain name would cost $225, well above even 20 prepaid ENS years for that length. Treat the five-to-seven-character adoption barrier as a separate owner decision. Permanent ownership is a benefit only while the namespace remains useful.

## Proposed v0.9.0 scenarios

Pairs show **standard / eligible MOOP**. USD equivalents use hypothetical purchase-time rates and exclude gas. Conservative retains the previous balanced proposal. Balanced preserves the currently qualified ladder. Premium raises it by 50%. Any change to compiled economics needs explicit approval and requalification.

| Plan | Length | ETH | $1,500/ETH | $3,000/ETH | $6,000/ETH |
| --- | --- | ---: | ---: | ---: | ---: |
| Conservative | 3 | 0.25 / 0.225 | 375.00 / 337.50 | 750.00 / 675.00 | 1,500.00 / 1,350.00 |
| Conservative | 4 | 0.1 / 0.09 | 150.00 / 135.00 | 300.00 / 270.00 | 600.00 / 540.00 |
| Conservative | 5 | 0.0375 / 0.03375 | 56.25 / 50.625 | 112.50 / 101.25 | 225.00 / 202.50 |
| Conservative | 6 | 0.02 / 0.018 | 30.00 / 27.00 | 60.00 / 54.00 | 120.00 / 108.00 |
| Conservative | 7 | 0.01 / 0.009 | 15.00 / 13.50 | 30.00 / 27.00 | 60.00 / 54.00 |
| Conservative | 8–63 | 0.005 / 0.0045 | 7.50 / 6.75 | 15.00 / 13.50 | 30.00 / 27.00 |
| Balanced | 3 | 0.5 / 0.45 | 750.00 / 675.00 | 1,500.00 / 1,350.00 | 3,000.00 / 2,700.00 |
| Balanced | 4 | 0.2 / 0.18 | 300.00 / 270.00 | 600.00 / 540.00 | 1,200.00 / 1,080.00 |
| Balanced | 5 | 0.075 / 0.0675 | 112.50 / 101.25 | 225.00 / 202.50 | 450.00 / 405.00 |
| Balanced | 6 | 0.04 / 0.036 | 60.00 / 54.00 | 120.00 / 108.00 | 240.00 / 216.00 |
| Balanced | 7 | 0.02 / 0.018 | 30.00 / 27.00 | 60.00 / 54.00 | 120.00 / 108.00 |
| Balanced | 8–63 | 0.01 / 0.009 | 15.00 / 13.50 | 30.00 / 27.00 | 60.00 / 54.00 |
| Premium | 3 | 0.75 / 0.675 | 1,125.00 / 1,012.50 | 2,250.00 / 2,025.00 | 4,500.00 / 4,050.00 |
| Premium | 4 | 0.3 / 0.27 | 450.00 / 405.00 | 900.00 / 810.00 | 1,800.00 / 1,620.00 |
| Premium | 5 | 0.1125 / 0.10125 | 168.75 / 151.875 | 337.50 / 303.75 | 675.00 / 607.50 |
| Premium | 6 | 0.06 / 0.054 | 90.00 / 81.00 | 180.00 / 162.00 | 360.00 / 324.00 |
| Premium | 7 | 0.03 / 0.027 | 45.00 / 40.50 | 90.00 / 81.00 | 180.00 / 162.00 |
| Premium | 8–63 | 0.015 / 0.0135 | 22.50 / 20.25 | 45.00 / 40.50 | 90.00 / 81.00 |

### Gas and adoption

Use [measured local first registration paths](qualification-v056/results.json) as illustrations, 235,713 gas standard and 244,509 discounted including commit and reveal. [Gas fees](https://ethereum.org/en/developers/docs/gas/) equal gas used × effective price. They accrue separately from registration revenue. A failed reveal or abandoned commitment can still cost gas.

| Effective gwei | Standard gas ETH | Discount gas ETH | Balanced 8+ total ETH, standard / discounted |
| ---: | ---: | ---: | ---: |
| 5 | .001178565 | .001222545 | .011178565 / .010222545 |
| 20 | .004714260 | .004890180 | .014714260 / .013890180 |
| 50 | .011785650 | .012225450 | .021785650 / .021225450 |

At 20 gwei the standard gas example adds 94% to a .005 fee and 47% to .010. The extra 8,796 gas absorbs the full .0005 saving at roughly 56.84 gwei. Preserve both routes and show totals before consent. A low base fee alone does not ensure affordability.

### Gross receipt sensitivity

Assume 70% of registrations at 8+, 20% at seven and 10% at five characters. Assume 40% qualify and choose the discount within each bucket. Multiply the weighted standard mean by .96. These are gross platform fees, excluding gas, costs and taxes. No renewal revenue or future demand is assumed.

| Scenario | ETH per name | 1,000 names | 10,000 names | 100,000 names | 10,000 at $3,000/ETH |
| --- | ---: | ---: | ---: | ---: | ---: |
| Conservative | .00888 | 8.88 | 88.8 | 888 | $266,400 |
| Balanced | .01776 | 17.76 | 177.6 | 1,776 | $532,800 |
| Premium | .02664 | 26.64 | 266.4 | 2,664 | $799,200 |

Balanced matches conservative gross receipts at half the volume with an unchanged mix. Premium must retain two thirds of balanced volume. At a hypothetical $100,000 yearly operating cost and $3,000/ETH, the balanced mix requires 1,877 new registrations a year before other costs. With zero new names it generates zero new protocol fees. Model reserves for multiple years of low sales, security response and independent resolution before deciding.

Three-character ASCII names have at most 36 × 37 × 36 = 47,952 combinations per suffix before exclusions. Scarce names invite bulk purchase. At balanced rates, 100 long names cost 1 ETH or .9 ETH with eligibility plus gas. Commitments reduce copying but do not ensure equitable allocation. Avoid an irreversible low-price launch or a premium schedule without demand evidence. Validate willingness to pay using nonbinding user research. Preserve one common immutable schedule across all extensions, permanent ownership and optional independently hosted services.
