# ADR 0011 — Owner decisions for security qualification

**Partially superseded by [ADR 0012](ADR-0012-FIXED_MOOP_AND_LOCAL_QUALIFICATION.md).** One full MOOP is final. Additional-token promotions are outside the active plan. The original discussion below is historical.

**Accepted · 14 December 2026.** These requirements govern the upcoming review. They supersede earlier proposals for price governance, alternative registration discounts and mandatory MOOP membership. They leave the original experiments and measurements intact. No release, deployment or contract edit is authorized by this record.

## START approved economic and ownership rules

- Hardcode one permanent schedule of native ETH registration prices by validated label length. Apply it across every extension, including future ones. No per-name exceptions, adjustable base, price setter, administrative override or external price oracle. The exact ETH amounts remain under review.
- The only protocol discount is an optional, permanently fixed **10% (1,000 basis points)** for qualifying MOOP holders. No adjustable rate, one-way increase, discount-token selector or administrative substitution. One full MOOP remains a **provisional threshold**. Review the [token evidence](../MOOP_INTEGRATION.md) separately from the rate decision.
- Standard registration works without MOOP or any token call. An unverifiable discounted registration fails without increasing the authorized payment. No continued holding, spending, staking, approval or transfer of MOOP is required. MOOP confers no additional rights and has no effect on existing ownership, approvals, transfers, records, resolution or secondary sales.
- A one-time registration fee paid in native ETH grants permanent ERC-721 ownership with no expiration or annual renewal. Network gas is separate. NFT metadata and artwork remain fully on-chain. No mandatory resale royalty or platform transfer fee. Buyers and sellers determine resale prices independently of registration tiers and discounts.

## END approved economic and ownership rules

## START approved resolution boundary

Prefer native resolution of the original blockchain name without an appended gateway suffix in compatible browsers and wallets. Conventional HTTPS gateways are optional compatibility fallbacks. Gateway hosts, addresses and routing suffixes stay outside immutable ownership contracts and canonical identifiers. The registered extension remains part of the name.

Anyone must be able to read and resolve through public interfaces, run an independent resolver or gateway, and choose hosting and pinning services or self-host. Preserve normal HTTPS certificate checks, origin isolation and accurate address-bar disclosure even when the gateway URL is visible. Current browser support remains unverified. See [gateway architecture](../GATEWAY_ARCHITECTURE.md).

## END approved resolution boundary

## START independent promotions · research only

An independent sponsor could offer a separate, funded benefit after a completed registration. A hypothetical asset such as **MOOPGOLD** illustrates a possible eligibility rule only. No asset, program, sponsor or entitlement has been approved. Do not add a token selector, claim callback, allowance, funding obligation or eligibility dependency to the registrar or registry.

The customer must be able to complete registration at the full authorized protocol price, including only the applicable fixed MOOP discount, without contacting a sponsor. A later rebate would be a separate payment from a separate budget. Show any offer separately from the amount due. Do not present a contingent payout as a guaranteed net registration price.

| Risk to investigate | Required isolation or review |
| --- | --- |
| Sponsor compromise, insolvency, outage or exhausted budget | No access to registration proceeds, minting, ownership or records. A failed or late claim must leave registration, transfers and resolution unchanged. Never roll back a sale or charge a shortfall. |
| Replayed claims, duplicate events, reorgs or a resale before claim | Define finality, beneficiary and one-use evidence scoped to chain, registry, registration event and campaign. Distinguish the payer, original recipient and current NFT holder. A transfer must not create another qualifying registration. |
| Borrowed or moved qualifying balances, multiple wallets or repeated qualification | Assess abuse and funding exposure under full participation. Eligibility disputes remain with the sponsor. No protocol lock, retroactive price change or ownership penalty. |
| Malicious claim UI, deceptive signatures or identity correlation | Isolate sponsor origins and credentials. Require no domain transfer, wallet-wide approval, MOOP allowance or seed disclosure. Minimize linkage between public addresses and personal data. Review claim terms, privacy and funding independently. |

Any future proposal needs separate owner authorization and security review. This record authorizes analysis only.

## END independent promotions · research only

## Qualification impact

The [v0.3.2 simulation](../PRICING_ARCHITECTURE.md) retains its historical 20% example. The [v0.4.0 laboratory](../stage-d/COMPLETION_REPORT.md) compared three constructor-selected rates, mock tokens and isolated alternative registrars. A rate fixed per deployment still permits a different build configuration. Verify the intended production path enforces only 1,000 basis points and the reviewed MOOP identity. Exclude experimental variants and verify there is no indirect route to change either policy. See the [qualification checks](../SECURITY_TESTING_PLAN.md).
