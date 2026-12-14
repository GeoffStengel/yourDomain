# YourDomain v0.3.1 completion report

## Delivered

YourDomain now presents search, the reserved extension catalog and experimental prices on a compact homepage. The browser simulation supports standard and optional MOOP-discounted registration, with identical non-expiring holdings and separate gas estimates. The protocol research evaluates one universal deterministic fee by normalized label length. Production pricing and contract implementation remain pending owner approval.

## Visual comparison and captures

The assignment supplied the text diagram as its visual reference. The rendered homepage follows its order from branding and controls through navigation, search, three facts, catalog, pricing, ownership steps and footer. The homepage has one main content column. At 390 CSS px, the name input occupies the first form row, with the extension selector and Search below. At 1440 CSS px the form fits on one row and the catalog uses two columns, with the third reserved extension spanning the final row. Cart remains visible in the header. Checkout uses a compact stacked order on mobile and a two-column layout on desktop. Both themes retain their approved tokens and documented storage behavior. [UI and UX specification](UI_UX_DESIGN_SPECIFICATION.md) · [Visual identity](VISUAL_IDENTITY.md)

Captures are viewport-sized, with no post-processing. Each link points into the local workspace outside the public artifact.

| Screen | Midnight | Fuchsia |
| --- | --- | --- |
| Homepage, mobile | [PNG](../local/v0.3.1-screenshots/midnight-home-390.png) | [PNG](../local/v0.3.1-screenshots/fuchsia-home-390.png) |
| Homepage, desktop | [PNG](../local/v0.3.1-screenshots/midnight-home-1440.png) | [PNG](../local/v0.3.1-screenshots/fuchsia-home-1440.png) |
| Search results, mobile | [PNG](../local/v0.3.1-screenshots/midnight-results-390.png) | [PNG](../local/v0.3.1-screenshots/fuchsia-results-390.png) |
| Discount checkout, mobile | [PNG](../local/v0.3.1-screenshots/midnight-checkout-390.png) | [PNG](../local/v0.3.1-screenshots/fuchsia-checkout-390.png) |
| Discount checkout, desktop | [PNG](../local/v0.3.1-screenshots/midnight-checkout-1440.png) | [PNG](../local/v0.3.1-screenshots/fuchsia-checkout-1440.png) |
| Dashboard, mobile | [PNG](../local/v0.3.1-screenshots/midnight-dashboard-390.png) | [PNG](../local/v0.3.1-screenshots/fuchsia-dashboard-390.png) |
| Dashboard, desktop | [PNG](../local/v0.3.1-screenshots/midnight-dashboard-1440.png) | [PNG](../local/v0.3.1-screenshots/fuchsia-dashboard-1440.png) |
| Ownership and NFT preview, narrow mobile | [PNG](../local/v0.3.1-screenshots/midnight-dashboard-details-320.png) | [PNG](../local/v0.3.1-screenshots/fuchsia-dashboard-details-320.png) |

## Registration and pricing findings

- The standard path never asks for a MOOP balance check and completed during the browser's simulated outage. The experimental discount is 20% with at least one full MOOP. Below-threshold and failed lookups prevented discounted confirmation. Restored eligibility allowed retry, and the checkout kept the exact discounted quote and the chosen mode throughout the failure. The pinned v0.3.0 evidence for 18 decimals remains in the integration document. [MOOP integration](MOOP_INTEGRATION.md)
- Experimental prices range from 0.200 ETH for one or two characters to 0.004 ETH for eight or more. Length comes from the canonical label. A six-character standard registration is 0.010 ETH across all demo suffixes, with a 0.002 ETH discount leaving 0.008 ETH. In that browser case, the separate 0.0012 ETH demo gas produced a 0.0092 ETH total. The rates and accepted length boundaries are test parameters. [Pricing architecture](PRICING_ARCHITECTURE.md)
- Immutable ETH tiers have the fewest moving parts. An adjustable base with immutable ratios could respond to changing ETH affordability but would introduce publicly delayed pricing authority. An external USD oracle would add price-feed and availability dependencies. The comparison models hypothetical $500, $2,500 and $10,000 ETH rates. Its reference recommendation is to evaluate immutable tiers first, with the adjustable base remaining an option for owner review. [Pricing model comparison](PRICING_MODEL_COMPARISON.md)
- The proposed commitment binds the mode, fee ceiling, deadline, name, registrant, intended owner, chain and contract context. The model rejects a changed mode, fee above the cap, or an inexact payment. A failed reveal preserves a still-valid commitment. Successful issuance consumes it atomically in the model. An on-chain failure can still consume gas. Token possession at a moment in time provides no identity assurance and can be temporary. [Registration security](REGISTRATION_SECURITY.md) · [Threat model](THREAT_MODEL.md)

