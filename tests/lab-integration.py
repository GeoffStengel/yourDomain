"""One disposable node. No deployment or user-supplied RPC endpoint."""
import sys
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'protocol/scripts'))
from lab import ACCOUNTS, Lab, Reject, isolated_node


class Integration(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.node = cls.enterClassContext(isolated_node(Lab))

    def review(self, action, name, value='', index=0):
        return self.node.dispatch(dict(op='review', index=index, action=action, name=name, value=value))

    def confirm(self, review, index=0):
        return self.node.dispatch(dict(op='confirm', index=index, review=review))

    def send(self, action, name, value='', index=0):
        return self.confirm(self.review(action, name, value, index), index)

    def test_records_and_transfer(self):
        from lab_records import decode_pointer, PREFIX
        name = 'studio.example'
        ipfs = decode_pointer(PREFIX['ipfs'] + bytes(range(32)))
        ipns = decode_pointer(PREFIX['ipns'] + bytes.fromhex('58'+'66'*31))
        self.send('payment', name, ACCOUNTS[2])
        self.send('website', name, ipfs)
        self.send('payment', name)
        self.send('website', name, ipns)
        self.send('website', name)
        self.send('website', name, ipfs)
        self.send('payment', name, ACCOUNTS[1])
        stale = self.review('payment', name, ACCOUNTS[3])
        self.send('transfer', name, ACCOUNTS[1])
        with self.assertRaises(ValueError):
            self.confirm(stale)
        for action in ['payment', 'website', 'transfer']:
            with self.assertRaises(Reject):
                self.review(action, name, '')
        row = self.node.record(ACCOUNTS[1], name, True)
        self.assertEqual(row['metadata']['name'], name)
        self.assertEqual(row['content'], '')
        self.assertIsNone(row['payment'])
        self.assertIn(name, [r['name'] for r in self.node.describe(ACCOUNTS[1], '')['holdings']])
        self.send('transfer', name, ACCOUNTS[0], 1)

    def test_receipt_failure_and_ambiguous_submission(self):
        # Simulate a mined revert or a transport break, never submit the fake transaction.
        from lab import CHAIN, REG, GAS_PRICE, word
        for lost in (False, True):
            probe = Lab(self.node.child, self.node.port)
            probe.height, probe.tip = self.node.height, self.node.tip
            sender = ACCOUNTS[0]
            txid = '0x' + 'ab'*32
            sent = {}
            def simulate(method, *args):
                if method == 'eth_estimateGas':
                    return hex(45000)
                if method == 'eth_getBalance':
                    return hex(10**18)
                if method == 'eth_sendTransaction':
                    sent.update(args[0])
                    if lost:
                        raise TimeoutError()
                    return txid
                if method == 'eth_getTransactionReceipt':
                    return {'transactionHash':txid, 'blockHash':probe.tip, 'from':sender, 'to':REG, 'status':'0x0',
                            'effectiveGasPrice':hex(GAS_PRICE), 'gasUsed':hex(45000)}
                if method == 'eth_getTransactionByHash':
                    return dict(sent, input=sent['data'], hash=txid, blockHash=probe.tip)
                return self.node._transport(method, *args)
            with patch.object(probe, '_transport', side_effect=simulate), patch.object(probe, 'advance'), \
                    self.assertRaises(TimeoutError if lost else Reject):
                probe.send(sender, ('commit', word(1), 0), 60000)
            self.assertEqual(sent['chainId'], CHAIN)
            self.assertEqual(sent['gasPrice'], hex(GAS_PRICE))
            self.assertIs(probe.blocked, lost)
            if lost:
                with self.assertRaises(Reject):
                    probe.dispatch(dict(op='confirm', index=0, ticket='bad'))

    def test_malformed_records(self):
        from lab_records import encode_pointer, decode_pointer, PREFIX
        for bad in ('/ipfs/bafy', '/ipns/bad', '/ipfs/b'+'a'*58, 'https://invalid/', '/ipfs/../other'):
            with self.assertRaises(ValueError):
                encode_pointer(bad)
        for bad in (b'bad', PREFIX['ipfs']+bytes(31), PREFIX['ipns']+bytes(32)):
            with self.assertRaises(ValueError):
                decode_pointer(bad)

    def test_registration(self):
        name = 'garden.test'
        with self.assertRaises(Reject):
            self.review('commit', name, 'discount', 1)
        order = self.review('commit', name, 'discount')
        self.assertEqual(order['fee'], str(36 * 10**15))
        with self.assertRaises(Reject):
            self.confirm(order, 1)
        with ThreadPoolExecutor(2) as pool:
            calls = [pool.submit(self.confirm, order) for _ in range(2)]
            self.assertEqual(sum(isinstance(call.exception(), Reject) for call in calls), 1)
            self.assertEqual(sum(call.exception() is None for call in calls), 1)
        with self.assertRaises(Reject):
            self.review('reveal', name)
        self.node.pending[ACCOUNTS[0]]['started'] -= 121
        self.send('reveal', name)
        self.assertIsNone(self.node.progress(ACCOUNTS[0]))
        self.assertEqual(self.node.snapshot(ACCOUNTS[0], 'garden')['rows'][1]['owner'], ACCOUNTS[0])
        with self.assertRaises(Reject):
            self.review('commit', name, 'standard')

    def test_expired_and_cancel(self):
        name = 'waiting.example'
        self.send('commit', name, 'standard', 1)
        self.node.pending[ACCOUNTS[1]]['started'] -= 86401
        with self.assertRaises(Reject):
            self.review('reveal', name, '', 1)
        height = self.node.progress(ACCOUNTS[1])['height']
        with self.assertRaises(Reject):
            self.node.dispatch(dict(op='cancel', index=1, name=name, height=height-1))
        self.node.dispatch(dict(op='cancel', index=1, name=name, height=height))
        self.assertIsNone(self.node.progress(ACCOUNTS[1]))

    def test_stale_quote_and_wrong_identity(self):
        initial = self.node.height
        for change in ['fee', 'network', 'contract', 'expired']:
            order = self.review('commit', 'price.example', 'standard')
            if change == 'fee':
                guard = patch.object(self.node, 'price', return_value=1)
            elif change == 'expired':
                guard = patch('lab.time.monotonic', return_value=10**15)
            else:
                original = self.node.rpc
                method = 'eth_chainId' if change == 'network' else 'eth_getCode'
                guard = patch.object(self.node, 'rpc', side_effect=lambda m, *a: '0x01' if m == method else original(m, *a))
            with guard, self.assertRaises(ValueError):
                self.confirm(order)
        self.assertEqual(self.node.height, initial)

    def test_confirmation_cannot_substitute_parameters(self):
        order = self.review('payment', 'studio.example', ACCOUNTS[2])
        before = self.node.height
        for key, changed in [('fee', '1'), ('value', ACCOUNTS[3]), ('name', 'another.test'),
                             ('gas', 10), ('maxGasWei', '2'), ('action', 'transfer'), ('payable', '1')]:
            with self.assertRaises(Reject):
                self.confirm({**order, key: changed})
        self.assertEqual(before, self.node.height)

    def test_conflicting_secondary_reads(self):
        original = self.node.uint
        for field in ('identify', 'payment'):
            seen = 0
            def disagree(addr, view, *args):
                nonlocal seen
                if view == field:
                    seen += 1
                    if seen == 2:
                        return 1
                return original(addr, view, *args)
            with patch.object(self.node, 'uint', side_effect=disagree), self.assertRaises(ValueError):
                self.node.record(ACCOUNTS[0], 'studio.example')

    def test_arbitrary_calls_blocked(self):
        for op in ('eth_sendTransaction', 'personal_sign', 'transferFrom', 'withdraw'):
            with self.assertRaises(ValueError):
                self.node.dispatch(dict(op=op, index=0))
        with self.assertRaises(ValueError):
            self.node.dispatch(dict(op='review', action='commit', index=0, name='abc.test', value='standard', to='bad'))


if __name__ == '__main__':
    unittest.main(verbosity=2)
