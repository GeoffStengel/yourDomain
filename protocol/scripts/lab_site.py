"""Explicit opt-in development launcher. The v0.7.0 entry point stays read-only."""
import argparse
import http.client
from gateway import retrieve
import json
import threading
from wallet_site import WalletApp

from lab import ACCOUNTS, Lab, Reject, isolated_node, require
from local_site import LocalSite, local_site


class LabSite(LocalSite):
    lab = True

    def lab_marker(self):
        # A recovery hint only. Do not embed any name, address or secret.
        reader = self.server.reader
        with reader.lock:
            pending = ','.join(str(i) for i, account in enumerate(ACCOUNTS) if account in reader.pending)
        wallet = getattr(self.server, 'wallet_port', 0)
        enabled = 'data-gateways ' if getattr(self.server, 'gateways', False) else ''
        return f'{enabled}data-lab data-pending-wallets="{pending}" data-wallet-port="{wallet}" '

    def do_POST(self):
        content = self.path == '/content' and getattr(self.server, 'gateways', False)
        if ((not content and self.path != '/action') or self.headers.get('Host') != self.server.host
                or self.headers.get('Origin') != 'http://' + self.server.host
                or self.headers.get('Sec-Fetch-Site') != 'same-origin'
                or self.headers.get('Content-Type') != 'application/json'
                or self.headers.get('X-Local-Session') != self.server.session):
            return self.respond(403)
        request = None
        try:
            size = int(self.headers['Content-Length'])
            require(0 < size <= 1024 and not self.headers.get('Transfer-Encoding'))
            request = json.loads(self.rfile.read(size))
            if content:
                require(type(request) is dict and set(request) == {'path', 'port'} and type(request['port']) is int)
                return self.respond(200, retrieve(request['path'], request['port']), 'application/octet-stream')
            result = self.server.reader.dispatch(request)
        except Reject as error:
            result = dict(error=str(error))
        except (ValueError, TypeError, KeyError, AttributeError, RuntimeError, OSError, http.client.HTTPException):
            if content:
                return self.respond(502)
            if isinstance(request, dict) and request.get('op') == 'read':
                result = dict(error='Could not verify the practice wallet or local chain. Check that lab_site.py is running and reload its printed URL.')
            else:
                result = dict(error='Local verification failed. Refresh to check the transaction before retrying.')
        self.respond(200, json.dumps(result).encode(), 'application/json')


if __name__ == '__main__':
    options = argparse.ArgumentParser()
    options.add_argument('--gateways', action='store_true', help='Enable explicit reads via loopback gateway ports 8080 and 8081')
    options.add_argument('--port', type=int, default=0, help='Reuse a trusted loopback origin for IPNS history')
    args = options.parse_args()
    if args.port and not 1024 <= args.port <= 65535:
        options.error('Use a non-privileged port.')
    with isolated_node(Lab) as reader, local_site(reader, handler=LabSite, port=args.port) as site, local_site(None, handler=WalletApp) as wallet:
        site.gateways = args.gateways
        site.wallet_port = wallet.server_port
        threading.Thread(target=wallet.serve_forever, daemon=True).start()
        print('Read-only browser wallet: http://' + wallet.host + '/', flush=True)
        print('Disposable local transactions only. All state ends on shutdown.', flush=True)
        print('http://' + site.host + '/', flush=True)
        try:
            site.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            wallet.shutdown()
