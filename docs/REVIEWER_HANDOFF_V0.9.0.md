# Independent reviewer handoff · v0.9.0

**Review target** — a local prototype containing the qualified v0.5.6 development contracts. The [completion report](COMPLETION_REPORT_V0.9.0.md) separates measured results from pending checks. The [current findings](SECURITY_REVIEW_V0.9.0.md) are an internal starting point. Establish the owner-selected revision independently before trusting files or running tests.

## Source checkpoint

[Public inventory](PUBLIC_SOURCE_V0.9.0.json) records relative paths and Git clean blob IDs for tracked and nonignored untracked files except itself. Compare against the agreed revision including the inventory file. This unsigned consistency check covers content and additions or omissions, not history, permissions, identity or provenance. The [older audit manifest](AUDIT_MANIFEST_V0.8.6.json) describes historical inputs only. A later checkout with changed files should fail this version-specific comparison. Preserve LF for byte-pinned files. Investigate any mismatch before executing local tools.

The [earlier handoff](AUDITOR_HANDOFF_V0.8.6.md) details all three SHA-256 pins, dependencies, inheritance, historical audit scope and economic invariants. Compare [archived results](qualification-v056/results.json), [assertions](qualification-v056/ASSERTIONS.md), [coverage](qualification-v056/COVERAGE.md) and [qualification report](qualification-v056/COMPLETION_REPORT.md). The two combined reset queries timed out. Reduced model results depend on correspondence and composition. No end-to-end proof exists.

## What to inspect

1. Static frontend uses simulated state. The reader uses verified disposable fixture state. The [practice lab](../protocol/scripts/lab_site.py) permits confirmed local operations only. Trace chain, bytecode, identity, quote and receipt validation independently. Check malformed replies, ownership changes, concurrent reveals, recovery and the absence of any NFT-owner payment fallback.
2. [Browser companion](../protocol/scripts/wallet_site.py) isolates the [provider picker](../js/browser-wallet.js) on a different loopback origin. Trace activation, competing providers, delayed events, hidden sessions and request allowlist. Confirm no account reaches the lab. Check the [owner test card](DEVELOPMENT_V0.8.7.md) and [mobile limits](DEVELOPMENT_V0.8.9.md).
3. Inspect [gateway](../protocol/scripts/gateway.py), [worker](../js/content-worker.js), [decoder](../js/unixfs.js) and [resolution UI](../js/lab-resolve.js). Compare independent CAR and signed IPNS vectors. Check graph bounds, path safety, cancellation, conflicting records, durable sequence updates, clock changes, deletion and current ownership at display time.
4. Review [Registrar](../protocol/src/Registrar.sol), [DomainRegistry](../protocol/src/DomainRegistry.sol) and [Records](../protocol/src/Records.sol) plus inherited dependencies. Verify commitment binding and time, prices, optional payer discount, immutable receiver accounting, callback order, epoch changes and public activation. Evaluate the [release gates](PRODUCTION_DECISIONS_V0.9.0.md) separately. No production candidate exists.

## Reproduce in an isolated local copy

Use a private environment without credentials, active wallets or real profiles. Use Python 3.12 with assertions and Node 22.15.0. No package install is needed for the following checks. Review the scripts first. From the root run each command separately and stop on failure.

```text
python -B tests/source-inventory.py
node --test tests/readiness.test.mjs tests/local-wallet.test.mjs tests/resolution.test.mjs tests/registration-pricing.test.mjs
python -B tests/gateway-checks.py
node tests/browser-smoke.mjs
python -B tests/picker-probe.py
```

Use Windows Edge for the browser harness. Optionally set YOURDOMAIN_BROWSER to an approved installed Brave executable for the picker probe in a separate process. The probe creates a blank profile and observes discovery without requesting account access. Gateway tests need exclusive use of loopback port 8080. Do not expose a directory server, use an existing browser profile or connect any remote RPC. The owner-only publication guard test needs private hooks and a pinned scanner and is intentionally unavailable on a public checkout.

### Additional private build prerequisites

Verify [tool pins](../protocol/pins.json) before use. Foundry 1.10.1, solc 0.8.39, Gitleaks 8.30.1 and OpenZeppelin Contracts 5.7.0 are preprovisioned Windows inputs. The 249-file dependency digest is part of the pins. Preserve the ignored local directory for disposable output. In a reviewer environment prepare the ignored protocol/foundry.toml from the [template](../protocol/foundry.template.toml) with only @LOCALAPPDATA@ expanded to the approved forward-slash location. Check the offline Cancun build settings, FFI disabled, no optimizer, no via-IR and no metadata bytecode hash. In protocol run `forge.exe build --offline --force` using the pinned executable. Return to the root.

```text
python -B tests/local-reader.py
python -B tests/lab-integration.py
python -B tests/lab-browser.py
python -B tests/readiness-browser.py
python -B protocol/scripts/rehearsal.py
```

Run sequentially with fresh process environments. Enable YOURDOMAIN_BROWSER_TEST=1 for reader browser coverage. Repeat lab-browser separately with YOURDOMAIN_RELIABILITY=1 and YOURDOMAIN_DISCOVERY_TEST=after, one setting at a time. Allow the registration wait to complete. Readiness needs exclusive use of 8080 and 8081. Its Edge wallet interactions use synthetic providers. The two gateway fixtures and process restart exercise [these expected outcomes](DEVELOPMENT_V0.8.8.md). The rehearsal creates a fresh child on 31337 and permits no production input. No owner wallet is involved.

For a separately commissioned protocol rerun only, use the cached approved test inputs and `forge.exe test --offline --no-match-contract MoopForkTest --fuzz-seed 0x0560 -vv` from protocol. Never run the public fork test or live token retrieval. The archived 80 tests, 8,000 fuzz inputs and 32,768 invariant calls are historical. Some prior comparator and solver runs require additional cached tools and inputs excluded from public source. Report missing prerequisites explicitly. Never substitute live sources for cached data.

## Requested independent output

Provide the reviewed revision, platform and build digests, coverage and omitted cases, severity, affected paths, user impact, local reproduction and proposed remediation. Distinguish trust assumptions, proven defects and untested behavior. Keep personal data, endpoints, credentials, account details and sensitive evidence private. Require independent retesting and repeat review of any eventual production diff.
