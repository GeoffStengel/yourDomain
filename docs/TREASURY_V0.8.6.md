# Treasury and deployment proposal · v0.8.6

**Production blocked.** The three deployed components enforce chain 31337 during construction. The catalog is a fixed demonstration, the NFT name and symbol are local, MOOP is a constant, the ETH ladder is compiled in and the treasury is immutable. No real address, network, labels, multisig or administrator has been chosen. Changing any requires an owner-approved scope, a new baseline and full requalification.

## Authority design

| Role | Existing authority | Production recommendation |
| --- | --- | --- |
| Deployer | Creates the registrar and supplies the receiver. No retained deployer privilege | One-purpose, capped deployment identity. Independently verify transaction, predicted addresses and arguments. Retire after readback |
| Treasury | Only the immutable receiver may withdraw positive accrued registration revenue | Evaluate a threshold account at the permanent receiver address with hardware-backed signers, geographically separate recovery and independent transaction decoding |
| Catalog | Anyone can activate only predefined IDs subject to the fixed timing rules | Prefer a reviewed fixed initial catalog. A future addition role or registry mechanism requires a separate design. Never give it transfer, record, repricing or seizure power |
| Registrar | Sole issuer of previously unissued valid names | Keep fixed binding. No upgrade or admin override |
| NFT owner | ERC-721 ownership, transfers and delegations. Only the current owner writes records with expected epoch | Keep direct authorization. Explain key loss and approvals. No operator record authority |

A single hardware wallet reduces online signing exposure but creates key-loss and continuity risk. Compare 2-of-3 for lower operating burden with 3-of-5 for greater resilience to two unavailable signers. Evaluate [Safe threshold accounts](https://docs.safe.global/advanced/smart-account-overview) including exact implementation, fallback handler, owner list, chain, deployment and upgrade trust. Unreviewed modules can alter authorization. Prefer no optional modules. Test a receiver that can **call** withdraw and receive ETH without reverting. Verify quorum changes and recovery before any funding.

An immutable receiver prevents protocol-level redirection. A threshold receiver may rotate its own signers while keeping the same address. A replaceable receiver would add redirect authority and governance attack surface and requires changed contracts. Do not assume the protocol can fix a typo, a missing quorum or a compromised receiver. With one compromised key below quorum, use the remaining authorized quorum to rotate and investigate. At quorum compromise, assets and future withdrawals are at risk. If quorum is permanently lost, accrued ETH may be stranded. Lost NFT keys have no administrative recovery.

## Money flow and operational controls

Registration requires exact ETH at reveal. The accrued ledger increases only for successful registrations. Withdrawal checks caller and accrued amount, reduces accounting before an external ETH call and reverts on failure. Forced ETH is not swept as fees. Reconcile successful events, receipts, accrued amount and withdrawals separately from raw balance. Explicit per-domain payment records are unrelated to treasury routing. A missing payment record stays unresolved.

## Rehearsal and release checklist

The only executable plan is [rehearsal.json](../protocol/scripts/rehearsal.json). Run `python -B protocol/scripts/rehearsal.py` with existing offline artifacts. It rejects external arguments, altered plan values, optimized Python, mismatched pins or source and template hashes. The existing isolated Anvil harness uses a fresh literal loopback endpoint, disposable accounts and chain and client checks. No production endpoint, private key or live deployment switch exists in this script.

1. Verify compiler settings, dependency hashes, qualified source and artifact correspondence, expected immutable slots and Cancun transient-storage support. Verify receiver identity, nonzero, not the predicted registrar, available signer quorum and no role overlap. Constructor checks alone cannot establish receiver usability.
2. Deploy Registrar(receiver). Its constructor creates DomainRegistry, which creates DemoCatalog. Do not deploy substitute registry or catalog instances. The registry's registrar must be the creating registrar. Verify full runtime code including immutable substitutions, catalog linkage and timing, MOOP address and behavior, base units, fee schedule, minimum length, age bounds and empty ledger.
3. Only on the disposable fixture, install MockMoop at the pinned address, activate demo IDs 1 and 2 and seed the test balance. This is test state initialization. No production analogue for overriding token bytecode is authorized.
4. Re-read bindings and limits after setup. Today's rehearsal used a second set of reads on the same local node. A production gate requires a separate operator and independent node(s), matching finalized block hashes and receipts, byte-for-byte rebuilds, constructor argument attestation, source verification and public distribution of a reviewed manifest. Halt on discrepancies.
5. Require independent security review, deployment rehearsal, key ceremony, a second-person chain/genesis and address check, explicit approval of exact bytecode and costs, and separate launch authorization. Keep production configuration absent from development runners. Never use a chain ID alone to authenticate a network.

| Measured local action | Gas |
| --- | ---: |
| Registrar including both children | 6,357,131 |
| First and second demo catalog activations | 69,550 + 69,590 |
| Mock balance setup, excluded from estimate | 44,452 |

Creation and two activations total 6,496,271 gas. At hypothetical effective prices of 5, 20 and 50 gwei the [gas calculation](https://ethereum.org/en/developers/docs/gas/) gives .032481355, .12992542 and .32481355 ETH. This excludes multisig setup, subsequent changes, review and production-specific bytecode. Re-estimate a separately qualified candidate at deployment time.
