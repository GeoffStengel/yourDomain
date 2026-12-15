"""START reproducible local review. Run from project root with python -B."""
import base64
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tarfile
import tomllib

here = Path(__file__).resolve().parent
root = here.parents[1]
if not __debug__ or Path.cwd() != root:
    sys.exit("Run unoptimized from project root")
sys.path.insert(0, str(root / 'experiments/v052'))
import prepare

config = tomllib.loads(Path('protocol/foundry.toml').read_text())['profile']['default']
home = Path(config['solc']).parents[1]
pins = json.loads(Path('protocol/pins.json').read_bytes())
digest = lambda data: hashlib.sha256(data).hexdigest()
for name, expected in pins['tools'].items():
    assert digest((home / name).read_bytes()) == expected
package = home / 'openzeppelin'
cache = Path('local/stage-b')
archive = cache / 'contracts-5.7.0.tgz'
meta = json.loads((cache / 'oz.json').read_bytes())
assert meta['name'] == '@openzeppelin/contracts' and meta['version'] == pins['contractsVersion'] == '5.7.0'
assert base64.b64decode(meta['dist']['integrity'].removeprefix('sha512-'), validate=True) == hashlib.sha512(archive.read_bytes()).digest()
files = {}
with tarfile.open(archive) as tar:
    for path in package.rglob('*'):
        if path.is_file():
            raw = path.read_bytes()
            assert tar.extractfile('package/' + path.relative_to(package).as_posix()).read() == raw
            files[path.relative_to(home).as_posix()] = digest(raw)
assert len(files) == pins['fileCount']
assert digest(json.dumps(files, sort_keys=True, separators=(',', ':')).encode()) == pins['sourceTreeSha256']
print('Verified pins, archive and installed files:', len(files), flush=True)

prepare.WORK = root / 'local/v052/foundation'
project = prepare.prepare('Ap')
(project / 'test/Foundation.t.sol').write_bytes((here / 'Foundation.t.sol').read_bytes())
forge = str(home / 'bin/forge.exe')
subprocess.run([forge, 'test', '--offline', '--force', '--match-contract', 'FoundationTest',
                '--fuzz-seed', '0x0530', '-vv'], cwd=project, check=True, timeout=120)
expected = json.loads(Path('docs/qualification-v052/results.json').read_bytes())['variants']['Ap']['contracts']
for name, entry in expected.items():
    filename = 'Registrar' if name == 'Registrar' else 'DomainRegistry'
    obj = json.loads((project / 'out' / (filename + '.sol') / (name + '.json')).read_bytes())
    for field, key in [('bytecode', 'init'), ('deployedBytecode', 'runtime')]:
        assert digest(bytes.fromhex(obj[field]['object'][2:])) == entry[key + 'TemplateSha256']
    print(name, 'matches both templates')

# Resolve source dependencies from the compiler graph, independent of test-only imports.
info = max((json.loads(p.read_bytes()) for p in (project/'out/build-info').glob('*.json')),
           key=lambda data: len(data['output']['sources']))
sources = info['output']['sources']
pending = ['src/Registrar.sol']
reached = set()
definitions = {}
while pending:
    name = pending.pop()
    if name in reached:
        continue
    reached.add(name)
    data = info['input']['sources'][name]['content'].encode()
    path = project / name
    assert data == path.read_bytes()
    nodes = sources[name]['ast']['nodes']
    deps = [item['absolutePath'] for item in nodes if item['nodeType'] == 'ImportDirective']
    pending.extend(deps)
    for item in nodes:
        if item['nodeType'] == 'ContractDefinition':
            definitions[item['id']] = item
    if path.is_relative_to(package):
        assert files[path.relative_to(home).as_posix()] == digest(data)
        print(path.relative_to(package).as_posix(), digest(data), [Path(dep).stem for dep in deps])
    else:
        print(name, [Path(dep).stem for dep in deps])
for item in definitions.values():
    if item['name'] == 'DomainRegistry':
        print('C3', [definitions[idx]['name'] for idx in item['linearizedBaseContracts']])
assert len(reached) == 19
# END reproducible local review
