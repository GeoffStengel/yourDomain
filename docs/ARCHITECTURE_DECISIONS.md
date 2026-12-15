# Architecture decisions and owner approvals

## Established requirements

The owner approved [ADR 0011](decisions/ADR-0011-OWNER_QUALIFICATION_DECISIONS.md) and finalized the remaining MOOP rules in [ADR 0012](decisions/ADR-0012-FIXED_MOOP_AND_LOCAL_QUALIFICATION.md). See the [local security qualification](security-v050/COMPLETION_REPORT.md). Ethereum mainnet remains the intended network. The [earlier decisions](decisions/) and [v0.4.0 experiments](stage-d/COMPLETION_REPORT.md) provide context. The Midnight and Fuchsia prototype remains at v0.3.2.

- One permanent hardcoded ETH schedule by normalized label length across every extension. No pricing administrator or oracle. Exact prices remain open.
- Optional fixed 10% MOOP discount with no adjustment or irreversible increase. The threshold is one full MOOP (10^18 units). Standard registration, ownership and resale remain independent of MOOP.
- Permanent ERC-721 ownership for one registration payment plus gas. No annual renewal, administrative ownership or record control, mandatory resale royalties or platform transfer fees. Resale prices are independent. Metadata and artwork stay fully on-chain.
- Prefer native, permissionless resolution. Keep optional HTTPS gateway routing outside the ownership contracts and preserve browser security. No mandatory gateway, host or pinning provider.
- Additional-token promotions are excluded. No token creation, rebate implementation or configurable discount-token authority.

## v0.3.2 proposals for review

The owner-based payment simulation supersedes the earlier editable receiving record for active lookups. Its production status is provisional. Decide how compatible applications should treat escrow, contract recipients, stale results and changed addresses before approving the final interface. Keep ordinary transfers under ERC-721 rules and website state bound to the ownership epoch. The signing-free reader should support independent nodes and interchangeable access services. Gateway suffixes remain outside the immutable contracts. Reservation policy and additional transfer mechanisms remain open. Pricing authority is excluded.

Review the [payment comparison](PAYMENT_RESOLUTION_COMPARISON.md), [transfer security](OWNERSHIP_TRANSFER_SECURITY.md), [dispute research](DOMAIN_DISPUTE_POLICY_RESEARCH.md), [gateway risks](GATEWAY_THREAT_MODEL.md) and [local development plan](LOCAL_DEVELOPMENT_PLAN_V0_4_0.md).

## Verified research facts

MOOP returned 18 decimals at a pinned finalized block from two RPC endpoints. The [discount integration report](MOOP_INTEGRATION.md) records precise evidence and limits. The [reference analysis](REFERENCE_CONTRACT_ANALYSIS.md) records the accessible artifacts, pinned versions and license evidence. Those facts inform the recommendations below.

## Recommendations pending approval

| Priority | Proposal | Decision needed |
| --- | --- | --- |
| 1 | Shared immutable ERC-721 registry, append-only extension catalog and one fixed public registrar | Accept common registry failure scope, then choose immutable binding and benchmark it against integrated records. Approve the separately isolated discount dependency after bytecode and call-budget review. |
| 2 | Bounded normalized ASCII identity and epoch-cleared records | Freeze the canonical domain tag, label rules, reserved-name policy and wallet and content record schemas after cross-language vectors. Decide owner burn and any initial record initialization. |
| 3 | Public sender-bound commit and reveal | Agree encoding, timing, gifting, discount-mode fail-closed rules, user recovery, fee ceiling and deadline. |
| 4 | Final registration parameters and treasury | Set the exact immutable ETH tiers, verify the fixed MOOP read against real bytecode and review treasury recipient and surplus handling. |
| 5 | Initial top-level ownership with later parent-managed child feasibility | Approve initial omission and criteria for revisiting child records or child NFTs. Any permanent exclusion or feature removal needs a separate decision. |
| 6 | Deterministic embedded metadata and independently published resolver manifest | Approve compatibility, rendered identity budgets and client expectations after local measurements. |
| 7 | Separate extension selection and release | Obtain separate authorization for collision research, suffix selection, publication or deployment. |

Future changes that materially affect customer functionality or guarantees require a record of customer value, security risks, mitigations, complexity, gas, alternatives, consequences of delaying or removing it, and recommendation. The owner must approve before material removal or weakening. Authorization stops at local v0.5.0.

See the [v0.3.2 review](COMPLETION_REPORT_V0.3.2.md), [v0.3.1 pricing and registration report](COMPLETION_REPORT_V0.3.1.md) and [v0.3.0 architecture evidence](COMPLETION_REPORT_V0.3.0.md).

