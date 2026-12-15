# START isolated Windows Anvil lifecycle
import contextlib
import http.client
import json
import os
import socket
import subprocess as sp
import sys
import time
from pathlib import Path

home = Path.home() / 'AppData/Local/YourDomain/v0.4.0'
bin = home / 'bin'
env = {key: value for key, value in os.environ.items()
       if key.upper() in ('SYSTEMROOT', 'WINDIR', 'TEMP', 'TMP', 'SYSTEMDRIVE', 'COMSPEC', 'USERPROFILE')}
env['PATH'] = str(bin) + ';' + env['SYSTEMROOT'] + '\\System32'
node = None
port = None
allowed = {
    'eth_chainId', 'web3_clientVersion', 'eth_accounts', 'eth_blockNumber',
    'eth_getBalance', 'eth_call', 'eth_sendTransaction', 'eth_getTransactionReceipt',
    'eth_getCode', 'evm_increaseTime', 'debug_traceTransaction', 'eth_getBlockByNumber',
    'evm_snapshot', 'evm_revert', 'anvil_setCode'
}


def rpc(method, *params):
    if method not in allowed:
        raise ValueError('unapproved RPC')
    if not node or node.poll() is not None:
        raise RuntimeError('no isolated node')
    if method not in ('eth_chainId', 'web3_clientVersion'):
        if rpc('eth_chainId') != '0x7a69' or 'anvil' not in rpc('web3_clientVersion').lower():
            raise RuntimeError('unauthorized chain')
    if method == 'anvil_setCode':
        mock = Path(__file__).resolve().parents[1] / 'out/Fixtures.sol/MockMoop.json'
        expected = json.loads(mock.read_bytes())['deployedBytecode']['object']
        if params != ('0x75965be2a4c8ba0e9003a512c1914b71e4101ef0', expected):
            raise ValueError('only the local MOOP fixture is permitted')
    # Literal address, private process port, no proxy, no redirect, no provider fallback.
    connection = http.client.HTTPConnection('127.0.0.1', port, timeout=30)
    try:
        payload = json.dumps(dict(jsonrpc='2.0', id=1, method=method, params=params))
        connection.request('POST', '/', payload, {'Content-Type': 'application/json'})
        response = connection.getresponse()
        if response.status != 200:
            raise RuntimeError(response.status)
        message = json.loads(response.read())
        if message.get('id') != 1 or 'error' in message:
            raise RuntimeError('local RPC failed', method)
        return message['result']
    finally:
        connection.close()


def stop(process):
    # Send Ctrl+C only inside the dedicated, hidden Anvil console.
    signal = """
import ctypes, sys, time
kernel = ctypes.windll.kernel32
kernel.FreeConsole()
if not kernel.AttachConsole(int(sys.argv[1])):
    raise RuntimeError('attach failed')
kernel.SetConsoleCtrlHandler(None, 1)
if not kernel.GenerateConsoleCtrlEvent(0, 0):
    raise RuntimeError('interrupt failed')
time.sleep(.3)
"""
    if process.poll() is None:
        sp.run([sys.executable, '-B', '-c', signal, str(process.pid)], stdout=sp.DEVNULL)
        try:
            process.wait(timeout=6)
        except sp.TimeoutExpired:
            process.terminate()
            process.wait()
            raise RuntimeError('forced shutdown')
    with socket.socket() as probe:
        probe.settimeout(.4)
        assert probe.connect_ex(('127.0.0.1', port)) != 0
    print('shutdown', process.returncode, 'listener closed')
    assert process.returncode == 0


@contextlib.contextmanager
def fresh():
    global node, port
    if not __debug__ or node is not None:
        raise RuntimeError('unsafe runtime')
    with socket.socket() as listener:
        listener.bind(('127.0.0.1', 0))
        port = listener.getsockname()[1]
    startup = sp.STARTUPINFO()
    startup.dwFlags |= sp.STARTF_USESHOWWINDOW
    startup.wShowWindow = 0
    command = [
        bin / 'anvil.exe', '--host', '127.0.0.1', '--port', str(port), '--chain-id', '31337',
        '--hardfork', 'cancun', '--no-cors', '--quiet', '--accounts', '12',
        '--balance', '10000', '--timestamp', '1700000000'
    ]
    node = sp.Popen(command, env=env, stdout=sp.DEVNULL, stderr=sp.DEVNULL,
                    creationflags=sp.CREATE_NEW_CONSOLE, startupinfo=startup)
    try:
        for _ in range(80):
            try:
                accounts = rpc('eth_accounts')
                break
            except OSError:
                time.sleep(.1)
        else:
            raise RuntimeError('no local RPC')
        assert len(accounts) == 12 and rpc('eth_blockNumber') == '0x0'
        assert int(rpc('eth_getBalance', accounts[0], 'latest'), 16) == 10**22
        print('loopback', port, rpc('web3_clientVersion'), rpc('eth_chainId'), flush=True)
        yield accounts
    finally:
        stop(node)
        node = None
        port = None
# END isolated Windows Anvil lifecycle
