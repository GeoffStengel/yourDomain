"""START offline checks for the sender guard and the unchanged surrounding protocol."""
import json
from pathlib import Path
import re
import sys

from units import ROOT, digest

sys.path.insert(0, str(ROOT / 'experiments/v052'))
import run as meter

protocol = ROOT / 'protocol'
work = ROOT / 'local/v056'
assert work.resolve() == work
work.mkdir(exist_ok=True)
meter.WORK = work
meter.RUNTIME = meter.verify()
baseline = json.loads((ROOT / 'docs/qualification-v055/tests.json').read_bytes())
old_deps = json.loads((ROOT / 'docs/integration-v054/results.json').read_bytes())['dependencies']
seed = '0x0560'
logs = meter.command(protocol, 'regression', '--force', '--no-match-contract', 'MoopForkTest',
                     '--fuzz-seed', seed, '-vv')
cases = sorted(re.findall(r'^\[PASS\] (\w+)\(', logs, re.M))
assert len(cases) == len(baseline['tests']) + 5 and set(baseline['tests']) <= set(cases)
assert len(cases) == int(re.search(r'(\d+) total tests', logs)[1])
assert len(re.findall(r'\[PASS\] testFuzz\w+\(.*?runs: 1000,', logs)) == 8
assert len(re.findall(r'\[PASS\] invariant\w+\(\) \(runs: 256, calls: 16384, reverts: 0\)', logs)) == 2
contracts = meter.compiled(protocol)
build_file, = (protocol / 'out/build-info').glob('*.json')
inputs = json.loads(build_file.read_bytes())['input']['sources']
assert {k.split('/openzeppelin/')[1]: digest(v['content'].encode())
        for k, v in inputs.items() if '/openzeppelin/' in k} == old_deps
print(len(cases), 'cases, pinned sources verified', flush=True)

# Direct byte copies, only historical measurement probes in the isolated comparison.
sample = work / 'Ap'
def save(name, data):
    dest = sample / name
    assert dest.resolve() == dest
    dest.parent.mkdir(exist_ok=True, parents=True)
    dest.write_bytes(data)


for path in [protocol/'foundry.toml', protocol/'test/Fixtures.sol', *(protocol/'src').rglob('*.sol')]:
    save(path.relative_to(protocol), path.read_bytes())
save('test/Measure.t.sol', (ROOT/'experiments/v052/Measure.t.sol').read_bytes())
save('test/Flavor.sol', b'// SPDX-License-Identifier: MIT\npragma solidity 0.8.39;\n'
     b'bool constant SIDE=false; bool constant LEGACY=false; string constant LAYER="";\n')
# Avoid stale build-info when this project was previously used for an intermediate patch.
meter.command(sample, 'clean', '--force', '--match-contract', 'CompareGas',
              '--match-test', 'testConstruction', '--isolate', '-vv')
samples = meter.benchmark(sample, '56')
assert meter.compiled(sample) == contracts
assert set(samples['values']) == set(baseline['values'])
delta = {k:v-baseline['values'][k] for k,v in samples['values'].items() if v != baseline['values'][k]}
print('gas differences', delta)


def shape(directory, name):
    obj = json.loads(next((directory / 'out').glob('*.sol/' + name + '.json')).read_bytes())
    layout = obj['storageLayout']
    fields = [(f['label'], f['slot'], f['offset'], layout['types'][f['type']]['label']) for f in layout['storage']]
    return fields, obj['methodIdentifiers']


for name in contracts:
    old = ROOT / 'local/v055/Ap'
    assert old.is_dir()
    prior = json.loads(next((old/'out').glob('*.sol/' + name + '.json')).read_bytes())
    assert digest(bytes.fromhex(prior['deployedBytecode']['object'][2:])) == baseline['contracts'][name]['runtimeTemplateSha256']
    assert shape(old, name) == shape(protocol, name) == shape(sample, name)
    print(name, 'layout and selectors match', contracts[name]['runtime'])
sources = {p.name:digest(p.read_bytes()) for p in (protocol / 'src').glob('*.sol')}
report = dict(seed=seed, tests=cases, fuzzInputs=8000, invariantCalls=32768, contracts=contracts,
              gasChanges=delta, sourceSha256=sources, selectorsAndLayoutMatch=True, **samples)
(work/'integrated.json').write_bytes((json.dumps(report, sort_keys=True, indent=2)+'\n').encode())
# END offline checks
