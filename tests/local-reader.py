"""Targeted v0.7.0 integration checks. One no-mining fixture, no protocol qualification."""
import http.client
import json
import os
from pathlib import Path
import subprocess
import sys
import threading
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'protocol/scripts'))
import local_reader as lab
from local_site import local_site


class LocalReads(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.node = cls.enterClassContext(lab.isolated_node())
        cls.site = cls.enterClassContext(local_site(cls.node))
        thread = threading.Thread(target=cls.site.serve_forever, daemon=True)
        thread.start()
        cls.addClassCleanup(cls.site.shutdown)

    def test_ownership_without_payment(self):
        owned, free, _ = self.node.snapshot(lab.ACCOUNTS[0], 'studio')['rows']
        self.assertEqual(owned, dict(name='studio.example', owner=lab.ACCOUNTS[0], payment=None,
                                     standard=None, discounted=None))
        self.assertIsNone(free['owner'])
        self.assertEqual(free['standard'], str(4 * 10**16))

    def test_prices(self):
        for length, milli in ((1, 0), (2, 0), (3, 500), (4, 200), (5, 75), (6, 40), (7, 20), (8, 10), (63, 10)):
            with self.subTest(length=length):
                for row in self.node.snapshot(lab.ACCOUNTS[0], 'a' * length)['rows']:
                    self.assertEqual(row['standard'], str(milli * 10**15) if milli else None)
                    self.assertEqual(row['discounted'], str(milli * 9 * 10**14) if milli else None)

    def test_moop_boundaries(self):
        for account, amount in zip(lab.ACCOUNTS, [10**18, 10**18 - 1, 10**18 + 1, 0], strict=True):
            with self.subTest(amount=amount):
                self.assertEqual(self.node.uint(lab.MOOP, 'balanceOf', lab.word(account)), amount)
                data = self.node.snapshot(account, 'longname')
                self.assertIs(data['eligible'], amount >= 10**18)
                self.assertEqual(data['rows'][0]['discounted'], '9000000000000000' if data['eligible'] else None)

    def test_bad_network_fork_reset_or_code(self):
        original = self.node.rpc
        for method, bad in [('eth_chainId', '0x1'), ('anvil_nodeInfo', {'forkConfig': {'forkUrl': 'bad'}}),
                            ('eth_getBlockByNumber', dict(number='0x64', transactions=[], hash='0x00')),
                            ('eth_getCode', '0x'), ('eth_getCode', '0x6000'), ('eth_accounts', [])]:
            with self.subTest(method=method), patch.object(self.node, 'rpc', side_effect=lambda key, *args:
                    bad if key == method else original(key, *args)), self.assertRaises(ValueError):
                self.node.snapshot(lab.ACCOUNTS[0], 'abc')

    def test_incorrect_bindings_and_read_failures(self):
        original = self.node.call
        for view in ['registry', 'registrar', 'treasury', 'catalog', 'moop', 'suffix', 'discountBps',
                     'minimumMoopBalance', 'identify', 'epoch', 'ownerOf', 'payment', 'fullName', 'quote']:
            def bad_call(addr, name, *args):
                if name == view:
                    if name in ('epoch', 'ownerOf', 'payment', 'quote'):
                        raise lab.ReadError(name)
                    return '0x' + lab.word(12345 if name == 'identify' else 0)
                return original(addr, name, *args)

            with self.subTest(view=view), patch.object(self.node, 'call', side_effect=bad_call), \
                    self.assertRaises((ValueError, lab.ReadError)):
                self.node.snapshot(lab.ACCOUNTS[0], 'studio')

    def test_wrong_standard_price_rejected_even_without_discount(self):
        original = self.node.call
        with patch.object(self.node, 'call', side_effect=lambda addr, name, *args:
                          '0x' + lab.word(1) if name == 'quote' else original(addr, name, *args)), self.assertRaises(ValueError):
            self.node.snapshot(lab.ACCOUNTS[1], 'abc')

    def test_only_optional_balance_can_fail_independently(self):
        original = self.node.call
        with patch.object(self.node, 'call', side_effect=lambda addr, name, *args:
                          '0x01' if name == 'balanceOf' else original(addr, name, *args)):
            data = self.node.snapshot(lab.ACCOUNTS[0], 'abc')
            self.assertIsNone(data['eligible'])
            self.assertEqual(data['rows'][0]['standard'], str(5 * 10**17))
            self.assertIsNone(data['rows'][0]['discounted'])

    def test_no_write_methods_or_foreign_identities(self):
        for method in ('eth_sign', 'personal_sign', 'eth_signTypedData_v4', 'eth_signTransaction',
                       'eth_sendTransaction', 'eth_sendRawTransaction', 'wallet_switchEthereumChain',
                       'anvil_setCode', 'evm_mine'):
            with self.assertRaises(ValueError):
                self.node.rpc(method)
        with self.assertRaises(KeyError):
            self.node.call(lab.REG, 'reveal')
        with self.assertRaises(ValueError):
            self.node.snapshot('0x' + '12' * 20)
        for label in ('xn--abc', 'A-B', 'abc-', 'a' * 64, 'abc.example'):
            with self.assertRaises(ValueError):
                self.node.snapshot(lab.ACCOUNTS[0], label)

    def test_worker_and_asset_boundaries(self):
        for path in ('/js/local-worker.js?revision=1', '/js/lab-worker.js?v=2',
                     '/local/overnight-v082/desktop.png', '/protocol/foundry.toml', '/.git/config'):
            conn = http.client.HTTPConnection('127.0.0.1', self.site.server_port, timeout=4)
            try:
                conn.request('GET', path)
                response = conn.getresponse()
                if path.startswith('/js/'):
                    self.assertEqual(response.status, 200)
                    self.assertEqual(response.getheader('Content-Security-Policy'), "default-src 'none'; connect-src 'self'")
                else:
                    self.assertEqual(response.status, 404)
            finally:
                conn.close()

    def test_endpoint_is_not_an_rpc_proxy(self):
        for payload, origin, expected in [
            (dict(index=0, label='abc'), 'http://' + self.site.host, 200),
            (dict(index=0, label='abc'), 'null', 403),
            (dict(method='eth_sendTransaction'), 'http://' + self.site.host, 503),
            (dict(index=-1, label='abc'), 'http://' + self.site.host, 503),
        ]:
            conn = http.client.HTTPConnection('127.0.0.1', self.site.server_port, timeout=4)
            try:
                conn.request('POST', '/read', json.dumps(payload), {
                    'Origin': origin, 'Content-Type': 'application/json', 'X-Local-Session': self.site.session})
                self.assertEqual(conn.getresponse().status, expected)
            finally:
                conn.close()

    @unittest.skipUnless(os.environ.get('YOURDOMAIN_BROWSER_TEST') == '1', 'optional Edge integration')
    def test_browser(self):
        subprocess.run(['node', 'tests/browser-smoke.mjs'], cwd=lab.ROOT, check=True, timeout=200,
                       env=dict(os.environ, YOURDOMAIN_LOCAL_ORIGIN='http://' + self.site.host))


if __name__ == '__main__':
    unittest.main(verbosity=2)
