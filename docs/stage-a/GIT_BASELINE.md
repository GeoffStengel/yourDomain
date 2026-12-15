# Local v0.3.2 baseline proposal

**Observed on 14 December 2026.** No `.git` entry exists at the project root. `git status --short --branch` reported that neither this directory nor its parents form a Git repository. There is no branch, index, history or clean status to report. No initialization, backup, ignore edit, hook installation, staging, commit or tag has occurred. The owner handles GitHub pushes personally.

## Review set and preservation

The [literal candidate list](V0.3.2-ALLOWLIST.txt) identifies 105 pre-Stage-A paths from the [v0.3.2 inventory](../DIRECTORY_TREE.md). All 105 were present at inspection. It includes 28 website files, 68 existing documentation files, three test files and six root support files. It omits this entire Stage A packet, which belongs in a later, separately reviewed change. Presence conveys no clearance to publish. Review even the reports, policy research, roadmap, environment template, screenshots referenced by documents and test data for private details. Preserve all README and roadmap contents. If anything is sensitive, hold it outside the index and revise the list with the owner before proceeding.

1. After permission, make an offline, access-restricted backup outside this workspace on separate encrypted storage. Preserve original paths and raw bytes, including the current ignore file. Back up Stage A separately. Keep real keys and other secrets out of the project backup. Handle any essential private material under the owner's separate encrypted recovery procedure.
2. Record the relative paths, lengths and SHA-256 hashes in a protected external manifest. Restore to an isolated empty location and check the full manifest against the source. Keep the original backup unchanged. Require a fresh review if source files change during the process.
3. Pin the approved tracking list by hash outside the checkout. Resolve every path relative to the approved root. Reject missing paths, directories, reparse points in any component, submodules, alternate streams, wildcards, traversal, duplicates, case collisions and unapproved entries. Inspect files locally for credentials, secrets, sensitive endpoints, wallet/seed data, provider exports, absolute user paths and private incident notes. Verify `.env.example` contains placeholders only. Use a reviewed offline scanner before staging. Report redacted paths and rule IDs only. Quarantine any finding, rotate exposed credentials and review again.

## Proposed replacement for the root ignore file

The two current rules `docs/` and `/docs` hide public evidence. After approval remove both and scope the template exception to the root. Proposed content follows. Keep future dependency locks, audit references, gas snapshots and public research subject to individual review.

```gitignore
.env
.env.*
!/.env.example
.envrc
.npmrc
*.key
*.pem
*.pfx
*.p12
*.keystore
*.mnemonic
.keystore/
keystore/
keystores/
.secrets/
secrets/
local/
.foundry/
node_modules/
/out/
/cache/
/broadcast/
/coverage/
*.log
*.local.toml
*.local.json
/docs/private/
/docs/**/draft-private/
/screenshots/
/backups/
```

Ignore rules only reduce accidental discovery of untracked material. They cannot protect tracked files or identify secrets inside a public document. Keep the review list as a positive control. Record the ignore change as the sole intended difference from the restored v0.3.2 snapshot. If byte-for-byte identity is required, defer the baseline and resolve that conflict with the owner. No force-add.

## Approval sequence for later use

1. Obtain approval for backup, ignore policy, exact files, committer identity, branch, Git executable, hooks and local initialization. Verify Git path, relevant configuration origins, template directory, global filters and system excludes. Stop on unexpected metadata. Only then use `git init -b main` here with no remote. Set repository-local identity, reviewed hooks path and `core.autocrlf=false` before adding. Check attributes and filters for unexpected content transformations.
2. Validate effective hooks and their failure tests below. Inspect `git status --short --ignored`. Use `git check-ignore -v --no-index` on public files and exclusion examples, including nested private docs, key files, build directories, `.env` and the template. Check each allowlisted path is eligible. Account for all other files separately. A public document accidentally ignored blocks the baseline.
3. Preview `git --literal-pathspecs add --dry-run --pathspec-from-file=docs/stage-a/V0.3.2-ALLOWLIST.txt`. Require an empty initial index and exact agreement with the externally approved list. After separate staging permission, recheck hashes and run the same command without `--dry-run`. Never add the directory or use broad staging.
4. Compare `git ls-files -z` with the literal approved set, and every staged blob with the expected raw bytes including the authorized ignore change. Run `git diff --cached --check`, `git diff --cached --stat` and inspect the complete cached diff privately. Record the approved tree ID. Resolve discrepancies before asking for commit approval.
5. Only after explicit commit and tag approval, create a local initial commit titled `Baseline YourDomain v0.3.2` and an annotated `v0.3.2` tag on that exact commit. State that this is a reconstructed local baseline with reviewed ignore policy. Check the committed tree ID, tag target, `git fsck --full`, tracked status and expected untracked Stage A files. Record the hashes externally. Create a local `git bundle create <external-file> --all` on protected storage, verify it with `git bundle verify` and test an offline restore. Bundles omit untracked files, hook setup and local configuration. Keep the independent backup.

## Fail-closed controls to approve and implement later

- Use an access-controlled external `core.hooksPath` with reviewed executable hooks, absolute scanner path and independently pinned policy, rules and binary digests. Use the [proposed Gitleaks version](TOOLCHAIN_INVENTORY.md), full redaction, no inline allow comments, no repository-controlled exclusions and no inherited bypass settings. Fail on missing or changed controls, parse errors, timeouts, skipped/oversize content, unsupported formats, unreadable blobs, findings and any nonzero exit. Never upload content. Require owner-reviewed remediation and a complete rerun.
- **Pre-commit.** Inspect the actual index, including partial staging. Read all staged regular blobs by object ID, validate names and file modes, scan complete contents and require the approved tree and policy to remain unchanged throughout. For later work require a reviewed change set. Reject unmerged entries and unexplained deletions. Check commit messages separately before recording them.
- **Pre-push.** Default to denial without owner-approved remote and ref policy. Read every proposed update from hook stdin. Reject malformed, deleted, forced, unexpected or unresolved refs and unknown remote bases. For each new tip traverse the complete reachable history, including first pushes, merge parents, intermediate commits, trees, annotated tags and their targets. Inspect paths, blob contents, commit and tag text, even when a secret disappeared in a later commit. Reject incomplete history, replacement objects, missing targets and unsupported types. Deduplicate by object ID where appropriate. Check every update before allowing the batch.
- Prove invocation and rejection in an isolated disposable local fixture with synthetic scanner markers, partial staging, clean final history containing an earlier marker, missing scanner, bad configuration, timeouts, a new branch and a tag. Require a clean positive control. No network pushes. Hooks can be disabled, omitted or bypassed. Require an independent owner check of hook activation, approved object IDs and scanner results before any future push. No scanner proves the absence of secrets.

[Git ignore rules](https://git-scm.com/docs/gitignore) · [Literal staging inputs](https://git-scm.com/docs/git-add) · [Hook semantics](https://git-scm.com/docs/githooks) · [Bundles](https://git-scm.com/docs/git-bundle) · [Gitleaks](https://github.com/gitleaks/gitleaks)
