# YourDomain v0.8.2 · Overnight completion report

15 December 2026 · Owner review · **GO for isolated local practice only. NO-GO for production and publication.**

The standalone master working tree retains the approved artwork, color tokens, original stylesheets, favicon, static markup except version labels, README, ROADMAP and all three qualified Solidity hashes. No staging, commit, branch, configuration, remote, deployment or GitHub operation. No production signer, public chain, real asset or paid service was used. The disposable node starts with the pinned contract runtimes already present. No contracts were deployed.

## Review the working application

From the existing standalone checkout on Windows, run `python -B protocol/scripts/lab_site.py`. Open the printed loopback URL in a clean development profile. No extension or seed phrase is needed. Stop with Ctrl+C. This ends the temporary chain and discards all practice activity. Keep the local machine and random RPC port private.

1. Search for **orchard** before connecting. Wallet 1 has exactly one test MOOP. Connect and select the discounted price of 0.018 test ETH for the seven-character name. The standard price is 0.02. Review the first gas estimate and start the request.
2. Wait two minutes. A reload is safe while the same process runs. Reconnect the same test account. Review the final fee and test gas, then register. The request does not reserve the name. Canceling abandons it without refunding spent gas.
3. Open **My domains**, reconnect and inspect the name, owner and NFT metadata. Add or remove a payment address or website record. Transfer only when ready. The new owner controls the name and both previous records are invalidated. Select Wallet 2 in the help disclosure to inspect an incoming transfer.
4. Search for a registered name to resolve its records. The optional offline verifier accepts a supported signed IPNS record and a raw IPFS root block. It neither retrieves nor executes an entire website.

The v0.7.0 launcher `python -B protocol/scripts/local_site.py` remains read-only. The ordinary static site, including its shopping cart, remains simulated. Local purchases use a single-name review from search. No extension can submit transactions through the lab UI. Do not serve the full working directory.

## Milestones

| Stage | Outcome |
| --- | --- |
| [v0.7.1](DEVELOPMENT_V0.7.1.md) | Complete locally. Serialized commit and reveal, independent price and owner checks, explicit gas limits, waiting, expiry, cancellation and browser reconnection. The server remembers one active request per disposable account. |
| [v0.7.2](DEVELOPMENT_V0.7.2.md) | Complete for the four local accounts. Live holdings, metadata, payment and content changes, transfers, previous-owner rejection and record clearing. No external recipient or production signing. |
| [v0.8.0](DEVELOPMENT_V0.8.0.md) | Local resolution and narrow offline verification complete. General IPNS interoperability, persistent freshness, gateway retrieval, multi-block traversal and active site rendering remain open. PinHive remains optional and untouched. |
| [v0.8.1](DEVELOPMENT_V0.8.1.md) | First-visit guidance, wallet selection, pricing and gas explanations, progress and native confirmation dialogs, mobile layout and optional local GSAP. |
| [v0.8.2](DEVELOPMENT_V0.8.2.md) | Local regression, performance and degradation testing complete on Edge. Mobile testing used viewport emulation. Physical devices, other engines and assistive technology remain unqualified. |
| [Production preparation](PRODUCTION_READINESS_V0.8.2.md) | Decision options and release gates documented. No production values, extension names, operational vendors or authorities chosen. |
| [Internal audit](SECURITY_AUDIT_V0.8.2.md) | Completed in local scope. Four integration findings addressed and retested. No new Critical or High issue confirmed under lab assumptions. Release guard and production readiness remain open. |

## Test evidence

**90 named cases passed plus three transaction-lab browser journeys.** These counts exclude repeated executions. The read-only browser test is included once in the 11 Python cases. Fuzz iterations and formal properties are separate evidence.

| Check | Result |
| --- | ---: |
| Node pricing, wallet lifecycle and offline resolution | 25 passed |
| Python read-only suite including browser and worker policy | 11 passed |
| Transaction controller tests | 9 passed |
| Selected offline Foundry tests | 45 passed |
| Edge registration, management and degraded-network journeys | 3 passed |
| Fuzz iterations inside Forge cases | 8,000 |
| Stateful invariant calls inside Forge cases | 32,768 |
| Reduced Solidity CHC assertions | 7 safe in their respective harnesses |

The final browser run used an actual two-minute wait, browser reload and successful registration. Reverts, dropped responses, wrong chain and inconsistent reads use controlled failure injection. The local EVM performed genuine successful registrations and management transactions. The v0.7.0 injected-wallet lifecycle uses synthetic providers. The existing demo passed both themes at seven widths. Browser request checks saw no unexpected external frontend requests. The combined payment and content CHC searches remain timeouts. See [proof boundaries](qualification-v056/ASSERTIONS.md).

