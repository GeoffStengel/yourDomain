# YourDomain v0.3.1

YourDomain is an independent naming project for buying non-expiring blockchain domains outright on Ethereum mainnet. The proposed production flow is open to everyone with a one-time ETH registration fee and an optional MOOP holder discount. Customers pay Ethereum gas for transactions such as registration, record updates and transfers. Retaining ownership requires no recurring payments or continued MOOP membership.

## Run the prototype

Run from this folder, then open [the local site](http://127.0.0.1:8000/).

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Search for `future` to see a six-character name's ETH price across the reserved demo extensions. Add a name to the cart and connect the demo wallet. Keep standard pricing or select the optional discount and verify a qualifying demo balance. Review registration and gas separately, then confirm the simulation. In My domains, edit a fictional IPFS or IPNS reference and ETH receiving address, open the ownership and NFT preview, or simulate a transfer. Search also shows locally saved records without a wallet. Reset from Help.

The static site requires a browser with ES module support and uses no runtime packages, accounts, external APIs or environment variables. Use fictional data. State persists in browser storage, including supported v0.1.0 cart and holding data.

Midnight is the default theme. Use the header theme button to switch to Fuchsia. The browser remembers the choice when local storage is available. The header wallet button connects or disconnects the simulated wallet.

## Project status

| Status | Scope |
| --- | --- |
| Implemented | Static site, browser storage, input checks and browser-generated SVG and JSON data URIs |
| Simulated | Availability, pricing, wallet, MOOP, ETH and gas checkout, registration, record resolution and transfers |
| Proposed | Immutable shared mainnet registry, public registrar, append-only catalog, record epochs, on-chain metadata and independent resolution |
| Verified | Browser regressions, isolated pricing and registration vectors, and previously recorded MOOP decimals at a pinned mainnet block. [v0.3.1 completion report](docs/COMPLETION_REPORT_V0.3.1.md) |

Non-expiring ownership concerns the chain record. Browser access depends on compatible resolution software or an HTTPS gateway. Content availability depends on IPFS providers and current IPNS publications.

- [Protocol architecture](docs/PROTOCOL_ARCHITECTURE.md), [contract design](docs/SMART_CONTRACT_DESIGN.md), [reference research](docs/REFERENCE_CONTRACT_ANALYSIS.md) and [decisions](docs/ARCHITECTURE_DECISIONS.md)
- [Visual identity and themes](docs/VISUAL_IDENTITY.md), [UI and UX specification](docs/UI_UX_DESIGN_SPECIFICATION.md) and [pricing comparison](docs/PRICING_MODEL_COMPARISON.md)
- [Security invariants](docs/SECURITY_INVARIANTS.md), [test plan](docs/SECURITY_TESTING_PLAN.md), [historical findings](docs/HISTORICAL_VULNERABILITY_ANALYSIS.md), [threat model](docs/THREAT_MODEL.md) and [risk register](docs/RISK_REGISTER.md)
- [Roadmap](docs/ROADMAP.md), [open questions](docs/OPEN_QUESTIONS.md), [testing](tests/README.md) and [directory tree](docs/DIRECTORY_TREE.md)

