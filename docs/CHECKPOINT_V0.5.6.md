# YourDomain v0.5.6 · Stable local Git checkpoint

14 December 2026 · Owner review · [Qualification report](qualification-v056/COMPLETION_REPORT.md) · [Proof boundaries](qualification-v056/ASSERTIONS.md) · [Security matrix](qualification-v056/COVERAGE.md)

## START Baseline

Candidate A+ is the stable local reference for chain 31337. The three core Solidity hashes match the [qualified build](qualification-v056/results.json). Every Solidity file, test fixture, historical experiment and formal result is unchanged. No new contract qualification run. Four reduced ownership assertions passed. Payment and content invalidation remain **conditional** on the documented composition. Both combined record queries timed out. There is no complete protocol proof. YourDomain remains professionally unaudited.

Before preparation, 19 tracked edits and 108 additions totaled 913,939 working-tree bytes. All 223 original public candidates were preserved locally in `local/v056/checkpoint.zip` (542,069 bytes, SHA-256 `7ff54e931f0ab44ec209d75c36be2d95a40d02ef9815b247626fafdce35c2b39`). Its `sha256.json` manifest is 23,070 bytes, SHA-256 `2bd199d18c97a69e07771002a7a1dc183cd5db95e2b51e1e954ac8a6c9e7d580`. Membership, CRCs and every file hash matched. This is a same-machine backup. Keep both files private.

Only profile paths were substituted in the Stage A inventory and Stage B and D reports. The Windows test helper now derives the tool location from the home directory. The original working Foundry configuration is ignored. [Its public template](../protocol/foundry.template.toml) recreates the exact local file. Historical links to `protocol/foundry.toml` resolve after local setup. README, ROADMAP and website files are unchanged.

## END Baseline

## START Inventory

Counts include this report. Sizes are file bytes, without Git compression, object overhead or ignored directories. The owner can review exact paths, category, bytes and SHA-256 in the local `local/v056/public.tsv`. The pending path list is relative to the repository root.

| Public category | Pending files | Pending bytes |
|---|---:|---:|
| Registry, records and registrar | 3 | 15,115 |
| Website | 0 | 0 |
| Tests, comparisons, historical fixtures, scripts, pins and build template | 51 | 276,609 |
| Technical documentation, changelog and evidence | 74 | 634,403 |
| Git exclusions | 1 | 1,246 |
| **Total** | **129** | **927,373** |

20 modified tracked files and 109 untracked files. The whole proposed tree contains 224 files, 1,327,889 bytes, including 28 unchanged website files. Largest pending files are `docs/qualification-v052/results.json` (37,607 bytes), `docs/review-v053/QUALIFICATION.md` (16,883), `docs/review-v053/DESIGN.md` (16,457), `docs/qualification-v055/formal.json` (15,371) and `experiments/v052/Gates.t.sol` (15,191).

| Excluded from the working tree proposal | Files | Bytes |
|---|---:|---:|
| Baseline bundle, archives and checkpoint manifests | 18 | 3,975,551 |
| Z3 4.15.4 executable and wheel | 2 | 34,131,981 |
| Other Stage B tool downloads and verification materials | 92 | 148,729,010 |
| Forge output and cache under protocol | 152 | 28,031,468 |
| Earlier screenshots | 36 | 1,835,344 |
| Local runs, disposable builds, scratch files, reports and controls | 1,436 | 202,805,972 |
| Machine-specific Foundry settings | 1 | 746 |
| **Total** | **1,737** | **419,510,072** |

See `local/v056/excluded.tsv` for the local-only itemization. Sizes exclude Git internals and installations outside this directory. Z3 itself is 17,872,384 bytes and its wheel is 16,259,597 bytes. No credentials or private configuration were detected in the proposed public files. This is not a guarantee of absence.

## END Inventory

## START Git safety and owner workflow

