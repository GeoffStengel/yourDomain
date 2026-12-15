# Stage A · Windows development tool inventory

Local observations on 14 December 2026. Windows x64 reported OS build 10.0.26300. Drive C reported 169,358,774,272 bytes free at inspection. Version queries and targeted file checks only. Repository status is recorded in the [baseline procedure](GIT_BASELINE.md).

## Existing commands

The active Git and Node.js installations are listed first. A second pair lives inside the Codex application runtime. Here `R` abbreviates `C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1210-742-0_26.1210.742.0_x64__3k8sg7r9htsxt\dependencies`. Application-managed paths may change on update. Resolve and record executable paths again before building.

| Command | Observed version | Executable or entry point |
| --- | --- | --- |
| Git | 2.46.0.windows.1 | `C:\Program Files\Git\cmd\git.exe` |
| Node.js | v22.15.0 | `C:\Program Files\nodejs\node.exe` |
| npm | 10.9.2 | `C:\Program Files\nodejs\npm.cmd`. PowerShell also resolves `C:\Program Files\nodejs\npm.ps1`. |
| npx | 10.9.2 | `C:\Program Files\nodejs\npx.cmd` |
| Python | 3.12.5 | `%LOCALAPPDATA%\Programs\Python\Python312\python.exe` |
| Windows PowerShell | 5.1.26100.10248 | `C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe` |
| Git Bash | 5.2.26(1)-release | `C:\Program Files\Git\bin\bash.exe` and `C:\Program Files\Git\usr\bin\bash.exe` |
| Git-bundled GnuPG | 2.4.5-unknown | `C:\Program Files\Git\usr\bin\gpg.exe` |
| Bundled Git | 2.56.0.windows.4 | `R\native\git\cmd\git.exe` |
| Bundled Node.js | v24.24.0 | `R\node\bin\node.exe` |
| Bundled PowerShell | 7.7.0 | `R\native\powershell\pwsh.exe` |

Forge, Cast, Anvil, Chisel, foundryup, solc, solcjs and solc-select were absent from command discovery. The checked local project dependency directories and common Foundry, SVM, solcx, Cargo, npm, Hardhat compiler, Scoop, Chocolatey and Program Files paths yielded no matching Solidity toolchain. No PATH entries were found for Hardhat, Truffle, Slither, Echidna, Aderyn, Vyper, Gitleaks, GitHub CLI, cosign, sigstore, Rust/Cargo or Go. These targeted checks cannot rule out custom installations elsewhere. No executable version or location can be assigned to an absent command.

## Proposed exact pins and transfer budget

No download or installation is authorized. Sizes below are publisher metadata or HTTP HEAD response sizes, in bytes. The Windows archives were never retrieved. The scope includes development tooling only. The website retains zero runtime dependencies.

