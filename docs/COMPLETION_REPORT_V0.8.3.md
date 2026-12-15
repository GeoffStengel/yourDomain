# YourDomain v0.8.3 · Owner review

15 December 2026 · **GO for an owner-managed source checkpoint of the reviewed files. NO-GO for production.**

## Wallet diagnosis

Run `python -B protocol/scripts/lab_site.py` and open its printed loopback URL. Press **Connect** to use Wallet 1 or open **Practice wallets & quick guide**, choose another wallet and press **Connect** there. The lab uses four disposable accounts on 31337. It never opens an extension prompt. The header shows the wallet number, shortened address, chain and MockMoop result after verification.

In Edge, pointer and touch input reached the original button. The local worker and Anvil responded. Switching tabs disconnected the wallet and showed a warning even when no connection had existed. Changing the selector navigated away and required a second action. These behaviors reproduced the apparent loss of connection. No CSP, console or animation failure explained it.

Selection now resets stale results in place. Hiding a tab closes any review. Returning rechecks a previously active practice wallet before showing its data. Manual disconnect, page navigation or an interrupted submission requires explicit reconnection. No automatic resubmission. The ordinary disconnected state stays quiet. Pending commitments prompt the matching wallet to reconnect on reload while the same lab runs. The server exposes only pending wallet indices in the page marker. Shutting down the lab loses recovery state. The static cart remains simulated and the separate local reader stays read-only.

## Measured layout and cost

Edge CSS pixels at the top of the lab home page with the guide collapsed and no wallet connected. Both Midnight and Fuchsia were checked. Hero is the height of `.search-panel`. Card bottom is the lower edge of `#extension-pricing` measured from the viewport top. Values rounded to one decimal.

| Viewport | Hero before → after | Heading font before → after | Card bottom before → after |
| --- | ---: | ---: | ---: |
| 1280×720 | 390.3 → 273.4 | 60.8 → 48.0 | 906.8 → 696.8 |
| 1366×768 | 390.3 → 273.4 | 60.8 → 48.0 | 907.2 → 697.2 |
| 1920×1080 | 390.3 → 299.4 | 60.8 → 51.2 | 907.2 → 734.5 |
| 768×1024 | 383.2 → 296.7 | 57.6 → 49.9 | 970.5 → 821.2 |
| 390×844 | 362.5 → 274.8 | 29.3 → 25.4 | 1208.3 → 1000.6 |
| 320×640 | 349.6 → 265.4 | 24.0 → 21.1 | 1195.3 → 991.1 |

At 1366 the header button narrowed from 210 to 162.7 px. At 390 the restored icon increased its width from 69.2 to 88.4 px. No horizontal overflow. Mobile keeps natural scrolling. The collapsed guide now measures 46 px. Shorter GSAP entrances leave search and wallet controls available immediately. Live results fade without moving vertically.

The same 41 frontend files measured **417,708 → 421,918 bytes** (+4,210, 1.01%) against the saved working tree. The older report recorded 417,127 bytes. The measured baseline includes the 581 bytes already present beyond that figure. Edge reported 214,584 transfer bytes for the default lab visit and 185,259 with reduced motion in the test profile. Local GSAP 3.13.0 accounted for 28,701 and zero respectively. No new dependencies.

Local evidence is excluded from Git under `local/review-v083/`. See `before.json`, `after.json`, and the paired PNGs named `before-<theme>-<width>` and `after-<theme>-<width>` for midnight and fuchsia at 1366, 1920 and 390. Additional pairs show the connected state and tab return.

## Targeted validation

