"""Exercise the lab in isolated headless Edge without a browser wallet."""
import os
import subprocess
import sys
import threading
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'protocol/scripts'))
from lab_site import Lab, LabSite, isolated_node, local_site

with isolated_node(Lab) as node, local_site(node, handler=LabSite) as site:
    threading.Thread(target=site.serve_forever, daemon=True).start()
    output = root / 'local/review-v090'
    output.mkdir(exist_ok=True)
    try:
        subprocess.run(['node', 'tests/browser-smoke.mjs'], cwd=root, check=True, timeout=260,
                       env=dict(os.environ, YOURDOMAIN_LOCAL_ORIGIN='http://' + site.host,
                                YOURDOMAIN_LAB_TEST='1', YOURDOMAIN_SCREENSHOTS=str(output)))
    finally:
        site.shutdown()
