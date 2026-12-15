# YourDomain v0.8.6 · Extended development completion report

15 December 2026 · Standalone master working tree · Owner review

**GO for the next owner-managed source checkpoint of the reviewed local development files. NO-GO for production deployment, real transactions or public lab hosting.** No production authority, address, extension or price was selected. The current contracts intentionally reject deployment off chain 31337.

## Owner walkthrough

From the existing standalone checkout run `python -B protocol/scripts/lab_site.py`. Open the printed lab URL and choose **Connect**.

- **Connect practice wallet** uses disposable test ETH on 31337. Search, select a price, review the first step, wait two minutes and confirm again. Reload and reconnect the same practice wallet while the process remains running. Closing the launcher discards the practice chain.
- **Browser wallets · read only** opens an isolated page. Choose **Connect** there and select a provider to request account access. Check the extension prompt. Never sign. No account is shared with the lab. To run only that check use `python -B protocol/scripts/wallet_site.py`. The static demo remains simulated.
- Publish and retain a small supported site separately. Set the root under **My domains**, then search the name and expand **Website**. Verify an offline archive or enable opt-in gateway reads with `python -B protocol/scripts/lab_site.py --gateways --port 18786`. Use only private loopback endpoints you control. A stable trusted port and profile allow browser history to survive restarts. The app shows inert text only.

## Milestone status

| Scope | Outcome | Technical evidence |
| --- | --- | --- |
| 1 · v0.8.4 | **Partial.** Genuine injected-provider code and separate picker implemented. EIP-6963, legacy fallback, consent, errors, changes, disconnect and reconnection tested with synthetic providers. No installed MetaMask, Brave Wallet, Rabby or Coinbase extension qualified. WalletConnect research complete, integration deferred. | [Wallet report](DEVELOPMENT_V0.8.4.md) |
| 2 · v0.8.5 | **Partial.** Full bounded graph integrity and index reconstruction for the supported CARv1 and UnixFS subset. Raw-root check retained. Two optional loopback gateways and offline files. No general site renderer, public gateway, Desktop, Kubo or PinHive qualification. | [Retrieval report](DEVELOPMENT_V0.8.5.md) |
| 3 · v0.8.6 | **Qualified in the supported profile.** Ed25519 IPNS v2, publisher, expiry, sequence, conflict and durable origin-local rollback checks. After a full Edge restart both test gateways supplied sequence 8 after 9 and the verifier rejected it. No guarantee of globally latest data. | [IPNS report](DEVELOPMENT_V0.8.6.md) |
| 4–5 · Product decisions | Research and scenarios complete. Recommend clearing .fusion, .robot and .genome first. Prefer one length ladder across extensions. No name availability searches or activation. | [All 16 candidates and three pricing models](CATALOG_PRICING_V0.8.6.md) |
| 6 · Treasury and deployment | Proposal and local rehearsal complete. Registrar creation including registry and catalog used 6,357,131 gas. Two demo activations brought this to 6,496,271. Readback used the same isolated node. No live script. | [Authority and rehearsal](TREASURY_V0.8.6.md) |
| 7 · Independent audit | Handoff prepared, 110 review inputs hashed. Independent review remains outstanding. Slither and Mythril evaluated without installation. | [Auditor handoff](AUDITOR_HANDOFF_V0.8.6.md) · [SHA-256 inventory](AUDIT_MANIFEST_V0.8.6.json) |
| 8 · Experience | Wallet choices, guidance, error handling, cancellation and content verification integrated into the existing controls. Both themes retained. Mobile testing was emulated. | [Browser cases](../tests/readiness-browser.mjs) |
| 9 · Integrated review | Internal pass complete. Addressed the picker reopen race, conflict persistence, stale content checks and isolated-node startup retries. No Solidity changes. | [Security review and remaining risks](SECURITY_REVIEW_V0.8.6.md) |

## Test evidence

**60 named checks passed** including the read-only browser test once. Additional browser journeys and constructor rehearsal are recorded separately.

| Group | Result |
| --- | ---: |
| Node pricing, local and browser wallets, resolution, CAR and IPNS | 33 passed |
| Python local reader, including demo and read-only browser regression | 11 passed |
| Python practice controller, registration, transfer and payment | 9 passed |
| Gateway transport, rejection and timeout | 3 passed |
| Publication and favicon guard | 4 passed |