## Actual verification

| Check | Result |
| --- | --- |
| Viewport matrix | Passed both themes at 320, 360, 390, 430, 768, 1024 and 1440 CSS px in headless Microsoft Edge 158.0.4370.33. The matrix exercised all ten routes, including populated checkout and dashboard, and searched results. No overflow, clipping or overlap was reported by the targeted checks. |
| Accessible controls | Passed 44 px target checks, skip link, keyboard theme toggle, visible 3 px focus outline, accessible names, extension descriptions and simulated touch navigation. Text contrast samples were 6.83:1–13.55:1 in Midnight and 5.83:1–13.55:1 in Fuchsia. The search-control boundary measured 4.01:1 in both. |
| Theme behavior | Midnight default, both theme transitions, cross-page and cross-tab persistence, early restoration, invalid preferences and restricted-storage fallback passed. The toggle issued zero resource requests. |
| Search and checkout | Search while disconnected, canonical name validation, extension filter, exact wei pricing, legacy items, duplicate prevention, wallet connect/disconnect, registration without MOOP, eligible discount, low balance, lookup failure, lost eligibility, per-name and order totals, and concurrent checkout passed. |
| Ownership and regressions | Local holdings and availability, record validation and persistence, IPFS/IPNS and ETH records, public lookup, safe transfer text rendering, record invalidation, on-demand SVG/JSON artwork and reset passed. |
| Browser isolation | Zero external requests and zero captured browser errors. The suite served the site under a nested local path. A separate static check validated 150 relative link and asset targets, fragments, and the authorized inline theme bootstrap hash on all ten HTML documents. |
| Local price and commitment model | 10 passed, 0 failed using Node.js 22.15.0. Vectors cover tier minima and maxima, canonical labels, shared extension prices, ratio equivalence, rounding, temporary or moved balances, balance failure and retry, price movement and caps, context and mode, replay, copies, competition, exact payment, and atomic failure. |
| JavaScript syntax | All 15 website and test JS/MJS files passed `node --check`. |

Automated accessibility results cover measured elements and flows in one browser engine. Assistive-technology sessions, other engines, actual mobile devices and full accessibility conformance were outside the measured coverage. The two-tab checkout test used Web Locks. The fallback uses an ordinary browser storage write and provides no cross-tab serialization guarantee. Static hosting compatibility was exercised through relative resources and a nested local path. Public IPFS gateways and GitHub Pages hosting were outside this run. [Test commands](../tests/README.md)

## Artifact and Git

| Measurement | Value |
| --- | ---: |
| v0.3.0 static artifact | 89,383 bytes across 27 files |
| v0.3.1 static artifact | 93,974 bytes across 28 files |
| Change | +4,591 bytes (+5.14%) |
| v0.3.1 CSS | 14,868 bytes across 5 files |
| v0.3.1 HTML | 40,304 bytes across 10 files |
| v0.3.1 JavaScript and catalog | 38,802 bytes across 13 files |
| Runtime dependencies | 0 |

The byte counts are uncompressed sums of `index.html`, `pages/`, `policies/`, `css/`, `js/` and `data/`. The increase covers the expanded checkout, shared pricing logic and UI controls. Docs, tests and the 16 local captures are outside the artifact. Sandbox browser tests used an installed browser and Node's built-in modules. Simulated network fees are fixtures.