- 25 Node tests passed for wallet lifecycle, pricing and offline resolution.
- Three Edge lab journeys passed. Native pointer, keyboard and emulated touch input exercised both Connect controls, all four identities, tab return, card selection and search. A discounted registration recovered after disconnect and reload, waited the full two minutes, then verified ownership. The reliability run covered keyboard cancellation, reduced motion, offline warnings across tabs and reconnection under throttling.
- Static demo and read-only Edge checks passed for both themes, layout, keyboard focus, pricing, checkout, records, transfer, search and local verification. No unexpected browser errors, CSP failures or external requests were observed. Mobile was emulated. Physical devices, other engines and assistive technology remain unqualified.
- Four targeted Python checks passed for receipt failure and ambiguous submission, stale pricing and wrong identity, worker and asset policies, and endpoint restrictions. Four local guard tests cover the icon and source candidates.
- All three Solidity files matched the v0.5.6 qualification digests. README, ROADMAP, artwork, color variables, GSAP core and the approved favicon were preserved.

## Source checkpoint

YD82-05 arose because the local format allowlist rejected every SVG. The checkout-local guard now accepts only the root `favicon.svg` with SHA-256 `36cba18fc2ffb66dea7df4e3495b56f8c8842998d528fb2b8740694be339fe0f`. It checks actual candidate bytes and the corresponding historical blob. Git's current clean filtering leaves the icon unchanged. The exception lives in this checkout's hook helper and will not travel with source files.

`python -B tests/favicon-guard.py` checks the approved icon, altered bytes, active content, aliases, other SVGs, history fixtures, private paths, oversized and binary inputs, and the current tracked and non-ignored candidate set with the pinned scanner. Recheck after any source or ignore changes. Ordinary `git add .` does not itself run the commit guard. No staging, commit, remote operation, Git configuration change or publication was performed. The source tree includes earlier uncommitted milestones. Serve only the restricted launchers locally. Reconcile older guidance before public hosting and distribute only approved static assets.

## Security follow-up

The [v0.8.2 audit](SECURITY_AUDIT_V0.8.2.md) records the original evidence. This targeted pass carries forward the four corrected findings.

| Finding | Impact | Existing correction retained |
| --- | --- | --- |
| YD82-01 · Medium | A ticket alone could leave displayed price or destination inconsistent with execution. | Match the full single-use review, fee and gas ceiling, recompute the plan and verify transaction and receipt. |
| YD82-02 · Medium | Inconsistent secondary reads could target another token held by the same owner. | Recompute the canonical token ID, require agreement on explicit payment and restrict lab recipients. Never infer payment from ownership. |
| YD82-03 · Low | A stale tab could cancel a newer same-name commitment and waste test gas. | Bind cancellation to wallet, name and confirmed height. |
| YD82-04 · Low | Query strings could omit the worker-specific CSP. | Select policy by parsed path and retain fixed same-origin endpoints. |

### Remaining priorities

1. **Before any production use**, resolve the lab-only chain restriction, specify chain, contracts, token, treasury, ownership and operational controls, obtain independent reviews and separate launch approval. Replace lab signing with user-controlled review. Qualify EIP-1193 events, EIP-6963 discovery and impersonation resistance, mobile handoff, hardware and contract wallets, rejection and network changes, transaction replacement, receipts, finality, reorgs and confidential durable commitment recovery. See [production decisions](PRODUCTION_READINESS_V0.8.2.md).
2. **Before claiming complete retrieval**, expand the current offline SHA-256 check of a single DAG-PB CIDv1 root. Fetch raw blocks or bounded CARs from independent sources, verify every linked CID, traverse UnixFS with path, size, depth and time limits, enforce content handling and render active sites on isolated origins. Plan redundant retention and fallback. See [resolution scope](DEVELOPMENT_V0.8.0.md).
3. **Before trusting mutable names across visits**, expand the narrow Ed25519 IPNS v2 profile. Verify key binding, signatures and expiry against a reliable clock. Persist the highest valid sequence and value per authenticated key across tabs and restarts, reject rollback and conflicting equal sequences, and revalidate against independent sources within TTL and validity bounds. A document-local observation cannot establish global freshness.
4. **Formal evidence remains limited.** Historical reduced checks established four ownership assertions, two getter predicates and one stamp property. Combined payment and content reset queries both timed out. Composition depends on the [harness assumptions](qualification-v056/ASSERTIONS.md). No whole-program or bytecode proof is claimed. No full audit or protocol requalification was repeated.
