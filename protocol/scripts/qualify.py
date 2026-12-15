"""START A+ integration qualification with pinned offline tools. Run with python -B."""
import json
from pathlib import Path
import re
import sys

protocol = Path(__file__).resolve().parents[1]
root = protocol.parent
historical = root / 'experiments/v052'
sys.path.insert(0, str(historical))
import run as comparison

work = root / 'local/v054'
if not __debug__ or work.resolve() != work:
    raise RuntimeError('Use normal Python and a local working directory')
work.mkdir(exist_ok=True)
comparison.WORK = work
comparison.RUNTIME = comparison.verify()


def suite(seed):
    output = comparison.command(protocol, seed, '--force', '--no-match-contract', 'MoopForkTest',
                                '--fuzz-seed', seed, '-vv')
    cases = re.findall(r'^\[PASS\] (\w+)\(', output, re.M)
    assert len(cases) == int(re.search(r'(\d+) total tests', output)[1])
    assert 'testPinnedRuntimeEligibilityAtReveal' in cases
    fuzz = re.findall(r'\[PASS\] (testFuzz\w+)\(.*?runs: 1000,', output)
    state = re.findall(r'\[PASS\] (invariant\w+)\(\) \(runs: 256, calls: 16384, reverts: 0\)', output)
    assert len(fuzz) == 8 and len(state) == 2
    samples = re.findall(r'synthetic catalog size: (\d+)\s+suffix lookup: (\d+)\s+quote: (\d+)\s+resolve last: (\d+)', output)
    catalog = {n: dict(lookup=int(s), quote=int(q), resolve=int(r)) for n, s, q, r in samples}
    assert set(catalog) == {'1', '10', '100', '1000'}
    builds = list((protocol / 'out/build-info').glob('*.json'))
    assert len(builds) == 1
    build = json.loads(builds[0].read_bytes())
    sources = build['input']['sources']
    assert all(p.relative_to(protocol).as_posix() in sources
               for folder in ('src', 'test') for p in (protocol / folder).rglob('*.sol'))
    print(seed, len(cases), 'passing cases,', len(fuzz), 'fuzz properties,', len(state), 'invariants', flush=True)
    return dict(tests=sorted(cases), fuzz=sorted(fuzz), invariants=sorted(state), catalog=catalog,
                contracts=comparison.compiled(protocol), compiler=build['solcLongVersion'],
                dependencies={n.split('/openzeppelin/')[1]: comparison.digest(v['content'].encode())
                              for n, v in sources.items() if '/openzeppelin/' in n})


def replay(contracts):
    # Original probes, current source bytes. No registry generator or variant substitution.
    project = work / 'Ap'

    def save(relative, data):
        path = project / relative
        if path.resolve() != path:
            raise ValueError('Unexpected replay directory')
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)

    save('foundry.toml', (protocol / 'foundry.toml').read_bytes())
    for source in (protocol / 'src').rglob('*.sol'):
        save(source.relative_to(protocol), source.read_bytes())
    for name in ('Gates.t.sol', 'Measure.t.sol'):
        save('test/' + name, (historical / name).read_bytes())
    fixture = (protocol / 'test/Fixtures.sol').read_text()
    fixture = fixture.replace('    DemoCatalog catalog;', '    DomainRegistry layer;\n    DemoCatalog catalog;')
    fixture = fixture.replace('        catalog = domains.catalog();', '        layer = domains;\n        catalog = domains.catalog();')
    save('test/Fixtures.sol', fixture.encode())
    save('test/Flavor.sol', b'// SPDX-License-Identifier: MIT\npragma solidity 0.8.39;\n'
         b'bool constant SIDE=false; bool constant LEGACY=false; string constant LAYER="";\n')
    output = comparison.command(project, 'gates', '--force', '--match-path', 'test/Gates.t.sol',
                                '--fuzz-seed', '0x0520', '-vv')
    gates = sorted(re.findall(r'^\[PASS\] (\w+)\(', output, re.M))
    assert 'invariantCurrentOwnerRecordsOnly' in gates
    first = comparison.benchmark(project, '1')
    assert first == comparison.benchmark(project, '2')
    assert comparison.compiled(project) == contracts
    print('Historical gates', len(gates), 'both benchmark passes and all templates match')
    return dict(replayed=gates, **first)


seeds = ['0x0540', '0x0541']
result = suite(seeds[0])
assert result == suite(seeds[1])
result.update(replay(result['contracts']))
result.update(seeds=seeds)
(work / 'results.json').write_bytes((json.dumps(result, sort_keys=True, indent=2) + '\n').encode())
# END A+ integration qualification
