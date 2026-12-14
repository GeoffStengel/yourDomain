# YourDomain v0.3.2 completion report

14 December 2026 · Local prototype and architecture review

**NO-GO for starting v0.4.0 pending owner decisions and approval.** The prototype and technical proposals are ready for review. The main decision is whether automatic resolution to the NFT owner remains appropriate while a domain is held by escrow or another contract. The [local development plan](LOCAL_DEVELOPMENT_PLAN_V0_4_0.md) covers the Git baseline, compiler and dependency review, budget, isolated deployment procedure, security regressions and gas measurements.

## What changed

Search now sits directly on the page background. The heading retains the active accent. Reserved extensions use accent names, quieter borders, chevrons and a selection checkmark. The catalog uses a single mobile column and two columns on wider screens. A separate group of illustrated benefit cards follows the expandable pricing schedule. It describes required wallet and gateway compatibility. A narrow-screen review exposed a wrapped Cart link at 320 px. Reduced navigation padding and a one-row assertion address that case. [Design specification](UI_UX_DESIGN_SPECIFICATION.md)

My domains now shows the current simulated NFT owner, resolved ETH address, copy action, website, ownership status and expandable NFT preview. Existing receiving-address data stays editable for comparison. Updating it or the website cannot redirect payment resolution. Transferring to a fictional recipient updates the owner address, clears the seller's records and removes editing authority. A transfer uses a prefilled, editable fictional address. The demo rejects the zero address and a transfer to its own current address to keep the ownership-change scenario explicit. Proposed production self-transfer semantics remain subject to separate ERC-721 testing. Legacy holdings without a known owner remain unresolved. These values are local fixtures and must never be funded.

## Screenshots

The 20 viewport captures are in `local/v0.3.2-screenshots/` outside the public website. The mobile schedule and artwork views are scrolled to show the expanded sections.

| Screen and width | Default | Alternative |
| --- | --- | --- |
| Homepage · 390 px | [Midnight](../local/v0.3.2-screenshots/midnight-home-390.png) | [Fuchsia](../local/v0.3.2-screenshots/fuchsia-home-390.png) |
| Homepage · 1440 px | [Midnight](../local/v0.3.2-screenshots/midnight-home-1440.png) | [Fuchsia](../local/v0.3.2-screenshots/fuchsia-home-1440.png) |
| Expanded schedule and benefits · 390 px | [Midnight](../local/v0.3.2-screenshots/midnight-pricing-benefits-390.png) | [Fuchsia](../local/v0.3.2-screenshots/fuchsia-pricing-benefits-390.png) |
| Search results · 390 px | [Midnight](../local/v0.3.2-screenshots/midnight-results-390.png) | [Fuchsia](../local/v0.3.2-screenshots/fuchsia-results-390.png) |
| Discount checkout · 390 px | [Midnight](../local/v0.3.2-screenshots/midnight-checkout-390.png) | [Fuchsia](../local/v0.3.2-screenshots/fuchsia-checkout-390.png) |
| Discount checkout · 1440 px | [Midnight](../local/v0.3.2-screenshots/midnight-checkout-1440.png) | [Fuchsia](../local/v0.3.2-screenshots/fuchsia-checkout-1440.png) |
| Management · 390 px | [Midnight](../local/v0.3.2-screenshots/midnight-dashboard-390.png) | [Fuchsia](../local/v0.3.2-screenshots/fuchsia-dashboard-390.png) |
| Management · 1440 px | [Midnight](../local/v0.3.2-screenshots/midnight-dashboard-1440.png) | [Fuchsia](../local/v0.3.2-screenshots/fuchsia-dashboard-1440.png) |
| NFT details · 320 px | [Midnight](../local/v0.3.2-screenshots/midnight-dashboard-details-320.png) | [Fuchsia](../local/v0.3.2-screenshots/fuchsia-dashboard-details-320.png) |
| After transfer · 390 px | [Midnight](../local/v0.3.2-screenshots/midnight-transferred-390.png) | [Fuchsia](../local/v0.3.2-screenshots/fuchsia-transferred-390.png) |

## Architecture findings

