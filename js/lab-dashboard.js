import { actionButton, byId, element } from './interface.js';

export function portfolio(review) {
  const controls = byId('management-controls');
  const list = byId('owned-domains');
  list.setAttribute('aria-label', 'Domains on the local blockchain');
  document.querySelector('.account .field-hint').textContent = 'Test network only. Never send real funds.';
  document.querySelector('.account dl > div:last-child dt').textContent = 'Test discount';
  const empty = byId('empty-dashboard');
  const emptyText = empty.querySelector('p');

  function manage(row, accounts) {
    controls.replaceChildren();
    controls.hidden = false;
    const title = element('h2', 'Manage ' + row.name);
    title.id = 'manage-heading';
    title.tabIndex = -1;
    const close = actionButton('Close', () => {
      controls.hidden = true;
      list.querySelector('button')?.focus();
    }, 'button-secondary');
    const heading = element('div', undefined, 'section-heading');
    heading.append(title, close);
    controls.append(heading);
    for (const [key, label, help] of [
      ['payment', 'ETH payment address', 'Choose a test account to receive payments. Clearing this field disables payment resolution.'],
      ['website', 'Website record', 'Pin your site first with index.html at its root. Enter /ipfs/b… or /ipns/b… in base32. Search the name to verify files. This record cannot host them.'],
      ['transfer', 'Transfer ownership', 'The new owner takes permanent control. Both records will clear. This cannot be undone by the previous owner.'],
    ]) {
      const form = element('form', undefined, 'record-form');
      const input = element(key === 'website' ? 'input' : 'select');
      const caption = element('label', label);
      input.id = 'lab-' + key;
      caption.htmlFor = input.id;
      if (key === 'website') {
        input.value = row.content;
        input.maxLength = 80;
        input.placeholder = '/ipfs/b… or /ipns/b…';
        input.autocomplete = 'off';
        input.spellcheck = false;
      } else {
        input.append(new Option(key === 'payment' ? 'No payment address' : 'Choose a test recipient', ''));
        accounts.forEach((address, i) => {
          if (key === 'transfer' && address === row.owner) return;
          input.append(new Option('Wallet ' + (i + 1) + ' · ' + address.slice(0, 6) + '…' + address.slice(-4), address));
        });
        input.value = key === 'payment' ? row.payment || '' : '';
        input.required = key === 'transfer';
      }
      const submit = element('button', key === 'transfer' ? 'Review transfer' : 'Review update');
      submit.type = 'submit';
      form.append(caption, element('p', help, 'field-hint'), input, submit);
      if (key !== 'transfer') form.append(actionButton('Review removal', () => review(key, row.name, ''), 'button-secondary'));
      form.addEventListener('submit', event => {
        event.preventDefault();
        review(key, row.name, input.value.trim());
      });
      controls.append(form);
    }
    title.focus();
  }

  return function draw(data) {
    const owned = data?.holdings || [];
    controls.hidden = true;
    controls.replaceChildren();
    list.replaceChildren();
    empty.hidden = !!owned.length;
    empty.querySelector('h3').textContent = data ? 'No domains yet' : 'Connect to see your names';
    emptyText.textContent = data ? 'Register your first name on this local network.' : 'Use the same local wallet you registered with.';
    byId('owned-count').textContent = byId('account-count').textContent = data ? owned.length : '—';
    byId('wallet-state').textContent = data ? 'Connected' : 'Disconnected';
    byId('account-address').textContent = data ? data.account.slice(0, 6) + '…' + data.account.slice(-4) : 'Local wallet';
    byId('account-balance').textContent = data ? data.eligible === null ? 'Unknown' : data.eligible ? '10%' : 'None' : '—';
    byId('add-another').hidden = !owned.length;
    for (const row of owned) {
      const item = element('li', undefined, 'holding-row');
      const thumb = element('div', undefined, 'holding-thumb');
      thumb.dataset.art = { example: 'cobalt', test: 'gold', invalid: 'terracotta' }[row.name.split('.')[1]];
      const info = element('div');
      info.append(element('h3', row.name), element('p', 'Permanent · Local ERC-721'));
      const details = element('details', undefined, 'holding-details');
      details.append(element('summary', 'Records & NFT metadata'), element('p', 'Owner · ' + row.owner),
        element('p', 'Payment · ' + (row.payment || 'Unresolved')), element('p', 'Website · ' + (row.content || 'None')),
        element('p', 'Token ID · ' + row.token), element('p', 'Ownership epoch · ' + row.epoch));
      const json = element('details');
      json.append(element('summary', 'Inspect token JSON'), element('p', JSON.stringify(row.metadata)));
      details.append(json);
      item.append(thumb, info, actionButton('Manage', () => manage(row, data.accounts), 'button-secondary'), details);
      list.append(item);
    }
  };
}