Git status was unavailable. `git status --short --branch` returned “not a git repository.” The file inventory is a SHA-256 comparison against the starting workspace. Git initialization, commits, publication and deployment remain subject to approval.

## File inventory

- Created (5) · `docs/COMPLETION_REPORT_V0.3.1.md`, `docs/PRICING_MODEL_COMPARISON.md`, `docs/UI_UX_DESIGN_SPECIFICATION.md`, `js/registration-pricing.js`, `tests/registration-pricing.test.mjs`.
- Modified project files (4) · `CHANGELOG.md`, `README.md`, `SECURITY.md`, `index.html`.
- Modified website and data (23) · `css/components.css`, `css/dashboard.css`, `css/responsive.css`, `css/style.css`, `css/variables.css`, `data/demo-catalog.js`, `index.html`, `js/app.js`, `js/cart.js`, `js/demo-storage.js`, `js/domain-catalog.js`, `js/domain-search.js`, `js/marketplace.js`, `js/wallet-interface.js`, `pages/about.html`, `pages/checkout.html`, `pages/dashboard.html`, `pages/domains.html`, `pages/marketplace.html`, `pages/support.html`, `policies/privacy.html`, `policies/registration-policy.html`, `policies/terms.html`.
- Modified documentation (25) · `docs/ADMINISTRATIVE_PERMISSIONS.md`, `docs/ARCHITECTURE.md`, `docs/ARCHITECTURE_DECISIONS.md`, `docs/BLOCKCHAIN_ARCHITECTURE.md`, `docs/BUSINESS_MODEL.md`, `docs/DIRECTORY_TREE.md`, `docs/MOOP_INTEGRATION.md`, `docs/OPEN_QUESTIONS.md`, `docs/PRICING_ARCHITECTURE.md`, `docs/PROJECT_OVERVIEW.md`, `docs/PROJECT_STRUCTURE.md`, `docs/PROTOCOL_ARCHITECTURE.md`, `docs/REGISTRATION_SECURITY.md`, `docs/RISK_REGISTER.md`, `docs/ROADMAP.md`, `docs/SECURITY_INVARIANTS.md`, `docs/SECURITY_MODEL.md`, `docs/SECURITY_TESTING_PLAN.md`, `docs/SMART_CONTRACT_DESIGN.md`, `docs/TESTING_STRATEGY.md`, `docs/THREAT_MODEL.md`, `docs/VISUAL_IDENTITY.md`, `docs/decisions/ADR-0006-MOOP_MEMBERSHIP.md`, `docs/decisions/ADR-0007-ETH_PAYMENT_MODEL.md`, `docs/research/COMPETITOR_ANALYSIS.md`.
- Modified tests and instructions (2) · `tests/README.md`, `tests/browser-smoke.mjs`.
- Source files removed · 0. Generated captures are listed above.

## Remaining decisions and limits

1. Review the actual interface in both themes and sign off on the design before the next phase.
2. Select production pricing and exact rates, decide permitted label lengths including one and two characters, address permanent allocation and affordability, and approve any bounded base, multisig and delay.
3. Approve the production discount, threshold, governance and gifting policy. Independently reproduce the MOOP evidence and review runtime privileges and bounded call behavior before implementation.
4. Freeze commitment encoding and age limits, the fee cap and quote rules, wallet recovery behavior, shared registry wiring and administrative roles. Evaluate treasury custody, surplus handling, records, normalization and compatibility gates from the prior research.
5. Authorize extension research, scope for local contract implementation and any later publication separately. The only browser suffixes are reserved examples.

The browser stores mock state locally. The test model uses synthetic balances and a test-only commitment digest. It supplies no evidence about EVM gas, reentrancy under live receiver code, governance operations, block inclusion or contract audit status. Production Solidity and live transactions were outside this release. [Open questions](OPEN_QUESTIONS.md) · [Architecture decisions](ARCHITECTURE_DECISIONS.md)

