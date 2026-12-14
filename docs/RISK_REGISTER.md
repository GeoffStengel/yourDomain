# Risk register

All production risks remain open. Priorities reflect design impact, not measured probability.

| Risk | Priority | Mitigation and validation owner |
| --- | --- | --- |
| Irreversible ownership bug or hidden privileged path | Critical | Contracts and independent reviewers prove authorization, mint uniqueness and forbidden admin actions. |
| Wallet loss, theft or approvals abuse | High | Wallet UX and design review recovery options, verify approval scope and confirm transfers. |
| Registration front-running or unworkable commit timing | High | Contracts exercise concurrent reveals, reorgs and expiry on a local EVM. |
| Misrouted ETH due to stale records or resolver spoofing | High | Resolver validates manifest, block freshness and transfer clearing end to end. |
| MOOP behavior or privilege changes | High | Precision was verified at a pinned block. Independently review code, authority and bounded call behavior. Standard issuance and existing owner paths remain separate from discounted reveal. |
| Unaffordable gas or unexpected fee volatility | High | Contracts and product benchmark realistic calldata, gas scenarios, quote behavior and fee disclosures. |
| Permanent underpricing of scarce names | High | Review allocations, label rules, ETH-price and uptake scenarios before freezing fees. Adjustable pricing could affect only future registrations if approved. |
| Namespace collision or confusing spelling | High | Protocol defines canonical rules and collision policy. Extension selection and review require separate authorization. |
| Inaccessible websites or tracking at gateways | High | Resolution team validates alternate origins, independent access and IPNS renewal. |
| Immutable metadata incompatible with widely used clients | Medium | Metadata team measures return size and tests rendering before freeze. |
| Funding or operational failure | High | Product stress-tests cash flow. Protocol team performs a company-offline exercise using published interfaces and independent nodes. |

