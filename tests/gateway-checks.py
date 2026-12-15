"""Negative paths use only an owned fixture on the first opt-in loopback port."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import threading
import time
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'protocol/scripts'))
from gateway import retrieve

ROOT = '/ipfs/bafybeiaaaebagbafaydqqcikbmga2dqpcaireeyuculbogazdinryhi6d4'


class Gateway(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        mode = self.server.mode
        if mode == 'timeout':
            time.sleep(4)
            return
        self.send_response(302 if mode == 'redirect' else 200)
        self.send_header('Content-Type', 'text/html' if mode == 'html' else 'application/vnd.ipld.car')
        self.send_header('Content-Length', {'large': '4194305', 'incomplete': '10'}.get(mode, '3'))
        if mode == 'duplicate':
            self.send_header('Content-Type', 'text/html')
        if mode == 'ambiguous':
            self.send_header('Transfer-Encoding', 'chunked')
        if mode == 'redirect':
            self.send_header('Location', '/other')
        if mode == 'gzip':
            self.send_header('Content-Encoding', 'gzip')
        self.end_headers()
        self.wfile.write(b'abc')


class Limits(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = cls.enterClassContext(ThreadingHTTPServer(('127.0.0.1', 8080), Gateway))
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.addClassCleanup(cls.server.shutdown)

    def test_transport(self):
        for mode in ('large', 'redirect', 'html', 'incomplete', 'gzip', 'duplicate', 'ambiguous'):
            self.server.mode = mode
            with self.subTest(mode=mode), self.assertRaises(ValueError):
                retrieve(ROOT, 8080)
        self.server.mode = 'ok'
        self.assertEqual(retrieve(ROOT, 8080), b'abc')

    def test_timeout(self):
        self.server.mode = 'timeout'
        with self.assertRaises(TimeoutError):
            retrieve(ROOT, 8080)

    def test_endpoint_constraints(self):
        for path, port in [(ROOT, 5001), (ROOT + '?url=x', 8080), ('/api/v0/version', 8080), (ROOT + '/../', 8080)]:
            with self.assertRaises(ValueError):
                retrieve(path, port)


if __name__ == '__main__':
    unittest.main(verbosity=2)
