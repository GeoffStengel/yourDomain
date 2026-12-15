# Security

YourDomain v0.9.1 is a local development checkpoint. Start with the [wallet and source review](docs/COMPLETION_REPORT_V0.9.1.md), [independent reviewer handoff](docs/REVIEWER_HANDOFF_V0.9.0.md) and [prior integrated review](docs/SECURITY_REVIEW_V0.9.0.md). Production deployment and real wallet transactions remain unauthorized.

The static site simulates ownership, pricing, records and checkout. The read-only local reader uses a qualified development fixture. The practice lab can submit explicitly confirmed operations on a disposable loopback chain only. The browser wallet uses a separate origin for user-approved account and chain discovery. Opening the integrated menu permits read-only Ethereum mainnet balance checks through the selected provider. Provider results remain untrusted and have no checkout authority. Use new disposable profiles. Never import real funds or keys, approve signatures, expose RPC or serve the repository root.

Treat wallet names and all external content as untrusted. Use only explicit payment records. No owner fallback. Content checks are bounded and inactive. IPNS history can disappear when storage or origin changes. No independent audit or universal compatibility claim.

Document security issues with the affected version, impact and a minimal local description using the project's approved reporting channel when one is established. Keep sensitive data out of public reports. Read the [security model](docs/SECURITY_MODEL.md), [invariants](docs/SECURITY_INVARIANTS.md) and [security testing plan](docs/SECURITY_TESTING_PLAN.md) for production design gates.

