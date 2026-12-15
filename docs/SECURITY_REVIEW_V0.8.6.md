# v0.8.6 integrated security review

Internal implementation review and targeted regression testing, 15 December 2026. The review covers the changes since v0.8.3 and their interaction with existing code. No independent assurance, penetration test, real wallet use or production release.

## Findings addressed in this cycle

| ID | Impact in the local build | Correction and evidence |
| --- | --- | --- |
| 86-01 · Low | A queued close event could clear providers after rapidly reopening the picker. Edge reproduced a missing selection. | Dispose the previous listener on opening and ignore delayed close events while open. Edge retested cancel, immediate reopen, rejection and subsequent approval. |
| 86-02 · Medium | A same-sequence IPNS conflict could leave the first observed value reusable. Unavailable or disagreeing peers could hide a higher observation. | Persist the largest authenticated sequence even when the pair fails. Mark conflicting equal sequences unusable until a higher signed value appears. Node checks both conflicts and subsequent replay. |
| 86-03 · Medium | Valid content bytes could correspond to an earlier registry view during transfer or record replacement. | Recheck name, token, epoch, owner, payment and content before reporting success. Recheck IPNS history and expiry as well. Browser success and separate transfer/record tests passed. The exact simultaneous transfer and download interleaving was reviewed in code, not exhaustively scheduled. |
| 86-04 · Low | An isolated node occasionally timed out before the first read-only identity check completed. | Retry refused connections and timeouts during initial verification within a bounded startup window. No validation bypass and no replay of a write. Subsequent isolated launch and restart tests passed. |

These include development-time findings. They are separate from the earlier [four integration remediations](SECURITY_AUDIT_V0.8.2.md). No change to Solidity was required to implement these fixes.

## Boundaries reviewed

| Boundary | Evidence and controls | Residual risk |
| --- | --- | --- |
| Wallet impersonation and unwanted operations | Untrusted EIP-6963 data is rendered as plain text. No arbitrary icon or wallet URL. Provider count and labels are capped. Only a trusted picker selection requests accounts. Method list, approval rejection, synthetic account and chain changes, disconnection and stale completion tested. | A provider can lie about name, selected account and network. No installed extension, mobile handoff, hardware signer or smart-wallet assurance. No proof of key control. |
| Practice separation | Separate origin and browser page, no opener, session or backend wallet calls. Browser POST denied. Lab actions use fixed selectors and four fixture accounts. Read-only launcher verifies the development fixture. | Loopback ports are not authenticated services. Trust the developer machine, browser and printed origin. The lab is not hardened for public hosting. |
| RPC, ownership and payment | Verify chain, runtime pins, canonical token identity and typed reads. Recheck explicit payment. Simulated RPC inconsistency, wrong code, wrong chain and missing payment tests passed. Transaction review includes destination, cap, gas, identity and tip. Receipt and transaction are checked before success. | A malicious node can lie consistently. Distinct names and networks can collide. The address can change after any check. No production payment functionality is authorized. |
| Registration races and transfers | One-use review, current head, expiry, current owner, epochs, pending height, explicit re-confirmation, no automatic resend. Manual disconnect hides stale progress. Uncertain sends lock writes. Local registration and transfer tests verify recovery and record clearing. | Pending material is process-local. Production needs private durable recovery, replacement and reorg handling, finality policy and trusted readback. Another buyer can win the name. |
| Gateway and content | Validated binary profile, fixed gateway ports, strict transport and byte limits, request timeout, two upstream slots, worker cancellation and bounded graph verification. Tests cover wrong digest, duplicate, malformed, truncated, oversized and incomplete inputs, redirects, compression and timeout. | No public gateway interoperability qualification. Peers may see CIDs. Local gateway bandwidth, storage and peer fan-out remain outside page control. Parser coverage is a subset. |
| Mutable publications | WebCrypto checks domain-separated signed data against the inline publisher key. Time bounds and transactional saved history are enforced. A full Edge restart rejected an older signed response. | System time, publisher security and intact origin storage are assumptions. Two servers can share a stale view. Expiry and sequence do not establish latest global publication. |
| XSS, CSP and privacy | Existing HTML CSP and GSAP integrity preserved. Worker requests confined to the same origin. Markup-like bytes displayed as text with no child elements. Browser harness checks console errors and unexpected page requests. Content and accounts are not logged by the application. | Extensions and compromised origins can inspect page data. Stored publisher and CID history is sensitive. No active site renderer. A public build needs separate review of privacy disclosures and strict distribution allowlists. |
| Supply chain and accidental deployment | No new dependencies. Rehearsal checks pins, initiation and runtime template hashes and immutable wiring. Disposable loopback node only. Immutable constructor chain restrictions remain. | Independent rebuild, launch-specific audit and role decisions are outstanding. Never promote fixture state, RPC endpoints or server signing code to production. |
| Publication | Exact approved root icon exception, altered names and bytes, binary and private exclusions, synthetic history checks, candidate scan and index comparison. | The guard belongs to the local checkout. A point-in-time candidate scan cannot predict later edits, authorize publication or verify a future remote. |

## Release priorities

1. Keep production disabled. Resolve catalog collisions, immutable parameters, treasury continuity and production code changes before requalification. Require independent review and owner sign-off.
2. Qualify each real wallet in a consented matrix, separate read and transaction UX, secure commitment recovery and independent chain verification. Any future signing requires separate authorization.
3. Differential-test CAR, UnixFS, CID and IPNS against independent implementations. Address publisher key recovery, stale routing, clock and cross-device trust, storage privacy and safe rendering.
4. Test physical mobile browsers, accessibility technology, production packaging and incident recovery. Redact local build metadata. Recheck dependency integrity and candidate files immediately before the owner checkpoint.
