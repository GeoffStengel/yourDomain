# START network guards with synthetic responses only
import json
import unittest
from unittest.mock import Mock, patch

import chain


class EndpointTests(unittest.TestCase):
    def test_no_child_or_unknown_method(self):
        with self.assertRaises(RuntimeError):
            chain.rpc('eth_sendTransaction', {})
        with self.assertRaises(ValueError):
            chain.rpc('anvil_reset')

    def test_unauthorized_chain_or_client(self):
        for fake_id, client in [('0x1', 'anvil'), ('0x7a69', 'other')]:
            calls = []
            def respond(method, path, body, headers):
                calls.append(json.loads(body)['method'])
            with patch.object(chain, 'node', Mock(**{'poll.return_value':None})), \
                 patch.object(chain, 'port', 12345), \
                 patch('chain.http.client.HTTPConnection') as transport:
                connection = transport.return_value
                connection.request.side_effect = respond
                response = connection.getresponse.return_value
                response.status = 200
                response.read.side_effect = [json.dumps(dict(id=1, result=v)) for v in (fake_id, client)]
                with self.assertRaises(RuntimeError):
                    chain.rpc('eth_sendTransaction', {})
                self.assertNotIn('eth_sendTransaction', calls)
                for invocation in transport.call_args_list:
                    self.assertEqual(invocation.args, ('127.0.0.1', 12345))

    def test_wrong_runtime_or_immutable(self):
        import local
        instance=('DemoCatalog','0x01')
        runtime=local.artifacts['DemoCatalog']['deployedBytecode']
        data=bytearray.fromhex(runtime['object'][2:])
        for refs in runtime['immutableReferences'].values():
            for ref in refs:
                data[ref['start']+31]=7
        with patch.object(local,'rpc') as read:
            read.return_value='0x'+data.hex()
            local.Lab.check_runtime(None,instance,7)
            with self.assertRaises(AssertionError):
                local.Lab.check_runtime(None,instance,8)
            data[-1]^=1
            read.return_value='0x'+data.hex()
            with self.assertRaises(AssertionError):
                local.Lab.check_runtime(None,instance,7)

    def test_redirect_rejected(self):
        with patch.object(chain, 'node', Mock(**{'poll.return_value':None})), \
             patch('chain.http.client.HTTPConnection') as transport:
            transport.return_value.getresponse.return_value.status = 302
            with self.assertRaises(RuntimeError):
                chain.rpc('eth_chainId')
            self.assertEqual(transport.call_count, 1)


if __name__ == '__main__':
    unittest.main()
# END network guards with synthetic responses only
