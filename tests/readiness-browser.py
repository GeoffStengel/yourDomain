"""Two disposable gateways, isolated Edge and local fixture. Never contacts a real wallet."""
import base64
import json
import os
import subprocess
import sys
import threading
from contextlib import ExitStack
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'protocol/scripts'))
from lab_site import Lab, LabSite, isolated_node, local_site
from wallet_site import WalletSite
from gateway import retrieve

fixture = json.loads(subprocess.check_output(['node', 'tests/content-fixtures.mjs', 'vectors'], cwd=root))


class Fixture(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        assert not self.headers.get('Cookie') and not self.headers.get('X-Local-Session')
        if self.path == fixture['publisher'] + '?format=ipns-record':
            sequence = ['high', 'low', 'low', 'conflict' if self.server.server_port == 8081 else 'ten', 'ten', 'eleven']
            key = sequence[self.server.seen]
            self.server.seen += 1
            mime = 'application/vnd.ipfs.ipns-record'
        elif self.path.startswith('/ipfs/') and self.path.endswith('?format=car'):
            key, mime = 'car', 'application/vnd.ipld.car'
        else:
            return self.send_error(404)
        data = base64.b64decode(fixture[key])
        assert self.headers.get('Accept') == mime
        self.send_response(200)
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def run(site, mode):
    env = dict(os.environ, YOURDOMAIN_LOCAL_ORIGIN='http://' + site.host, YOURDOMAIN_READINESS=mode)
    subprocess.run(['node', 'tests/browser-smoke.mjs'], cwd=root, check=True, timeout=120, env=env)


def start(server):
    threading.Thread(target=server.serve_forever, daemon=True).start()
    stack.callback(server.shutdown)
    return server


with ExitStack() as stack:
    wallet = start(stack.enter_context(local_site(None, handler=WalletSite)))
    run(wallet, 'wallet')
    for port in (8080, 8081):
        # Must own both endpoints before requesting any bytes.
        fixture_site = stack.enter_context(ThreadingHTTPServer(('127.0.0.1', port), Fixture))
        fixture_site.seen = 0
        start(fixture_site)
    for path, port in [(fixture['publisher'], 5001), ('/api/v0/version', 8080), ('/ipfs/bad', 8081)]:
        try:
            retrieve(path, port)
        except ValueError:
            continue
        raise AssertionError('unexpected gateway access')
    node = stack.enter_context(isolated_node(Lab))
    review = node.dispatch(dict(op='review', index=0, action='website', name='studio.example', value=fixture['publisher']))
    node.dispatch(dict(op='confirm', index=0, review=review))
    lab = stack.enter_context(local_site(node, handler=LabSite))
    lab.gateways = True
    lab.wallet_port = wallet.server_port
    run(start(lab), 'content')
