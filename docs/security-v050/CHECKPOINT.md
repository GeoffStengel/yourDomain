# Security checkpoint before remediation

14 December 2026 · Captured before Solidity changes. The private backup is on the same machine. A separate off-device copy would require owner handling.

## START review and recovery

- Branch `main`. HEAD and peeled tag `v0.3.2` both resolve to `ed6b68850f7cd273b7fec3b66e32f2d0bdfa5d68`. One commit, no remotes, empty staging diff. Full Git integrity check found two existing dangling trees and no corruption. Baseline bundle verified. No Git objects were staged or published.
- Reviewed 115 tracked paths with 18 modifications and 33 additional nonignored files, all additions under docs and protocol. [Exact proposed 51-path allowlist](v040-allowlist.txt) covers those changes only. Checked file types, case uniqueness, path identity and links. Exclude `local/`, generated Forge output and cache, tool downloads, credentials and Git internals.
- Inspected the configured pre-commit, commit-msg and pre-push guards. Local guard SHA-256 `abb35732157fd4788bc9127d58bc7eed0ee458cca3a8e52d5c21d442f03c478b` matched the Stage B copy. Called the guard's inspection routine on actual bytes including Gitleaks and separate synthetic secret rejection controls. All 148 passed and both controls were rejected. This did not exercise a real commit or push. A clean scan cannot guarantee absence of secrets.
- Review machine-specific paths before public distribution in `docs/stage-a/TOOLCHAIN_INVENTORY.md`, `docs/stage-b/COMPLETION_REPORT.md`, `docs/stage-d/COMPLETION_REPORT.md`, `protocol/foundry.toml` and `protocol/scripts/chain.py`. Do not publish compiler metadata containing absolute paths.

| Private path relative to repository | SHA-256 |
|---|---|
| `local/v040/checkpoint.zip` | `6e15c8437a83c6b80ac1c7e6c2a10b556eea377ddaab60878e4fe7b83674cb75` |
| `local/v040/sha256.json` | `718898be7357dc126b198a080dbd4ae2fa6d6142bf4e8757b17749212292a449` |
| `local/v040/allowlist.txt` | `0cc3cfbf9c75f892b50aa8a3ad85165ad50f8c55e9b765a2c067a5d4d3a82c5f` |

The archive contains all 148 nonignored project files, 682,839 bytes compressed to 296,789 bytes. Verified names, CRC and every file's contents. To recover, verify all three digests, extract into an empty isolated directory, compare exact names and SHA-256 values against the manifest and compare with the original baseline. Keep current work intact. Never apply this path list directly to the remediated tree. Its contents have changed.

## END review and recovery

## START proposed two-message commit

Proposal only for a separately authorized checkpoint based on the verified original bytes. Recheck the staged paths and contents against the list and manifest if authorized. No staging, commit, tag or push took place. The owner handles GitHub pushes.

```text
git commit -m "YourDomain v0.4.0 - Experimental protocol security checkpoint" -m "Preserve the local Solidity reference, isolated comparisons, qualification evidence and owner decisions before v0.5.0 remediation."
```

## END proposed two-message commit
