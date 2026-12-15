# Stage B · Passed on 14 December 2026

## START environment

Windows x64. Git 2.46.0.windows.1, Node 22.15.0 and npm 10.9.2 retained at the [inventory paths](../stage-a/TOOLCHAIN_INVENTORY.md). Python 3.12.5 orchestrated local checks. New user directory `%LOCALAPPDATA%/YourDomain/v0.4.0` holds `bin/{forge,cast,anvil,solc,gitleaks}.exe` and `openzeppelin/`. No global configuration changes.

- [Foundry 1.10.1](https://github.com/foundry-rs/foundry/releases/tag/v1.10.1) reported the pinned commit on all three tools. Used only Forge, Cast and Anvil. [solc 0.8.39](https://github.com/argotorg/solidity/releases/tag/v0.8.39) reported ce47f2c8. Gitleaks 8.30.1 reported its expected version. No Docker, WSL, remote chain, package scripts or extra framework.
- All four payloads matched the exact Stage A hashes and sizes. Rechecked both release checksum lists and the [Windows compiler manifest](https://binaries.soliditylang.org/windows-amd64/list.json). Compiler and scanner rely on publisher digests. No independent signer claim for them. Native Windows TLS validated the connections after Python TLS could not establish the issuer. No certificate checks were disabled.
- Verified Foundry and [OpenZeppelin 5.7.0](https://github.com/OpenZeppelin/openzeppelin-contracts/releases/tag/v5.7.0) with npm's existing Sigstore verifier. Validated TUF roots 10 through 16, timestamp, snapshot, targets and trust material, GitHub Actions issuer, exact workflow, source commit, transparency and artifact binding. Verified npm's ECDSA registry signature and signed SHA-512 subject. Extracted MIT Solidity sources and package manifest only. No runtime package for the website. Retained checks, hashes and download ledger under ignored `local/stage-b/`.
- Download response bodies totaled **148,630,831 bytes** including verification metadata and two small 404 responses. DNS and TLS failures returned zero body bytes. Excludes HTTP/TLS framing. Installed files total **253,448,009 bytes**. Local verification materials, backups and Git files totaled 149,415,200 bytes before this report. Both budgets passed. No further downloads planned.
- Reconfirmed [compiler bugs](https://github.com/argotorg/solidity/blob/develop/docs/bugs.json). For SOL-2026-10 disable optimization, Yul optimizer and viaIR. For SOL-2026-9 enforce ABI coder v2. Cancun target. Native Standard JSON smoke contract returned 42 on an empty Anvil 31337 loopback instance. Receipt used 91,291 gas. Default disposable accounts with simulated ETH, no fork, CORS off, no proxy or RPC fallback. Process exited 0 and listener closed.

## END environment

## START local history

Verified the exact project root outside any repository. Inspected the 105 candidate paths plus ten Stage A files to include preparation in the requested baseline. Environment example is comment-only. One inventory records local Windows paths. Review that personal path information before any publication. The backup ZIP was read back entry by entry against all originals. SHA-256 `3fdb797d6bc653b0b2447655bb9b34443c87a3df7c2470fe9fe0d881146a93a9`. Keep `local/stage-b/baseline.zip` and verified `baseline.bundle` private. Same-disk copies do not protect against drive loss.

Changed only `.gitignore` relative to that snapshot. Verified private exclusions, public documents, exact literal dry run, all staged blobs, full 514,615-byte patch and scanner output. Default whitespace check flagged original CR line endings and final blank lines. Check passed allowing only those conventions. Preserved original bytes. Project-local identity YourDomain with a reserved invalid email avoids publishing the machine identity. Local branch main and annotated v0.3.2 both resolve to `ed6b68850f7cd273b7fec3b66e32f2d0bdfa5d68`. Verified tree `fc723e1fa3b21728b3dcaff88e88d871126be524`, exact two-paragraph message, fsck, clean status and zero remotes before subsequent work.

Active local `.git/hooks` includes pre-commit, commit-msg, pre-push and guard.py. They inspect index bytes, messages, file types, names and full outgoing histories with pinned Gitleaks and explicit rules. Missing scanner, unexpected errors, unsafe updates and unapproved remotes block. Tests used isolated objects and an alternate index without changing real history. Clean message passed. Synthetic credentials in messages, partial staging, wallet key, private path, historical credential removed at tip and unapproved remote were blocked. Gitleaks missed low-entropy synthetic patterns in early trials. Added separate token-shape rules and successfully retested. Scanners can miss secrets. Local hooks can be bypassed and do not travel with a clone or bundle. Owner alone handles any future push.

All original hashes apart from the approved ignore edit matched, including the website and both README files and roadmap. Stage C authorized locally. Later work stays unstaged.

## END local history
