# START offline deploy and integration checks
import base64, hashlib, json, subprocess as sp
import xml.etree.ElementTree as XML
from pathlib import Path
from chain import fresh, home, rpc
root=Path(__file__).resolve().parents[1]
project=root.parent
artifacts={}
for path in (root/'out').glob('*.sol/*.json'):
    artifacts[path.stem]=json.loads(path.read_bytes())
def verify():
    if not __debug__:raise RuntimeError('assertions required')
    pins=json.loads((root/'pins.json').read_bytes())
    for name,expected in pins['tools'].items():
        assert hashlib.sha256((home/name).read_bytes()).hexdigest()==expected,name
    sources = {p.relative_to(home).as_posix():hashlib.sha256(p.read_bytes()).hexdigest()
               for p in (home/'openzeppelin').rglob('*') if p.is_file()}
    encoded = json.dumps(sources,sort_keys=True,separators=(',',':')).encode()
    assert len(sources)==pins['fileCount'] and hashlib.sha256(encoded).hexdigest()==pins['sourceTreeSha256']
    assert json.loads((home/'openzeppelin/package.json').read_bytes())['version']==pins['contractsVersion']
    inputs=list((root/'out/build-info').glob('*.json'))
    assert len(inputs)==1 and artifacts, 'clean offline build required'
    covered=set()
    for file in inputs:
        build=json.loads(file.read_bytes())
        options=build['input']['settings']
        assert build['solcVersion']=='0.8.39' and options['evmVersion']=='cancun'
        assert not options['viaIR'] and not options['optimizer']['enabled'] and not options['optimizer']['details']['yul']
        units={'src/Registrar.sol':['Registrar'],'src/DomainRegistry.sol':['DomainRegistry','DemoCatalog'],
               'test/Fixtures.sol':['MockMoop','Probe']}
        for unit,names in units.items():
            for name in names:
                evm=build['output']['contracts'][unit][name]['evm']
                artifact=artifacts[name]
                for part in ('bytecode','deployedBytecode'):
                    assert artifact[part]['object']=='0x'+evm[part]['object']
                assert artifact['methodIdentifiers']==evm['methodIdentifiers']
                key='immutableReferences'
                assert artifact['deployedBytecode'].get(key,{})==evm['deployedBytecode'].get(key,{})
        for name,source in build['input']['sources'].items():
            assert 'abicoder v1' not in source['content']
            path=root/name
            assert path.read_bytes()==source['content'].encode(),name
            covered.add(path.resolve())
    assert all(p.resolve() in covered for directory in ('src','test') for p in (root/directory).rglob('*.sol'))
def word(value):
    return f'{int(value,16) if isinstance(value,str) else value:064x}'
