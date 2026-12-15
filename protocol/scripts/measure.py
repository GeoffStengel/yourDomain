# START deterministic local receipt capture
import json
from local import Lab, binary, call, dynamic, encode, fresh, project, rpc, verify, word
def capture(lab):
    print('verified',lab.registry,lab.registrar,flush=True)
    receipts=[]
    for label,fee in [('longname',10),('nextname',10),('abc',500),('abcd',200),('abcde',75),('abcdef',40),('abcdefg',20),('a'*9,10),('a'*10,10),('a'*11,10),('a'*12,10),('a'*14,10),('a'*15,10),('z'*63,10)]:
        case='standard '+str(len(label))+(' repeat' if label=='nextname' else '')
        salt=len(lab.rows)+1
        snapshot=rpc('evm_snapshot')
        lab.register(label,fee*9*10**14,True,case.replace('standard','discount'),salt)
        assert rpc('evm_revert',snapshot)
        ident=lab.register(label,fee*10**15,case=case,salt=salt)
        if label=='longname':first=ident
        if label in ('longname','nextname') or len(label)==63:
            for row in lab.rows[-2:]:
                trace=rpc('debug_traceTransaction',row['tx'],{'tracer':'prestateTracer','tracerConfig':{'diffMode':True}})
                assert 'pre' in trace and 'post' in trace
                added=removed=updated=0
                for address in [lab.registry[1],lab.registrar[1]]:
                    pre=trace['pre'].get(address,{}).get('storage',{})
                    post=trace['post'].get(address,{}).get('storage',{})
                    for key in set(pre)|set(post):
                        a=int(pre.get(key,'0'),16)
                        b=int(post.get(key,'0'),16)
                        if a and not b:removed+=1
                        if b and not a:added+=1
                        if a and b and a!=b:updated+=1
                receipts.append([row['case'],added,removed,updated])
    print('slots',receipts,flush=True)
    record=lab.registry
    prefix=bytes.fromhex('e30101701220')
    key=bytes.fromhex('e501017200240801122058'+'66'*31)
    for name,pointer in [('first',prefix+b'a'*32),('replace',prefix+b'b'*32),('maximum',key),('clear',b'')]:
        lab.send(record,'setContent',encode(first,1,96)+dynamic(pointer),lab.buyer,case='record '+name)
        assert binary(call(record,'content',word(first)))==pointer
    lab.send(record,'setPayment',encode(first,1,lab.treasury),lab.buyer)
    lab.send(record,'transferFrom',encode(lab.buyer,lab.other,first),lab.buyer)
    lab.send(record,'transferFrom',encode(lab.other,lab.buyer,first),lab.other,case='return transfer')
    assert int(call(record,'payment',word(first)),16)==0
    probe=lab.deploy('Probe')
    lab.check_runtime(probe)
    result=lab.send(probe,'readTwice',encode(record[1],first),lab.buyer)
    data=result['logs'][0]['data'][2:]
    access=[int(data[:64],16),int(data[64:],16)]
    lab.send(record,'tokenURI',word(ident),lab.buyer,case='max URI transaction')
    lab.send(record,'tokenURI',word(first),lab.buyer,case='8 URI transaction')
    lab.send(lab.registrar,'withdraw',call(lab.registrar,'accrued')[2:],lab.treasury)
    lab.send(lab.registrar,'commit',word(4321),lab.buyer,case='abandoned')
    rpc('evm_increaseTime',86401)
    lab.send(lab.registrar,'commit',word(4321),lab.buyer,case='expired reuse')
    rpc('evm_increaseTime',86401)
    lab.send(lab.registrar,'clearExpired',encode(lab.buyer,4321),lab.other)
    assert int(call(lab.registrar,'pending',encode(lab.buyer,4321)),16)==0
    return dict(rows=lab.rows,slots=receipts,coldWarm=access)
def main():
    verify()
    directory=project/'local/v054'
    directory.mkdir(exist_ok=True)
    with fresh() as accounts:
        output=capture(Lab(accounts))
    target=directory/'receipts.json'
    print('transactions',len(output['rows']),'owner reads',output['coldWarm'])
    if target.exists():
        previous=json.loads(target.read_bytes())
        for run in (previous,output):
            for row in run['rows']:row.pop('tx')
        assert previous==output,'gas, value or storage changed'
        print('exact receipt gas and storage match')
    else:
        with target.open('x') as file:file.write(json.dumps(output,indent=2)+'\n')
if __name__=='__main__':main()
# END deterministic local receipt capture
