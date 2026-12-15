"""Read-only reviewer check for the v0.9.1 source checkpoint. Intentionally version-specific."""
import hashlib
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = 'docs/PUBLIC_SOURCE_V0.9.1.json'


def git(*args, data=None):
    return subprocess.run(['git', '--no-optional-locks', *args], input=data, cwd=ROOT,
                          stdout=subprocess.PIPE, check=True).stdout


def require(condition, reason):
    if not condition:
        raise RuntimeError(reason)


def inventory():
    require(Path(git('rev-parse', '--show-toplevel').decode().strip()).resolve() == ROOT, 'wrong checkout')
    require(not git('ls-files', '-ci', '--exclude-standard', '-z'), 'tracked ignored file')
    require(not git('ls-files', '-u'), 'unmerged entries')
    names = sorted(git('ls-files', '--cached', '--others', '--exclude-standard', '-z').decode().split('\0')[:-1])
    require(len(names) == len(set(n.casefold() for n in names)), 'duplicate or case conflict')
    names = [name for name in names if name != MANIFEST]
    before = git('ls-files', '-s', '-z')
    for n in names:
        f = ROOT / n
        require(f.is_file() and not f.is_symlink() and f.resolve().is_relative_to(ROOT)
                and n.isascii() and '\n' not in n and '\r' not in n and '"' not in n, 'unsafe or missing path')
    attrs = git('check-attr', '--stdin', 'filter', 'working-tree-encoding', '-z',
                data=('\0'.join(names)+'\0').encode()).split(b'\0')[2::3]
    require(len(attrs) == len(names)*2 and set(attrs) == {b'unspecified'}, 'review attributes before hashing')
    # Compute candidate blob identifiers with Git clean conversion without writing objects.
    ids = git('hash-object', '--stdin-paths', data=('\n'.join(names)+'\n').encode()).decode().splitlines()
    require(len(ids) == len(names), 'missing identifiers')
    require(git('ls-files', '-s', '-z') == before, 'index changed')
    return dict(zip(names, ids))


def check():
    manifest = ROOT / MANIFEST
    require(manifest.is_file() and not manifest.is_symlink(), 'missing inventory')
    expected = json.loads(manifest.read_bytes())['gitBlob']
    current = inventory()
    if current != expected:
        changes = [n for n in set(current) | set(expected) if current.get(n) != expected.get(n)]
        raise RuntimeError(f'{len(changes)} files differ from this checkpoint. Inspect privately.')
    digests = json.loads((ROOT / 'docs/qualification-v056/results.json').read_bytes())['integrated']['sourceSha256']
    require(set(digests) == {'DomainRegistry.sol','Registrar.sol','Records.sol'}, 'unexpected contract scope')
    for name, digest in digests.items():
        require(hashlib.sha256((ROOT / 'protocol/src' / name).read_bytes()).hexdigest() == digest,
                'qualified file byte mismatch, check source and line endings')
    print(len(current), 'candidate blobs plus this inventory. All three Solidity digests match.')


if __name__ == '__main__':
    check()
