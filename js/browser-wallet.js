import { actionButton, byId, element, icon } from './interface.js';

// No provider request before an explicit choice. Treat all extension metadata as untrusted.
export function discover(host, announce) {
  const providers = new Map(), identifiers = new Set();
  function add(provider, label, uuid) {
    if (providers.size >= 12 && !providers.has(provider)) return;
    if (typeof provider?.request !== 'function'
        || typeof provider.on !== 'function' || typeof provider.removeListener !== 'function') return;
    if (uuid && identifiers.has(uuid)) return;
    if (providers.has(provider) && (providers.get(provider) || !uuid)) return;
    providers.set(provider, uuid);
    if (uuid) identifiers.add(uuid);
    announce(provider, label);
  }
  function receive(event) {
    try {
      const { info, provider } = event.detail;
      const { uuid, name, rdns } = info;
      if (typeof uuid !== 'string' || !/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(uuid)
        || typeof name !== 'string' || !/^[\w .()-]{1,48}$/.test(name)
        || typeof rdns !== 'string' || !/^[a-z\d.-]{1,64}$/i.test(rdns)) return;
      add(provider, name + ' · ' + rdns, uuid.toLowerCase());
    } catch { /* Ignore malformed announcements, including throwing getters. */ }
  }
  host.addEventListener('eip6963:announceProvider', receive);
  host.dispatchEvent(new Event('eip6963:requestProvider'));
  // Brave can also report isMetaMask. Never route one brand's button via another provider.
  function legacy(provider, brave = false) {
    try {
      const label = brave || provider?.isBraveWallet ? 'Brave Wallet'
        : provider?.isRabby ? 'Rabby' : provider?.isCoinbaseWallet ? 'Coinbase Wallet'
        : provider?.isMetaMask ? 'MetaMask' : 'Browser wallet';
      add(provider, label + ' · legacy injection');
    } catch { /* Skip only this provider. */ }
  }
  function fallback() {
    try { legacy(host.braveEthereum, true); } catch { /* Optional. */ }
    try {
      const p = host.ethereum;
      if (Array.isArray(p?.providers) && p.providers.length) {
        for (const item of p.providers.slice(0, 12)) legacy(item);
      } else legacy(p);
    } catch { /* The picker can still receive announcements. */ }
  }
  fallback();
  host.addEventListener('ethereum#initialized', fallback);
  return () => {
    host.removeEventListener('ethereum#initialized', fallback);
    host.removeEventListener('eip6963:announceProvider', receive);
  };
}

function account(list) {
  // Snapshot a provider-owned field once so the displayed value is the validated one.
  const first = Array.isArray(list) && list[0];
  if (typeof first !== 'string' || !/^0x(?!0{40}$)[\da-f]{40}$/i.test(first)) throw Error();
  return first.toLowerCase();
}

export function session(render, wait = 60000, lifetime = 900000) {
  let hidden = false, expires = 0, expiryTimer;
  let provider, generation = 0, timer, asking = false, pending = false, reading = false;
  const listeners = new Map();
  function disconnect(message = 'Disconnected here. Manage site permissions in your wallet.') {
    generation++;
    clearTimeout(timer);
    clearTimeout(expiryTimer);
    expires = 0;
    asking = pending = reading = false;
    const old = provider;
    provider = undefined;
    for (const [event, fn] of listeners) {
      try { old.removeListener(event, fn); } catch { /* Old callbacks are inert. */ }
    }
    listeners.clear();
    render('idle', message);
  }
  async function update(consent) {
    if (hidden || !provider) return;
    if (Date.now() >= expires) return expire();
    const id = ++generation, p = provider;
    const deadline = Date.now() + wait;
    reading = !consent;
    clearTimeout(timer);
    timer = setTimeout(() => disconnect('Wallet timed out. Check pending requests before retrying.'), wait);
    pending = true;
    render('checking', consent ? 'Check your wallet for an account request. Open the extension if the prompt is hidden.' : 'Rechecking wallet…');
    async function read(method) {
      if (hidden || id !== generation || Date.now() >= deadline || Date.now() >= expires || !['eth_requestAccounts', 'eth_accounts', 'eth_chainId'].includes(method)) throw Error();
      const result = await p.request({ method });
      if (id !== generation || Date.now() >= deadline || Date.now() >= expires) throw Error();
      return result;
    }
    try {
      asking = consent;
      const address = account(await read(consent ? 'eth_requestAccounts' : 'eth_accounts'));
      asking = false;
      if (hidden) {
        // Mobile approval may resolve while the browser is backgrounded.
        clearTimeout(timer);
        pending = false;
        return;
      }
      const network = await read('eth_chainId');
      if (typeof network !== 'string' || !/^0x[1-9a-f][0-9a-f]{0,63}$/i.test(network)
        || address !== account(await read('eth_accounts')) || network !== await read('eth_chainId')) throw Error();
      if (generation !== id) return;
      clearTimeout(timer);
      pending = false;
      render('connected', 'Connected · Chain ' + BigInt(network) + ' · ' + address, { address, chain: network });
    } catch (error) {
      if (id !== generation) return;
      let code;
      try { code = error?.code; } catch { /* Ignore provider error metadata. */ }
      disconnect(code === 4001 ? 'Connection declined. Choose Connect to try again.'
        : code === -32002 ? 'Open your wallet to finish the pending request.'
        : 'Account or network unavailable or changed. Unlock your wallet and reconnect.');
    }
  }
  function expire() { disconnect('Wallet check expired. Choose Connect to verify again.'); }
  function connect(p) {
    if (provider || hidden) return;
    expires = Date.now() + lifetime;
    expiryTimer = setTimeout(expire, lifetime);
    provider = p;
    pending = asking = true;
    try {
      for (const event of ['accountsChanged', 'chainChanged', 'disconnect']) {
        const callback = () => {
          if (provider !== p || listeners.get(event) !== callback) return;
          if (event === 'disconnect') disconnect('Wallet disconnected. Reconnect when ready.');
          else if (hidden) return;
          else if (!pending) update(false);
          else if (reading) {
            generation++;
            clearTimeout(timer);
            timer = setTimeout(() => update(false), 60);
          } else if (!asking) disconnect('Wallet changed during verification. Reconnect.');
        };
        listeners.set(event, callback);
        p.on(event, callback);
        if (provider !== p) return;
      }
      return update(true);
    } catch { disconnect('Unsupported provider. Choose another wallet.'); }
  }
  function visibility(background) {
    hidden = background;
    if (!provider) return;
    if (Date.now() >= expires) return expire();
    if (hidden) {
      if (!asking) {
        generation++;
        clearTimeout(timer);
        pending = false;
      }
      render('checking', '');
    } else if (!pending) update(false);
    else render('checking', 'Waiting for your wallet. Check pending requests.');
  }
  return { connect, disconnect, visibility };
}

