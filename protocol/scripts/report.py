# START collect compiler and filesystem measurements without network access
import json, hashlib
from pathlib import Path

root = Path(__file__).resolve().parents[1]
output = root/'out'
destination = root.parent/'local/v054'
destination.mkdir(parents=True, exist_ok=True)
summary = {}
sizes = {'sourceArtifacts':0,'testArtifacts':0,'dependencyArtifacts':0,'buildInfo':0}
for path in sorted(output.glob('*/*.json')):
    if path.parent.name == 'build-info':
        category = 'buildInfo'
    elif (root/'test'/path.parent.name).exists():
        category = 'testArtifacts'
    elif path.parent.name in {'Registrar.sol','DomainRegistry.sol','Records.sol','Comparisons.sol'}:
        category = 'sourceArtifacts'
    else:
        category = 'dependencyArtifacts'
    sizes[category] += path.stat().st_size
    if category != 'sourceArtifacts' and path.stem not in {'LogicOne','LogicTwo','LayoutFixture'}:
        continue
    artifact = json.loads(path.read_bytes())
    creation = bytes.fromhex(artifact['bytecode']['object'][2:])
    runtime = bytes.fromhex(artifact['deployedBytecode']['object'][2:])
    constructor = next((a for a in artifact['abi'] if a['type']=='constructor'),{'inputs':[]})
    assert all(a['type'] in ('address','uint8','uint16') for a in constructor['inputs'])
    init = len(creation)+32*len(constructor['inputs'])
    assert init<=49152 and len(runtime)<=24576
    storage = artifact['storageLayout']
    summary[path.stem] = {
        'creationBytes':len(creation),'withArgumentsBytes':init,'runtimeBytes':len(runtime),
        'creationSha256':hashlib.sha256(creation).hexdigest(),
        'runtimeTemplateSha256':hashlib.sha256(runtime).hexdigest(),
        'storage':[dict(slot=int(s['slot']),offset=s['offset'],name=s['label'],
                        type=storage['types'][s['type']]['label']) for s in storage['storage']]
    }
    print(path.stem,len(creation),init,len(runtime))
sizes['totalOutput'] = sum(p.stat().st_size for p in output.rglob('*') if p.is_file())
sizes['cache'] = sum(p.stat().st_size for p in (root/'cache').rglob('*') if p.is_file())
print(sizes)
(destination/'compiler.json').write_text(json.dumps(dict(artifacts=summary,bytes=sizes),indent=2)+'\n')
# END collect compiler and filesystem measurements
