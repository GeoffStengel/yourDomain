# Domain ownership model

A YourDomain registration would mint a non-expiring ERC-721 held by the customer's Ethereum wallet. Authorized ERC-721 transfers are independent of MOOP and of the company website. Record updates are owner-controlled. The initial design excludes administrative seizure, expiry, privileged record writes and a platform-held recovery key. Under [ADR 0011](decisions/ADR-0011-OWNER_QUALIFICATION_DECISIONS.md), the one-time ETH registration payment covers permanent ownership with no annual renewals. Artwork and metadata stay fully on-chain. MOOP cannot condition approvals or secondary sales. Resale prices are independent, with no mandatory royalties or platform transfer fee.

Standard approvals grant transfer power, so surface the domain, chain and recipient before signing. Use safe transfer for contract recipients, with the standard receiver callback and a clear warning that an EOA recipient can still be mistyped. Prefer a wallet-managed multisig or opt-in social recovery for users who want recovery. A conventional account that loses its sole signing key may permanently lose control.

Reset active website records on transfer. The proposed [ETH destination](PAYMENT_RESOLUTION.md) follows the new owner immediately on a fresh read. The earlier separate receiving record remains a comparison option in the demo. Record history on Ethereum is public. Decide before implementation whether owner-only burn is allowed, and whether a burned name is forever reserved to prevent identity reuse.

Traditional DNS uses separate rules and registrant rights. A permanent chain token does not guarantee browser recognition, a TLS certificate or file availability. See [DNS architecture](DNS_ARCHITECTURE.md).
