# Security testing plan

## START owner qualification checks

Apply [ADR 0012](decisions/ADR-0012-FIXED_MOOP_AND_LOCAL_QUALIFICATION.md) and review the [local security qualification](security-v050/COMPLETION_REPORT.md). These are acceptance criteria. The [local results](stage-d/COMPLETION_REPORT.md) include comparison variants and do not certify production compliance.

1. Inspect deployment inputs, compiled code, dependencies, alternate entry points and role reachability. Exclude adjustable pricing, external price feeds, alternative discount rates, one-way increases and token substitution. Test all active and newly appended extensions against identical labels. Use experimental amounts until the owner approves the final constants.
2. Verify the 10% rate exactly once, including rounding, fee caps and retry after an unavailable MOOP read. Enforce the finalized minimum of 10^18 units. Confirm no MOOP or promotional dependency on the standard path. Repeat ownership, approval, sale and transfer checks after balances disappear. Assert no protocol royalty, platform transfer fee or coupling to the resale price.
3. Verify fully embedded artwork and metadata and permanent ownership after time advances. Remove company services and optional gateways from the test environment. Compare direct and independent reads and verify that changing gateway addresses and routing suffixes leaves token IDs and records unchanged. Require visible HTTPS origins and normal certificate and browser protections.
4. Confirm no claim callback, token selector, sponsor privilege or contract dependency. No promotion implementation is authorized.

## END owner qualification checks

## Local toolchain evaluation

