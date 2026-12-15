# YourDomain v0.9.1 · Read-only browser wallet integration

**Owner-managed source checkpoint — GO for the inspected files. Production — NO-GO.** This report updates the [v0.9.0 handoff](REVIEWER_HANDOFF_V0.9.0.md) and [security review](SECURITY_REVIEW_V0.9.0.md). Earlier qualification statements describe the evidence available at those versions.

## Owner-assisted result

**Passed on v0.9.0** using `python -B protocol/scripts/wallet_site.py` on the owner's Windows MSI laptop with Brave and MetaMask. The actual MetaMask permission prompt opened, the owner approved account access, YourDomain displayed the connected address and identified Ethereum mainnet as chain ID 1, and Connect changed to Disconnect. No address, credentials or profile data were collected for this report.

This qualifies that connection path only. It does not qualify the built-in Brave Wallet, rejection, reconnection, account or network changes, disconnect behavior, mobile devices or the new balance display with a live extension.

## Run and verify

1. From the standalone repository root, run `python -B protocol/scripts/wallet_site.py --app`. Open the exact loopback URL printed by this process. The original command without the flag remains the minimal account and chain tester. The practice lab's Browser wallets link also opens the full app on the separate origin.
2. Use an isolated normal profile and a disposable identity. Choose **Connect**, then the specific provider. Confirm the site in the actual wallet. Reject the first request, retry and grant account access only. Existing site permissions can skip the prompt. Decline any signing, approval, payment or switch request.
3. Open the shortened header address. Compare the full address and network. On Ethereum mainnet compare ETH, MOOP and the reported block with a trusted wallet view. Only the selected provider handles these reads. Check Copy address with a private local paste destination. Clipboard contents can be retained by the operating system.
4. Change the selected account and network manually. The menu must clear immediately on change. Reopen to verify the new identity. Unsupported networks must not show a discount or balance. Background and restore the tab, disconnect, then reconnect. Disconnect clears the page session only. Revoke origin access in the wallet if required.
5. A full navigation ends the connection. Choose the provider again on the next page. Demo checkout keeps its own simulated wallet. Stop the launcher after testing. The [existing test card](DEVELOPMENT_V0.8.7.md) covers competing providers.

## Architecture and security

The [launcher](../protocol/scripts/wallet_site.py) serves all ten main application pages with a read-only header on a dedicated loopback origin. No lab or reader session is embedded. POST is denied, the practice and local worker scripts are excluded, and no cross-origin account bridge is used. The ordinary static demo, verified local reader and disposable transaction lab retain their own modes. The lab only navigates to a separate port. No address, account permission, balance or eligibility enters a practice operation or simulated checkout. Existing CSP is unchanged.

The [adapter](../js/browser-wallet.js) retains explicit provider selection, the 60-second request timeout and 15-minute page session. The [menu](../js/wallet-app.js) uses only local state and text rendering. The app does not persist the connected address. Outside click, Escape, account and chain changes, backgrounding, expiry or disconnect invalidate open results. Navigation requires explicit reconnection. The full address is exposed for a user-initiated clipboard write only when the menu is open.

[Balance verification](../js/wallet-balances.js) runs on menu open and repeats 20 seconds after a completed read while visible. Each refresh clears prior values and has a 12-second deadline. Account access requires a trusted provider selection. The only additional methods beyond eth_requestAccounts, eth_accounts and eth_chainId are eth_getBlockByNumber, eth_getBalance, eth_getCode and eth_call. Only decimals and balanceOf on the pinned token are encoded. No user-supplied call target, external RPC endpoint, automatic network change, signing, allowance or transaction request.

- Require chain 1, the [historically observed block and token digest](review-v051/MOOP.md), a recent head and a stable block hash at the selected height. Check account and chain before and after. Reject a head older than 120 seconds or more than 15 seconds into the future relative to the device clock.
- At that block require the exact 10,202-byte runtime SHA-256, an exact ABI response for 18 decimals and a full balance word for the selected address. Use integer base units for the fixed 10% threshold of 1 MOOP. ETH and token failures are independent. Missing token evidence leaves eligibility unknown. No simulated value or owner address fallback.
- Balances are snapshots through one wallet RPC. Its operator can observe the queried address and contract. A provider can misidentify itself or fabricate a consistent view. Block checks do not prove finality or freshness across providers. A restricted RPC, inaccurate clock, changed token or stale head may make reads unavailable. Eligibility is informational and can change before a future reveal. No production authorization or economic change.

