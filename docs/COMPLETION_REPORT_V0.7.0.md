# YourDomain v0.7.0 · Local wallet and protocol reads

15 December 2026 · Owner review required before blockchain writes

## Local review

From the standalone `yourDomain` root on Windows, run `python -B protocol/scripts/local_site.py`. Open the printed loopback URL in an isolated development browser profile. Stop with Ctrl+C. This uses the existing Python, pinned Anvil and Cast executables, ignored Foundry artifacts under `protocol/out` and the existing `local` directory. There is no installer, download or automatic rebuild.

On Discover or Find a domain, select **Connect** and search for **studio**. The genesis fixture assigns `studio.example` to account 1 without a payment record. `studio.test` is available for 0.04 ETH standard or 0.036 ETH with the test discount. One- and two-character labels are withheld. The wallet, search results and quotes live only in memory. Disconnect, change account or network, hide the document or leave the page to clear them. Reconnect explicitly.

The default connection watches a disposable Anvil account. Use the URL query `?account=1` through `?account=4` to select a fixture. In order, their MockMoop balances are one token, one base unit below, one base unit above, and zero. All have zero ETH. The normal static website stays simulated. The illustrated catalog, cart, checkout, dashboard and record editing remain demo features. Verified results never enter the cart.

Only use `--injected` in a separate test profile with an isolated development provider and disposable Anvil identities. The launcher prints the private loopback RPC port for that session. The application checks chain 31337 and the exact block before requesting accounts. It checks the account allowlist and rechecks network and account around reads. Disconnect is local and does not revoke extension permissions. No extension is needed for default review.

## Security findings and limits

- [Reader and runtime pins](../protocol/scripts/local_reader.py) verify the three [qualified source hashes](qualification-v056/results.json), tools, exact block 100, unforked Cancun node, four runtime hashes, contract bindings, activation, suffixes and discount constants. Genesis supplies the compiled code and fixture storage. No constructor, deployment, mint, registration, state-changing RPC or signing operation ran.
- Registrar, registry, catalog and test treasury use addresses ending in `7001` through `7004` respectively, with zero prefixes. Only the pinned **MockMoop** runtime is accepted at the registrar’s fixed MOOP address. One token is 10¹⁸ base units. The registrar returns both prices, with the disposable payer as caller. An optional balance read error permits only the standard price. A verification failure blocks all results.
- A negative test exposed a false availability risk from an incorrect but ABI-valid token ID. The reader now checks the canonical hash before reading epoch, full name and owner. Payment comes solely from the current payment record. Zero stays unresolved.
- The [loopback server](../protocol/scripts/local_site.py) accepts only a label and fixture index for reads. It checks host, origin and per-run session. A dedicated same-origin worker leaves all ten page CSPs intact. The app has no write path. Local processes and the development provider must be trusted. Anvil itself is a development node with administrative RPCs. Keep its random port private.
- Pending results expire after six seconds. Sessions recheck every five seconds, so silent failures can take a polling interval plus timeout to surface. The fixture is fixed, with mining disabled. This tests reads against real EVM runtimes, without testing deployment, live marketplace activity, production economics or a third-party wallet extension. The protocol remains unaudited.

## Validation and footprint

| Check | Result |
| --- | --- |
| Node provider lifecycle and stale-data tests | 11 passed |
| Existing pricing and registration vectors | 10 passed |
| Python integration suite | 10 passed, including the browser run |
| Edge with an isolated temporary profile | Both themes at seven widths, local reads at 320, 390 and 1440 px |
| Favicon, version and original page CSP | 10 of 10 pages |

Provider events and negative RPC responses use test doubles. The positive availability, ownership, payment, MOOP and price reads ran against the disposable Anvil node. No full protocol requalification was run.

The uncompressed frontend grew from 298,032 bytes across 29 files to 309,240 bytes across 33 files, up 11,208 bytes (3.76%). This counts HTML, CSS, JavaScript, catalog data and the 324-byte favicon. Local-only modules account for 9,653 bytes and load only on the development search pages. The approved styles, artwork and branding are unchanged.

Reproduce the targeted checks in PowerShell from the repository root.

```powershell
node --test tests/local-wallet.test.mjs tests/registration-pricing.test.mjs
$env:YOURDOMAIN_BROWSER_TEST = '1'
python -B tests/local-reader.py
```

No dependencies were added. No GitHub access, staging, commits, pushes or deployment. README and ROADMAP remain unchanged.
