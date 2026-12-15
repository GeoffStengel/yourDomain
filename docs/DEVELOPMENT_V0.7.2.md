# YourDomain v0.7.2 — Verified local domain management

The lab dashboard reads current owner, epoch, explicit payment, content and token URI from the registry. Its candidate names come from the initial fixture and confirmed reveals. ERC-721 balance must match the portfolio count. Metadata is shown as text, without executing SVG. Each change has a fresh review and independent state check. Test account destinations are restricted to the four disposable accounts. Use `?account=2` to inspect the second wallet.

The integration test exercised setting, editing and clearing records, IPFS and IPNS round trips, ownership transfer, stale confirmation rejection, former-owner denial and a return transfer. The mobile browser test set both records, transferred the name and verified both fields empty as the new owner. Only explicit current-epoch destinations resolve payments.
