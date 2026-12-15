import { actionButton, byId, element, icon } from './interface.js';
import { resolution } from './lab-resolve.js';
import { matchesPracticeAccount } from './local-wallet.js';
import { portfolio } from './lab-dashboard.js';
import { formatEth } from './registration-pricing.js';

// START local transaction interface
function request(index, details) {
  return new Promise((resolve, reject) => {
    let worker;
    try {
      worker = new Worker(new URL('./lab-worker.js', import.meta.url));
    } catch {
      reject(new Error('Your browser could not start the local wallet worker. Check site permissions and reload.'));
      return;
    }
    const timer = setTimeout(() => finish(null), 12000);
    function finish(data) {
      clearTimeout(timer);
      worker.terminate();
      if (!data || data.error) reject(new Error(data?.error || (details.op === 'read'
        ? 'Local lab unavailable. Check lab_site.py and reload its printed URL.'
        : 'Local connection lost. Reconnect to check progress before retrying.')));
      else resolve(data);
    }
    worker.onmessage = ({ data }) => finish(data);
    worker.onerror = () => finish({ error: 'Local wallet service unavailable. Reload the URL printed by lab_site.py.' });
    worker.postMessage({ session: document.documentElement.dataset.localSession, request: { ...details, index } });
  });
}

export function initLab() {
  const status = byId('header-wallet-status');
  const search = byId('search-results');
  const section = byId('search-results-section') || document.querySelector('.dashboard-layout');
  const drawPortfolio = search ? null : portfolio(review);
  const requested = new URLSearchParams(location.search).get('account') ?? '1';
  let index = /^[1-4]$/.test(requested) ? Number(requested) - 1 : -1;
  const button = actionButton(undefined, chooseMode, 'button-secondary');
  const modes = element('dialog', undefined, 'panel lab-review');
  modes.setAttribute('aria-label', 'Choose wallet type');
  const port = document.documentElement.dataset.walletPort;
  const browser = element('a', 'Browser wallets · read only', 'button button-secondary');
  browser.rel = 'noopener noreferrer';
  browser.onclick = () => modes.close();
  modes.append(element('h2', 'Choose a wallet'),
    element('p', 'Practice here with test ETH or choose a browser wallet in the separate read-only app in this tab.'),
    actionButton('Connect practice wallet', () => { modes.close(); toggleWallet(); }),
    browser, actionButton('Cancel', () => modes.close(), 'button-secondary'));

  function chooseMode() {
    if (connected || !/^[1-9][0-9]{3,4}$/.test(port) || Number(port) > 65535) return toggleWallet();
    browser.href = 'http://127.0.0.1:' + port + '/#choose';
    modes.showModal();
  }
  button.id = 'header-wallet-button';
  const actionText = element('span');
  button.append(icon('wallet'), actionText, element('span', 'Local', 'demo-label'));
  byId('header-actions').append(button);
  const progress = element('section', undefined, 'panel section-stack lab-progress');
  progress.hidden = true;
  progress.tabIndex = -1;
  progress.setAttribute('aria-label', 'Registration progress');
  section.before(progress);
  const dialog = element('dialog', undefined, 'panel lab-review');
  dialog.setAttribute('aria-labelledby', 'review-title');
  document.body.append(dialog, modes);
  const notice = element('p', undefined, 'status');
  notice.id = 'lab-notice';
  notice.setAttribute('role', 'status');
  notice.tabIndex = -1;
  progress.before(notice);
  const help = element('details', undefined, 'lab-help');
  help.append(element('summary', 'Practice wallets & quick guide'),
    element('p', 'Choose a practice wallet and press Connect. No extension, password or real money is needed.'));
  const choice = element('select');
  choice.id = 'practice-account';
  const caption = element('label', 'Practice wallet');
  caption.htmlFor = choice.id;
  ['1 MOOP', 'Just under 1 MOOP', 'Just over 1 MOOP', 'No MOOP'].forEach((balance, i) =>
    choice.append(new Option('Wallet ' + (i + 1) + ' · ' + balance, String(i + 1))));
  choice.value = String(index + 1);
  choice.onchange = () => {
    const url = new URL(location.href);
    url.searchParams.set('account', choice.value);
    disconnect();
    index = Number(choice.value) - 1;
    history.replaceState(null, '', url);
    updateLinks();
    walletText();
    status.textContent = recoveryHint();
  };
  const guideButton = actionButton('', toggleWallet, 'button-secondary');
  const selection = element('div', undefined, 'wallet-controls');
  selection.append(choice, guideButton);
  help.append(caption, selection,
    element('p', 'Changing wallets or opening a new page disconnects you. Press Connect with the same wallet to resume.'),
    element('p', 'Choose at least three characters. Wait two minutes after the first step, then confirm. Your name is not reserved during the wait.'),
    element('p', 'Pay once in test ETH, plus a network fee (gas) for each step. Hold 1 test MOOP to save 10% on the name. You keep the token.'),
    element('p', 'No renewals. Set payment and website records separately. The cart is simulated. Stopping the lab resets this practice network.'));
  section.after(help);
  document.querySelector('.cart-nav-link').setAttribute('aria-label', 'Open simulated cart');
  const dashboard = new URL('../pages/dashboard.html', import.meta.url);
  if (search) {
    byId('review-cart-link').textContent = 'My domains';
    byId('search-results-heading').textContent = 'Local blockchain results';
    byId('search-hint').textContent = 'Search for free. Connect uses a practice wallet.';
  }
  function updateLinks() {
    dashboard.searchParams.set('account', index + 1);
    if (search) byId('review-cart-link').href = dashboard;
    for (const link of document.querySelectorAll('a[href]')) {
      const url = new URL(link.href);
      if (/\/(?:index|dashboard|domains)\.html$/.test(url.pathname)) {
        url.searchParams.set('account', index + 1);
        link.href = url;
      }
    }
  }
  updateLinks();
  document.querySelector('.site-footer p').textContent = 'Local development · 31337 · Test ETH only';
  let connected = false;
  let label = '';
  let version = 0;
  let busy = false;
  let clock;
  let monitor;
  let account;
  let connecting = false;
  let resume = false;
  let submitting = false;
  let warning = '';
  const pendingWallets = new Set(document.documentElement.dataset.pendingWallets?.split(',').filter(Boolean) || []);

  function recoveryHint() {
    if (index < 0) return 'Choose a valid practice wallet in the quick guide.';
    return pendingWallets.has(String(index)) ? 'Connect Wallet ' + (index + 1) + ' to resume your pending registration.' : '';
  }

  function toggleWallet() {
    if (connected) disconnect();
    else if (!connecting && !busy) refresh(true);
  }

  function setBusy(value) {
    busy = value;
    choice.disabled = value;
    guideButton.disabled = value;
    if (search) {
      byId('domain-label').disabled = value;
      byId('domain-extension').disabled = value;
    }
  }

  function walletText() {
    const action = connected ? 'Disconnect' : 'Connect';
    actionText.textContent = action;
    guideButton.textContent = action;
    for (const control of [button, guideButton]) {
      control.setAttribute('aria-label', control === button && !connected && Number(port) > 0
        ? 'Connect a practice or browser wallet' : action + ' practice wallet' + (index < 0 ? '' : ' ' + (index + 1)));
      control.setAttribute('aria-busy', String(connecting));
      control.disabled = connecting || submitting || index < 0;
    }
  }

  function clearView() {
    modes.close();
    clearInterval(clock);
    clearTimeout(monitor);
    progress.hidden = true;
    progress.replaceChildren();
    if (search) section.hidden = true;
    search?.replaceChildren();
    drawPortfolio?.();
    dialog.close();
    dialog.replaceChildren();
  }

  function disconnect(message = '') {
    warning = message;
    version++;
    clearView();
    connected = connecting = submitting = resume = false;
    setBusy(false);
    account = undefined;
    walletText();
    notice.textContent = '';
    status.textContent = warning || recoveryHint();
  }

  function report(message) {
    notice.textContent = message;
    notice.focus();
  }

  function drawPending(pending) {
    if (!pending) return;
    progress.hidden = false;
    const title = element('h2', 'Registration · ' + pending.name);
    const text = element('p');
    const next = actionButton('Review purchase', () => review('reveal', pending.name, '', pending.fee));
    next.id = 'finish-registration';
    const cancel = actionButton('Cancel registration', () => {
      if (window.confirm('Forget this commitment? It will expire on-chain. Test gas already spent cannot be recovered.')) {
        submit({ op: 'cancel', name: pending.name, height: pending.height }, 'Registration canceled. No purchase was made.');
      }
    }, 'button-secondary');
    const started = performance.now();
    function tick() {
      const seconds = Math.floor((performance.now() - started) / 1000);
      const left = Math.max(0, pending.remaining - seconds);
      const expired = seconds >= pending.expires;
      text.textContent = expired ? 'Expired. Cancel this request and start again.'
        : left ? 'Step 2 of 3 · Wait ' + left + ' seconds. The first step hides your choice but does not reserve it.'
        : 'Step 3 of 3 · Ready to register for ' + formatEth(BigInt(pending.fee)) + ' plus test gas.';
      next.disabled = expired || left > 0;
    }
    const controls = element('div', undefined, 'wallet-controls');
    controls.append(next, cancel);
    progress.append(title, text, controls);
    clock = setInterval(tick, 1000);
    tick();
  }

  function drawRow(row, eligible, pending) {
    const item = element('li', undefined, 'domain-row search-result');
    const info = element('div');
    info.append(element('h3', row.name));
    item.append(info);
    if (row.owner) {
      info.append(element('p', 'NFT owner · ' + row.owner), element('p', 'Payment · ' + (row.payment || 'Unresolved')));
      item.append(element('span', 'Registered', 'state-label'), resolution(row, async () => {
        const fresh = await request(index, { op: 'read', label: row.name.split('.')[0] });
        const now = fresh.rows.find(r => r.name === row.name);
        return fresh.chain === '0x7a69' && matchesPracticeAccount(index, fresh.account) &&
          !!now && ['token', 'epoch', 'owner', 'payment', 'content'].every(k => now[k] === row[k]);
      }));
    } else if (!row.standard) {
      item.append(element('span', 'Withheld', 'state-label'));
    } else {
      info.append(element('p', formatEth(BigInt(row.standard)) + ' standard · test ETH', 'domain-price'));
      if (!connected) item.append(actionButton('Connect', toggleWallet));
      else if (!pending) {
        const options = element('div', undefined, 'wallet-controls');
        options.append(actionButton('Register at standard price', () => review('commit', row.name, 'standard', row.standard), 'button-secondary'));
        if (eligible) options.append(actionButton('Save 10% · ' + formatEth(BigInt(row.discounted)),
          () => review('commit', row.name, 'discount', row.discounted)));
        info.append(options);
      }
    }
    search.append(item);
  }

  async function refresh(connect = connected, silent = false) {
    if (busy || index < 0 || document.hidden) return;
    warning = '';
    connect = connect || connecting;
    connecting = connect && !connected;
    walletText();
    const ticket = ++version;
    clearTimeout(monitor);
    if (!silent) {
      clearView();
      status.textContent = connecting ? 'Connecting Wallet ' + (index + 1) + ' on local chain 31337…' : 'Checking local contracts…';
    }
    try {
      const data = await request(index, { op: 'read', label });
      if (ticket !== version) return;
      if (data.chain !== '0x7a69' || !/^0x[0-9a-f]{64}$/.test(data.block)
          || !matchesPracticeAccount(index, data.account) || (account && account !== data.account)) {
        throw new Error('Wallet or network mismatch. Check the local 31337 launcher and reconnect.');
      }
      if (data.pending) pendingWallets.add(String(index));
      else pendingWallets.delete(String(index));
      if (data.blocked) {
        disconnect('Transaction status uncertain. Writes locked. Verify local records before restarting.');
        if (search) {
          for (const row of data.rows.filter(row => row.owner)) drawRow(row, false, null);
          section.hidden = !search.childElementCount;
        }
        return;
      }
      if (silent && data.block === progress.dataset.block && String(data.pending?.height || '') === progress.dataset.pending && data.eligible === (progress.dataset.eligible === 'true')) {
        monitor = setTimeout(() => refresh(connected, true), 8000);
        return;
      }
      clearView();
      progress.dataset.block = data.block;
      progress.dataset.pending = data.pending?.height || '';
      progress.dataset.eligible = String(data.eligible);
      connecting = false;
      connected = connect;
      account = connect ? data.account : undefined;
      walletText();
      status.textContent = connect ? 'Connected · Wallet ' + (index + 1) + ' · 31337 · ' + account.slice(0, 6) + '…' + account.slice(-4)
        + ' · MockMoop · ' + (data.eligible === null ? 'Lookup unavailable' : data.eligible ? '10% discount available' : 'Standard price')
        : recoveryHint();
      if (connect) drawPending(data.pending);
      for (const row of data.rows) if (row.name.endsWith(byId('domain-extension').value)) drawRow(row, data.eligible, data.pending);
      if (search) section.hidden = !search.childElementCount;
      if (connect) drawPortfolio?.(data);
      if (connect || label) monitor = setTimeout(() => refresh(connected, true), 8000);
    } catch (error) {
      if (ticket === version) disconnect(error.message);
    }
  }

  async function submit(details, message) {
    if (busy || !connected) return;
    setBusy(true);
    const ticket = ++version;
    clearView();
    submitting = true;
    walletText();
    notice.textContent = 'Checking local transaction and reading back the result…';
    try {
      const data = await request(index, details);
      if (ticket !== version) return;
      if (!data.canceled && !/^0x[a-f0-9]{64}$/.test(data.transaction)) throw new Error('Missing receipt. Reconnect to check.');
      setBusy(false);
      submitting = false;
      walletText();
      await refresh();
      if (!connected) return;
      report(message + (data.gas ? ' Gas used · ' + data.gas + '.' : ''));
      if (details.op === 'confirm' && !progress.hidden) progress.focus();
      if (message.startsWith('Registered ')) {
        const link = element('a', 'Manage my domain', 'button');
        link.href = dashboard;
        notice.append(' ', link);
      }
    } catch (error) {
      if (ticket === version) disconnect(error.message);
    }
  }

  async function review(action, name, value = '', expectedFee = '0') {
    if (!connected || busy) return;
    setBusy(true);
    clearTimeout(monitor);
    const ticket = ++version;
    notice.textContent = 'Verifying ownership, price and gas…';
    try {
      const quote = await request(index, { op: 'review', action, name, value });
      if (ticket !== version) return;
      if (quote.name !== name || quote.action !== action || quote.value !== value || quote.account !== account
          || quote.fee !== expectedFee || quote.payable !== (action === 'reveal' ? expectedFee : '0')
          || !Number.isInteger(quote.gas) || quote.gas < 21000 || quote.gas > 1200000
          || quote.maxGasWei !== String(BigInt(Math.floor(quote.gas * 5 / 4) + 5000) * 3000000000n)) {
        throw new Error('Review details do not match. Reconnect.');
      }
      setBusy(false);
      notice.textContent = '';
      const registration = action === 'commit' || action === 'reveal';
      const label = { commit: 'Step 1 of 3 · Start registration', reveal: 'Step 3 of 3 · Complete registration',
        transfer: 'Transfer permanent control', payment: 'Change payment address', website: 'Change website record' }[action];
      const title = element('h2', label);
      title.id = 'review-title';
      const cancel = actionButton('Go back', () => dialog.close(), 'button-secondary');
      cancel.autofocus = true;
      const message = !registration ? (action === 'transfer' ? 'New owner verified. Both records cleared.' : 'Record update verified on the local chain.')
        : action === 'commit' ? 'First step confirmed. Wait before purchasing.'
        : 'Registered ' + name + '. Ownership verified. Open My domains to manage it.';
      const yes = actionButton(!registration ? (action === 'transfer' ? 'Transfer permanently' : 'Confirm change') : action === 'commit' ? 'Start waiting period' : 'Register permanently',
        () => submit({ op: 'confirm', review: quote }, message));
      yes.id = 'confirm-local';
      dialog.replaceChildren(title, element('h3', name), element('p', 'Local 31337 · ' + account),
        ...(!registration ? [
          element('p', action === 'transfer' ? 'You lose control of this name. Both website and payment records will be cleared.'
            : 'Only the selected record will change. Ownership stays with you.'),
          element('p', (action === 'transfer' ? 'New owner · ' : 'New record · ') + (value || 'Clear this record')),
        ] : [element('p', action === 'commit' ? 'You pay only test gas now. Wait two minutes, then confirm within 24 hours. Keep the lab running.'
          : 'You will own this name permanently. No renewal fees. This lab resets on shutdown.'),
        element('p', 'One-time price · ' + formatEth(BigInt(quote.fee)) + (value === 'discount' ? ' with 10% off' : ''))]),
        element('p', 'Pay now · ' + formatEth(BigInt(quote.payable)) + ' plus test gas'),
        element('p', 'Estimated gas · ' + quote.gas + ' units. Maximum gas cost · ' + formatEth(BigInt(quote.maxGasWei))),
        element('p', 'This review expires in 60 seconds.'), cancel, yes);
      dialog.onclose = () => {
        if (ticket === version) refresh();
      };
      dialog.showModal();
      setTimeout(() => {
        if (ticket === version && dialog.open) { dialog.close(); report('Review expired. Check the latest details.'); }
      }, 60000);
    } catch (error) {
      if (ticket === version) disconnect(error.message);
    }
  }

  const interrupted = 'Check the last transaction before retrying.';
  window.addEventListener('offline', () => disconnect(submitting ? interrupted : warning || 'Offline. Reconnect when the local server is available.'));
  window.addEventListener('pagehide', () => disconnect(submitting ? interrupted : warning));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      // Clear stale data and close confirmations. Never repeat a submission on return.
      const recheck = connected || connecting;
      const inFlight = submitting;
      disconnect(inFlight ? interrupted : warning);
      resume = recheck && !inFlight;
    } else if (resume) {
      resume = false;
      refresh(true);
    }
  });
  walletText();
  drawPortfolio?.();
  status.textContent = recoveryHint();
  return {
    search(value) { if (!busy) { notice.textContent = ''; label = value; refresh(); } },
    clear() { if (label && !busy) { notice.textContent = ''; label = ''; refresh(); } },
  };
}
// END local transaction interface
