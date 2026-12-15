# ADR 0007 — Native ETH payment model

**Status** Accepted for one-time native ETH registration. [ADR 0011](ADR-0011-OWNER_QUALIFICATION_DECISIONS.md) settles the permanent universal pricing model and 10% optional MOOP discount. Exact tier amounts and treasury arrangements remain open.

Accept native ETH for one-time registration. The wallet pays network gas separately. Show fees, gas estimates, quote conditions and total before confirmation. The original decision considered extension, length and individual rare-name pricing. v0.3.1 introduced research into one [universal label-length schedule](../PRICING_ARCHITECTURE.md) with an optional MOOP discount. Production rates and any change to this pricing direction require owner review.

This avoids token approvals for payment and exposes the product to ETH price and gas volatility. Use a bounded quote policy and disclose the payment destination. Demo rates are synthetic. [Business model](../BUSINESS_MODEL.md)

