# Architecture decisions and owner approvals

## Established requirements

The assignment establishes Ethereum mainnet chain ID 1, permanently owned ERC-721 domains, one-time native ETH fees plus separate network gas, no forced expiry, no administrative ownership or record authority, open standard registration and an optional MOOP holder discount, fully on-chain essential data and metadata, and independent open resolution. Midnight and Fuchsia and the existing local simulation are approved. See the earlier [ADRs](decisions/) for the decision history. v0.3.1 supersedes the mandatory MOOP eligibility rule in [ADR 0006](decisions/ADR-0006-MOOP_MEMBERSHIP.md). The single universal label-length formula is the design direction. Rates, production label limits, discount constants, pricing model and authority remain provisional.

## v0.3.2 proposals for review

The owner-based payment simulation supersedes the earlier editable receiving record for active lookups. Its production status is provisional. Decide how compatible applications should treat escrow, contract recipients, stale results and changed addresses before approving the final interface. Keep ordinary transfers under ERC-721 rules and website state bound to the ownership epoch. The signing-free reader should support independent nodes and interchangeable access services. No gateway suffix, reservation mechanism, additional transfer mechanism or pricing role has been selected.

Review the [payment comparison](PAYMENT_RESOLUTION_COMPARISON.md), [transfer security](OWNERSHIP_TRANSFER_SECURITY.md), [dispute research](DOMAIN_DISPUTE_POLICY_RESEARCH.md), [gateway risks](GATEWAY_THREAT_MODEL.md) and [local development plan](LOCAL_DEVELOPMENT_PLAN_V0_4_0.md).

## Verified research facts

MOOP returned 18 decimals at a pinned finalized block from two RPC endpoints. The [discount integration report](MOOP_INTEGRATION.md) records precise evidence and limits. The [reference analysis](REFERENCE_CONTRACT_ANALYSIS.md) records the accessible artifacts, pinned versions and license evidence. Those facts inform the recommendations below.

## Recommendations pending approval

| Priority | Proposal | Decision needed |
| --- | --- | --- |
| 1 | Shared immutable ERC-721 registry, append-only extension catalog and one fixed public registrar | Accept common registry failure scope, then choose immutable binding and benchmark it against integrated records. Approve the separately isolated discount dependency after bytecode and call-budget review. |
| 2 | Bounded normalized ASCII identity and epoch-cleared records | Freeze the canonical domain tag, label rules, reserved-name policy and wallet and content record schemas after cross-language vectors. Decide owner burn and any initial record initialization. |
| 3 | Public sender-bound commit and reveal | Agree encoding, timing, gifting, discount-mode fail-closed rules, user recovery, fee ceiling and deadline. |
| 4 | Deterministic ETH fee and narrow governance | Select immutable tiers or a bounded universal base, then decide rates, discount parameters, any fee authority and timelock, treasury recipient and surplus handling. |
| 5 | Initial top-level ownership with later parent-managed child feasibility | Approve initial omission and criteria for revisiting child records or child NFTs. Any permanent exclusion or feature removal needs a separate decision. |
| 6 | Deterministic embedded metadata and independently published resolver manifest | Approve compatibility, rendered identity budgets and client expectations after local measurements. |
| 7 | Separate extension selection and release | Authorize availability and collision research separately, approve any final suffixes only after that work, and approve Git initialization, publication or deployment independently. |

Future changes that materially affect customer functionality or guarantees require a record of customer value, security risks, mitigations, complexity, gas, alternatives, consequences of delaying or removing it, and recommendation. The owner must approve before material removal or weakening. Architecture recommendations do not authorize v0.4.0.

See the [v0.3.2 review](COMPLETION_REPORT_V0.3.2.md), [v0.3.1 pricing and registration report](COMPLETION_REPORT_V0.3.1.md) and [v0.3.0 architecture evidence](COMPLETION_REPORT_V0.3.0.md).