### Reproduction

Use PowerShell from the repository root with the existing pinned installations and ignored build artifacts. These tests use disposable local nodes. The browser journeys write local screenshots, and a new full run takes more than two minutes.

```powershell
node --test tests/local-wallet.test.mjs tests/registration-pricing.test.mjs tests/resolution.test.mjs
$env:YOURDOMAIN_BROWSER_TEST = '1'
python -B tests/local-reader.py
python -B tests/lab-integration.py
python -B tests/lab-browser.py
$env:YOURDOMAIN_DASHBOARD_TEST = '1'
python -B tests/lab-browser.py
Remove-Item Env:YOURDOMAIN_DASHBOARD_TEST
$env:YOURDOMAIN_RELIABILITY = '1'
python -B tests/lab-browser.py
Remove-Item Env:YOURDOMAIN_RELIABILITY
Remove-Item Env:YOURDOMAIN_BROWSER_TEST
```

For the selected Solidity run, use pinned Forge 1.10.1 from the existing tool installation with working directory `protocol`. Use new ignored output paths and no RPC URLs. Run `forge test --offline --out ../local/overnight-v082/review-out --cache-path ../local/overnight-v082/review-cache --match-contract '^(RegistrationTest|PropertyTest|StatefulTest|RecordInvariant|GateTest|SenderBoundaryTest|CallbackBoundaryTest|PolicyTest|OpeningTest|OwnershipTest|HardeningTest|RecordBoundaryTest)$'`. The audit used the executable's absolute installed path and JSON output. The pinned source and artifact check was `local.verify()` in `protocol/scripts/local.py`, without invoking its legacy transaction runner.

For the targeted formal check, use the existing offline bridge and redirect its evidence to an unused ignored folder.

```python
import sys
from pathlib import Path
sys.path.insert(0, 'experiments/v056')
import verify
verify.work = Path('local/overnight-v082/formal-review')
verify.work.mkdir(exist_ok=False)
for case in ('ownership', 'reading', 'stamps'):
    result = verify.verify(case, getattr(verify, case)())
    assert all('is safe!' in verdict for verdict in result['checks'].values())
```

## Size and dependency changes

The final frontend totals **417,708 bytes in 41 files** versus 309,240 in 33 at v0.7.0, an increase of 108,468 bytes (35.08%). This includes HTML, JavaScript, CSS, data, favicon and the vendor license. After audit fixes, Edge reported 203,295 encoded body bytes and 211,395 transferred on first lab Discover navigation, or 174,570 and 182,070 respectively in the reduced-motion pass. The baseline is a disk-size measurement, not an earlier transfer capture. Artwork CSS remains 174,691 bytes. Measurements exclude subsequent interaction traffic.

GSAP 3.13.0 is the only added runtime dependency. The browser core is 72,435 bytes, 28,701 transferred with local compression. The license is 4,497 bytes and the initializer 2,712 bytes. No plugin, CDN, runtime remote script or unsafe evaluation. Acquisition stayed under 1 MB including both license reads. [Exact version, license, integrity values and acquisition limitations](DEVELOPMENT_V0.8.1.md).

## Audit outcome and owner decisions

- The initial local guard rejects `favicon.svg` as an unreviewed format. The requested favicon and the existing safeguard both remain intact. Resolve that policy before any owner-managed publication. Secret scanning is not release authorization. Never publish ignored recovery archives or local machine settings.
- Review [all security findings](SECURITY_AUDIT_V0.8.2.md), including local signer trust, one-use reviews, ambiguous submissions, receipt verification, stale cancellations, content integrity and proof limits. Local state is temporary. Losing the server loses the test chain. Production recovery would need a separate design.
- Choose production suffixes, creation and activation rules, one- and two-character policy, final ETH tiers and treasury governance. Preserve the sole fixed MOOP discount, explicit payment resolution, Ethereum mainnet-only destination and permanent ownership. Commission separate production engineering, provider and device testing, content access and recovery design, independent reproducible builds and professional audits. Require separate launch approval after remediation. [Full production checklist](PRODUCTION_READINESS_V0.8.2.md).

Local review evidence lives under the Git-excluded `local/overnight-v082/` directory. Desktop, mobile waiting and mobile dashboard captures are `desktop.png`, `mobile.png` and `dashboard.png`. The same directory contains versioned implementation checkpoints, the selected Forge case summary and reduced CHC evidence. No live server is required to inspect those artifacts.
