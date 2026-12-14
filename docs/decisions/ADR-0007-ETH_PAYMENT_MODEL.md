# ADR 0007 — Native ETH payment model

**Status** Accepted payment model. Rates, tier schedule and treasury administration are provisional.

Accept native ETH for one-time registration and applicable platform fees. The wallet pays network gas separately. Show fees, gas estimates, quote conditions and total before confirmation. The original decision considered extension, length and individual rare-name pricing. v0.3.1 researches one [universal label-length schedule](../PRICING_ARCHITECTURE.md) with an optional MOOP discount. Production rates and any change to this pricing direction require owner review.

This avoids token approvals for payment and exposes the product to ETH price and gas volatility. Use a bounded quote policy and disclose the payment destination. Demo rates are synthetic. [Business model](../BUSINESS_MODEL.md)