- **Payment routing.** Option A is the preferred candidate for local testing. A verified owner read eliminates a separate mutable payment slot and setter. Option B permits an alternative destination but introduces override authority and transfer cleanup. Option C requires explicit setup and can avoid an automatic custody destination at the cost of an unset state. The sender needs the actual address, chain and registry, a fresh read before authorization, reconfirmation after change and a stop on inconsistent state. The proposed service collects no fee on ordinary resolved payments. [Comparison](PAYMENT_RESOLUTION_COMPARISON.md) · [Payment resolution](PAYMENT_RESOLUTION.md)
- **Custody and theft.** A marketplace approval and an escrow transfer have different consequences. Escrow actually holding the NFT becomes the resolved address. ETH may revert or become inaccessible. ERC-20 balances and NFTs may lack a withdrawal route. Multisig execution delays can outlive a lookup. Review recipient capabilities independently. Prefer standard ERC-721 behavior, explicit operator scope and optional wallet-level protection. New transfer mechanisms and platform recovery remain outside the proposal. [Ownership review](OWNERSHIP_TRANSFER_SECURITY.md)
- **Disputes.** Permanent allocations amplify brand impersonation, scarcity and bulk registration risks. The policy review compares ENS governance, Unstoppable brand and abuse processes and the contractual DNS dispute model. It favors transparent rules, voluntary resolution and appealable service moderation. Before launch, obtain legal advice on trademarks, jurisdiction, notices, privacy, valid orders and conflicting obligations. [Policy research](DOMAIN_DISPUTE_POLICY_RESEARCH.md)
- **Reference findings.** The four requested repositories were accessible and pinned. eth.limo documents wildcard routing, ENS content hashes, DNSLink over HTTPS and deeper certificate handling. The local configuration provides specific security headers and cache and request controls. Unstoppable supports configured address records, direct reads, libraries and an API-driven extension. UNS describes a registry system. A generic public `.uns` gateway and the current operation of historical DoH endpoints could not be established. [Pinned sources and license notes](GATEWAY_REFERENCE_ANALYSIS.md)
- **Independent access.** Use a public, signing-free library against a verified registry and configurable RPC, including an independent node. Optional local or public gateways handle only website access. Separate active content by site and ownership epoch, validate IPNS and CID-linked data, and bound retrieval, redirects, cache and bandwidth. Under the documented pilot assumptions 300 GB/month delivered costs an illustrative $124/month including assumed fixed costs. One-time domain fees provide no guarantee of sustained funding. [Gateway design and budget](GATEWAY_ARCHITECTURE.md) · [Gateway threat model](GATEWAY_THREAT_MODEL.md)
- **Pricing.** The local schedule and one-tier 20% discount for at least 1 MOOP stay experimental. Fixed ETH tiers minimize authority but expose both customers and the business to a large fiat range. At hypothetical ETH rates of $100 and $50,000, the 0.004 ETH tier ranges from $0.40 to $200 before gas. An adjustable base could respond under hard bounds and delay. An oracle remains comparison-only. Preserve explicit modes, exact amounts and commitment ceilings. [Pricing review](PRICING_MODEL_COMPARISON.md)

## Verification results

| Check | Actual outcome |
| --- | --- |
| Responsive browser suite | Passed Midnight and Fuchsia at 320, 360, 390, 430, 768, 1024 and 1440 CSS px in headless Edge 158.0.4370.61. All ten routes exercised. Selected controls, text and groups passed target size, horizontal overflow, clipping and overlap checks. The expanded schedule also passed at each width. |
| Accessibility and themes | Passed 44 px touch targets, skip navigation, 3 px focus outline, accessible names and extension descriptions, Space activation, touch navigation, early theme restoration, page/tab persistence, invalid preference and restricted storage. Sampled text ranged from 6.83:1 to 16.33:1 in Midnight and 5.83:1 to 16.33:1 in Fuchsia. Resolved addresses measured 8.71:1 and 6.03:1. Input border contrast was 4.83:1. |
| Resolution and transfers | An unregistered name yielded no address. Missing, malformed and zero owners stayed unresolved. Clipboard success and denial used browser mocks. Website and comparison edits left resolution intact. Unconfirmed, zero-address and same-owner transfers did not complete. A confirmed transfer changed the owner and address in local search and the dashboard across tabs and reload, removed records and disabled management. Restricted storage exposed no destination. |
| Functional and security regressions | Standard registration succeeded during simulated MOOP failure. Discount selection, inadequate balance, unavailable lookup, eligibility loss and retry, separate gas and totals passed. Concurrent checkout, legacy holdings and cart, IPFS and IPNS edits, dot-segment rejection, inert recipient rendering, SVG/JSON checks and reset passed. Zero recorded external requests and browser errors. |
| Pricing and commitments | 10 of 10 Node tests passed. Covered length boundaries, ratio equivalence, integer rounding, price changes, cap, explicit mode, exact ETH, time bounds, copied and replayed commitments, competing registrations, failures and retry. |
| Static checks | 15 JS/MJS files passed syntax checks under Node 22.15.0. Validated 150 relative links and resource targets, fragment IDs, version labels and CSP bootstrap hashes in ten HTML files. Verified SHA-256 preservation of both README files and the roadmap. |

