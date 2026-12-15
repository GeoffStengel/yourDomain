"""Serve only the public UI and a typed, loopback-only read endpoint."""
import argparse
import gzip
from contextlib import contextmanager
import json
import re
import secrets
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

from local_reader import ACCOUNTS, ROOT, isolated_node, require


class LocalSite(BaseHTTPRequestHandler):
    lab = False
    browser_app = False

    def log_message(self, *args):
        pass

    def respond(self, status, body=b'', mime='text/plain'):
        self.send_response(status)
        # Only compress fixed public assets, never session-bearing HTML or API responses.
        if (status == 200 and len(body) > 1000 and mime.startswith(('text/javascript', 'text/css'))
                and 'gzip' in self.headers.get('Accept-Encoding', '').split(', ')):
            body = gzip.compress(body, compresslevel=5, mtime=0)
            self.send_header('Content-Encoding', 'gzip')
            self.send_header('Vary', 'Accept-Encoding')
        self.send_header('Content-Type', mime)
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        self.send_header('X-Frame-Options', 'DENY')
        if urlsplit(self.path).path in ('/js/local-worker.js', '/js/lab-worker.js', '/js/content-worker.js'):
            self.send_header('Content-Security-Policy', "default-src 'none'; connect-src 'self'")
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == '/':
            path = '/index.html'
        if self.headers.get('Host') != self.server.host or not re.fullmatch(
            r'/(?:index\.html|favicon\.svg|vendor/gsap/gsap\.min\.js|(?:pages|policies)/[a-z-]+\.html|'
            r'(?:js|data)/[a-z-]+\.js|css/[a-z-]+\.css)', path
        ):
            return self.respond(404)
        file = ROOT / path[1:]
        if not file.is_file() or not file.resolve().is_relative_to(ROOT):
            return self.respond(404)
        body = file.read_bytes()
        if self.browser_app and path.endswith('.html'):
            prefix = './' if path == '/index.html' else '../'
            style = f'<link rel="stylesheet" href="{prefix}css/wallet.css">'
            body = body.replace(b'<html ', b'<html data-wallet-app ', 1)
            body = body.replace(b'</head>', style.encode() + b'</head>', 1)
        elif path in ('/index.html', '/pages/domains.html') or (self.lab and path == '/pages/dashboard.html'):
            mode = 'data-injected ' if self.server.injected else ''
            if self.lab:
                mode = self.lab_marker()
                prefix = '../' if path.startswith('/pages/') else './'
                style = f'<link rel="stylesheet" href="{prefix}css/lab.css">'
                body = body.replace(b'</head>', style.encode() + b'</head>')
            marker = f'<html {mode}data-local-session="{self.server.session}" '
            body = body.replace(b'<html ', marker.encode(), 1)
        mime = {'.html': 'text/html', '.js': 'text/javascript',
                '.css': 'text/css', '.svg': 'image/svg+xml'}[file.suffix]
        self.respond(200, body, mime + '; charset=utf-8')

    def do_POST(self):
        if (self.path != '/read' or self.headers.get('Host') != self.server.host
                or self.headers.get('Origin') != 'http://' + self.server.host
                or self.headers.get('Content-Type') != 'application/json'
                or self.headers.get('X-Local-Session') != self.server.session):
            return self.respond(403)
        try:
            size = int(self.headers['Content-Length'])
            require(0 < size <= 180 and not self.headers.get('Transfer-Encoding'))
            request = json.loads(self.rfile.read(size))
            require(isinstance(request, dict) and set(request) == {'index', 'label'})
            index = request['index']
            require(type(index) is int and 0 <= index < len(ACCOUNTS))
            result = self.server.reader.snapshot(ACCOUNTS[index], request['label'])
        except (ValueError, TypeError, KeyError, RuntimeError, OSError):
            return self.respond(503)
        self.respond(200, json.dumps(result).encode(), 'application/json')


@contextmanager
def local_site(reader, injected=False, handler=LocalSite, port=0):
    with ThreadingHTTPServer(('127.0.0.1', port), handler) as site:
        site.host = '127.0.0.1:' + str(site.server_port)
        site.session = secrets.token_hex(16)
        site.reader = reader
        site.injected = injected
        yield site


def serve():
    parser = argparse.ArgumentParser()
    parser.add_argument('--injected', action='store_true', help='isolated development wallet profile only')
    args = parser.parse_args()
    with isolated_node() as reader, local_site(reader, args.injected) as site:
        print('http://' + site.host + '/', flush=True)
        if args.injected:
            print(f'Disposable wallet RPC only: http://127.0.0.1:{reader.port}', flush=True)
        try:
            site.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    serve()