**Ready for the owner to review.** A read-only check found [the public destination](https://github.com/GeoffStengel/yourDomain) already had a single unrelated README commit on its default branch `master`, at `624843010bdef441beb84fab65197d5e4abd200a`. No `main` or tag was advertised. The owner approved a separate `main`. Leave `master` untouched. Do not combine these histories.

The owner reported no known prior publication of the original local root. Only the Windows profile prefix in `docs/stage-a/TOOLCHAIN_INVENTORY.md` changed in local history. The root went from `ed6b688` to `d4f268ba7646ff943a8692693b713a0e58fe3437`. The existing annotated `v0.3.2` tag now points to the sanitized root. Author, timestamps, message, tag annotation and all other tree entries were preserved. Earlier reports identify the original private baseline. The original bundle at `local/stage-b/baseline.bundle` verified with SHA-256 `7424edcd88e11d147d22e776d0ec8d4d3966c08062942ec1f93fe6ba5c2fd1e6`. Private recovery files and local reflogs can still contain old data. Never publish the whole working directory, Git internals or backups.

- [Git exclusions](https://git-scm.com/docs/gitignore) and the local guard rejected 43 representative private paths. No ignored tracked entries, hidden index flags, case collisions or public reparse points were found. Eleven synthetic controls rejected oversize, binary, profile, credential and environment-example cases. Pinned Gitleaks and the local guard scanned the entire proposed tree. No scanner guarantees the absence of secrets.
- [Git hooks](https://git-scm.com/docs/githooks) are local to this checkout. Guard SHA-256 `67e09afbefc63e1edba88d57c4f19f5da530376207f5f1cd9b2885e594fb87ca`. The sanitized root passed pre-commit. Offline simulated pre-push input passed for the approved origin and failed for an incorrect URL. The owner's new commit will undergo its own checks. The guard checks the full index, messages and outgoing history. No bypass, force update or remote write was performed.
- The approved fetch and push URL is `https://github.com/GeoffStengel/yourDomain.git`. GitHub Pages was disabled with no source branch. Repository settings showed no webhooks or installed GitHub Apps. GitHub reported zero workflows, workflow runs and deployments. The proposed tree contains no Actions workflow. No automatic deployment was identified. Check for settings changes or independent external services before publication. A push would make these files publicly readable.

### Owner commands

Run each block separately in the same PowerShell session from the repository root. Stop on any failure or unexpected difference. Review the private inventories first. [Dry-run](https://git-scm.com/docs/git-add) paths should match the 129 pending files.

```powershell
$ErrorActionPreference = 'Stop'
if ((git branch --show-current) -ne 'main') { throw 'Wrong branch' }
if ((git rev-parse HEAD) -ne 'd4f268ba7646ff943a8692693b713a0e58fe3437') { throw 'Unexpected root' }
git diff --cached --quiet
if ($LASTEXITCODE) { throw 'Review existing index' }
$list = 'local/v056/pending-paths.txt'
$all = Import-Csv 'local/v056/public.tsv' -Delimiter "`t"
if ($all.Count -ne 224) { throw 'Inventory changed' }
foreach ($f in $all) {
  if ((Get-FileHash -Algorithm SHA256 -LiteralPath $f.path).Hash -ne $f.sha256) { throw $f.path }
}
if (Compare-Object (Get-Content $list) @($all | Where-Object status -ne unchanged | Select-Object -ExpandProperty path)) { throw 'Unexpected paths' }
git status --short --branch --untracked-files=all
git add --dry-run --pathspec-from-file=local/v056/pending-paths.txt
if ($LASTEXITCODE) { throw 'Dry run failed' }
```

Stage the reviewed paths only. Inspect the full staged diff before committing.

```powershell
git add --pathspec-from-file=local/v056/pending-paths.txt
if ($LASTEXITCODE) { throw 'Staging failed' }
$staged = @(git diff --cached --name-only)
if ($LASTEXITCODE -or $staged.Count -ne 129 -or (Compare-Object (Get-Content $list) $staged)) { throw 'Unexpected staged paths' }
git diff --quiet
if ($LASTEXITCODE) { throw 'Working files changed' }
git -c core.whitespace=cr-at-eol diff --cached --check
if ($LASTEXITCODE) { throw 'Review whitespace' }
git hook run pre-commit
if ($LASTEXITCODE) { throw 'Index check failed' }
git diff --cached --stat
git diff --cached
```

Create the two-message checkpoint only after approving the diff.

```powershell
git commit -m "YourDomain v0.5.6 - Stable local protocol checkpoint" -m "Preserve Candidate A+ contracts, the caller safeguard, regression tests and qualification evidence. Document conditional record proofs, solver timeouts and remaining release decisions."
if ($LASTEXITCODE) { throw 'Commit failed' }
git log -1 --format=fuller --stat
```

After reviewing the commit, run this block to [push](https://git-scm.com/docs/git-push) only `main`. It expects the original remote `master` ref alone. The pre-push check may take a minute. Confirm that the remote `main` hash matches local HEAD and `master` retains its original hash. Changing the default branch is a separate owner decision.

```powershell
$url = 'https://github.com/GeoffStengel/yourDomain.git'
if ((git branch --show-current) -ne 'main' -or (git rev-parse 'HEAD~1') -ne 'd4f268ba7646ff943a8692693b713a0e58fe3437') { throw 'Review local history' }
$pushUrls = @(git remote get-url --push --all origin)
if ($LASTEXITCODE -or $pushUrls.Count -ne 1 -or $pushUrls[0] -cne $url -or (git remote get-url origin) -cne $url) { throw 'Unexpected push URL' }
$refs = @(git -c http.followRedirects=false ls-remote --refs origin)
if ($LASTEXITCODE -or $refs.Count -ne 1 -or $refs[0] -ne "624843010bdef441beb84fab65197d5e4abd200a`trefs/heads/master") { throw 'Remote changed' }
git -c http.followRedirects=false push --no-follow-tags --set-upstream origin refs/heads/main:refs/heads/main
if ($LASTEXITCODE) { throw 'Push failed. Inspect the error before retrying.' }
git ls-remote --heads origin main master
git status --short --branch
```

## END Git safety and owner workflow

## START Local reproduction and next stage

On the reviewed Windows layout, a fresh checkout with the [pinned tools](../protocol/pins.json) already present can generate the local configuration once. This command refuses to overwrite an existing file and performs no downloads. Use Python 3.12 from the repository root.

```powershell
@'
from pathlib import Path
root = Path('protocol')
template = (root / 'foundry.template.toml').read_bytes()
local = (Path.home() / 'AppData/Local').as_posix().encode()
with (root / 'foundry.toml').open('xb') as output:
    output.write(template.replace(b'@LOCALAPPDATA@', local))
'@ | python -B -
```

Verify pins before running the [qualification commands](qualification-v056/ASSERTIONS.md). Existing solver, cached public token runtime and prior comparison build are local inputs. A fresh clone alone lacks those inputs. Four synthetic endpoint and runtime tests passed after the path substitution.

**Conditional GO for read-only local wallet work after owner approval.** The historical Git exposure blocks publication independently of local application work. No integration started.

1. Use an isolated test-only browser profile and disposable local identities. Permit explicit connect, local disconnect and account detection only. Never request private material. Clear cached identity and eligibility on disconnection, account or chain change.
2. Require a trusted loopback node on 31337, no fork, proxy, redirect or public fallback. Verify both wallet and node chain IDs and match a local manifest of deployed addresses, actual runtime hashes, immutable bindings, catalog and MOOP fixture. Chain ID alone cannot authenticate a deployment. Fail closed on mismatch, reset or loss of connectivity.
3. Restrict requests to connection, account, chain and read-only queries. Do not construct transactions, sign messages, request approvals, send ETH, switch chains automatically or allow arbitrary RPC. Test rejection of chain 1, wrong bytecode, stale sessions and pending reads after account changes with synthetic providers.
4. Read only the verified local MOOP fixture for provisional eligibility. A failed read must leave the full-price path independent. Availability and ownership come from the local registry. Never infer availability from a failed RPC. Keep all displays explicitly local. Production price amounts, treasury, short-name release and extension creation authority stay open.

## END Local reproduction and next stage