export function initBrowserWallet(createPanel) {
  const dialog = byId('providers'), choices = byId('choices'), status = byId('wallet-status');
  const label = element('span', 'Connect');
  let state = 'idle', stop, selected, panel;
  const wallet = session((next, text, identity) => {
    state = next;
    if (next === 'idle') selected = undefined;
    panel?.set(identity, selected);
    if (panel && identity) {
      const short = identity.address.slice(0, 6) + '…' + identity.address.slice(-4);
      label.replaceChildren(element('span', short, 'account-wide'),
        element('span', identity.address.slice(0, 4) + '…' + identity.address.slice(-3), 'account-small'));
      button.setAttribute('aria-label', 'Browser account ' + short);
      status.textContent = '';
      return;
    }
    status.textContent = text;
    label.textContent = next === 'idle' ? 'Connect' : next === 'checking' ? 'Cancel' : 'Disconnect';
    button.setAttribute('aria-label', label.textContent + ' browser wallet');
  });
  function showPicker() {
    if (dialog.open || state !== 'idle') return;
    stop?.();
    choices.textContent = 'No wallet found. Enable MetaMask for this site or set up Brave Wallet in a normal profile. Reload after changes.';
    const controls = new Map();
    stop = discover(window, (p, name) => {
      if (controls.has(p)) {
        controls.get(p).textContent = name;
        return;
      }
      if (!controls.size) choices.replaceChildren();
      const select = actionButton(name, click => {
        if (!click.isTrusted || !dialog.open || state !== 'idle') return;
        // No navigation, timers or awaited work before the selected provider's request.
        selected = p;
        wallet.connect(p);
        dialog.close();
      }, 'button-secondary');
      controls.set(p, select);
      choices.append(select);
    });
    dialog.showModal();
  }
  const button = actionButton(undefined, event => {
    if (!event.isTrusted) return;
    if (state === 'idle') showPicker();
    else if (state === 'connected' && panel) panel.toggle();
    else wallet.disconnect();
  }, 'button-secondary');
  button.append(icon('wallet'), label);
  button.id = 'header-wallet-button';
  button.setAttribute('aria-label', 'Connect browser wallet');
  byId('header-actions').append(button);
  panel = createPanel?.(button, wallet.disconnect);
  byId('close-picker').onclick = () => dialog.close();
  dialog.onclose = () => {
    // An earlier asynchronous close event can arrive after an immediate reopen.
    if (dialog.open) return;
    stop?.();
    choices.replaceChildren();
  };
  if (location.hash === '#choose') showPicker();
  window.addEventListener('pagehide', () => { dialog.close(); wallet.disconnect(''); });
  document.addEventListener('visibilitychange', () => wallet.visibility(document.hidden));
  window.addEventListener('pageshow', () => wallet.visibility(document.hidden));
}
if (typeof document !== 'undefined' && document.documentElement.hasAttribute('data-wallet-check')
    && location.hostname === '127.0.0.1' && location.protocol === 'http:' && window === window.top) initBrowserWallet();
