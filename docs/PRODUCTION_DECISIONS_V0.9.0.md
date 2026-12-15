# v0.9.0 · Owner configuration decision sheet

**Pending. No approved production configuration, deployment credentials or broadcast path.** The production direction in [ADR 0012](decisions/ADR-0012-FIXED_MOOP_AND_LOCAL_QUALIFICATION.md) is Ethereum mainnet only. Every executable rehearsal remains on isolated 31337. The qualified constructors explicitly reject other chains. Do not treat fixture state, addresses, names, bytecode or keys as production parameters.

## Catalog decision

Keep all 16 candidates under review. [Individual use cases, artwork concepts and naming risks](CATALOG_PRICING_V0.8.6.md) remain relevant. No availability searches, registrar queries, reservations or activations were performed.

| Candidate group | Owner choice required |
| --- | --- |
| .fusion, .robot, .genome | First clearance round. Broad collaboration, machines and science. Choose zero to three after collision, user recognition and legal review. .fusion is especially crowded as a brand. |
| .bionic, .holo, .humanoid, .autonomous | Expansion pool. Avoid multiple overlapping robot identities at launch. |
| .quant, .asi, .own, .genesis, .nano, .agent | Hold for evidence on competing meanings, brands, impersonation and namespace confusion. |
| .android, .quantum, .onchain | Retain in the historical list. Exclude from the pilot given established DNS or Web3 conflicts identified in the prior review. |

For every approved suffix require canonical lowercase bytes, unique permanent ID, fixed activation condition, identity and artwork review, collision evidence for DNS and alternate resolvers, explicit user-facing namespace and chain labels, and a plan for future conflicts. Never reuse IDs, silently route payments to another namespace or introduce a privileged mint. Keep one- and two-character names reserved. Choose a common immutable ETH ladder only after [pricing review](PRICING_DECISION_V0.9.0.md).

## Configuration register

| Item | Existing fixture | Decision or evidence before production |
| --- | --- | --- |
| Network | Chain 31337, private fresh Anvil | Separate approved release, exact chain and genesis, independent finalized block and node agreement, supported EVM and gas budget |
| Receiver | Fourth disposable fixture account | Exact checksummed payable receiver and signer policy. Confirm chain, deployed code and ability both to call withdraw and receive ETH. Reject zero, predicted registrar or unverified proxy |
| Treasury | Immutable receiver, accrued fees only | Prefer reviewed threshold receiver. Compare 2-of-3 with 3-of-5, separate hardware signers, independent backups, quorum rotation, succession, compromise drills and tested receiver behavior. Verify owners, threshold, modules, fallback and implementation independently |
| Deployment | First disposable fixture account | Dedicated temporary deployer, limited budget, predicted addresses, separation from treasury keys, independent decoding and signed-off artifact digest |
| Extension creation | DemoCatalog fixes example, test and invalid. Anyone may activate eligible predefined IDs. ID 3 waits one hour | Prefer a precommitted set and permissionless scheduled activation. A new authority for additions requires separate design and authorization. No record, seizure or price power |
| Economic constants | Six immutable length tiers, 1,000 bps off for payer holding at least 10^18 MOOP units at reveal | Approve exact ladder, verify chain-specific MOOP bytecode, balance behavior, unit precision and dependency risks independently. No alternative token, renewal or administrative override |
| Metadata and timing | YourDomain Local, YDTEST, 120 s minimum, 86,400 s exclusive maximum, activation block precedes commitment | Confirm exact permanent name and symbol, launch timing, salts and commitment recovery, maximum fees, time rules and stable canonical label policy |
| Distribution | Local loopback development only | Separate signed release manifest of exact sources, toolchain, inputs, bytecode, constructor arguments, links, addresses, assets and independent verification evidence |

The receiver cannot be replaced at the protocol level. A lost threshold can strand proceeds. A compromised quorum can control accrued and future receipts. A malicious or reverting receiver cannot be repaired by an administrator. Key rotation belongs inside the separately reviewed receiver. Lost NFT keys have no privileged rescue. Separate deployment, receipt withdrawal and any future activation controls. Review [recovery scenarios](TREASURY_V0.8.6.md).

## Constructor and readback rehearsal

From the private, qualified Windows environment run `python -B protocol/scripts/rehearsal.py` with no arguments. It checks the [fixed local plan](../protocol/scripts/rehearsal.json), pinned tools, build inputs and templates, child client, empty block height and expected development identities. The only external constructor input is Registrar(address payable receiver). It creates DomainRegistry(), which creates DemoCatalog(). Do not instantiate independent replacement children. The lab adds MockMoop runtime solely to the disposable fixture. There is no live network option.

The v0.9.0 run verified runtime substitutions and bindings, then used a separate fixed-selector read path at a single block to check the receiver, registrar and child links, token, minimum length, two active and one inactive catalog entries and 14 standard and discounted quotes. It confirmed the block hash stayed unchanged. The first draft used an incorrect selector for suffix(uint32) and failed closed. Correction against the compiled ABI produced a passing fresh rehearsal. These reads used one disposable node. Independent operators and distinct finalized views remain mandatory release evidence.

| Action | Local gas |
| --- | ---: |
| Registrar and both children | 6,357,131 |
| First and second demo activations | 69,550 and 69,590 |
| Aggregate excluding mock balance setup | 6,496,271 |

At 5, 20 or 50 gwei this aggregate would cost 0.032481355, 0.12992542 or 0.32481355 ETH. No multisig creation, production bytecode changes or audit cost included. See [gas calculation](https://ethereum.org/en/developers/docs/gas/).

## Release gates

Preserve the qualified files. Any real chain restriction, catalog, branding, authority or economic change needs separately authorized development, new source pins, full tests, updated formal assumptions and independent audit. Use two reproducible offline builds, verify constructor encoding and runtime immutable slots independently, compare dependency and content digests, then require explicit owner authorization. No command in this document enables production. If a separately authorized deployment ever occurs, compare finalized receipts, code, metadata, roles, prices, catalog, timing, MOOP and ledger across independent read paths before admitting users. Halt on any mismatch.
