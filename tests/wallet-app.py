"""Offline app shell, API boundaries and optional isolated Edge journeys."""
from contextlib import contextmanager
from http.client import HTTPConnection
from pathlib import Path
import os
import subprocess
import sys
import threading
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'protocol/scripts'))
from wallet_site import WalletApp, WalletSite, local_site


@contextmanager
def serve(handler):
    with local_site(None, handler=handler) as site:
        threading.Thread(target=site.serve_forever, daemon=True).start()
        try:
            yield site
        finally:
            site.shutdown()


def request(site, path, method='GET', headers=None):
    connection = HTTPConnection('127.0.0.1', site.server_port, timeout=3)
    try:
        connection.request(method, path, headers=headers or {})
        response = connection.getresponse()
        return response.status, response.read(), response.headers
    finally:
        connection.close()


class App(unittest.TestCase):
    def test_all_pages_and_csp(self):
        with serve(WalletApp) as site:
            pages = [ROOT / 'index.html', *ROOT.glob('pages/*.html'), *ROOT.glob('policies/*.html')]
            self.assertEqual(len(pages), 10)
            for path in pages:
                status, body, headers = request(site, '/' + path.relative_to(ROOT).as_posix())
                self.assertEqual(status, 200)
                self.assertIn(b'data-wallet-app ', body)
                self.assertNotIn(b'data-local-session', body)
                self.assertNotIn(site.session.encode(), body)
                self.assertNotIn(b'data-lab', body)
                self.assertEqual(headers['X-Frame-Options'], 'DENY')
                self.assertEqual(headers['Cross-Origin-Resource-Policy'], 'same-origin')
                self.assertEqual(headers['Cache-Control'], 'no-store')
                csp = next(line for line in path.read_bytes().splitlines() if b'Content-Security-Policy' in line)
                self.assertIn(csp, body)

    def test_no_api_or_practice_code(self):
        with serve(WalletApp) as site:
            for path in ['/read','/action','/content','/rpc','/']:
                self.assertEqual(request(site, path, 'POST', {'X-Local-Session':site.session})[0], 405)
            for path in ['/js/lab.js','/js/local-wallet.js','/action','/local/v050/moop-runtime.hex','/protocol/src/Records.sol']:
                self.assertEqual(request(site, path)[0], 404)
            self.assertEqual(request(site, '/', headers={'Host':'invalid.example'})[0], 404)
        with serve(WalletSite) as site:
            self.assertIn(b'data-wallet-check', request(site, '/')[1])
            self.assertEqual(request(site, '/js/wallet-balances.js')[0], 404)

    @unittest.skipUnless(os.getenv('YOURDOMAIN_BROWSER_TEST') == '1', 'optional fresh Edge')
    def test_browser(self):
        for handler, mode in [(WalletSite, 'wallet'), (WalletApp, 'app')]:
            with serve(handler) as site:
                env = dict(os.environ, YOURDOMAIN_LOCAL_ORIGIN='http://' + site.host, YOURDOMAIN_READINESS=mode)
                subprocess.run(['node','tests/browser-smoke.mjs'], cwd=ROOT, env=env, check=True, timeout=90)


if __name__ == '__main__':
    unittest.main(verbosity=2)
