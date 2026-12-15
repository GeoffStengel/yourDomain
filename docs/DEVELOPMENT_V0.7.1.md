# YourDomain v0.7.1 — Local registration

Run `python -B protocol/scripts/lab_site.py` in the existing Windows checkout. Use the printed loopback URL in a disposable profile. Only this launcher enables transaction reviews. The static website is simulated and `local_site.py` stays read-only. The four built-in Anvil identities receive 100 test ETH each. No new deployment, extension wallet, private key handling or public RPC is needed.

Registration uses a fresh random 32-byte secret and a payer-bound digest. The lab keeps it in memory for browser reload recovery. Commit and reveal each require a fresh confirmation with a gas estimate, capped gas cost, and exact payable amount. A confirmation expires after 60 seconds or a block change. One registration may be pending per account. Cancellation forgets the secret and cannot reverse gas or erase the on-chain commitment. Losing the process resets the chain. An ambiguous submission locks further writes.

Four integration checks passed, including duplicate confirmations, incorrect identity, stale pricing, expiry and cancellation. A headless Edge journey completed a discounted purchase after a browser reload and the actual two-minute delay. Accelerated test cases adjust the test clock only. Every confirmed transaction checks the receipt, included transaction, chain progression and resulting contract state.
