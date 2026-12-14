# Administrative permissions

Business governance concerns future issuance and fees. It has no role in the relationship between the ownership registry and its ERC-721 holders.

| Role | Recommended authority | Bounds |
| --- | --- | --- |
| Public registrant | Commit and reveal for a unique name | Exact mode-specific fee, fee cap, name rules, correct sender and valid commitment apply to everyone. Current MOOP eligibility applies only to discounted reveal. |
| Fixed registrar contract | Call the registry's mint entry point | Its address and code are fixed. It can mint only via a successful public reveal. No alternate administrator mint route. |
| Extension proposer/executor | Schedule and execute catalog additions | Append only, unique validated suffix and monotonic ID. No expiry, reassignment, rename or removal. |
| Pricing proposer/executor | If Option B is approved, schedule updates to one universal base | Immutable bounds and activation delay with public events. Option A has no pricing role. Neither option gives roles per-name or per-extension discretion. |
| Treasury | Withdraw accrued registration revenue to a designated receiver | Pull withdrawal, accounted revenue only. No value movement during mint to the treasury. |
| Token owner | Manage active records, approve transfers and transfer ownership | Authorization is anchored to the current ERC-721 owner and epoch. |
| ERC-721 approved operator | Exercise standard transfer rights | Record edits require the owner. Transfer changes the epoch before callbacks. |

## Governance options

Recommend a multisig-controlled proposal role for extension additions, with visible scheduling and a meaningful timelock. If Option B is selected, evaluate separate narrowly scoped governance for the universal base. [Pricing comparison](PRICING_MODEL_COMPARISON.md) Test a 3-of-5 signer model and a 48-hour delay as starting points, subject to approval. Verify threshold, role admin, cancellation and executor rules, initialization order, and loss or compromise procedures. Public execution after a valid delay can reduce dependence on a single operator. Avoid default-admin escape routes and self-granting. A role handoff should be two-step, logged and delayed where appropriate. Prefer a fixed treasury recipient with signer rotation at the wallet layer. Consider receiver rotation only if the owner accepts a delayed, disclosed recovery model.

Do not give the administrator an ownership pause, upgrade control, burn or seizure, forced transfer, record authority, relabeling, renewal fee, hidden mint or fake legacy import path. Consider declining even an issuance pause unless its purpose and bounded lifetime are approved. Restrict future code releases to separate deployments with independent verification and voluntary adoption.

## Compromise and loss scenarios

| Scenario | Consequence in the proposed design |
| --- | --- |
| Extension signers compromised | Can schedule confusing names or exhaust policy attention. Cannot rewrite existing catalog entries or tokens. Delay and monitoring permit review and cancellation under approved governance rules. |
| Option B pricing signers compromised | Can manipulate allowed future fees and deter registrations. Published bounds, quote caps and timing constrain users' exposure. Existing ownership and resolution are independent. |
| Treasury wallet compromised or receiver reverts | Accounted revenue may be lost or withdrawals delayed. Customer ownership and reveal remain independent of receiver execution. |
| Business signers lost | Future administration can stall. Existing domain holders retain direct contract access. |
| Customer key or ERC-721 operator compromised | Transfers within that authority may be irreversible. Recommend reviewed wallet recovery and clear approval controls. Administrative recovery is outside the proposed power set. |
| Registrar or registry defect | A registrar failure can halt future issuance. A defect in shared ownership logic could affect many extensions and be difficult to repair. Independent audits and invariants are release gates. |

Review authority at the call graph, bytecode and deployed state levels. A multisig or timelock reduces risk around granted powers. Critical ownership guarantees require those powers to be absent from the protocol.

