# Emergency response proposal

**Scope.** Start with no on-chain pause in the immutable reference experiment. Compare a strictly registration-only circuit breaker under separate approval. No person may halt an existing token transfer, change its owner, edit records, seize funds belonging to a customer or require an administrative signature for each registration.

## Response sequence

1. Record the affected version, registry, chain, canonical block hashes, timestamps and observable symptoms. Preserve redacted evidence locally. Exclude keys, seed material, pending commitment secrets and customer contact information from public artifacts.
2. Reproduce using synthetic accounts and local state. Compare independently verified reads, logs and code hashes. Assign a technical lead to confirm scope and a second reviewer to check the evidence. Distinguish an advisory in a dependency from an affected build.
3. Contain the specific failure using the table below. An application warning can prevent use of that interface only. Independent clients may continue to call public contracts. Publish known facts, affected operations, safe alternatives, uncertainty and the next update time through authenticated channels. Warn that operator staff do not need users' signing secrets.
4. Verify the correction through regression tests, clean reproduction and independent review. Restore optional services one at a time. Publish the incident timeline, residual risks, affected versions, monitoring and evidence for resumption. A registry replacement follows the [migration review](CONTRACT_MIGRATION_STRATEGY.md) and requires separate approval.

| Incident | Containment and recovery limit |
| --- | --- |
| RPC disagreement, stale payment or reorg | Clear affected payment quotes and disable confirmation in the client until an independent canonical view agrees. Request fresh recipient review. A previously signed direct payment cannot be redirected by the platform. |
| Website resolver, gateway, DNS or TLS failure | Withdraw affected routes, invalidate caches and rotate service credentials. Point to verified alternative readers or local content retrieval. Existing ownership and direct access continue independently. |
| MOOP failure | Discounted reveal fails safely. Keep its mode and authorized cap. Offer retry within the window or a separately authorized new standard commitment. Standard registration continues. |
| Issuance or pricing defect | Warn customers and stop proposing new transactions through affected clients. Exercise an approved bounded pause only if it exists and its conditions are met. Without that capability on-chain calls remain public. Never use an emergency fee override. |
| Treasury or business signer compromise | Cancel pending actions only through defined roles, rotate affected wallet signers where possible and reconcile the ledger. Do not alter registered assets. A compromised quorum can still use all powers granted to it. |
| Ownership or record corruption | Preserve historical evidence, suspend trust in disputed lookups and seek independent review. A registration pause cannot repair existing state. For a stolen owner key or malicious approval, the platform has no forced recovery route. |

## Optional registration-only design for comparison

Model a threshold multisig that can invoke a short, publicly logged pause with a reason digest. Define immutable maximum duration, automatic expiry, cooldown and a lifetime or rolling cumulative budget that prevents indefinite renewal. Compare a delayed ordinary action with immediate bounded emergency invocation. A timelock gives notice but may be too slow for urgent containment. Restrict any governance changes separately, and prevent role admins from expanding powers. Specific signers, durations, cancellation and threshold remain open. [Timelock model](https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController)

If enabled, consistently block new commits and issuance across all routes during the window. Preserve existing commitments without consuming them or taking value. Keep absolute deadlines and maximum ages unless a separately reviewed clock policy is approved. Explain expired commitments, fresh secrets, re-commit costs and possible lost gas. Never extend a price authorization silently. Permit independent reads, record updates and ordinary transfers throughout. Test boundary timestamps, repeated and competing requests, lost quorum, every bypass path, automatic expiry and unavailability of operators. Reject the feature if it creates a durable veto or broadens owner authority.
