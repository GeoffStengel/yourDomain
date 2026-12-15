"""Start a credential-free lab shell and isolated browser page. No chain or owner profile."""
from contextlib import ExitStack
from pathlib import Path
from types import SimpleNamespace
import os
import subprocess
import sys
import threading

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'protocol/scripts'))
from lab_site import LabSite, WalletApp, local_site

with ExitStack() as stack:
    lab = stack.enter_context(local_site(SimpleNamespace(lock=threading.Lock(), pending={}), handler=LabSite))
    wallet = stack.enter_context(local_site(None, handler=WalletApp))
    lab.wallet_port = wallet.server_port
    for site in (wallet, lab):
        threading.Thread(target=site.serve_forever, daemon=True).start()
        stack.callback(site.shutdown)
    env = dict(os.environ, YOURDOMAIN_LOCAL_ORIGIN='http://' + lab.host,
               YOURDOMAIN_PICKER='http://' + wallet.host)
    subprocess.run(['node', 'tests/browser-smoke.mjs'], cwd=root, env=env, timeout=60, check=True)
