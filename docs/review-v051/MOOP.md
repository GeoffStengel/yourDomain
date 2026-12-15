# MOOP compatibility · observed and simulated results

## START Ethereum observation

The [read-only script](../../protocol/scripts/read_moop.ps1) compared [PublicNode](https://ethereum-rpc.publicnode.com/) and [dRPC](https://eth.drpc.org/) on Ethereum chain ID 1. Selected a finalized block on 14 December 2026 and repeated both reads at the same number. Both providers agreed. The endpoints received only chain, block, public code, public call and one public storage-word query types. No personal address lookup, wallet or transaction submission.

| Item | Observed |
|---|---|
| [MOOP token](https://eth.blockscout.com/address/0x75965BE2a4C8bA0E9003A512c1914B71e4101EF0?tab=contract) | `0x75965BE2a4C8bA0E9003A512c1914B71e4101EF0` |
| [Block 26,632,368](https://eth.blockscout.com/block/26632368) | `0x19660b0` · `0xda2c32bc5c39547473086eb948130709fbef933d67af88034b6235bdcc0ee4a8` |
| Runtime | 10,202 bytes · SHA-256 `0fe21a35732a072fdb1d5666fa2a86568516213b2327f5a7390d5202466c123b` |
| `decimals()` | Exactly one ABI word, 18. One full MOOP is 1,000,000,000,000,000,000 units. |
| `balanceOf` for zero, `0x…dead` and the token itself | Exactly one ABI word each, all zero |
| [Public contract sample](https://eth.blockscout.com/address/0xc7DE0B5E955A58f69e01e45470F5A8DC52eafC43) | 481,110,611,450,281,196,932 units. The corresponding balance storage word agreed independently. |

The verified flattened source identifies ERC20 balances as the first mapping (line 339), `balanceOf` returns that mapping (401–402), and MOOP inherits ERC20, permit and ownership (3815). The observed storage key is `keccak256(abi.encode(sample,uint256(0)))`. The runtime digest matches the earlier [reference snapshot](../MOOP_INTEGRATION.md) and Blockscout's runtime. This confirms observed behavior and byte identity at the sample, without independently rebuilding the verified token source or certifying all its administrative powers. No live account search for exact boundary balances was necessary.

## END Ethereum observation

## START controlled VM and fork tests

[Tests](../../protocol/test/MoopObservation.t.sol) independently pin SHA-256 of the runtime before testing. The first fork attempt reverted with the inherited 31337 lab chain configuration. Running only the fork test with explicit `--chain-id 1` passed. No registrar was created on the fork. The existing local registrar remains guarded to chain 31337. Two complementary experiments keep these boundaries separate.

| State | Test | Result |
|---|---|---|
| Ethereum fork at 26,632,368 | Read live snapshot zero and sampled contract through 30,000-gas static calls | Both values matched the providers |
| Same fork, local storage overrides only | 10^18 − 1, 10^18, 10^18 + 1 | All returned exact requested 32-byte words |
| Chain 31337, exact runtime injected at the fixed address | Commit while eligible. Drop to zero, then one unit below. Try discounted and full payment against the discounted commitment. | Rejected, no silent repricing. Same commitment succeeded on restoring exactly 10^18. |
| Same VM | Exactly 10^18 and one unit above | Each paid 0.009 ETH on the 0.010 ETH reference tier. Two names owned and 0.018 ETH accrued. Balance unchanged by registration. |
| Same VM | Set balance to zero and buy standard | Paid 0.010 ETH. Zero balance calls enforced. Existing ownership remained independent. |
| Existing mock failure tests | Absent code, revert, empty, 31 or 64 bytes, exhausted stipend, lost and restored eligibility | Discount failed closed. Standard continued. These are synthetic responses. |

Ten instrumented direct calls across the fork and local execution cases each used **6,041 gas** measured around a 30,000-gas static call after cooling the target. This includes caller and return handling. It is neither the isolated callee gas nor an end-to-end receipt. The external read succeeded within the cap in every tested case. The registrar accepts exactly one ABI word, copies at most 32 bytes and checks the paying sender at reveal. It never requests approval, transfer, staking, locking or spending. A truthful sample today cannot rule out future changed semantics, a gas-repricing failure or temporarily acquired balances. Continue to model repeat qualification. Retain the fixed 10% discount, no alternate token or adjustable role.

No new transaction receipt or checkout break-even was measured. [v0.5.0 pricing receipts](../security-v050/PRICING.md) used a mock. Never substitute isolated read gas for the measured difference between two complete registration paths.

## END controlled VM and fork tests
