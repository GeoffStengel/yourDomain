"""Local ERC-721 and current-epoch records. No content is executed."""
import base64
import json
import re

from local_reader import ACCOUNTS, NFT, SUFFIXES, TAG, dynamic, require, word

PREFIX = {'ipfs': bytes.fromhex('e30101701220'), 'ipns': bytes.fromhex('e5010172002408011220')}


def decode_pointer(data):
    for kind, prefix in PREFIX.items():
        if data.startswith(prefix) and len(data) == len(prefix) + 32:
            if kind == 'ipns':
                # Reject noncanonical and off-curve encodings. Record signatures are a separate gate.
                p = 2**255 - 19
                y = int.from_bytes(data[-32:], 'little') % (2**255)
                require(1 < y < p - 1)
                d = -121665 * pow(121666, -1, p) % p
                x2 = (y*y - 1) * pow(1 + d*y*y, -1, p) % p
                require(pow(x2, (p-1)//2, p) == 1)
            return '/' + kind + '/b' + base64.b32encode(data[2:]).decode().rstrip('=').lower()
    require(not data)
    return ''


def encode_pointer(text):
    if not text:
        return b''
    match = re.fullmatch(r'/(ipfs|ipns)/b([a-z2-7]{58,64})', text)
    require(match)
    kind, body = match.groups()
    data = PREFIX[kind][:2] + base64.b32decode(body.upper() + '=' * (-len(body) % 8))
    require(decode_pointer(data) == text)
    return data


def read_bytes(reader, selector, token):
    payload = reader.view(NFT, selector, token)
    require(payload[:64] == word(32))
    size = int(payload[64:128], 16)
    require(size <= 8192)
    data = bytes.fromhex(payload[128:128 + 2*size])
    require(len(data) == size and payload[128:] == data.hex().ljust(64*((size+31)//32), '0'))
    return data


def details(reader, row, metadata=False):
    label, suffix = row['name'].split('.')
    extension = SUFFIXES.index(suffix) + 1
    token = word(reader.uint(NFT, 'identify', word(extension) + word(64) + dynamic(label)))
    encoded = '0x' + TAG + word(extension) + word(96) + dynamic(label)
    require(reader.rpc('web3_sha3', encoded) == '0x' + token)
    require(row['owner'] in ACCOUNTS and (row['payment'] is None or row['payment'] in ACCOUNTS))
    require(reader.uint(NFT, 'payment', token) == int(row['payment'] or '0', 16))
    epoch = reader.uint(NFT, 'epoch', token)
    require(epoch and reader.uint(NFT, 'ownerOf', token) == int(row['owner'], 16))
    content = decode_pointer(read_bytes(reader, 'baa0b806', token))
    row.update(content=content, token='0x'+token, epoch=str(epoch))
    if metadata:
        uri = read_bytes(reader, 'c87b56dd', token)
        prefix = b'data:application/json;base64,'
        require(uri.startswith(prefix))
        value = json.loads(base64.b64decode(uri[len(prefix):], validate=True))
        require(set(value) == {'name', 'image'} and value['name'] == row['name'])
        encoded = value['image']
        require(encoded.startswith('data:image/svg+xml;base64,'))
        svg = base64.b64decode(encoded.split(',')[1], validate=True)
        require(len(svg) <= 3072 and row['name'].encode() in svg)
        row['metadata'] = value
    return row
