"""Standalone read-only provider picker. No session, wallet API, RPC or shared lab origin."""
import argparse
from local_site import LocalSite, ROOT, local_site


class WalletSite(LocalSite):
    def do_POST(self):
        self.respond(405)

    def do_GET(self):
        if self.headers.get('Host') != self.server.host:
            return self.respond(404)
        if self.path in ('/js/browser-wallet.js', '/js/interface.js', '/favicon.svg') or self.path.startswith('/css/'):
            return super().do_GET()
        if self.path != '/':
            return self.respond(404)
        # Reuse the approved header, artwork, integrity policy and theme bootstrap.
        prefix = (ROOT / 'index.html').read_text(encoding='utf-8').split('<nav class="primary-nav"')[0]
        prefix = prefix.replace('<html ', '<html data-wallet-check ', 1).replace('Discover |', 'Browser wallet |')
        prefix = prefix.replace('./js/app.js', './js/browser-wallet.js').replace('./index.html', '/')
        prefix = prefix.replace('</head>', '<link rel="stylesheet" href="./css/lab.css"></head>')
        body = prefix + """
        <div id="header-actions"></div></div></header>
        <main class="discover" id="main-content" tabindex="-1">
          <section class="search-panel panorama">
            <h1 id="home-heading">Browser wallet</h1>
            <p>Read-only connection check. Only your account and chain ID are requested.
            No signing or registration. Practice wallets stay in the lab.</p>
            <p role="status" id="wallet-status">Choose Connect to select your extension.</p>
            <p class="field-hint">Account and network are reported by the wallet. No ownership check.
            Disconnect clears this page only.</p>
          </section>
        </main>
        <dialog id="providers" class="panel lab-review" aria-labelledby="picker-title">
          <h2 id="picker-title">Choose a browser wallet</h2>
          <p>Choose a provider to request account access. Names are self-reported. Check the origin and reject signing requests.</p>
          <div id="choices"></div>
          <button class="button-secondary" id="close-picker" autofocus>Cancel</button>
        </dialog></body></html>"""
        self.respond(200, body.encode(), 'text/html; charset=utf-8')


class WalletApp(LocalSite):
    """Main UI on its own loopback origin, without a reader, session or practice endpoint."""
    browser_app = True

    def do_POST(self):
        self.respond(405)

    def do_GET(self):
        if self.path.startswith(('/js/lab', '/js/local-', '/js/content-worker', '/js/unixfs')):
            return self.respond(404)
        super().do_GET()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--app', action='store_true', help='use the full read-only app header')
    app = parser.parse_args().app
    with local_site(None, handler=WalletApp if app else WalletSite) as site:
        print(('YourDomain read-only app' if app else 'Browser wallet check only') + ': http://' + site.host + '/', flush=True)
        site.serve_forever()