Reproduce with `node --test tests/registration-pricing.test.mjs` and `node tests/browser-smoke.mjs`. Set `YOURDOMAIN_SCREENSHOTS` to a local directory for captures. The browser suite uses temporary local servers, a nested hosting path and an isolated browser profile.

## Website footprint

| Measurement | Count | Bytes |
| --- | ---: | ---: |
| Previous v0.3.1 | 28 | 93,974 |
| HTML | 10 | 41,513 |
| CSS | 5 | 15,543 |
| JavaScript including catalog | 13 | 41,470 |
| Current v0.3.2 | 28 | 98,526 |

Uncompressed growth is 4,552 bytes (4.84%). The website is 3,874 bytes below 100 KiB. Runtime dependencies remain **zero**. Measurements include `index.html` and files in `pages/`, `policies/`, `css/`, `js/` and `data/`. Documentation, tests and screenshots are excluded.

## File inventory and Git

- Created documentation · `docs/PAYMENT_RESOLUTION.md`, `docs/PAYMENT_RESOLUTION_COMPARISON.md`, `docs/OWNERSHIP_TRANSFER_SECURITY.md`, `docs/DOMAIN_DISPUTE_POLICY_RESEARCH.md`, `docs/GATEWAY_REFERENCE_ANALYSIS.md`, `docs/GATEWAY_ARCHITECTURE.md`, `docs/GATEWAY_THREAT_MODEL.md`, `docs/LOCAL_DEVELOPMENT_PLAN_V0_4_0.md`, `docs/COMPLETION_REPORT_V0.3.2.md`.
- Updated documentation · `docs/ARCHITECTURE_DECISIONS.md`, `docs/DIRECTORY_TREE.md`, `docs/DOMAIN_OWNERSHIP_MODEL.md`, `docs/DOMAIN_RESOLUTION.md`, `docs/PRICING_MODEL_COMPARISON.md`, `docs/PROTOCOL_ARCHITECTURE.md`, `docs/SECURITY_INVARIANTS.md`, `docs/SECURITY_TESTING_PLAN.md`, `docs/SMART_CONTRACT_DESIGN.md`, `docs/UI_UX_DESIGN_SPECIFICATION.md`, `docs/VISUAL_IDENTITY.md`.
- Updated public files · `index.html`, `pages/about.html`, `pages/checkout.html`, `pages/dashboard.html`, `pages/domains.html`, `pages/marketplace.html`, `pages/support.html`, `policies/privacy.html`, `policies/registration-policy.html`, `policies/terms.html`, `css/components.css`, `css/dashboard.css`, `css/responsive.css`, `js/domain-management.js`, `js/domain-records.js`, `js/domain-search.js`.
- Other updates · `CHANGELOG.md`, `tests/browser-smoke.mjs`.
- Generated 20 local PNG files listed above. No source files were removed.

No Git metadata exists. `git status --short --branch` reported that this directory is outside a repository. The inventory follows the edits made in this release. The ignore rules currently exclude all documentation. Review that choice and secret handling before any owner-approved baseline. Git was left uninitialized. The owner retains responsibility for GitHub pushes.

## Limits and decisions

The suite covers one browser engine with emulated viewports, sampled accessibility and a simulated clipboard. Physical devices, screen readers, other browser engines, live IPFS or GitHub Pages hosting, real recipient capabilities, mainnet RPC, DNS, TLS and gateway behavior were outside testing. The stored demo values are editable. Concurrency checks used Web Locks where supported. No EVM or Solidity test, audit, on-chain gas measurement, legal determination, tool installation or infrastructure purchase occurred. Extension availability, production gateway naming, transactions, deployment and publication were outside the assignment.

Before authorizing local development, decide the owner/custody and freshness policy, identity and length vectors, registry wiring, epoch and receiver semantics, commitment and pricing experiment boundaries, discount fixtures and administrative exclusions. Approve the toolchain and resource envelope separately. The preliminary estimate is 140–175 MB download and 1–2.5 GB working space. Public hosting, production prices, final extension selection and legal approval remain later decisions. [Decision register](ARCHITECTURE_DECISIONS.md) · [Development plan](LOCAL_DEVELOPMENT_PLAN_V0_4_0.md)
