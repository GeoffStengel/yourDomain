"""START isolated comparison. No network, deployment scripts, RPC endpoints or signing."""
import hashlib
import json
import os
import re
import subprocess
import tomllib
from pathlib import Path

from prepare import REFERENCE, REPORT, SIDE, VARIANTS, WORK, prepare

SEEDS = ('0x0520', '0x0521')
INSTALL = Path(tomllib.loads((REFERENCE/'foundry.toml').read_text())['profile']['default']['solc']).parents[1]
FORGE = INSTALL/'bin/forge.exe'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def verify():
    if not __debug__:
        raise RuntimeError('Assertions must be enabled')
    pins = json.loads((REFERENCE/'pins.json').read_bytes())
    for path, expected in pins['tools'].items():
        assert digest((INSTALL/path).read_bytes()) == expected
    oz = {p.relative_to(INSTALL).as_posix():digest(p.read_bytes())
          for p in (INSTALL/'openzeppelin').rglob('*') if p.is_file()}
    assert len(oz) == pins['fileCount']
    assert digest(json.dumps(oz,sort_keys=True,separators=(',',':')).encode()) == pins['sourceTreeSha256']
    runtime = (WORK.parent/'v050/moop-runtime.hex').read_text().strip()
    assert digest(bytes.fromhex(runtime[2:])) == '0fe21a35732a072fdb1d5666fa2a86568516213b2327f5a7390d5202466c123b'
    return runtime


def command(project, tag, *args):
    env = {k:v for k,v in os.environ.items() if k.upper() in
           ('SYSTEMROOT','SYSTEMDRIVE','TEMP','TMP','WINDIR','USERPROFILE','COMSPEC')}
    env.update(YD_MOOP_RUNTIME=RUNTIME,NO_COLOR='1')
    result = subprocess.run([FORGE,'test','--offline',*args],cwd=project,env=env,
                            stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=180)
    log = WORK / (project.name+'-'+tag)
    log.with_suffix('.txt').write_bytes(result.stdout)
    log.with_suffix('.err').write_bytes(result.stderr)
    output = result.stdout.decode(errors='replace')
    if result.returncode or '0 failed, 0 skipped' not in output:
        raise RuntimeError(project.name,tag,output[-800:],result.stderr[:500])
    return output


def coverage(project,seed):
    rebuild = ['--force'] if seed == SEEDS[0] else []
    out = command(project,seed,*rebuild,'--no-match-contract','MoopForkTest|CompareGas','--fuzz-seed',seed,'-vv')
    passes = re.findall(r'^\[PASS\] (\w+)\(',out,re.M)
    total = int(re.search(r'(\d+) total tests',out)[1])
    assert len(passes)==total and 'testPinnedRuntimeEligibilityAtReveal' in passes
    fuzz = re.findall(r'\[PASS\] (testFuzz\w+)\(.*?runs: 1000,',out)
    state = re.findall(r'\[PASS\] (invariant\w+)\(\) \(runs: 256, calls: 16384, reverts: 0\)',out)
    assert len(state)==(1 if project.name=='A' else 2)
    assert len(fuzz)==(6 if project.name=='A' else 7)
    samples=re.findall(r'synthetic catalog size: (\d+)\s+suffix lookup: (\d+)\s+quote: (\d+)\s+resolve last: (\d+)',out)
    catalog={n:dict(lookup=int(s),quote=int(q),resolve=int(r)) for n,s,q,r in samples}
    assert sorted(catalog)==['1','10','100','1000']
    return dict(passed=total,tests=sorted(passes),fuzz=sorted(fuzz),invariants=sorted(state),catalog=catalog)


