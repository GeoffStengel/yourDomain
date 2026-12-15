"""START local SMTChecker preparation for one abstract ownership transition."""
import json
from pathlib import Path
import subprocess
import tomllib
from hashlib import sha256

project = Path(__file__).resolve().parents[1]
pins = json.loads((project / 'pins.json').read_bytes())
compiler = Path(tomllib.loads((project / 'foundry.toml').read_text())['profile']['default']['solc'])
if sha256(compiler.read_bytes()).hexdigest() != pins['tools']['bin/solc.exe']:
    raise RuntimeError('Unknown compiler')

# A specification model. Receiver callbacks, EVM storage and ERC-721 internals are outside it.
source = """// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;
contract Transition {
    function check(address oldOwner, address holder, address caller, uint256 epoch,
                   uint256 oldStamp, uint256 expected, bool approved) external pure {
        require(epoch > 0 && epoch < type(uint256).max && oldStamp <= epoch);
        require(oldOwner != address(0) && holder != address(0));
        uint256 current = epoch + 1;
        bool mayWrite = caller == holder && expected == current;
        bool mayTransfer = caller == holder || approved;
        assert(!(caller == oldOwner && oldOwner != holder && mayWrite));
        assert(!(mayTransfer && caller != holder && mayWrite));
        assert(!(expected == epoch && mayWrite));
        uint256 siblingStamp = oldStamp;
        assert(siblingStamp != current);
    }
}
"""
folder = project.parent / 'local/v054/smt'
if folder.resolve() != folder:
    raise RuntimeError('Unexpected work directory')
folder.mkdir(parents=True, exist_ok=True)
for name, text in [('intended', source), ('negative', source.replace('epoch + 1', 'epoch'))]:
    for solver in ['z3', 'smtlib2']:
        settings = {'modelChecker': {'engine': 'chc', 'targets': ['assert'], 'timeout': 5000,
                                     'showProvedSafe': True, 'solvers': [solver]},
                    'outputSelection': {'*': {'*': ['abi']}}}
        payload = {'language': 'Solidity', 'sources': {'Transition.sol': {'content': text}}, 'settings': settings}
        result = subprocess.run([compiler, '--standard-json'], input=json.dumps(payload).encode(),
                                capture_output=True, check=True, timeout=45)
        output = json.loads(result.stdout)
        queries = output.get('auxiliaryInputRequested', {}).get('smtlib2queries', {})
        print(name, solver, 'exported queries', len(queries))
        for error in output.get('errors', []):
            print(error.get('errorCode'), error['message'][:180])
            if error['severity'] == 'error':
                raise RuntimeError('Probe compilation failed')
        if solver == 'smtlib2':
            (folder / (name + '.json')).write_text(json.dumps(payload, indent=2), encoding='utf8')
            (folder / (name + '-queries.json')).write_text(json.dumps(queries, indent=2), encoding='utf8')
# END local SMTChecker preparation
