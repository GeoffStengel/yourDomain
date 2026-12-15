import { actionButton, byId, element, icon } from './interface.js';
import { formatEth } from './registration-pricing.js';
import { localSession } from './local-wallet.js';

// START local search. Disconnected and failed reads never fall through to demo results.
function read(index, label) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./local-worker.js', import.meta.url));
    worker.onmessage = ({ data }) => { worker.terminate(); resolve(data); };
    worker.onerror = () => { worker.terminate(); reject(new Error('Local service unavailable')); };
    worker.postMessage({ session: document.documentElement.dataset.localSession, index, label });
  });
}

function row({ name, owner, payment, standard, discounted }) {
  const item = element('li', undefined, 'domain-row search-result');
  const info = element('div');
  info.append(element('h3', name));
  if (owner) {
    info.append(element('p', 'NFT owner · ' + owner), element('p', 'Payment · ' + (payment || 'Unresolved')));
  } else if (standard) {
    info.append(element('p', formatEth(BigInt(standard)) + ' standard', 'domain-price'));
    if (discounted) info.append(element('p', formatEth(BigInt(discounted)) + ' with MockMoop (10% off)'));
  }
  item.append(info, element('span', owner ? 'Registered' : standard ? 'Available' : 'Withheld', 'state-label'));
  return item;
}

export function initLocalSearch() {
  const status = byId('header-wallet-status');
  const list = byId('search-results');
  const results = byId('search-results-section');
  const action = element('span');
  const button = actionButton(undefined, () => session.toggle(), 'button-secondary');
  button.id = 'header-wallet-button';
  button.append(icon('wallet'), action, element('span', 'Local', 'demo-label'));
  byId('header-actions').append(button);
  byId('review-cart-link').textContent = 'Demo cart';
  byId('search-results-heading').textContent = 'Verified local results';
  byId('search-hint').textContent = 'Read-only · Chain 31337 · Cart and checkout are simulated.';
  document.querySelector('.site-footer p').textContent = 'Prototype v0.7.0 · Local reads and simulation';
  const injected = document.documentElement.hasAttribute('data-injected');
  const provider = injected ? window.ethereum ?? null : undefined;

  function render({ active, result, message }) {
    action.textContent = active ? 'Disconnect' : 'Connect';
    button.setAttribute('aria-label', action.textContent + ' local wallet');
    results.hidden = true;
    list.replaceChildren();
    if (!result) {
      status.textContent = message;
      return;
    }
    const { account, eligible, rows } = result;
    status.textContent = 'Verified local · 31337 · ' + account.slice(0, 6) + '…' + account.slice(-4)
      + ' · MockMoop test token · ' + (eligible === null ? 'Lookup unavailable' : eligible ? '10% discount' : 'Standard price');
    const suffix = byId('domain-extension').value;
    for (const entry of rows) if (entry.name.endsWith(suffix)) list.append(row(entry));
    results.hidden = !list.childElementCount;
  }

  const index = Number(new URLSearchParams(location.search).get('account') ?? 1) - 1;
  const session = localSession({ provider, read, render, index });
  const missing = injected && !provider;
  button.disabled = missing;
  render({ message: missing ? 'No injected development wallet detected.'
    : 'Connect a disposable ' + (injected ? 'injected' : 'Anvil watch-only') + ' wallet for local reads.' });
  window.addEventListener('pagehide', () => session.stop(''));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) session.stop('');
  });
  return missing ? { search() {}, clear() {} } : session;
}
// END local search
