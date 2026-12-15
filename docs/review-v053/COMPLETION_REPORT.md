# YourDomain v0.5.3 · Security foundation and independent design review

14 December 2026 · Local research and qualification only · **Awaiting owner review**

## START 1 · Executive decision

**Recommend selecting A+ as the design baseline, subject to owner approval. Keep integration and deployment on hold.** One immutable ERC-721 registry with two owner-written records fits the intended flat namespace. Each field keeps its own stamp against a single ownership generation. This limits the effect of an edit to its intended field. The tradeoff is one shared storage and failure boundary. If physical isolation of record storage is a hard requirement, choose B instead. The unchanged reference A still lacks a separate payee and strict content validation.

Keep the verified OpenZeppelin 5.7.0 pin for the lab. Evaluate its standard reentrancy guard and typed IERC20 encoding before freezing any candidate. **Recommend no administrative pause.** Prefer fixed public openings if inventory is knowable, otherwise evaluate quorum-controlled append-only admission. Withhold one- and two-character labels pending explicit policy. These are recommendations, with no changes to authority or product code.

**Most actionable result.** A new test demonstrated that a receiver can forward a freshly minted domain before the registrar emits Registered. The sale recipient can therefore differ from the final owner. Future readers must use canonical ownership state and ordered Transfer events. The existing `resolve` method also returns an owner. It must never supply a default payment destination.

| Fresh evidence | Outcome |
|---|---|
| Dependency and build integrity | 249 installed files matched the cached npm archive. 16 OpenZeppelin files in the registry source graph. Six of six A+ creation/runtime template hashes matched v0.5.2. |
| Offline Forge | Five focused tests passed, none failed or skipped. Includes 366 price quotes, cross-domain approval scope, interface IDs, Base64 padding and callback log ordering. |
| Forge lint | 21 warnings reviewed across nine categories. Event ordering has a demonstrated client consequence. |
| Finite record model | 1,884 reachable states, 102,684 transition attempts, six of six deliberately incorrect variants detected. This is a bounded abstraction. |
| Solidity SMTChecker | Two conditions exported, neither solved. No usable Horn solver. No Solidity proof. |
| Assurance | Developer qualification only. No professional audit, independent reproduction on a second machine, production deployment or security certification. |

### Review documents

- [2–4 · Exact package provenance, per-file hashes, inheritance, custom code, advisories and audit limits](DEPENDENCIES.md)
- [5–8 · Assessment of all ten Grok conclusions, four comparators, emergency stop, admission, short names and content verification](DESIGN.md)
- [9–10 · Tool availability, cost plan, commands, lint triage and evidence for all 13 properties](QUALIFICATION.md)
- Sections 11–14 below cover residual risks, priorities and decisions.

## END 1

## START 11 · Remaining vulnerabilities and uncertainties

Priorities indicate consequences and review urgency. They are not exploit severity ratings.

| Priority | Established observation or open assumption | Required disposition |
|---|---|---|
| Release blocker | Only a chain-31337 lab pair exists. A standalone registry binds its deployer. A code-length check cannot distinguish the genuine registrar. | Freeze canonical constructor wiring, chain 1, code hashes, exact addresses and immutable inputs. Independently reproduce and verify each binding. |
| Release blocker | Catalog admission and short-name policy are missing from the production specification. A suffix enters embedded art and JSON. | Constrain both directions of the name mapping, grammar, activation and rendering. No admin mint bypass. Requalify the chosen policy. |
| Release blocker | A+ shares storage. Defective immutable code could affect all extensions. No rescue, renewal reset or forced migration is intended. | Minimize internal write paths, retain rollback and callback regressions, review every inherited bypass and require independent review of the exact final code. |
| Reader blocker | Ownership and payment differ. An old index, callback receipt or stale IPNS record can misdirect a consumer. | Separate APIs, reject missing payees, check the current generation at a consistent block and verify signed records and DAG data before rendering. |
| Economic decision | Permanent ETH tiers cannot track purchasing power. A momentary balance of one MOOP can qualify repeatedly. A bad or expensive token response can deny the discount. | Approve exact integer tiers and snapshot semantics. Preserve an independent standard commitment path. No staking, oracle, second discount token or adjustable rate. |
| Persistent user risk | An ERC-721 operator can transfer to itself and then write as owner. Lost keys, a bad recipient or control changes inside a smart account can defeat user expectations. | Explain the breadth of account-wide grants across extensions. Invalidate on NFT transfers, including self-transfer. Never promise recovery or detection of off-chain control changes. |
| Operations | Transaction ordering, reveal expiry, censorship, unavailable content, treasury refusal and indefinite stale storage remain possible. | Specify fresh-secret retries, fee disclosure, independent resolution, monitoring and treasury loss handling. No mandatory service or operator for existing ownership. |
| Assurance gap | Exact upstream audit applicability is incomplete. Independent professional audit of YourDomain is currently unaffordable. Tool and model coverage is limited. | Keep this visible as residual risk. Seek independent funded or pro bono review, disclose gaps and retest fixes. Automated success cannot authorize mainnet. |

## END 11