Additional Edge journeys passed for practice registration including the real wait and reload, degraded networking and reduced motion, both-theme layout and all practice accounts, the synthetic extension picker, and the registry-to-IPNS-to-CAR path including cancellation and browser restart. Two controlled gateway fixtures served a four-block archive with a markup-like index. The browser verified the graph and inserted text with no active child elements. No unexpected page requests, browser errors or CSP violations were recorded in passing journeys.

The constructor rehearsal rechecked pinned dependencies, source and bytecode templates, immutable wiring, timing, fee constants and empty treasury accounting. Historical qualifications remain separate. The earlier 80 protocol tests, 8,000 fuzz inputs, 32,768 invariant calls and conditional formal results were not rerun. Two combined record reset solver timeouts remain unresolved.

### Targeted reproduction

Run in the owner checkout using the existing pinned environment and assertions enabled. The two gateway test scripts need free local ports 8080 and 8081. They own their fixture listeners and must run separately. The browser harness needs the existing Edge installation.

```powershell
node --test tests/local-wallet.test.mjs tests/registration-pricing.test.mjs tests/resolution.test.mjs tests/readiness.test.mjs
$env:YOURDOMAIN_BROWSER_TEST='1'
python -B tests/local-reader.py
python -B tests/lab-integration.py
python -B tests/gateway-checks.py
python -B tests/readiness-browser.py
python -B tests/lab-browser.py
$env:YOURDOMAIN_RELIABILITY='1'
python -B tests/lab-browser.py
$env:YOURDOMAIN_DISCOVERY_TEST='after'
python -B tests/lab-browser.py
python -B protocol/scripts/rehearsal.py
python -B tests/favicon-guard.py
```

## Frontend and preservation

Same public asset scope including GSAP license, 41 → 44 files. **421,918 → 444,383 bytes** (+22,465, 5.32%). Browser-wallet code loads separately. The archive module and retrieval worker load on demand. The lab transfer sample was 217,498 bytes normally and 188,173 with reduced motion, versus 214,584 and 185,259 previously. Transfer is profile- and compression-dependent. GSAP contributed 28,701 and zero bytes respectively. No new package, plugin, paid service or large download.

| Viewport | Hero height | Bottom of featured cards |
| --- | ---: | ---: |
| 1280×720 | 273.4 px | 696.8 px |
| 1366×768 | 273.4 px | 697.2 px |
| 1920×1080 | 299.4 px | 734.5 px |
| 390×844 | 274.8 px | 1000.6 px |

Measurements match v0.8.3. No horizontal overflow at the tested widths. The ten existing HTML pages differ only in the version label. Core styles, artwork, favicon, animations, CSP, README, ROADMAP and qualified Solidity digests were preserved. Ignored recovery archives and current browser measurements are under `local/review-v086/`.

## Decisions and launch gates

1. Clear namespace conflicts and trademark concerns before approving any suffix. Compare entry, balanced and premium 8+ rates of .002, .005 and .010 ETH. At the proposed balanced rate the optional MOOP fee is .0045 ETH, excluding gas. One- and two-character labels stay reserved. Ownership remains permanent with no renewal fee. No rates changed.
2. Choose the exact target chain, receiver governance, independent signers and recovery plan, token evidence, catalog policy, audit budget and maintenance reserves. Prefer a threshold receiver at an immutable address, separated from deployment and future catalog decisions. No administrator should gain seizure or record-writing powers.
3. Authorize a distinct production candidate before modifying chain restrictions, demo catalog, branding, token configuration or compiled economics. Require full requalification, independent builds, professional review and independent final-state checks. No production deployment is authorized.
4. Verify real extension prompts and device support with consent. Review mobile infrastructure and privacy, transaction recovery, finality and reorg handling before considering signing. Expand content interoperability, cross-device history, malicious-file tests and origin-isolated viewing before claiming complete web support.
5. The local publication guard checks the exact approved icon, private exclusions, historical fixtures and current source candidates with the pinned scanner. The index remained unchanged. Repeat after changes. Source checkpoint approval does not imply permission to host the repository or lab. GitHub access, staging, commits, pushes, branch and configuration changes remain with the owner.

**Stopped for owner review.**
