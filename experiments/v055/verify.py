"""START offline CHC bridge. Only count results confirmed by the pinned Solidity compiler."""
from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess as sp
import sys
import tomllib

from harness import PROJECT, ROOT, ownership, authorization, records, economics, catalog, lifecycle, mint, profile_check

if not __debug__:
    raise RuntimeError('Assertions are required')
work = ROOT / 'local/v055'
tool = work / 'z3-4.15.4/z3.exe'
profile = tomllib.loads((PROJECT / 'foundry.toml').read_text())['profile']['default']
solc = Path(profile['solc'])
package = solc.parents[1] / 'openzeppelin'
pins = json.loads((PROJECT / 'pins.json').read_bytes())
digest = lambda raw: sha256(raw).hexdigest()
assert digest(tool.read_bytes()) == '7216cbdf7160d014a8f7032af033a17512448199cf4f464c09302d8869c2288d'
assert digest(solc.read_bytes()) == pins['tools']['bin/solc.exe']
env = {k: v for k, v in os.environ.items() if k.upper() in ('SYSTEMROOT', 'WINDIR', 'TEMP', 'TMP')}
env['PATH'] = env['SYSTEMROOT'] + '\\System32'


def compile_json(payload):
    run = sp.run([solc, '--standard-json'], input=json.dumps(payload).encode(), cwd=work,
                 env=env, capture_output=True, timeout=25, check=True)
    result = json.loads(run.stdout)
    for item in result.get('errors', []):
        if item['severity'] == 'error':
            raise ValueError(item['formattedMessage'])
    return result


def verify(name, text, engine='chc'):
    settings = {'engine': engine, 'targets': ['assert'], 'solvers': ['smtlib2'],
                'showProvedSafe': True, 'showUnproved': True, 'showUnsupported': True, 'timeout': 4000}
    request = {'language': 'Solidity', 'sources': {'Check.sol': {'content': text}},
               'settings': {'modelChecker': settings, 'evmVersion': 'cancun', 'viaIR': False,
                            'outputSelection': {'*': {'*': ['abi']}}}}
    initial = compile_json(request)
    queries = initial.get('auxiliaryInputRequested', {}).get('smtlib2queries', {})
    final = initial
    responses, answers = {}, {}
    for _ in range(5):
        if not queries:
            break
        assert not set(queries).intersection(responses)
        print(name, len(queries), 'queries', sum(map(len, queries.values())), 'bytes', flush=True)
        for key, query in sorted(queries.items()):
            probe = query + ('\n(get-info :reason-unknown)\n' if engine == 'chc' else '')
            result = sp.run([tool, '-in', '-smt2', '-T:5', '-memory:256'], cwd=work, env=env,
                            input=probe.encode(), capture_output=True, timeout=10)
            answer = result.stdout.decode().replace('\r', '').strip()
            status = answer.split('\n')[0]
            if status not in ('sat', 'unsat', 'unknown', 'timeout'):
                raise RuntimeError(answer[:200], result.stderr[:150])
            # BMC emits get-value after check-sat, even when there is no satisfying assignment.
            if result.returncode and not (engine == 'bmc' and status == 'unsat' and 'model is not available' in answer):
                if status != 'timeout':
                    raise RuntimeError(answer[:200])
            responses[key] = 'unknown' if status == 'timeout' else status
            answers[key] = answer[:180] if status == 'unknown' else status
        if engine == 'bmc':
            # Windows solc can reorder BMC declarations between runs. Never substitute a different query hash.
            # Archive Z3's answer for each raw query without assigning a compiler verdict.
            return dict(engine=engine, sourceSha256=digest(text.encode()), queries=answers,
                        diagnostics=[dict(code=e.get('errorCode'), message=e['message'].split('\n')[0])
                                     for e in initial.get('errors', [])])
        request['auxiliaryInput'] = {'smtlib2responses': responses}
        final = compile_json(request)
        queries = final.get("auxiliaryInputRequested", {}).get("smtlib2queries", {})
    assert not final.get('auxiliaryInputRequested', {}).get('smtlib2queries')
    diagnostics = []
    for e in final.get('errors', []):
        at = e.get('sourceLocation', {}).get('start', -1)
        line = text[at:].split('\n')[0] if at >= 0 else ''
        label = line.split('//')[-1].strip() if '//' in line else line[:72]
        code = e.get('errorCode', '')
        msg = e['message'].split('\n')[0]
        print(code, label, msg[:85])
        diagnostics.append(dict(code=code, label=label, message=msg))
    return dict(engine=engine, sourceSha256=digest(text.encode()), queries=answers, diagnostics=diagnostics)


units = dict(Ownership=ownership(package), Records=records(), Economics=economics(), DemoCatalog=catalog(),
             Lifecycle=lifecycle(), Authorization=authorization(package), Mint=mint(package),
             Profile=profile_check(), RecordsStep=records(inductive=True))
for control in ('intended', 'negative'):
    payload = json.loads((ROOT / ('local/v054/smt/' + control + '.json')).read_bytes())
    units[control] = payload['sources']['Transition.sol']['content']

summary = {}
if set(sys.argv[1:]) - units.keys():
    raise ValueError('Unknown unit. Choose from ' + ', '.join(units))
for key, source in units.items():
    if len(sys.argv) == 1 or key in sys.argv:
        summary[key] = verify(key, source, 'bmc' if key == 'RecordsStep' else 'chc')
if len(sys.argv) == 1:
    (work / 'formal.json').write_bytes((json.dumps(summary, indent=2, sort_keys=True) + '\n').encode())
    assert len([d for d in summary['intended']['diagnostics'] if d['code'] == '9576']) == 4
    violations = [d for d in summary['negative']['diagnostics'] if 'violation happens here' in d['message']]
    assert len(violations) == 2, 'Negative control failed'
# END offline CHC bridge