def dynamic(value):
    data=value if isinstance(value,bytes) else value.encode()
    return word(len(data))+data.hex().ljust(64*((len(data)+31)//32),'0')
def encode(*args):
    return ''.join(word(v) for v in args)
def addr(output):return '0x'+output[-40:]
def binary(output):
    size=int(output[66:130],16)
    return bytes.fromhex(output[130:130+2*size])
def string(output):
    return binary(output).decode()
def method(instance,name,args=''):
    selector,=[hexcode for sig,hexcode in artifacts[instance[0]]['methodIdentifiers'].items() if sig.split('(')[0]==name]
    return '0x'+selector+args
def call(instance,name,args=''):
    return rpc('eth_call',dict(to=instance[1],data=method(instance,name,args)),'latest')
class Lab:
    def __init__(self,accounts):
        self.deployer,self.buyer,self.other,self.treasury=accounts[:4]
        self.rows=[]
        self.registrar=self.deploy('Registrar',word(self.treasury))
        self.registry=('DomainRegistry',addr(call(self.registrar,'registry')))
        self.catalog=('DemoCatalog',addr(call(self.registry,'catalog')))
        self.token=('MockMoop','0x75965be2a4c8ba0e9003a512c1914b71e4101ef0')
        opened=int(rpc('eth_getBlockByNumber','latest',False)['timestamp'],16)+3600
        self.check_runtime(self.registrar,self.registry[1],self.treasury)
        self.check_runtime(self.registry,self.catalog[1],self.registrar[1])
        self.check_runtime(self.catalog,opened)
        assert int(call(self.catalog,'thirdOpening'),16)==opened
        assert addr(call(self.registry,'registrar'))==self.registrar[1]
        assert addr(call(self.registrar,'treasury'))==self.treasury
        assert addr(call(self.registrar,'moop'))==self.token[1]
        assert int(call(self.registry,'minimumLength'),16)==3
        assert int(call(self.registrar,'discountBps'),16)==1000
        assert int(call(self.registrar,'minimumMoopBalance'),16)==10**18
        assert rpc('eth_getCode',self.token[1],'latest')=='0x'
        rpc('anvil_setCode',self.token[1],artifacts['MockMoop']['deployedBytecode']['object'])
        self.check_runtime(self.token)
        for ext in (1,2):self.send(self.catalog,'add',word(ext),self.other)
        self.send(self.token,'set',encode(self.buyer,10**18),self.other)
    def transact(self,label,sender,data,to=None,value=0):
        request={'from':sender,'gas':hex(15000000),'data':data,'value':hex(value)}
        if to:request['to']=to
        tx=rpc('eth_sendTransaction',request)
        receipt=rpc('eth_getTransactionReceipt',tx)
        assert receipt and receipt['status']=='0x1',label
        self.rows.append(dict(case=label,gas=int(receipt['gasUsed'],16),valueWei=value,tx=tx))
        return receipt
    def send(self,instance,name,args,sender,value=0,case=None):
        return self.transact(case or instance[0]+'.'+name,sender,method(instance,name,args),instance[1],value)
    def deploy(self,name,args=''):
        data=artifacts[name]['bytecode']['object']+args
        assert (len(data)-2)//2<=49152
        receipt=self.transact('deploy '+name,self.deployer,data)
        return name,receipt['contractAddress']
    def check_runtime(self,instance,*values):
        data=artifacts[instance[0]]['deployedBytecode']
        code=bytearray.fromhex(data['object'][2:])
        actual=bytes.fromhex(rpc('eth_getCode',instance[1],'latest')[2:])
        assert 0<len(actual)<=24576
        words=[]
        for references in data.get('immutableReferences',{}).values():
            start=references[0]['start']
            value=actual[start:start+32]
            words.append(value.hex())
            for ref in references:
                assert ref['length']==32
                offset=ref['start']
                code[offset:offset+32]=value
        assert sorted(words)==sorted(map(word,values)) and actual==code,instance
    def register(self,label,fee,discount=False,case='standard',salt=None):
        if salt is None:salt=len(self.rows)+1
        request=encode(1,224,self.buyer,salt,int(discount),fee,1900000000)+dynamic(label)
        key=call(self.registrar,'digest',encode(self.buyer,64)+request)
        self.send(self.registrar,'commit',key[2:],self.buyer,case=case+' commit')
        rpc('evm_increaseTime',121)
        self.send(self.registrar,'reveal',word(32)+request,self.buyer,fee,case+' reveal')
        params=encode(1,64)+dynamic(label)
        assert addr(call(self.registry,'resolve',params))==self.buyer
        return call(self.registry,'identify',params)
def integration(lab):
    vectors=json.loads(sp.check_output(['node',root/'scripts/vectors.mjs']))
    assert vectors==json.loads((project/'docs/stage-c/vectors.json').read_bytes())
    for v in vectors:
        assert call(lab.registry,'identify',encode(v['extension'],64)+dynamic(v['label']))==v['id']
    token=lab.register('longname',10**16)
    assert token==vectors[3]['id']
    pointer=bytes.fromhex('e30101701220')+hashlib.sha256(b"local").digest()
    assert int(call(lab.registry,'payment',word(token)),16)==0
    lab.send(lab.registry,'setContent',encode(token,1,96)+dynamic(pointer),lab.buyer)
    lab.send(lab.registry,'setPayment',encode(token,1,lab.treasury),lab.buyer)
    assert binary(call(lab.registry,'content',word(token)))==pointer
    assert addr(call(lab.registry,'payment',word(token)))==lab.treasury
    lab.send(lab.registry,'transferFrom',encode(lab.buyer,lab.other,token),lab.buyer)
    assert binary(call(lab.registry,'content',word(token)))==b''
    assert int(call(lab.registry,'payment',word(token)),16)==0
    assert addr(call(lab.registry,'ownerOf',word(token)))==lab.other
    assert int(call(lab.registry,'epoch',word(token)),16)==2
    assert addr(call(lab.registry,'resolve',encode(1,64)+dynamic('longname')))==lab.other
    longest=lab.register('z'*63,90*10**14,True)
    assert int(call(lab.registrar,'accrued'),16)==190*10**14
    output=call(lab.registry,'tokenURI',word(longest))
    assert output==call(lab.registry,'tokenURI',word(longest))
    uri=string(output)
    assert uri.startswith('data:application/json;base64,') and len(uri)<=8192
    metadata=json.loads(base64.b64decode(uri.split(',')[1],validate=True))
    assert metadata['name']=='z'*63+'.example' and metadata['image'].startswith('data:image/svg+xml;base64,')
    svg=base64.b64decode(metadata['image'].split(',')[1],validate=True)
    assert len(svg)<=3072 and metadata['name'].encode() in svg
    for element in XML.fromstring(svg).iter():
        assert element.tag.split('}')[-1] in ('svg','rect','g','path','text')
        assert all(not key.lower().startswith('on') and 'href' not in key.lower() for key in element.attrib)
    lab.send(lab.registrar,'withdraw',word(190*10**14),lab.treasury)
    assert int(call(lab.registrar,'accrued'),16)==0
    print('five cross-language vectors, transfer, payment, records, withdrawal, metadata passed',lab.registry,lab.registrar,len(uri),len(svg),(len(output)-2)//2)
if __name__=='__main__':
    verify()
    with fresh() as accounts:integration(Lab(accounts))
# END offline deploy and integration checks
