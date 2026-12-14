# Ownership and transfer security

A permanent transferable asset exposes the holder to key loss, mistaken authorization and theft. The proposed baseline is standard ERC-721 authorization with safe transfers for compatible contract recipients. It preserves the same rights for every registration mode. No platform recovery, confiscation, transfer override or privileged mint is proposed. [ERC-721](https://eips.ethereum.org/EIPS/eip-721) · [OpenZeppelin ERC-721](https://docs.openzeppelin.com/contracts/5.x/erc721)

| Threat | Proposed control and remaining risk |
| --- | --- |
| Key compromise, loss or phishing | Show the full chain, registry, name, recipient and requested action on a trusted display. Use independent checks and owner-selected recovery at the wallet layer. A valid stolen signature may permanently change ownership. |
| Single-token and operator approvals | Explain the difference between a token approval and authority over all the owner's tokens in this registry. Prefer the smallest scope, review and revoke stale approvals, never request operator rights for resolution. An operator may transfer but cannot edit website records merely by approval. |
| Unauthorized or stale access | Verify current authority on every mutation. Clear token approval on transfer, advance the epoch exactly once even on self-transfer, and test a return to a former owner. Owner-wide approvals belong to each account and can become relevant again if that account reacquires a token. |
| Mistyped destination, escrow or malicious receiver | Confirm intent, address and custody terms independently. A marketplace listing with approval alone leaves ownership intact. An escrow transfer changes the resolved recipient and invalidates records. Verify release and asset recovery support before deposit. |
| Reentrant safe transfer or mint | Commit owner, balances, approval clearing and epoch before the receiver callback. Rejection rolls back all effects. An authorized onward transfer may occur inside the callback. Never restore prior state afterwards. Verify the final owner and logs. Guard issuance and revenue withdrawal separately. |
| Front-running and duplicate registration | Bind the sender, owner, name, secret, mode, ceiling, deadline and deployment context to a commitment. Enforce timing and canonical uniqueness again at mint. Competing commitments confer no reservation. A copied reveal cannot redirect ownership. [Registration design](REGISTRATION_SECURITY.md) |

## Control alternatives

| Approach | Value | Compatibility cost and added risk |
| --- | --- | --- |
| Standard ERC-721 transfer | Familiar wallet, marketplace and custody semantics | A direct unsafe transfer can strand an NFT. Safe receipt checks do not guarantee withdrawal support. |
| Two-step acceptance | Can catch wrong-recipient errors before completion | Pending-state storage, cancellation, expiry, race and approval interactions. Standard integrations may never accept. An optional path leaves other transfer routes open. |
| Owner-controlled lock | Can delay theft when unlocking requires an independent factor or waiting period | Same-key instant unlock gives weak protection. Delayed unlock adds state, stuck-asset risk and incompatibility with listings. Every transfer route would need consistent enforcement. |
| Multisig as owner | Separates authorization across signers without changing the registry | Threshold loss, module and signer compromise, execution delay, fees and receiver compatibility require review. |
| Hardware wallet | Keeps signing keys isolated from the ordinary browser | Blind signing, compromised interfaces, recovery seed loss and poor contract decoding remain risks. Verify the actual transaction data on supported devices. |

Keep multisig and hardware custody as wallet choices. Additional protocol transfer mechanisms require explicit approval. The demo uses its existing confirmation flow, with a fictional recipient address for illustrating resolution. Future local fixtures must check both transfer entry points, concurrent approvals, record invalidation, receiver rejection, onward transfer and escrow release. [Security tests](SECURITY_TESTING_PLAN.md) · [Historical findings](HISTORICAL_VULNERABILITY_ANALYSIS.md)