## START 12 · Efficient path forward

1. **Settle requirements before more design experiments.** The measured architecture differences are sufficient for the present choice. Do not pursue clones, new stores, generic managers, signature infrastructure, multiple analyzers or additional discount programs without a requirement. Reopen only for a demonstrated isolation, size, compatibility or cost problem.
2. **Freeze a short authority and invariant specification.** State that transfer authorization is distinct from direct record access, recipient callbacks may forward, and account-wide permissions belong to accounts. A permanent deployment cannot simultaneously promise discretionary repair. Define bounded registry work separately from arbitrary receiver code. Resolve the cost of excluding future content formats before fixing the binary profile.
3. **Following separate authorization only**, compare the two proposed reductions in custom code against the unchanged tests. Require portable pinned compilation, a complete privilege map, multi-ID invariants and independent static review. Concentrate formal effort on temporal freshness, issuance uniqueness and price arithmetic. Publish nothing during this review.
4. **Before any future production decision**, require a frozen diff, clean independent build and source verification, prestate and callback specifications, full fuzz and invariant replay with saved counterexamples, current advisory review, cost and fork checks, external review with retesting, and an incident plan that works without administrator control. Unresolved critical or high-impact flaws block release. A separate explicit owner release decision is required even after those checks.

The durable target remains Ethereum mainnet only, one permanent canonical ERC-721, one-time ETH, no expiry or renewals, fully on-chain metadata and art, no upgrades, seizure, platform transfer fee or mandatory resale royalty. Universal prices are permanent. A qualifying payer holding at least one full MOOP receives a fixed 10% registration discount only. Transfers and secondary pricing stay independent. Payment is separate and both records invalidate on transfer. Keep gateways and content providers optional. A future independent non-custodial marketplace remains research only.

## END 12

## START 13 · Decisions requiring owner approval

| When | Owner decision | Recommended starting position |
|---|---|---|
| Before integration | Combined failure boundary or separate storage | A+ unless physical isolation is required. Preserve self-transfer invalidation. |
| Before integration | Emergency authority and immutable incident response | No pause. Require a documented response that cannot freeze existing rights. |
| Before integration | Closed inventory or future additions, activation and objections | Prefer immutable schedule where possible. Otherwise constrain quorum to delayed new entries only. Specify quorum loss, objection and cancellation rules. |
| Before integration | Reserved allocation, recipient, fee, proof availability and disputes | No ordinary 1–2 character issuance. Default to withholding. An exception needs a separately approved disjoint specification. |
| Before integration | Universal ETH tiers, rounding, qualifying payer and intent windows | Approve exact divisible-by-ten wei amounts. Retain 10% at ≥10¹⁸ units on reveal and standard independence. Lab prices are provisional. |
| Before integration | ABI meaning, content whitelist and metadata limits | Separate owner and payee explicitly. Approve the strict binary subset, compatible readers and suffix bounds. |
| Before release freeze | Final build, treasury recipient and loss policy, external reviewer and audit funding | Verify custody separation and immutable bindings independently. No recovery powers over customer assets. |
| Defer | Reader UX, provider inventory, native browser support, marketplace, promotions and alternative formats | Keep outside immutable ownership. Any future integration requires separate approval. |

## END 13

## START 14 · GO and NO-GO

**GO for owner review of the design and evidence only.** The next engineering phase would require approval of its scope and the decisions above. A+ remains an isolated experiment.

**NO-GO for production integration, authority or pause implementation, wallet work, marketplace implementation, publication and any deployment.** No permission is inferred from passing tests. No new tool or dependency was installed or acquired.

### Checkpoint and file accounting

The verified local v0.5.2 snapshot is ignored at `local/v052/checkpoint.zip`, 417,878 bytes, SHA-256 `b028b7c6e836997ddb75eafc776529f274223d17ceb948e57812b5ea76f86017`. The accompanying `sha256.json` manifest has SHA-256 `e6121d6538d06a23768b3c7bd32de34d687ed318c65f28f10c946456e8af8766`. It covers the 188 pre-existing tracked and nonignored untracked project files, including changes outside HEAD. It excludes ignored work products, private caches and Git internals. The generated A+ test directory is separate from that snapshot.

Only eight new nonignored files belong to v0.5.3. They are this report, the three linked review documents and four test-only files under [experiments/v053](../../experiments/v053/) — [Foundation.t.sol](../../experiments/v053/Foundation.t.sol), [check.py](../../experiments/v053/check.py), [model.py](../../experiments/v053/model.py) and [probe.py](../../experiments/v053/probe.py). All 188 originals match the checkpoint. No edits to protocol sources, prior experiments, website, README, ROADMAP, release files or hooks.

Git remains on `main` at `ed6b68850f7cd273b7fec3b66e32f2d0bdfa5d68`, existing tag `v0.3.2`. No remotes. The pre-existing 19 tracked edits and 73 untracked files remain. With these eight new files the total is 81 untracked files. Nothing staged, committed, tagged, pushed or deployed. No wallet, private key or hardware interaction. The v0.5.3 designation applies to this review only.

## END 14