| Tool | Recommendation | Limits |
| --- | --- | --- |
| Foundry Forge | Pin releases, compiler, EVM settings and optimizations. Use for unit and integration tests, fuzz, invariant handlers, gas snapshots and deterministic build artifacts. | Requires review of exclusions, unreachable paths and assertions. Coverage percentage alone misses bad properties. [Foundry](https://www.getfoundry.sh/) |
| Anvil | Run isolated local EVM, test wallets and deterministic time and block control. Exercise application flows, restart recovery and loss of optional infrastructure. | A private node simplifies mainnet behavior. It does not prove finality, provider policies, gas prices or user-wallet compatibility. [Anvil](https://www.getfoundry.sh/) |
| OpenZeppelin Contracts | Evaluate a pinned standard ERC-721 implementation and Base64 utility. Inspect receiver and ownership hooks, effective licenses and dependency updates. | A library cannot enforce YourDomain-specific mint and record boundaries. Audit integration, inherited surfaces and version changes. [OpenZeppelin ERC-721](https://docs.openzeppelin.com/contracts/5.x/api/token/erc721) |
| Slither | Primary static cross-check for controller privileges, data flow and dangerous patterns. Review each finding and track dispositions by commit. | False positives and protocol logic blind spots require manual review. [Slither](https://github.com/crytic/slither) |
| Aderyn | Evaluate historical detector coverage for context. The project marks the tool retired. Keep it outside the required pipeline. | Lack of maintenance makes it a poor release gate. [Aderyn repository](https://github.com/Cyfrin/aderyn) |
| Echidna | Secondary stateful property engine for ownership, roles and accounting on local implementations. Pin versions and keep seeds, minimized failures and fixtures. | Property quality and realistic caller modeling determine value. [Echidna](https://github.com/crytic/echidna) |

## Planned automated coverage

The contract tests below are planned for a separately authorized local implementation. Reference findings translate to properties of YourDomain-owned test code and fixtures.

| Suite | Mandatory cases and assertions |
| --- | --- |
| Canonical identity and catalog | Frozen vectors across client and contract, ASCII case rules, delimiter and length boundaries, invalid prefixes, duplicate extensions, duplicate in batch, per-extension uniqueness and cross-extension isolation. Verify no rename or delete capability. |
| Owner and permissions | EOA and receiver-contract lifecycle, direct owner and ERC-721 transfer approvals, stale approval after transfer, privilege escalation and every admin role with full proposed powers. Assert no seizure, expiry, post-sale lockout, record bypass, or alternative mint path. |
| Commitment | Correct sender and recipient, caller isolation, duplicate submissions, wrong secret, cross-contract and cross-chain mismatch, minimum/maximum age at exact boundaries, expired/deadline cases, two eligible registrants racing, single successful consume, and state preservation on failure. |
| Pricing and discount | All length bounds, cross-extension equality, permanent ETH tiers and fixed 1,000 basis points, exact wei and rounding. Prove zero MOOP calls on standard mode, including during token failures. In discount mode, test exact threshold, one unit below, temporary or moved balance, eligibility loss, missing code, oversized or malformed output, revert and the gas cap. Verify mode never changes and existing assets remain independent. |
| ETH accounting | Exact amounts, under/overpayment, rejection of unauthorized price changes, exact authorized cap, and no refund call, finalization atomicity, withdrawal limit, refused receiver, nested receiver behavior and unexpected surplus modeled locally. Assert balance inequalities, revenue conservation and stable existing assets across registration modes. |
| Records | Owner versus ERC-721 approval authority, validation and clearing, IPFS/IPNS paths, invalid or maximum payloads, rapid transfers and reinstated owner, stale epochs, event completeness and constant transfer work across populated records. |
| Payment resolution | Match owner at the same canonical block. Reject unregistered, unknown, zero, malformed, stale and conflicting results. Cover resale, escrow, contract wallets, inability to receive or recover assets, self-transfer, callback onward transfer, confirmation delays and mock reorgs. Website writes must have zero impact on the recipient. |
| Gateway boundaries | With gateways offline, read and manage records via a self-hosted node. Apply the proposed [gateway isolation and failure tests](GATEWAY_THREAT_MODEL.md) before any hosted pilot. |
| Metadata | Token existence, deterministic bytes, Base64 decode yields bounded valid JSON/SVG, exact maximum canonical name, public record isolation, absent external references and active content, and compiler/runtime byte limits. |
| Independent operation | Read at a pinned block using public ABI, reconstruct index after reorg, fail handled for stale or disagreeing RPC, management and resolution with registrar/website disconnected, and content disappearance distinguished from owner state. |
| Client recovery | Reload in wait window, lost local state and safe import, chain or wallet change, missed expiry, failed reveal and retry, absence of secrets in ordinary logs, URLs and telemetry. Use only local disposable test data. |
| Future subdomain gate | If approved later, parent transfer invalidates children, old writes fail, one-level bounds and gas caps hold, and parent roles cannot undermine any independent child guarantee. |

## Local development and release gates

The [v0.4.0 plan](LOCAL_DEVELOPMENT_PLAN_V0_4_0.md) gives the proposed local procedure and tool budget. The [v0.3.2 report](COMPLETION_REPORT_V0.3.2.md) covers the browser simulation only for payment resolution.

1. Freeze vectors and trust assumptions before implementation. Create local fixtures for wallets, the MOOP interface, clock, priced catalog and receiver behaviors. Use disposable test keys only.
2. Compile reproducibly and run unit and integration tests with precise expected revert causes. Test each negative case against a valid baseline. Add stateful invariant actions for owners, registrants and every administrative role.
3. Run independent dependency and static analysis, manual call-graph and access review, gas and size budgets and an offline-owner exercise. Revisit assumptions when changing compiler, roles, storage or artifacts.
4. Freeze a candidate commit for independent professional audit. Track findings, fixes and regression links. Require reviewer sign-off of remediations and repeat exact artifact verification.
5. Block production while any Critical or High finding is unresolved. A future deployment requires owner authorization and documented operator and incident procedures. Passing automated tests alone is evidence of tested cases and cannot establish complete security.

The separate browser smoke suite covers the static simulation. The local Node pricing and issuance model verifies test vectors for the schedule, mode, balance fixtures, payment, quote changes, commitment context and retry behavior. It uses a test-only digest and abstract timestamps and models rollback without EVM execution. Production ABI, bounded return data and gas, receiver call ordering and reentrancy, multisig scheduling, real wallets and finality still need planned tests. See [v0.3.1 results](COMPLETION_REPORT_V0.3.1.md).

