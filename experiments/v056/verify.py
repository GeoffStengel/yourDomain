"""START targeted solc CHC verification over the pinned offline SMT-LIB2 bridge."""
import json
import os
import subprocess
import sys

from units import ROOT, digest, ownership, records, record_lengths, induction, reading, stamps, solc, z3

work = ROOT / 'local/v056'
assert work.resolve() == work
work.mkdir(exist_ok=True)
env = {k:v for k,v in os.environ.items() if k.upper() in ('SYSTEMROOT','WINDIR','TEMP','TMP')}
env['PATH'] = env['SYSTEMROOT'] + '\\System32'


def run(args, data, limit):
    job = subprocess.run(args, input=data.encode(), capture_output=True, env=env, cwd=work, timeout=limit)
    if job.returncode:
        raise RuntimeError(job.stderr[:200], job.stdout[:200])
    return job.stdout.decode().replace('\r', '')


def verify(name, source):
    config = dict(engine='chc', targets=['assert'], solvers=['smtlib2'], showProvedSafe=True,
                  showUnproved=True, showUnsupported=True, timeout=3000)
    payload = dict(language='Solidity', sources={'Check.sol':dict(content=source)},
                   settings=dict(modelChecker=config, evmVersion='cancun', viaIR=False,
                                 outputSelection={'*': {'*': ['abi']}}))
    status, answers, checks = {}, {}, {}
    (work / (name+'.sol')).write_bytes(source.encode())
    for iteration in range(4):
        out = json.loads(run([solc,'--standard-json'], json.dumps(payload), 15))
        queries = out.get('auxiliaryInputRequested', {}).get('smtlib2queries', {})
        if not queries:
            break
        if iteration == 3 or set(queries) & answers.keys():
            raise RuntimeError('Unresolved query IDs')
        for key, query in sorted(queries.items()):
            response = run([z3,'-in','-smt2','-T:4','-memory:256'], query+'\n(get-info :reason-unknown)\n', 6)
            first = response.splitlines()[0]
            assert first in ('sat','unsat','unknown','timeout')
            answers[key] = 'unknown' if first == 'timeout' else first
            status[key] = response.strip()[:140] if first == 'unknown' else first
        payload['auxiliaryInput'] = {'smtlib2responses': answers}
    for message in out.get('errors', []):
        code = message.get('errorCode')
        if code in ('9576','6328'):
            offset = message['sourceLocation']['start']
            line = source.encode()[offset:].split(b'\n')[0].decode()
            label = line.split('//')[-1].strip()
            assert label not in checks and '//' in line
            checks[label] = message['message'].splitlines()[0]
        elif code not in ('5667','2018','2072'):
            raise RuntimeError(message['formattedMessage'])
    assert len(checks) == source.count('assert(') and answers
    print(name, checks, flush=True)
    report = dict(sourceSha256=digest(source.encode()), queries=status, checks=checks)
    (work / (name+'.json')).write_bytes((json.dumps(report, indent=2, sort_keys=True)+'\n').encode())
    return report


if __name__ == '__main__':
    cases = {'original': ownership(original=True), 'ownership': ownership(), 'records': records(),
             'lengths': record_lengths(), 'induction': induction(), 'reading': reading(), 'stamps': stamps()}
    required = {
        'original': {'authorized_transfer', 'moved_and_cleared', 'no_double_mint', 'transfer_generation'},
        'stamps': {'both_strictly_older'},
        'reading': {'payment_reset', 'content_reset'},
    }
    required['ownership'] = required['original']
    for name in sys.argv[1:] or required:
        checks = verify(name, cases[name])['checks']
        if name in required:
            expected = dict.fromkeys(required[name], 'CHC: Assertion violation check is safe!')
            if name == 'original':
                expected['authorized_transfer'] = 'CHC: Assertion violation happens here.'
            if checks != expected:
                raise RuntimeError(f'Unexpected compiler verdicts in {name}: {checks}')
# END targeted solc CHC verification
