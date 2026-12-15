# v0.8.4 · Browser wallet discovery

## Using the local build

Run `python -B protocol/scripts/lab_site.py`. Open the lab URL and choose **Connect**. The practice option uses only the four disposable Anvil accounts. **Browser wallets · read only** opens a separate loopback origin without an opener or referrer. Press **Connect** there and select the provider. The same isolated check is available directly via `python -B protocol/scripts/wallet_site.py` without starting a blockchain. Use a test browser profile. Never enter recovery words or sign anything for this check.

The practice guide still connects directly to the selected practice account. The static build remains a simulation. The older local reader's optional injected mode is restricted to the qualified development fixture. Nothing sends a browser wallet address to the practice chain, resolver or cart. A browser connection neither grants practice ownership nor authorizes a purchase.

## Interface and limits

- [Browser picker](../js/browser-wallet.js) listens for [EIP-6963 announcements](https://eips.ethereum.org/EIPS/eip-6963) when opened, requests announcements, and recognizes legacy injection. It deduplicates objects and UUIDs, caps the list at 12, omits logos, inserts bounded plain text and never chooses a brand by flags. Legacy injection can expose only a default wallet. Nonconforming labels may be omitted.
- Only a trusted selection requests account access. The [EIP-1193](https://eips.ethereum.org/EIPS/eip-1193) boundary allows only `eth_requestAccounts`, `eth_accounts` and `eth_chainId`. It checks repeated account and chain observations, shows the first account and decimal chain ID, and rereads on account or network changes. Switch in the extension. No automatic chain change, balance request, contract call, signing, token allowance or send. No stored account.
- A rejection, timeout, disconnect or inconsistent response clears state. Closing the app connection removes listeners and invalidates pending results. A wallet prompt can outlive the page. Only the extension can revoke its own site permissions. An injected extension can impersonate a name or falsify every value. A connection proves neither key control nor chain authenticity.
- The [companion](../protocol/scripts/wallet_site.py) serves the page, approved style and icon assets and two local scripts. It rejects POST requests. The practice URL never imports the browser adapter. Use a clean profile and verify the origin each time. Untrusted software on the machine, browser extensions and reused loopback origins remain trust boundaries.

## Compatibility evidence

| Target | Evidence | Gate |
| --- | --- | --- |
| MetaMask | Generic EIP-6963 and legacy adapter | No installed extension tested |
| Brave Wallet | Generic adapter | Brave browser and built-in provider untested |
| Rabby | Generic adapter | Extension coexistence and permission prompts untested |
| Coinbase Wallet | Generic injected interface only | No SDK, mobile link or smart-wallet assurance |
| Other injected providers | Synthetic Edge picker plus Node lifecycle tests | Requires request, on and removeListener |

Edge used an isolated profile, native mouse events at a mobile viewport and two synthetic announcements. Tested empty state, immediate reopen, denial and subsequent approval, exact method list and disconnect. Node tested switching, stale responses, malformed results, timeout, spoofed labels and listener cleanup. No genuine extension account was requested. Before claiming a brand, record extension and browser versions, OS and profile, locked and unlocked states, rejection, switch and revoke events, multiple providers, origin checks, keyboard and mobile behavior with a consenting tester. Do not collect their address in the test report.

## WalletConnect decision

Defer implementation. The [Ethereum provider package](https://www.npmjs.com/package/%40walletconnect/ethereum-provider?activeTab=dependencies) needs a project ID, chain and namespace choices, session handling and a QR or mobile handoff. The observed 2.26.2 listing has seven direct dependencies. As a separate size reference, the [2.23.6 distribution](https://app.unpkg.com/%40walletconnect/ethereum-provider%402.23.6/files/dist) lists a 13.4 kB ESM entry excluding dependencies and a 1.86 MB UMD artifact. Neither is the measured compressed incremental cost of a proposed build.

A [relay project](https://docs.walletconnect.com/wallets/ios/cloud/relay) introduces an external service, connection and availability policy, quotas, origin restrictions and relay transport. Review the [privacy policy](https://reown.com/privacy-policy) for IP and wallet address processing. Protect pairing URIs, disable optional analytics, expire sessions and test deep-link return and cancellation. Review RPC defaults, transitive licenses, CSP implications and the exact bundled and compressed sizes before approval. Never put signing or transaction methods in a discovery session. No ID, package, relay, CSP exception or account was created.
