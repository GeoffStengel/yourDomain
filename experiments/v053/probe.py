"""START offline SMTChecker capability and polarity controls. No contract output."""
import json
from pathlib import Path
import subprocess
import tomllib

root = Path(__file__).resolve().parents[2]
solc = tomllib.loads((root / 'protocol/foundry.toml').read_text())['profile']['default']['solc']
rate = (root / 'protocol/src/Registrar.sol').read_text().split('    function _rate', 1)[1].split('    function _eligible', 1)[0]
for solver in ('z3', 'smtlib2'):
    for expected in (90, 91):
        source = f"""// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
contract Probe {{
    function _rate{rate}
    function check(uint256 length) external pure {{
        require(length >= 3 && length <= 63);
        uint256 fee = _rate(length);
        uint256 reduced = fee - fee * 1000 / 10000;
        assert(100 * reduced == {expected} * fee);
    }}
}}"""
        settings = {'modelChecker': {'engine': 'chc', 'targets': ['assert'], 'solvers': [solver],
                                     'showProvedSafe': True, 'timeout': 5000},
                    'outputSelection': {'*': {'*': ['abi']}}}
        payload = {'language': 'Solidity', 'sources': {'Probe.sol': {'content': source}}, 'settings': settings}
        result = subprocess.run([solc, '--standard-json'], input=json.dumps(payload).encode(),
                                capture_output=True, timeout=30, check=True)
        output = json.loads(result.stdout)
        queries = output.get('auxiliaryInputRequested', {}).get('smtlib2queries', {})
        print(solver, expected, 'queries exported', len(queries))
        for item in output.get('errors', []):
            print(item.get('errorCode'), item['message'][:300])
            if item['severity'] == 'error':
                raise RuntimeError(item['message'])
# END offline solver probe
