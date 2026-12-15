"""START one fresh offline adversarial run and a v0.5.4 comparison."""
import json
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(root / 'experiments/v052'))
import run as meter

if not __debug__:
    raise RuntimeError('Assertions required')
protocol = root / 'protocol'
work = root / 'local/v055'
assert work.resolve() == work
work.mkdir(exist_ok=True)
meter.WORK = work
meter.RUNTIME = meter.verify()
reference = json.loads((root / 'docs/integration-v054/results.json').read_bytes())
out = meter.command(protocol, 'security', '--force', '--no-match-contract', 'MoopForkTest',
                    '--fuzz-seed', '0x0550', '-vv')
passed = sorted(re.findall(r'^\[PASS\] (\w+)\(', out, re.M))
assert set(reference['tests']) <= set(passed)
assert len(passed) == int(re.search(r'(\d+) total tests', out)[1])
assert len(re.findall(r'\[PASS\] testFuzz\w+\(.*?runs: 1000,', out)) == 8
assert len(re.findall(r'\[PASS\] invariant\w+\(\) \(runs: 256, calls: 16384, reverts: 0\)', out)) == 2
contracts = meter.compiled(protocol)
assert contracts == reference['contracts']
print(len(passed), 'tests passed, compiler templates unchanged', flush=True)

# Copy current sources byte for byte. Only the historical measurement adapter is needed.
project = work / 'Ap'
files = [protocol / 'foundry.toml', protocol / 'test/Fixtures.sol', *(protocol / 'src').rglob('*.sol')]
for path in files:
    target = project / path.relative_to(protocol)
    assert target.resolve() == target
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(path.read_bytes())
for name, data in [('Measure.t.sol', (root / 'experiments/v052/Measure.t.sol').read_bytes()),
                   ('Flavor.sol', b'// SPDX-License-Identifier: MIT\npragma solidity 0.8.39;\n'
                    b'bool constant SIDE=false; bool constant LEGACY=false; string constant LAYER="";\n')]:
    target = project / 'test' / name
    assert target.resolve() == target
    target.write_bytes(data)
samples = meter.benchmark(project, '55')
assert meter.compiled(project) == contracts
assert samples['values'] == reference['values'] and samples['refunds'] == reference['refunds']
print('All', len(samples['values']), 'meter entries and refunds matched')
report = dict(seed='0x0550', tests=passed, fuzzInputs=8000, invariantCalls=32768, contracts=contracts, **samples)
(work / 'tests.json').write_bytes((json.dumps(report, indent=2, sort_keys=True) + '\n').encode())
# END one fresh offline adversarial run and a v0.5.4 comparison
