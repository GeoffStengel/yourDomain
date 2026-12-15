"""Isolated v0.5.6 read fixture. No deployment, signing, state-changing RPC or fork."""
import contextlib
import hashlib
import http.client
import json
import re
import socket
import subprocess
import tempfile
import time
from pathlib import Path

from chain import bin, env

# START fixed local manifest. SHA-256 covers the complete runtime including immutables.
ROOT = Path(__file__).resolve().parents[2]
CHAIN = '0x7a69'
UNIT = 10**18
TAG = 'aa0783912d589f9001fa8fc133a9d4446f475e44f4227b469e0dbb09e78ed838'
REG, NFT, CAT, TREASURY = (f'0x{n:040x}' for n in range(0x7001, 0x7005))
MOOP = '0x75965be2a4c8ba0e9003a512c1914b71e4101ef0'  # MockMoop only
ACCOUNTS = (
    '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266',
    '0x70997970c51812dc3a010c7d01b50e0d17dc79c8',
    '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc',
    '0x90f79bf6eb2c4f870365e785982e1f101e93b906',
)
SUFFIXES = ('example', 'test', 'invalid')
RUNTIMES = {
    REG: ('Registrar.sol/Registrar', (NFT, TREASURY),
          'c413d0a865b846a3e710ba0c1d7f9af0d0846a526cd3279069a1288149545f4f'),
    NFT: ('DomainRegistry.sol/DomainRegistry', (CAT, REG),
          '7f90bbe9e9250ff7444e83eecce44816f5c1ad3d254f1d19546a57137395dfd9'),
    CAT: ('DomainRegistry.sol/DemoCatalog', (1700003600,),
          'd8ab3b82c028db206d0cfd738a0fa913e8d6c73530df273760fea234a1e0451f'),
    MOOP: ('Fixtures.sol/MockMoop', (),
           '6b97e740c488f2654d441672e145c5034384f05d4eaa5321e550a8ae26eb598d'),
}
VIEWS = {
    REG: {'registry': '7b103999', 'treasury': '61d027b3', 'moop': 'bb70288b',
          'discountBps': '6c1f5633', 'minimumMoopBalance': '96057d68', 'quote': 'a1156fde'},
    NFT: {'registrar': '2b20e397', 'catalog': '074c09eb', 'minimumLength': '76d6f977',
          'identify': '7037ac23', 'epoch': '5487c577', 'ownerOf': '6352211e',
          'fullName': '2dedbbc6', 'payment': '8b3c99e3'},
    CAT: {'suffix': 'dea0c6f5', 'activatedAtBlock': '8c8344b1', 'thirdOpening': 'ae0f65bc'},
    MOOP: {'balanceOf': '70a08231', 'mode': '295a5212'},
}


def require(ok):
    if not ok:
        raise ValueError('unverified local fixture')


def sha(data):
    return hashlib.sha256(data).hexdigest()


def word(value):
    return f'{int(value, 16) if isinstance(value, str) else value:064x}'


