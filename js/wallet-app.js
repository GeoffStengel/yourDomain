import { initBrowserWallet } from './browser-wallet.js';
import { balances, formatUnits, IdentityChanged } from './wallet-balances.js';
import { actionButton, byId, element } from './interface.js';

function accountPanel(button, disconnect) {
  const panel = element('section', undefined, 'panel wallet-dropdown');
  panel.id = 'wallet-account';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Read-only browser account');
  const network = element('strong'), address = element('p'), details = element('div');
  const feedback = element('p', '', 'field-hint');
  feedback.setAttribute('role', 'status');
  const copy = actionButton('Copy address', async event => {
    if (!event.isTrusted || !identity || panel.hidden) return;
    const active = identity;
    let message;
    try {
      await navigator.clipboard.writeText(active.address);
      message = 'Address copied.';
    } catch { message = 'Copy unavailable. Select the address above.'; }
    if (active === identity && !panel.hidden) feedback.textContent = message;
  }, 'button-secondary');
  const leave = actionButton('Disconnect', () => { disconnect(); button.focus(); }, 'button-secondary');
  const controls = element('div', undefined, 'account-actions');
  controls.append(copy, leave);
  panel.append(network, address, details, controls, feedback,
    element('p', 'Read only · Checkout and domain data remain simulated.', 'field-hint'));
  button.setAttribute('aria-controls', panel.id);
  button.after(panel);

  let identity, provider, generation = 0, timer;
  function close() {
    generation++;
    clearTimeout(timer);
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    network.textContent = address.textContent = feedback.textContent = '';
    details.replaceChildren();
  }
  async function refresh() {
    const id = ++generation;
    const current = () => generation === id && !panel.hidden && !document.hidden;
    details.textContent = 'Checking balances…';
    timer = setTimeout(() => {
      generation++;
      details.textContent = 'Balance check timed out. Reopen to retry.';
    }, 12000);
    try {
      const snapshot = await balances(provider, identity, current);
      if (!current()) return;
      const { height, eth, moop, eligible } = snapshot;
      const amount = value => value === undefined ? 'Unavailable' : formatUnits(value);
      const rows = element('dl');
      for (const [name, value] of [['ETH', amount(eth)], ['MOOP', amount(moop)]]) {
        const row = element('div');
        row.append(element('dt', name), element('dd', value));
        rows.append(row);
      }
      const discount = eligible === undefined ? '10% eligibility unverified'
        : eligible ? 'Eligible for 10% off · 1+ MOOP' : '10% off requires at least 1 MOOP';
      details.replaceChildren(rows, element('strong', discount),
        element('p', 'Wallet RPC · Block ' + height + (moop === undefined ? '' : ' · MOOP code checked'), 'field-hint'));
    } catch (error) {
      if (!current()) return;
      if (error instanceof IdentityChanged) {
        disconnect('Wallet changed or unavailable. Reconnect to check.');
        return;
      }
      details.textContent = 'Could not verify balances or eligibility. Reopen to retry.';
    }
    clearTimeout(timer);
    timer = setTimeout(refresh, 20000);
  }
  function toggle() {
    if (!panel.hidden) return close();
    if (!identity || document.hidden) return;
    network.textContent = (identity.chain === '0x1' ? 'Ethereum mainnet' : 'Unsupported network')
      + ' · Chain ' + BigInt(identity.chain);
    address.textContent = identity.address;
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    if (identity.chain === '0x1') refresh();
    else details.textContent = 'ETH, MOOP and discount checks require Ethereum mainnet.';
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) { close(); button.focus(); }
  });
  function outside(event) {
    if (!panel.hidden && !button.contains(event.target) && !panel.contains(event.target)) close();
  }
  document.addEventListener('pointerdown', outside);
  document.addEventListener('focusin', outside);
  window.addEventListener('offline', () => {
    if (identity) disconnect('Offline. Reconnect to check your wallet.');
  });
  return { toggle, set(next, selected) {
    close();
    identity = next;
    provider = next ? selected : undefined;
    button.classList.toggle('has-account', !!next);
  } };
}

export function initWalletApp() {
  const root = document.documentElement;
  if (!root.hasAttribute('data-wallet-app') || root.hasAttribute('data-local-session')
      || root.hasAttribute('data-lab') || location.hostname !== '127.0.0.1'
      || location.protocol !== 'http:' || window !== window.top) return;

  const dialog = element('dialog', undefined, 'panel wallet-picker');
  dialog.id = 'providers';
  dialog.setAttribute('aria-label', 'Choose a browser wallet');
  const choices = element('div'), cancel = element('button', 'Cancel', 'button-secondary');
  choices.id = 'choices';
  cancel.id = 'close-picker';
  dialog.append(element('h2', 'Choose a browser wallet'),
    element('p', 'Read only. Check the wallet and origin. Opening your account menu checks ETH and MOOP through your wallet on Ethereum mainnet. Never sign.'),
    choices, cancel);
  document.body.append(dialog);
  const status = element('p', '', 'page-width status');
  status.id = 'wallet-status';
  status.setAttribute('role', 'status');
  byId('header-wallet-status').after(status);
  document.querySelector('aside.account h2')?.append(' · Demo');
  initBrowserWallet(accountPanel);
}
