# Registration security

## Recommended public commit and reveal

Use a versioned commitment over explicit ABI fields. Bind the normalized label and extension ID or a reviewed canonical identity derived from both, intended owner, authorized registrant, a 32-byte cryptographically random secret, selected pricing mode, maximum authorized registration fee in wei, quote deadline, chain ID and both registry and registrar addresses. Freeze production encoding only after architecture review and cross-language vectors. The proposed registrant is the paying transaction sender and, in discount mode, the wallet checked for MOOP. Recipient gifting and payment sponsorship require explicit policy and review. No initial record values are written at mint in this proposal. A future atomic initialization feature would bind its exact record data.

The [local reference](security-v050/FINDINGS.md) records the actual activation height once. Wait until a later block before committing. If activation or commitment is reorganized, recheck both heights. Anyone may remove one expired entry. A fresh commitment resets its age.

Commit stores a timestamp and height under the pair of sender and commitment digest. It makes no reservation and charges no platform fee. Assign separate entries to distinct senders and reject replacement of an unexpired entry by the same sender. Keep one monotonic time basis, use immutable age bounds, and permit bounded expiry cleanup or replacement so stale state has a predictable lifecycle. Commitments may remain unclaimed in storage if no one purges them.

Reveal comes from the committed sender. Recompute the commitment and check authorization, a valid age and quote deadline, canonical identity, availability and the active mode-specific fee. Standard mode never calls MOOP. Discount mode requires an independently verified qualifying balance at reveal. Enforce the committed maximum and exact payment. An excess or insufficient payment reverts without paying a refund. A successful reveal consumes its entry and books revenue atomically with the mint. Establish registry state before the safe-receiver callback and reject reentrant issuance. Reverting reveal leaves the original commitment intact when it still exists. The network may still charge gas for a reverted transaction.

## Timing and failures

A baseline to test is 120 seconds minimum, inclusive, and 24 hours maximum, exclusive, with an independently committed inclusive quote deadline. ENS timing is a benchmark, and YourDomain timings remain unapproved. Compare short waits against public-chain inclusion and reorg risk, and long windows against abandoned state, fee risk and usability. Use chain timestamps and inspect confirmations in the client. A commit on a replaced block must be rediscovered before revealing. A competing commitment may register first. The ETH schedule is fixed. A mismatch in the expected registration fee requires stopping to verify the network, contracts, name and selected mode. Gas costs vary independently. If the MOOP balance falls below the threshold or the read fails, only the discounted reveal fails. Retry with restored eligibility within the valid window, or create a new commitment with explicit standard authorization. Mode never changes implicitly.

## Client recovery

Generate the secret with the browser or wallet cryptographic RNG. Persist a pending-commitment record before submission with network and registrar identifiers, owning and registering wallet, selected pricing mode, exact fee cap, deadline and the parameters required to reproduce the hash. Provide reviewed, user-controlled recovery such as an encrypted export. Plain browser storage is accessible to same-origin code. Treat an encrypted export as sensitive and validate its format and chain on import. Never put commitment secrets in URLs, analytics, crash dumps or ordinary logs. The client should resume after reload by recovering the salt and transaction or digest, checking the current registrar state and waiting for the correct wallet before reveal. Lost secrets or obsolete parameters require a new commitment. Remove expired or consumed secret material when practical.

A public RPC or wallet simulation of reveal can see the preimage. For a local preview, prefer generic estimates or trusted local simulation, and disclose what the wallet needs to submit when revealing. The reveal eventually makes the preimage public. Hashing alone does not protect against a compromised client, wallet or origin.

## Alternatives and validations

| Option | Trade-off |
| --- | --- |
| Public commit and reveal | Adds a transaction, waiting period and recovery burden. Keeps registry correctness independent of a private relay. |
| Immediate public mint | Lower cost and friction. Discloses the desired name before inclusion and provides less protection for scarce names. |
| Private relay or signed server reservation | May simplify UX, but requires additional trust, introduces denial risk and may weaken independent issuance. Treat only as an optional future transport with the same on-chain checks. |

Automate defensive checks for sender and recipient binding, copied and duplicate commit submissions, replay across manager, registry and chain contexts, wrong secrets, age boundaries, competing eligible reveals, stale quotes, standard independence from MOOP, discount loss and retry, exact and excess payment, rejection during mint and interrupted browser recovery. Verify exact error and state preservation. See the [test matrix](SECURITY_TESTING_PLAN.md). [ENS registrar reference](https://docs.ens.domains/registry/eth/)

