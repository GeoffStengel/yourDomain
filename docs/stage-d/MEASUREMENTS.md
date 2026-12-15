# Stage D · Receipts, storage and affordability

## START measured local costs

[82 successful transaction receipts](receipts.csv) record operation, gas used, ETH input in wei and local transaction hash. All runs start with an empty Cancun node. No live network, market feed, fork or production extension. Every registration has two customer transactions. The gas column already includes transaction overhead. These are unoptimized local results, specific to the supplied calldata, accounts, return paths and compiler.

| Standard label | Commit | Reveal | Total gas | Experimental fee in ETH |
| --- | ---: | ---: | ---: | ---: |
| 8 first registration | 46,877 | 185,419 | 232,296 | 0.010 |
| 8 later, same payer and owner | 46,877 | 151,219 | 198,096 | 0.010 |
| 3 later | 46,877 | 146,709 | 193,586 | 0.500 |
| 4 later | 46,877 | 148,388 | 195,265 | 0.200 |
| 5 later | 46,877 | 149,119 | 195,996 | 0.075 |
| 6 later | 46,877 | 149,814 | 196,691 | 0.040 |
| 7 later | 46,877 | 150,533 | 197,410 | 0.020 |
| 63 later | 46,877 | 256,285 | 303,162 | 0.010 |

Deployments of the catalog, registry and fixed registrar used 426,854, 3,595,243 and 1,587,376 gas in the reference sequence. Adding the two reserved extensions used 47,235 and 47,275. These setup costs are independent of the number of registrations. The mock and fixtures have separate receipts.

| Operation | Receipt gas |
| --- | ---: |
| First discount at 10% or 15% | 46,877 + 194,227 = 241,104 |
| First discount at 20% | 46,865 + 194,215 = 241,080 |
| Transfer to new holder / transfer back | 66,113 / 44,213 |
| First short pointer / replace / grow to 128 bytes / clear | 76,500 / 39,719 / 158,552 / 48,509 |
| Pull all accrued fees to EOA | 46,371 |
| Choose initial reader / replace reader | 44,141 / 27,053 |
| Opening two-character / one-character class | 45,769 / 45,748 |
| URI read submitted as transaction, 8 / 63 characters | 96,204 / 115,185 |

The small difference at 20% includes calldata effects. It is insufficient to justify choosing a rate. One instrumented two-read transaction cost 32,458 gas including setup. Within it the cold and warm external owner calls consumed 6,234 and 1,728 gas, including call and measurement overhead. A normal off-chain read through eth_call costs the customer no transaction gas. A read composed into another transaction consumes execution gas.

### Compiler and state

The [full layout and build inventory](compiler.json) includes creation hashes and field types. The [local diff traces](storage.json) count nonzero storage transitions across the registry and registrar only. No attempt was made to infer a disk size for a mainnet state trie.

| Contract | Creation bytes | Including arguments | Runtime bytes |
| --- | ---: | ---: | ---: |
| DemoCatalog | 1,774 | 1,774 | 1,734 |
| DomainRegistry | 17,745 | 17,841 | 16,143 |
| Registrar | 8,063 | 8,191 | 7,027 |
| Adjustable | 8,729 | 8,857 | 7,604 |
| PublicOpening | 8,996 | 9,124 | 7,698 |
| HighPrice | 8,359 | 8,487 | 7,095 |
| DirectPayment | 8,150 | 8,278 | 7,099 |
| LimitedPause | 8,480 | 8,608 | 7,366 |

The largest protocol runtime has 8,433 bytes of [EIP-170](https://eips.ethereum.org/EIPS/eip-170) headroom. Largest initcode has 31,311 bytes of [EIP-3860](https://eips.ethereum.org/EIPS/eip-3860) headroom. No size-limit override. Registry mapping roots include owners at slot 2, balances at 3, approvals at 4–5, full name at 6, epoch at 7 and website at 8. Registrar accrual, lock and pending roots occupy 0–2.

- Each commit writes one packed slot. A successful reveal clears it. An abandoned entry persists until replaced. The first eight-character registration adds five durable slots, including a new owner balance and initial fee ledger. A repeat adds three and updates two. A 63-character repeat adds six and updates two. The extra three hold the long string. The number of slots depends on full name length and recipient history.
- Maximum website pointer payload is 128 bytes, or 192 ABI bytes for a dynamic string. The 63-character label with the longest demo suffix produced 420 SVG bytes, 937 URI bytes and 1,024 ABI bytes. The SVG and JSON are generated on demand. No per-token image blob is stored.
- The clean build used 14,627,712 output bytes, including 2,202,779 protocol artifacts, 4,773,270 test artifacts, 2,007,353 imported dependency artifacts and 5,644,310 build information. Cache was 30,751 bytes. Avoid repeated catalog reads and redundant label hashing only if a refactor preserves independent issuance validation. Compare a separate immutable renderer if size grows. Keep the standard path free of token reads.

## END measured local costs

## START hypothetical business scenarios

Assume one effective gas price for both transactions. Multiply measured gas by gwei and divide by 10⁹ to obtain ETH. Multiply by the assumed ETH price for USD. Examples below assume **$2,500 per ETH**. They exclude any failed attempts. Buyers pay gas separately from protocol revenue.

| Case | 1 gwei | 10 gwei | 50 gwei |
| --- | ---: | ---: | ---: |
| First 8 standard | 0.000232296 ETH / $0.58 | 0.00232296 / $5.81 | 0.0116148 / $29.04 |
| Later 8 standard | 0.000198096 / $0.50 | 0.00198096 / $4.95 | 0.0099048 / $24.76 |
| First 8 at 15% off | 0.000241104 / $0.60 | 0.00241104 / $6.03 | 0.0120552 / $30.14 |

At 10 gwei a first standard eight-character buyer pays 0.01232296 ETH including registration, or $6.16, $30.81 or $123.23 at $500, $2,500 or $10,000 per ETH. At 50 gwei gas alone exceeds that registration fee. Three-character registration alone costs $250, $1,250 or $5,000 in those scenarios. Permanent short-name scarcity may slow bulk acquisition at higher prices but creates no repeat revenue. With three leading/trailing-compatible characters, the provisional alphabet permits at most 36 × 37 × 36 = 47,952 distinct three-character labels per suffix. The withheld one- and two-character classes have only 36 and 1,296 possibilities per suffix. No availability search underlies these counts.

For eight-plus registrations only, assume 50% discount uptake at 15%. Gross ETH equals sales × 0.010 × (1 − 0.50 × 0.15). The independent repeat-qualification case may reach 100%. No identity, holding-duration or unique-wallet constraint is assumed.

| Sales | Gross ETH | $500/ETH | $2,500/ETH | $10,000/ETH |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 0.925 | $462.50 | $2,312.50 | $9,250 |
| 1,000 | 9.25 | $4,625 | $23,125 | $92,500 |
| 10,000 | 92.5 | $46,250 | $231,250 | $925,000 |

Illustrative year-one costs of $500 per month for optional gateways and infrastructure plus a $25,000 independent review total $31,000. At $2,500/ETH and the stated mix, that needs 1,341 sales before staff, taxes, incident response or reserves. At universal 20% qualification it needs 1,550. At 1,000 sales the midpoint scenario is $7,875 short. Actual vendor costs remain unknown. Later infrastructure and renewed review still need funding if new sales slow. Preserve independent reading, budget finite support reserves and model downturns before fixing prices forever. No platform fees or renewals were added.

## END hypothetical business scenarios