def benchmark(project,attempt):
    flags = ['--match-contract','CompareGas','--isolate']
    if project.name=='A':
        flags += ['--no-match-test','testPaymentFirst|testLongPointer']
    logs = command(project,'gas'+attempt,*flags,'-vv')
    raw = {label:int(value) for label,value in re.findall(r'^  ([\w ]+): (\d+)$',logs,re.M)}
    trace = command(project,'trace'+attempt,*flags,'--match-test','testConstruction','-vvvv')
    creates = re.findall(r'\[(\d+)\].*?new (Registrar|SeparateStamped|SeparateCompact)@',trace)
    assert len(creates)==1+(project.name in SIDE),creates
    refunds = {k[:-7]:v for k,v in raw.items() if k.endswith(' refund')}
    net = {k:v-refunds.get(k,0) for k,v in raw.items() if not k.endswith(' refund')}
    assert net['creation']==int(creates[0][0])
    net.setdefault('layer creation',0)
    assert net['layer creation']==(int(creates[1][0]) if len(creates)>1 else 0)
    net['stack creation']=net['creation']+net['layer creation']
    for case in ['first','repeat','discount','0','100','1000']:
        net[case+' total']=net[case+' commit']+net[case+' reveal']
    if project.name!='A':
        net['both payment first']=net['payment initial']+net['content after payment']
        net['both content first']=net['content initial']+net['payment after content']
    assert net['transfer populated']==net['transfer empty']
    assert net['occupied record words']==(6 if project.name in ('Ap','B') else 5)
    if project.name=='A':
        assert net['creation']==5976706
    return dict(values=net,refunds=refunds)


def complexity(source,variant):
    main = (source/'DomainRegistry.sol').read_text()+'\n'+(source/'Registrar.sol').read_text()
    if variant!='A':
        blocks = (source/'Records.sol').read_text()
        types = ['IRecords','RecordRules','Compact' if variant in ('C','Bc') else 'Stamped']
        if variant in SIDE:
            types += ['IState','Separate','Separate'+types[2]]
        for name in types:
            match=re.search(r'^(?:abstract contract|contract|interface) '+name+r'\b.*?^}',blocks,re.M|re.S)
            main+='\n'+match[0]
    lines = [s for line in main.splitlines() if (s:=line.strip()) and
             not s.startswith(('//','import ','pragma ')) and s not in ('{','}')]
    return dict(lines=len(lines),functions=sum(s.startswith(('function ','constructor(')) for s in lines))


def compiled(project):
    builds = list((project/'out/build-info').glob('*.json'))
    build = max((json.loads(p.read_bytes()) for p in builds),key=lambda b:len(b['input']['sources']))
    opts=build['input']['settings']
    assert build['solcVersion']=='0.8.39' and opts['evmVersion']=='cancun'
    assert not opts['viaIR'] and not opts['optimizer']['enabled'] and not opts['optimizer']['details']['yul']
    for path,item in build['input']['sources'].items():
        assert (project/path).read_bytes()==item['content'].encode()
    result={}
    names=['Registrar','DomainRegistry','DemoCatalog']
    if project.name in SIDE:
        names.append('SeparateStamped' if project.name=='B' else 'SeparateCompact')
    for name in names:
        obj=json.loads(next((project/'out').glob('*.sol/'+name+'.json')).read_bytes())
        runtime=bytes.fromhex(obj['deployedBytecode']['object'][2:])
        code=bytes.fromhex(obj['bytecode']['object'][2:])
        evm=next(c[name]['evm'] for c in build['output']['contracts'].values() if name in c)
        assert runtime.hex()==evm['deployedBytecode']['object'] and code.hex()==evm['bytecode']['object']
        init=len(code)+32*sum(len(a['inputs']) for a in obj['abi'] if a['type']=='constructor')
        assert len(runtime)<=24576 and init<=49152
        if project.name=='A':
            old=json.loads((REPORT.parent/'security-v050/compiler.json').read_bytes())['artifacts'][name]
            assert digest(runtime)==old['runtimeTemplateSha256'] and digest(code)==old['creationSha256']
        result[name]=dict(init=init,runtime=len(runtime),runtimeTemplateSha256=digest(runtime),
                          initTemplateSha256=digest(code),methods=len(obj['methodIdentifiers']))
    return result


def run(variant):
    path=prepare(variant)
    first,second=[coverage(path,s) for s in SEEDS]
    assert first==second
    gas=benchmark(path,'1')
    assert gas==benchmark(path,'2')
    contracts=compiled(path)
    result=dict(contracts=contracts,complexity=complexity(path/'src',variant),coverage=first,**gas)
    print(variant,first['passed'],'tests per seed, deployment',gas['values']['stack creation'],flush=True)
    (WORK/(variant+'-result.json')).write_text(json.dumps(result,indent=2))
    return result


if __name__=='__main__':
    RUNTIME=verify()
    results={variant:run(variant) for variant in VARIANTS}
    REPORT.mkdir(exist_ok=True)
    (REPORT/'results.json').write_text(json.dumps(dict(seeds=SEEDS,variants=results),indent=2,sort_keys=True)+'\n')
# END isolated comparison