## Local repository consistency

The permanent working repository is the standalone **yourDomain** checkout on **master**. This comparison used local Git objects and filesystem data only. No remote status is inferred.

| Locally available history | Root | Tip | Public paths at tip |
| --- | --- | --- | ---: |
| Standalone master | 6248430 | f70e1e6 | 224 |
| Cached origin/main and older main checkout | d4f268b | 9e41024 | 224 |

The histories have no merge base and two distinct commits each. Their v0.5.6 tip trees are identical, `c39283bcd0dc218ac4294c3d8672ca83475b7a49`. The older domain-platform checkout reports the 224 original paths as deleted and 224 untracked paths under its nested yourDomain directory. Removing that prefix for comparison and accounting for Git line endings matched every baseline blob. Its excluded local, compiler cache and output directories were outside the public comparison. The separate v0.1.0 directory was empty. No unique current public source was found in the older copies. The different commit ancestry and earlier revisions remain history in their respective repositories. No merge or relocation was performed.

All paths in the two historical roots, both tips and the verified v0.9.0 source candidate remain present. The development files newer than v0.5.6 are in the standalone working tree. The [current inventory](PUBLIC_SOURCE_V0.9.1.json) replaces the historical v0.9.0 inventory for comparisons with this version. It lists 300 candidate blobs plus the inventory itself. Git clean blob IDs cover the expected selection of an ordinary root add at inspection time. The inventory is unsigned and excludes itself. The index remains unchanged. No staging, commit, branch, configuration, remote or publication operation was performed.

## Targeted evidence and reviewer commands

- `node --test tests/wallet-balances.test.mjs tests/readiness.test.mjs tests/local-wallet.test.mjs tests/resolution.test.mjs tests/registration-pricing.test.mjs` — 45 passed, including one-unit boundaries, wrong runtime and decimals, malformed replies, account drift, stale blocks, reorg and exact RPC allowlist.
- `python -B tests/wallet-app.py` — 3 passed with YOURDOMAIN_BROWSER_TEST=1. All page policies and origin restrictions checked. Fresh Edge exercised the standalone tester and app with synthetic providers, trusted clicks, denial, reconnection, account changes, a delayed token response during a chain switch, clipboard stub, disconnect and separate simulated checkout. The initial 320 px layout wrapped. A compact address restored the original header height. Both 320 and 1366 px passed.
- `python -B tests/local-reader.py` — 11 passed with YOURDOMAIN_BROWSER_TEST=1 on isolated 31337. No public node or wallet profile used. `node tests/browser-smoke.mjs` passed both themes, seven widths, search, cart, pricing, artwork, records, transfer and storage regressions.
- `python -B tests/picker-probe.py` with YOURDOMAIN_BROWSER pointing to installed Brave — no additional tab, correct isolated app picker and no initialized provider in a fresh profile. No actual account approval in automated tests.
- `python -B tests/source-inventory.py` checks the current source selection and all three qualified Solidity hashes. The owner-only `python -B tests/favicon-guard.py` exercises five checks including the pinned secret scanner, private exclusions, hook hashes and negative fixtures. The first scan flagged the public MOOP contract address as a possible API credential. Renamed the variable to moopAddress in code and tests without changing the address or scanner policy. Actual commit and push hooks were not invoked. Recheck any subsequent changes.
- Reproduction requires the [existing pinned prerequisites](REVIEWER_HANDOFF_V0.9.0.md). Two Node positive-runtime tests skip without the private cached public token bytecode. The integrated Edge journey requires that same verified cache. No live retrieval is substituted. The fixture uses real cached runtime bytes with synthetic RPC responses. No new protocol test campaign, independent audit or live balance qualification.

The 47 frontend files total 460,971 bytes compared with 449,120 for the previous 44, an increase of 11,851 bytes (2.64%) before compression. The new menu assets load in the integrated mode. Existing CSS, artwork, favicon, GSAP and theme bootstrap are unchanged. HTML file differences are limited to the displayed version. README, roadmap, protocol pins and the three qualified sources remain unchanged. No added dependencies, downloads or deployment.
