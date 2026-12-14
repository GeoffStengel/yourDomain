# Proposed v0.4.0 local Solidity development plan

**Recommendation: NO-GO for starting development until the owner approves the experiment, budget and open interface decisions.** The current prototype is ready for that review. Approval for local experiments would be separate from production approval. This is a proposed procedure only.

## Baseline and secret protection

The workspace has no Git metadata. Before initialization, have the owner review the intended file set, branch and identity, local backup and ignore policy. The current `.gitignore` covers `.env`, `.env.*` except `.env.example`, `node_modules/`, key and PEM files and `local/`. Both `docs/` and `/docs` exclude the design evidence, including the user-maintained roadmap. Decide explicitly whether this documentation belongs in version control or requires a separate backup. Never force-add the directory wholesale.

1. Review the example environment file for placeholders only. Keep signing keys, mnemonics, RPC credentials, keystores, local wallet state, logs and screenshots outside the intended snapshot. Propose ignores for Foundry output, cache and broadcast directories, local secrets and machine-specific configuration. Review dependency locks and gas snapshots explicitly.
2. After separate permission, initialize only this project with `git init -b main`. Inspect `git status --short --ignored` and `git check-ignore -v` for representative docs, fixtures, environment files and captures. Review a dry-run allowlist before staging.
3. With staging approval, add only reviewed files by explicit path, inspect `git diff --cached --stat` and the complete staged diff locally, run `git diff --cached --check`, and review for embedded secrets, unrelated files and generated artifacts. Use an approved local secret scanner if available. Resolve any findings before committing. Keep sensitive output private.
4. After explicit commit approval, create the reviewed local v0.3.2 baseline and record its hash and clean status. The owner handles GitHub pushes personally. No remote is required for this process.

## Decisions before coding

Agree on the immutable registry and fixed registrar boundary, atomic wiring, catalog IDs, canonical label and token ID vectors, receiver handling, record epoch and metadata bounds. Decide whether to test owner-only ETH resolution as the first variant, how wallets should treat escrow, and how to handle an absent owner. Agree on ownership burn policy, commitment context, age and expiry, gifts, cap and exact-payment behavior, MOOP test fixtures, fee model experiments, mock treasury and negative authorization cases. Production price, discount, authorities, suffix selection and deployment remain separate decisions.

## Candidate tools and space

Use a pinned native Windows Foundry release for Forge tests and Anvil, a compatible reviewed stable Solidity 0.8.x compiler and a pinned OpenZeppelin Contracts 5.x ERC-721 implementation. Check compiler known bugs, pragmas, release provenance, dependency licenses and hashes before pinning. Pin compiler, EVM target, optimizer runs and IR setting together. Avoid automatic version downloads during reproducibility tests. Prefer a small reviewed test harness, with a pinned forge-std only if needed. Retain Node tests as independent arithmetic vectors. [Foundry installation](https://getfoundry.sh/introduction/installation/) · [Solidity distributions](https://docs.soliditylang.org/en/latest/installing-solidity.html) · [OpenZeppelin](https://docs.openzeppelin.com/contracts/5.x/)

| Estimate for owner approval | Download | Local storage |
| --- | ---: | ---: |
| Prebuilt Windows x64 Foundry tools | 124 MB reference archive | Allow 350–650 MB extracted and temporary copies |
| Native solc | About 10–20 MB | 10–25 MB for one version |
| Reviewed contract and test sources | Allow 5–30 MB | 25–150 MB including source and metadata |
| Builds, fuzz corpus, test snapshots and local node state | No chain download planned | Allow 0.5–1.5 GB initially |

Budget roughly 140–175 MB transfer and 1–2.5 GB free working space. GitHub lists [Foundry v1.10.1 Windows archive](https://github.com/foundry-rs/foundry/releases/expanded_assets/v1.10.1) at 124 MB and an [example solc 0.8.30 Windows binary](https://github.com/argotorg/solidity/releases/expanded_assets/v0.8.30) at 9.84 MB. These are sizing references. Recheck exact compatible artifacts and request approval before any installation or large download. Separate tools such as Slither or Echidna, a source build, WSL, Docker and a full Ethereum node are outside this estimate.

## Local procedure after approval

1. Use a dedicated test directory, loopback-only disposable Anvil instance on a distinct local chain ID and deterministic disposable test accounts. Use local fixtures for MOOP, receivers, signers, time and pricing. Disable mainnet connections, forks, live keys and public broadcasting. Keep production chain ID 1 distinct from test configuration.
2. Build the append-only catalog, immutable ERC-721 registry, public commit/reveal registrar with isolated fee ledger, epoch-scoped website resolver and deterministic embedded metadata. Compare constructor wiring with an atomic factory. Deploy to the disposable node, verify both directions of immutable references, role boundaries and bytecode. Confirm the registrar is the sole mint path.
3. Run unit and integration vectors, then randomized sequences with multiple owners, operators, registrants and governance actors. Verify one mint per canonical identity, no expirations or administrative owner changes, exact fee and cap, no MOOP read on the standard path, discount failure without repricing, revenue conservation and transfer invalidation before callbacks. Exercise direct owner resolution with gateways absent.
4. Reproduce defensive regressions from [historical research](HISTORICAL_VULNERABILITY_ANALYSIS.md). Include ENS owner-intent binding, multiplication bounds, prior-authority clearing and callback ordering. Include CNS minter scope, resolver cleanup, event reconstruction, malformed label rejection and irrecoverable receiver cases. Compare direct reads with logs across local snapshots, rollbacks and replays. Preserve minimized failures and seeds.
5. Run `forge test`, `forge test --gas-report`, `forge snapshot`, `forge build --sizes` and `forge inspect <contract> storageLayout` against fixed fixtures. Compare cold and warm reads, first and later mints, every tier, both price models and modes, receiver types, maximum record sizes, repeated transfers and failed reveals. Record slots touched, runtime/initcode bytes and receipts separately from hypothetical ETH cost. Report settings and data with each result. [Gas tracking](https://getfoundry.sh/forge/gas-tracking/overview/) · [Invariant testing](https://getfoundry.sh/forge/invariant-testing)
6. Restart from an empty node, repeat deployments and tests, and provide a reproducible report with all failures and unverified assumptions. Stop for owner review. Live deployment would require additional independent review, remediation, legal decisions, production verification and separate authorization.