def dynamic(label):
    return word(len(label)) + label.encode('ascii').hex().ljust(64 * ((len(label) + 31) // 32), '0')


def runtime(address):
    path, bindings, digest = RUNTIMES[address]
    artifact = json.loads((ROOT / 'protocol/out' / (path + '.json')).read_bytes())
    evm = artifact['deployedBytecode']
    code = bytearray.fromhex(evm['object'][2:])
    refs = evm.get('immutableReferences', {})
    for key, value in zip(sorted(refs, key=int), bindings, strict=True):
        for ref in refs[key]:
            start = ref['start']
            require(ref['length'] == 32)
            code[start:start+32] = bytes.fromhex(word(value))
    require(sha(code) == digest)
    return '0x' + code.hex()


def check_inputs():
    qualified = json.loads((ROOT / 'docs/qualification-v056/results.json').read_bytes())
    sources = qualified['integrated']['sourceSha256']
    require(set(sources) == {'DomainRegistry.sol', 'Registrar.sol', 'Records.sol'})
    for name, digest in sources.items():
        require(sha((ROOT / 'protocol/src' / name).read_bytes()) == digest)
    settings = json.loads((ROOT / 'protocol/pins.json').read_bytes())
    for tool in ('anvil.exe', 'cast.exe'):
        require(sha((bin / tool).read_bytes()) == settings['tools']['bin/' + tool])
# END fixed local manifest


# START genesis-only test state. Match storageLayout in the qualified artifacts.
def keccak(data):
    return subprocess.check_output([bin / 'cast.exe', 'keccak', '0x' + data], env=env,
                                   text=True, timeout=5, creationflags=subprocess.CREATE_NO_WINDOW).strip()


def slot(key, index):
    return keccak(word(key) + word(index))


def short_string(text):
    return '0x' + text.encode().hex().ljust(62, '0') + f'{2 * len(text):02x}'


def genesis():
    check_inputs()
    alloc = {addr: dict(code=runtime(addr), balance='0x0', storage={}) for addr in RUNTIMES}
    for i, suffix in enumerate(SUFFIXES, 1):
        alloc[CAT]['storage'][slot(i, 0)] = short_string(suffix)
        alloc[CAT]['storage'][slot(i, 1)] = '0x' + word(1)
    for account, value in zip(ACCOUNTS, (UNIT, UNIT-1, UNIT+1, 0), strict=True):
        alloc[MOOP]['storage'][slot(account, 0)] = '0x' + word(value)
    require(keccak(b'YourDomain:TopLevel:v1'.hex()) == '0x' + TAG)
    token = keccak(TAG + word(1) + word(96) + dynamic('studio'))
    alloc[NFT]['storage'] = {
        '0x' + word(0): short_string('YourDomain Local'),
        '0x' + word(1): short_string('YDTEST'),
        slot(token, 2): '0x' + word(ACCOUNTS[0]),
        slot(ACCOUNTS[0], 3): '0x' + word(1),
        slot(token, 8): short_string('studio.example'),
        slot(token, 9): '0x' + word(1),
    }
    return dict(config=dict(chainId=31337), timestamp=1700007200, number=100,
                gasLimit=30000000, difficulty=0, alloc=alloc)


@contextlib.contextmanager
def isolated_node(factory=None):
    # The v0.7.0 launcher always uses the original zero-balance, no-mining reader.
    writable = factory is not None
    with tempfile.TemporaryDirectory(dir=ROOT / 'local') as folder:
        path = Path(folder) / 'genesis.json'
        path.write_text(json.dumps(genesis()), encoding='ascii')
        with socket.socket() as probe:
            probe.bind(('127.0.0.1', 0))
            port = probe.getsockname()[1]
        command = [bin / 'anvil.exe', '--host', '127.0.0.1', '--port', str(port), '--no-cors',
                   '--chain-id', '31337', '--hardfork', 'cancun', '--accounts', '4', '--balance', '100' if writable else '0',
                   '--init', path, '--quiet']
        if not writable:
            command.append('--no-mining')
        with subprocess.Popen(command, env=env, creationflags=subprocess.CREATE_NO_WINDOW,
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) as child:
            try:
                node = (factory or Reader)(child, port)
                deadline = time.monotonic() + 10
                while child.poll() is None and time.monotonic() < deadline:
                    try:
                        node.verify()
                        break
                    except (ConnectionRefusedError, TimeoutError):
                        # Only retry initial read-only verification. Never replay a submission.
                        time.sleep(.1)
                else:
                    raise RuntimeError('local node unavailable')
                yield node
            finally:
                if child.poll() is None:
                    child.terminate()
# END genesis-only test state


# START fixed view calls and verification
class ReadError(RuntimeError):
    pass


class Reader:
    def __init__(self, child, port):
        self.child = child
        self.port = port

    def rpc(self, method, *params):
        require(method in ('eth_chainId', 'eth_getBlockByNumber', 'eth_getCode', 'eth_call',
                           'eth_accounts', 'web3_clientVersion', 'anvil_nodeInfo', 'web3_sha3'))
        return self._transport(method, *params)

    def _transport(self, method, *params):
        require(self.child.poll() is None)
        connection = http.client.HTTPConnection('127.0.0.1', self.port, timeout=2)
        try:
            payload = json.dumps(dict(jsonrpc='2.0', id=1, method=method, params=params))
            connection.request('POST', '/', payload, {'Content-Type': 'application/json'})
            response = connection.getresponse()
            require(response.status == 200)
            msg = json.loads(response.read(100000))
            require(msg.get('jsonrpc') == '2.0' and msg.get('id') == 1)
            if 'error' in msg:
                raise ReadError(method)
            return msg['result']
        finally:
            connection.close()

    def call(self, address, view, args='', sender=ACCOUNTS[0]):
        require(sender in ACCOUNTS)
        selector = VIEWS[address][view]
        return self.rpc('eth_call', {'from': sender, 'to': address, 'data': '0x' + selector + args}, 'latest')

    def uint(self, *args):
        data = self.call(*args)
        if not isinstance(data, str) or not re.fullmatch('0x[0-9a-f]{64}', data):
            raise ReadError('invalid word')
        return int(data, 16)

    def head(self):
        require(self.rpc('eth_chainId') == CHAIN)
        block = self.rpc('eth_getBlockByNumber', 'latest', False)
        require(block['number'] == '0x64' and block['transactions'] == [])
        require(block['hash'] == '0x34db628597c11034f087fc5c8f959c6b2334ae0877cd6aa9cdd5605ab58f4b49')
        return block['hash']

    def verify(self):
        block_hash = self.head()
        require('anvil' in self.rpc('web3_clientVersion').lower())
        info = self.rpc('anvil_nodeInfo')
        require(info['forkConfig']['forkUrl'] is None and info['environment']['chainId'] == 31337)
        require(info['currentBlockHash'] == block_hash and info['hardFork'] == 'Cancun')
        require(tuple(self.rpc('eth_accounts')) == ACCOUNTS)
        for address, (_, _, expected) in RUNTIMES.items():
            code = self.rpc('eth_getCode', address, 'latest')
            require(code.startswith('0x') and sha(bytes.fromhex(code[2:])) == expected)
        for address, view, value in (
            (REG, 'registry', NFT), (REG, 'treasury', TREASURY), (REG, 'moop', MOOP),
            (REG, 'discountBps', 1000), (REG, 'minimumMoopBalance', UNIT),
            (NFT, 'registrar', REG), (NFT, 'catalog', CAT), (NFT, 'minimumLength', 3),
            (CAT, 'thirdOpening', 1700003600), (MOOP, 'mode', 0),
        ):
            require(self.call(address, view) == '0x' + word(value))
        for i, suffix in enumerate(SUFFIXES, 1):
            require(self.call(CAT, 'suffix', word(i)) == '0x' + word(32) + dynamic(suffix))
            require(self.uint(CAT, 'activatedAtBlock', word(i)) == 1)
        self.head()

    def lookup(self, label, i, account, qualified):
        token = word(self.uint(NFT, 'identify', word(i) + word(64) + dynamic(label)))
        # A valid ABI word for a different token could otherwise look like an available name.
        encoded = '0x' + TAG + word(i) + word(96) + dynamic(label)
        require(self.rpc('web3_sha3', encoded) == '0x' + token)
        epoch = self.uint(NFT, 'epoch', token)
        name = label + '.' + SUFFIXES[i-1]
        expected = name if epoch else ''
        require(self.call(NFT, 'fullName', token) == '0x' + word(32) + dynamic(expected))
        result = dict(name=name, owner=None, payment=None, standard=None, discounted=None)
        if epoch:
            owner = self.uint(NFT, 'ownerOf', token)
            payment = self.uint(NFT, 'payment', token)
            require(0 < owner < 2**160 and payment < 2**160)
            result.update(owner=f'0x{owner:040x}', payment=f'0x{payment:040x}' if payment else None)
        elif len(label) >= 3:
            def quote(discount):
                args = word(i) + word(96) + word(discount) + dynamic(label)
                return self.uint(REG, 'quote', args, account)
            price = quote(False)
            # Sanity-check the returned quote against the pinned v0.5.6 tiers in milli-ETH.
            require(price == (500, 200, 75, 40, 20, 10)[min(8, len(label)) - 3] * 10**15)
            result['standard'] = str(price)
            if qualified:
                discounted = quote(True)
                require(discounted == price - price * 1000 // 10000)
                result['discounted'] = str(discounted)
        return result

    def snapshot(self, account, label=''):
        require(account in ACCOUNTS and isinstance(label, str))
        require(not label or (re.fullmatch('[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?', label)
                              and not label.startswith('xn--')))
        self.verify()
        try:
            balance = self.uint(MOOP, 'balanceOf', word(account))
        except ReadError:
            balance = None  # A token read failure cannot confer eligibility or block the standard quote.
        eligible = None if balance is None else balance >= UNIT
        rows = [self.lookup(label, i, account, eligible) for i in range(1, 4)] if label else []
        return dict(chain=CHAIN, block=self.head(), account=account, eligible=eligible, rows=rows)
# END fixed view calls and verification
