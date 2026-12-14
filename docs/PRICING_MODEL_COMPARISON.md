# Deterministic pricing model comparison

The approved product direction uses one name-length schedule across all extensions, one-time native ETH payments and permanent ownership. The table in [pricing architecture](PRICING_ARCHITECTURE.md) is experimental. All options preserve the same ownership and have separate network gas. This release exercises only local models.

| Factor | A · Immutable ETH tiers | B · Fixed ratios, adjustable ETH base | C · USD-denominated fees |
| --- | --- | --- | --- |
| Price rule | Fixed wei amount for each normalized label length class | Immutable ratios multiplied by one published ETH base | Reference USD tiers converted into wei using an external feed |
| Security, complexity and gas | Small pure arithmetic or constant lookup; no mutable fee state or pricing call | One active base read and bounded arithmetic at reveal; extra governance state and scheduling transactions | External read, decimal scaling, fresh and valid round checks, update/downtime handling and additional execution cost |
| Administrative trust | No pricing role | Administrative authority over the base only; timelock and approval threshold need review | Feed operators and governance, update rules and potential fallback choices |
| Failure isolation | Pricing has no operational dependency | If governance stalls, the last active base remains usable. A scheduled change may interrupt an in-flight quote. | An unavailable or invalid feed can suspend both payment modes. A permissive fallback would create inconsistent or manipulable prices. |
| Price predictability | Fixed ETH quote, changing fiat cost | Fixed between publicly scheduled changes, with a cap and current exact payment at reveal | Variable ETH amount even during normal rate changes; cap and deadline matter |
| Affordability and revenue | ETH appreciation raises fiat cost. Depreciation can reduce funds available for ongoing security and support. | Bounded adjustments can restore purchasing power gradually. They are delayed, constrained and depend on governance acting. | Stable USD targets while price reporting works; gas remains volatile and costs still vary by user and time. |
| Permanent scarcity | Low initial wei fees can permanently allocate valuable labels cheaply during depressed ETH prices | Future prices can improve before allocation. Existing sales and occupancy remain final. | A USD target bounds some fiat drift while leaving demand, scarcity and oracle risk. |

## Option B constraints for review

Use the 8+ character fee as the base. The experimental ratio numerators `100 / 50 / 25 / 10 / 5 / 4 / 2` over denominator `2` reproduce the A schedule at `0.004 ETH`. Compute each fee as `ceil(baseWei × numerator / 2)` before applying the discount. The local vectors test this rounding, equivalence at the reference base and movement above, below and within a user's cap. They do not implement a governance role.

If the owner selects B, review immutable positive absolute bounds, a maximum change per update, a minimum interval and a public timelock. A timelock should publish the proposed base and earliest execution, with events for schedule, cancellation and execution. Use a narrowly scoped multisig to propose changes, define public delayed execution and cancellation authority explicitly, and exclude any per-name or per-extension override, role backdoor or immediate update. Discuss the v0.3.0 3-of-5 and 48-hour exploratory values alongside pricing volatility and response time. Decide whether one pending change at a time and execution-time bound rechecks are appropriate. [OpenZeppelin TimelockController](https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController)

## Option C oracle considerations

A future comparison would specify the feed, decimals, orientation, rounding, maximum age, handling of zero or invalid values, update model and replacement authority. A stale feed may underprice scarce supply or overcharge customers. Reverts or downtime affect issuance and degrade quote reliability. Declining payments during a feed failure protects price integrity at the cost of availability. Introducing emergency overrides or cached values adds discretion or staleness risk. Option C remains a research comparison. [Chainlink Data Feeds](https://docs.chain.link/data-feeds)

## Illustrative ETH price scenarios

Hypothetical fiat equivalents for the example schedule, excluding gas and taxes:

| Example | At $500/ETH | At $2,500/ETH | At $10,000/ETH |
| --- | ---: | ---: | ---: |
| 8+ standard · 0.004 ETH | $2 | $10 | $40 |
| 8+ discounted · 0.0032 ETH | $1.60 | $8 | $32 |
| Six standard · 0.010 ETH | $5 | $25 | $100 |
| Six discounted · 0.008 ETH | $4 | $20 | $80 |
| One or two characters · 0.200 ETH | $100 | $500 | $2,000 |

For example, 1,000 standard 8+ registrations would collect 4 ETH gross. The three scenarios value that at $2,000, $10,000 and $40,000 before expenses. Demand and the mix of fee tiers and discount use would change actual revenue. At the earlier illustrative 20 gwei and historical range, two registration transactions could add 0.0033–0.0063 ETH of gas. That illustrates why a lower platform fee alone may fail to make a long name affordable. A high tier can slow initial allocation of scarce names, but cannot correct those already sold. Validate demand and support/security budgets before selecting a fixed schedule or governance bounds.

The v0.3.2 review finds no basis for assuming fixed ETH prices will fund recurring services indefinitely. At a hypothetical $100 per ETH the 8+ tier would yield $0.40 gross per name. At $50,000 per ETH the same tier would cost $200 and the one- or two-character tier $10,000 before gas. Model demand elasticity, discount uptake, permanent inventory loss, security reserves and independently funded [gateway costs](GATEWAY_ARCHITECTURE.md) before fixing prices. Use A as the simplest reference for the next decision. Retain B if owner-approved affordability and continuity goals warrant pricing authority. Keep the oracle comparison outside the initial proposal. The owner still needs to approve a production approach, exact rates, scarcity and label rules, any bounds and fee authority, and the optional discount policy. The local simulations measure arithmetic and registration properties. Gas, feed behavior, signer operation and real-market outcomes remain untested.

