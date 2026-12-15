"""No arguments, RPC endpoint, credential or live-network path. Rehearsal only."""
import json
import sys
from local_reader import ACCOUNTS, MOOP, ROOT, check_inputs, require, sha, word, dynamic
from local import Lab, artifacts, call, verify
from chain import fresh, rpc


def rehearsal():
    require(__debug__ and len(sys.argv) == 1)
    plan = json.loads((ROOT / 'protocol/scripts/rehearsal.json').read_bytes())
    expected = dict(chain=31337, deployer=0, treasury=3, catalog=[1, 2], fixture='MockMoop')
    require(json.dumps(plan, sort_keys=True) == json.dumps(expected, sort_keys=True))
    check_inputs()
    verify()
    qualified = json.loads((ROOT / 'docs/qualification-v056/results.json').read_bytes())['integrated']
    for name in ('Registrar', 'DomainRegistry', 'DemoCatalog'):
        for part, key in [('bytecode', 'init'), ('deployedBytecode', 'runtime')]:
            blob = bytes.fromhex(artifacts[name][part]['object'][2:])
            require(sha(blob) == qualified['contracts'][name][key + 'TemplateSha256'])
    with fresh() as accounts:
        require(rpc('eth_chainId') == '0x7a69' and len(set(accounts)) == 12)
        require(tuple(accounts[:4]) == ACCOUNTS and rpc('eth_blockNumber') == '0x0')
        require(int(accounts[3], 16) != 0 and rpc('eth_getCode', accounts[3], 'latest') == '0x')
        lab = Lab(accounts)
        require(lab.treasury == accounts[3] and lab.deployer == accounts[0])
        # Separate checks after the entire fixture has been assembled.
        for contract, getter, expected in [
            (lab.registrar, 'registry', lab.registry[1]), (lab.registry, 'registrar', lab.registrar[1]),
            (lab.registry, 'catalog', lab.catalog[1]), (lab.registrar, 'treasury', lab.treasury)
        ]:
            require(int(call(contract, getter), 16) == int(expected, 16))
        for key, value in [('accrued', 0), ('discountBps', 1000), ('minimumMoopBalance', 10**18),
                           ('minimumAge', 120), ('maximumAge', 86400)]:
            require(int(call(lab.registrar, key), 16) == value)
        verify_snapshot(lab, accounts)
        print([(row['case'], row['gas']) for row in lab.rows])


def verify_snapshot(lab, accounts):
    # Bind independent fixed-selector lookups to one block on the disposable node.
    height = rpc('eth_blockNumber')
    block = rpc('eth_getBlockByNumber', height, False)
    def read(address, selector, args='', payer=0):
        tx = {'to': address, 'from': accounts[payer], 'data': '0x' + selector + args}
        return rpc('eth_call', tx, height)

    reg = lab.registrar[1]
    nft = '0x' + read(reg, '7b103999')[-40:]
    catalog = '0x' + read(nft, '074c09eb')[-40:]
    require(nft == lab.registry[1] and catalog == lab.catalog[1])
    require(len({reg, nft, catalog, MOOP, accounts[3]}) == 5)
    for contract, selector, value in [(reg, '61d027b3', accounts[3]), (reg, 'bb70288b', MOOP),
                                      (nft, '2b20e397', reg), (nft, '76d6f977', 3)]:
        require(read(contract, selector) == '0x' + word(value))
    for i, suffix in enumerate(['example', 'test', ''], 1):
        require(read(catalog, 'dea0c6f5', word(i)) == '0x' + word(32) + dynamic(suffix))
    for length, price in enumerate([500, 200, 75, 40, 20, 10, 10], 3):
        for discounted in (0, 1):
            args = word(1) + word(96) + word(discounted) + dynamic('a' * length)
            fee = price * 10**15 * (9 if discounted else 10) // 10
            require(read(reg, 'a1156fde', args, 1) == '0x' + word(fee))
    require(rpc('eth_getBlockByNumber', 'latest', False)['hash'] == block['hash'])
    print('Verified fixture identities, bindings, catalog and 14 quotes at one block.')


if __name__ == '__main__':
    rehearsal()