| Item and source | Payload bytes | Verification files budgeted | Unpacked allowance |
| --- | ---: | ---: | ---: |
| [Foundry v1.10.1](https://github.com/foundry-rs/foundry/releases/tag/v1.10.1) · `foundry_v1.10.1_win32_amd64.zip`, Forge, Cast, Anvil and bundled Chisel | 129,719,657 | 98 checksum + 10,179 Sigstore bundle + 60 attestation text | 600 MiB |
| [solc 0.8.39+commit.ce47f2c8](https://github.com/argotorg/solidity/releases/tag/v0.8.39) · `solc-windows.exe` | 9,726,976 | Publisher manifests checked separately | 10 MiB |
| [OpenZeppelin Contracts 5.7.0](https://registry.npmjs.org/@openzeppelin%2fcontracts/5.7.0) · `contracts-5.7.0.tgz` | 386,333 | Registry signature and provenance metadata checked separately | 8 MiB |
| [Gitleaks 8.30.1](https://github.com/gitleaks/gitleaks/releases/tag/v8.30.1) · `gitleaks_8.30.1_windows_x64.zip`, proposed Git safeguard | 8,438,883 | 999 checksum manifest | 32 MiB |
| [GitHub CLI 2.107.0](https://github.com/cli/cli/releases/tag/v2.107.0) · `gh_2.107.0_windows_amd64.zip`, optional portable verifier | 15,381,716 | 1,971 checksum manifest | 64 MiB |

- Three development payloads total **139,832,966 bytes**. With listed Foundry sidecars the budget is **139,843,303 bytes**. No forge-std, framework, fork data, Docker, WSL or node installation is needed for the initial plan. Use small local test interfaces and fixtures.
- With Gitleaks and its checksum, allow **148,283,185 bytes**. With the optional verifier and checksum too, the listed files total **163,666,872 bytes**. Skip that verifier if a trusted existing environment can verify the same artifact. The equivalent checks still apply. Gitleaks and GitHub CLI are separate from the compiler and need individual approval.
- Proposed hard transfer ceiling **180,000,000 bytes** including metadata, trust roots and retries. Reconcile bytes before approval and stop for review on size, source or hash changes. The 386,333-byte package size came from a metadata-only Content-Range total. npm reports 507 unpacked files totaling 3,288,619 bytes. The compiler is a direct executable. Windows ZIP expansion is **estimated** because inspecting archive contents requires download.
- Proposed working-space ceiling **2,048 MiB (2,147,483,648 bytes)**. Reserve 180 MiB staging, 714 MiB extracted tools and dependencies, 512 MiB build output and cache, 384 MiB fuzz corpus and traces, and 258 MiB for disposable chain state and verification scratch. Exclude a separate owner-controlled backup. Check archive entry counts, paths, links and expanded byte totals before extraction. Stop if allocations are exceeded. This replaces the preliminary v0.3.2 sizing range for planning only.

## Integrity and provenance checks before use

Compare exact lengths and local `Get-FileHash` output against the pins **before execution or extraction**. Reconfirm publisher identities and release tags independently. A matching digest protects against changes relative to the pin. Publisher compromise remains possible. A checked metadata claim is distinct from verified binary provenance.

| Artifact | Expected digest |
| --- | --- |
| Foundry ZIP SHA-256 | `997c006ff3ba51f685886c1cb4d4a81eae3643b531ede0a1b84b312507f46d8e` |
| solc SHA-256 | `a769165dc9e2f8d006e8ff2b57bf3caf5d905530f7a3fc0e98218a8fabd892e9` |
| OpenZeppelin npm SHA-512, hex | `20bd8066923eed31cccedd6ee82c66735ccbc159ee76d506beba9743f1e76cb29f43ff1d21630c40f0f03c88d143336b940a3873165a086441fd7bf03e8f482c` |
| Gitleaks ZIP SHA-256 | `d29144deff3a68aa93ced33dddf84b7fdc26070add4aa0f4513094c8332afc4e` |
| GitHub CLI ZIP SHA-256 | `c3614688f33174151507c695fecdcf6cb66455106a6c6bcd765d6b1ef71c2135` |

1. Foundry's published checksum and release digest agree. The retrieved attestation metadata names `foundry-rs/foundry`, `.github/workflows/release.yml`, `refs/tags/v1.10.1` and `7c15a1dd0ca75f2b4d6d7961ac55aacbe5cf6378`. Verify the downloaded ZIP against a trusted Sigstore root and these identities, for example with a trusted `gh attestation verify` using the bundle, repository, signer workflow, source digest and ref constraints. Use a reviewed verifier from an independent trusted channel. [Release metadata](https://api.github.com/repos/foundry-rs/foundry/releases/tags/v1.10.1) · [Verification options](https://cli.github.com/manual/gh_attestation_verify)
2. The compiler release SHA-256 agrees with the [official Windows build list](https://binaries.soliditylang.org/windows-amd64/list.json) for `solc-windows-amd64-v0.8.39+commit.ce47f2c8.exe` and the [source tag](https://github.com/argotorg/solidity/tree/v0.8.39) points to `ce47f2c8e97779e7df8b844648d3c14f6e4af292`. A GitHub attestation query returned 404. No independent binary signature was established. Recheck the official digest through an independent trusted channel and decide whether the local-only trust policy accepts that evidence. If stronger provenance is required, hold the binary pending verification.
3. For the MIT-licensed OpenZeppelin package, the registry integrity value matches the SHA-512 subject in the [npm attestations](https://registry.npmjs.org/-/npm/v1/attestations/@openzeppelin%2fcontracts@5.7.0). The claimed workflow is `OpenZeppelin/openzeppelin-contracts/.github/workflows/release-cycle.yml` on `refs/heads/release-v5.7`, commit `cab19933c33c2ad1d4c7a84864a3601dddfd16f3`, also the v5.7.0 tag. Verify registry signatures, issuer and SLSA subject against trusted keys before accepting the package. Use an isolated lockfile and disabled lifecycle scripts. Check the imported source closure and license notices against the tag. Stop if the existing npm verifier cannot validate current keys or provenance. [npm verification](https://docs.npmjs.com/verifying-registry-signatures/) · [Release](https://github.com/OpenZeppelin/openzeppelin-contracts/releases/tag/v5.7.0)
4. If approved, check Gitleaks and GitHub CLI against their publisher checksum manifests and the exact release digests above. Reconfirm Gitleaks tag `83d9cd684c87d95d656c1458ef04895a7f1cbd8e`. Obtain independent trusted verification for the verifier itself before relying on it. A binary cannot establish its own origin. Record evidence and any remaining trust decision. Avoid automatically fetching a substitute version.

## Compiler decision and known bugs

The proposed [ERC-721 source](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v5.7.0/contracts/token/ERC721/ERC721.sol) requires `^0.8.24` and [Base64](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v5.7.0/contracts/utils/Base64.sol) requires `^0.8.20`. Version 0.8.39 satisfies both. A 0.9.x compiler falls outside those ranges. Check every transitive pragma, dependency advisory, actual compiler version and effective standard JSON settings during setup. No compilation or dependency integration was performed.

The pinned [compiler issue index](https://github.com/argotorg/solidity/blob/719d1e32aa7599480c787cdc5a60b929b862f719/docs/bugs_by_version.json) lists two issues for 0.8.39. The [issue conditions](https://github.com/argotorg/solidity/blob/719d1e32aa7599480c787cdc5a60b929b862f719/docs/bugs.json) guide the initial profile.

- **SOL-2026-10, low.** The Yul optimizer can wrongly remove necessary writes. Set `optimizer.enabled=false`, explicitly set `optimizer.details.yul=false` and `viaIR=false`. Inspect the emitted compiler input. Avoid custom optimizer sequences. Defer Yul-optimized measurements until the issue is resolved or independently mitigated.
- **SOL-2026-9, very low.** Legacy ABI coder v1 in the non-IR pipeline can alias memory while decoding static arrays. Require ABI coder v2 throughout the source closure and reject v1 directives. Include encode/decode mutation cases in the future suite.
- The overlapping recursive storage copy issue SOL-2026-8 is listed as fixed in 0.8.39. Preserve copy and epoch-update regression cases. Recheck known bugs at build time. Use an explicit Cancun EVM target and matching local hardfork for the initial comparison. Compare identical compiler inputs and report unoptimized size limits honestly. [Compiler options](https://docs.soliditylang.org/en/v0.8.39/using-the-compiler.html) · [Optimizer](https://docs.soliditylang.org/en/latest/internals/optimizer.html)

Pin the native compiler by absolute path, disable compiler autodetection and use offline builds after approved setup. Verify that no implicit package fetch or tool self-update occurs. Actual installed file hashes, signature verification, extraction sizes and interoperability remain pending.
