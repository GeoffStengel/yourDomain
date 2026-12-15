"""Opt-in loopback gateway reads. No redirects, cookies, user URLs, Kubo RPC or proxy."""
import base64
import http.client
import re
import socket
import threading

from lab_records import encode_pointer
from local_reader import require

LIMIT = threading.BoundedSemaphore(2)


def retrieve(path, port):
    require(port in (8080, 8081) and isinstance(path, str))
    # Alternate signed IPNS targets only. No change to the registry's binary profile.
    if re.fullmatch(r'/ipfs/Qm[1-9A-HJ-NP-Za-km-z]{44}', path):
        n = 0
        for c in path[6:]:
            n = n * 58 + '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'.index(c)
        require(n >> 256 == 0x1220)
    elif re.fullmatch(r'/ipfs/bafkr[a-z2-7]{54}', path):
        data = base64.b32decode(path[7:].upper() + '======')
        require(data[:4] == bytes.fromhex('01551220') and base64.b32encode(data).decode().rstrip('=').lower() == path[7:])
    else:
        require(encode_pointer(path))
    mutable = path.startswith('/ipns/')
    mime = 'application/vnd.ipfs.ipns-record' if mutable else 'application/vnd.ipld.car'
    limit = 10240 if mutable else 4194304
    connection = http.client.HTTPConnection('127.0.0.1', port, timeout=3)
    require(LIMIT.acquire(blocking=False))
    timer = None
    try:
        connection.connect()
        sock = connection.sock

        def interrupt():
            try:
                sock.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass
        timer = threading.Timer(8, interrupt)
        timer.start()
        url = path + ('?format=ipns-record' if mutable else '?format=car')
        connection.request('GET', url, headers={'Accept': mime, 'Accept-Encoding': 'identity', 'Connection': 'close'})
        with connection.getresponse() as response:
            require(response.status == 200 and response.headers.get_content_type() == mime)
            require(len(response.headers.get_all('Content-Type', [])) == 1)
            framing = response.getheader('Transfer-Encoding', '').lower()
            require(not framing or (framing == 'chunked' and response.getheader('Content-Length') is None))
            require(response.getheader('Content-Encoding', 'identity') == 'identity')
            size = response.getheader('Content-Length')
            require(size is None or (size.isdecimal() and int(size) <= limit))
            # Bound temporary allocations even if the gateway uses many tiny chunks.
            data = bytearray()
            while len(data) <= limit:
                chunk = response.read(min(32768, limit + 1 - len(data)))
                if not chunk:
                    break
                data.extend(chunk)
            require(0 < len(data) <= limit and (size is None or len(data) == int(size)))
            return bytes(data)
    finally:
        if timer:
            timer.cancel()
        connection.close()
        LIMIT.release()
