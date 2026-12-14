# Optional MOOP registration discount

## Verified snapshot

The assignment specifies Ethereum mainnet MOOP at `0x75965BE2a4C8bA0E9003A512c1914B71e4101EF0`. Two public RPC endpoints independently agreed on the following read-only snapshot. No wallet, sender account or transaction was used.

| Evidence | Value |
| --- | --- |
| `eth_chainId` | `0x1` |
| Finalized block used for all reads | `26569135` (`0x19569af`) |
| Block hash | `0x02be21add309b42c9e7eae92448b730fc914180498f44d0585cf97afca52726c` |
| `eth_call` selector `0x313ce567` | One 32-byte ABI word ending in `0x12`, decimal **18** |
| Runtime size and SHA-256 | 10,202 bytes, `0fe21a35732a072fdb1d5666fa2a86568516213b2327f5a7390d5202466c123b` |
| EIP-1967 implementation and beacon slots | Both zero at the observed block |
| Explorer source verification | MOOP, Solidity `0.8.22+commit.4fc1097e`, no proxy type or implementation reported by Blockscout |

The agreement corroborates the precision at that block. Zero proxy slots and explorer classification do not prove the absence of every form of indirection or privileged behavior. A reproducible review should independently match the verified source and compiler settings to chain bytecode, inspect control paths, and repeat pinned reads immediately before any deployment decision. [Verified explorer record](https://eth.blockscout.com/address/0x75965BE2a4C8bA0E9003A512c1914B71e4101EF0?tab=contract) · [PublicNode](https://ethereum-rpc.publicnode.com/) · [dRPC](https://drpc.org/chainlist/ethereum) · [ERC-20](https://eips.ethereum.org/EIPS/eip-20) · [EIP-1967](https://eips.ethereum.org/EIPS/eip-1967)

The reviewed explorer source declares ERC-20, permit and ownership support. It mints the initial supply in the constructor and exposes an owner-only fee-exemption setter. The inspected ABI did not expose a public mint or upgrade function. Fee exemptions and token transfer policy can affect how users obtain balances. This was a source-surface review and did not independently reproduce the runtime build or prove all privileges absent. YourDomain uses only the balance read.

## Proposed optional discount

The mandatory gate in [ADR 0006](decisions/ADR-0006-MOOP_MEMBERSHIP.md) is superseded. Standard registration is open and has no token call. The provisional parameters for the explicitly selected discount mode are one full MOOP (`1,000,000,000,000,000,000` base units) and 2,000 basis points (20%). The same single tier applies across all accepted extensions and label lengths, with no per-extension, bulk or stacked discounts. The balance read spends or locks no tokens and requires no approval. Management, resolution and transfer are independent of MOOP.

Use a read-only `balanceOf(registrant)` call to the fixed token on chain ID 1, solely in discount mode and at reveal. If gifting is approved, check the paying committer. Preflight is advisory. Validate target code, successful return and exactly one canonical uint256 ABI word using a bounded gas stipend and bounded return-data handling. Test missing code, short/oversized data, failed calls and stipend exhaustion on an approved local implementation before choosing the cap. Insufficient balance or invalid output rejects discounted issuance while retaining a valid commitment. The buyer can retry discount mode or create a new standard-mode commitment. A failure cannot change the authorized mode or charge the standard fee. [ERC-20 balance interface](https://eips.ethereum.org/EIPS/eip-20) · [Registration design](REGISTRATION_SECURITY.md)

| Finding | Consequence |
| --- | --- |
| External token becomes unavailable or changes behavior | Only the discount path fails closed. Standard registration and existing ownership operations continue independently. |
| Temporary or borrowed balance | A snapshot may qualify if the balance exists at reveal. It proves neither identity nor durable membership. Require no custody and treat repeat use as part of the pricing assumptions. |
| Tokens move between wallets | A recipient of the tokens can qualify later. A prior registrant who falls below the threshold before reveal cannot use the discount. Ownership already minted stays permanent. |
| Rounding or unexpected mode | Validate the mode. Apply integer basis points to the exact wei fee once, rounding savings down so the resulting fee stays positive. Reject invalid output and incorrect ETH payment. [Pricing](PRICING_ARCHITECTURE.md) |

Prefer a fixed threshold and percentage to minimize administrative authority and make the discount predictable. If the owner needs the ability to adapt or retire the discount, compare immutable ranges and delayed, observable updates scoped only to discount mode. Even a bounded threshold change can strand pending discounted commitments, and a disable switch gives a role power over the benefit. Any approved adjustable rule needs public changes, explicit commit/reveal semantics, clear deadlines and no authority over the standard path or issued assets. Parameters, policy, production call budget and independent token review remain open.

The browser test fixtures use zero, one and a failed lookup. The isolated pricing model exercises below-threshold, malformed, missing and reverting responses, moved and temporary balances, and restored eligibility. These tests use local values. Production behavior still requires review of the actual bytecode, call budget and ABI. [Security testing plan](SECURITY_TESTING_PLAN.md)

