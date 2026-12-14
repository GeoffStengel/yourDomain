import { createDomainArtwork } from './domain-artwork.js';
import { isDemoAddress, resolveDemoDomainRecords, resolveDemoPaymentAddress, validateDemoDomainRecords } from './domain-records.js';
import { onDemoStateChange, readDemoState, updateDemoState } from './demo-storage.js';
import { actionButton, byId, element } from './interface.js';

/* === DOMAIN DASHBOARD START === */
export function initDomainManagement() {
  const domainList = byId('owned-domains');
  if (!domainList) return;

  const domainSelect = byId('managed-domain');
  const managementControls = byId('management-controls');
  const contentInput = byId('content-reference');
  const addressInput = byId('receiving-address');
  const recordType = byId('legacy-record-type');
  const recordValue = byId('legacy-record-value');
  const recipientInput = byId('transfer-recipient');
  const recipientAddress = byId('transfer-address');
  const transferPanel = byId('transfer-form').closest('details');
  const status = byId('dashboard-status');
  const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
  let manageableDomains = [];

  function populateForm() {
    const domain = manageableDomains.find(({ name }) => name === domainSelect.value);
    if (!domain) {
      byId('management-form').reset();
      byId('transfer-form').reset();
      transferPanel.open = false;
      return;
    }
    const records = resolveDemoDomainRecords(domain);
    contentInput.value = records.contentReference;
    addressInput.value = records.receivingAddress;
    byId('legacy-records').hidden = typeof domain.recordType !== 'string' && typeof domain.recordValue !== 'string';
    recordType.value = ['TXT', 'A', 'AAAA', 'CNAME'].includes(domain.recordType) ? domain.recordType : 'TXT';
    recordValue.value = typeof domain.recordValue === 'string' ? domain.recordValue : '';
    recipientInput.value = '';
    recipientAddress.value = recipientAddress.defaultValue;
    byId('confirm-transfer').checked = false;
    byId('transfer-domain-name').textContent = domain.name;
    transferPanel.open = false;
  }

  function render() {
    const selectedName = domainSelect.value;
    const expandedNames = new Set(Array.from(domainList.querySelectorAll('details[open]'), (details) => details.dataset.domainName));
    const { owned } = readDemoState();
    manageableDomains = owned.filter((domain) => !domain.recipient);
    domainList.replaceChildren();
    domainSelect.replaceChildren();
    byId('empty-dashboard').hidden = owned.length > 0;
    managementControls.hidden = manageableDomains.length === 0;

    for (const domain of owned) {
      const title = element('h2', domain.name);
      const stateLabel = element('p', domain.recipient ? 'Transferred to ' + domain.recipient : 'Demo holding · No expiry');
      const heading = element('div');
      heading.append(title, stateLabel);
      const row = element('li', undefined, 'holding-row');
      row.append(heading);

      if (!domain.recipient) {
        const editButton = actionButton('Edit records', () => {
          if (domainSelect.value !== domain.name) {
            domainSelect.value = domain.name;
            populateForm();
          }
          contentInput.focus();
        }, 'button-secondary');
        editButton.setAttribute('aria-label', 'Edit records for ' + domain.name);
        row.append(editButton);
        const option = element('option', domain.name);
        option.value = domain.name;
        domainSelect.append(option);
      }

      const { contentReference } = resolveDemoDomainRecords(domain);
      const address = resolveDemoPaymentAddress(domain.name, owned);
      const summary = element('dl', undefined, 'record-summary payment-summary');
      summary.append(
        element('dt', 'Current NFT owner'), element('dd', address || 'Owner address unavailable', 'owner-address'),
        element('dt', 'Resolved ETH address'), element('dd', address || 'Unresolved', 'payment-address'),
        element('dt', 'Website'), element('dd', contentReference || 'No content reference'),
      );
      row.append(summary);
      if (address) {
        const feedback = element('p');
        feedback.setAttribute('role', 'status');
        const copy = actionButton('Copy demo address', async () => {
          if (resolveDemoPaymentAddress(domain.name, readDemoState().owned) !== address) {
            render();
            status.textContent = 'Ownership changed. Review the current demo address.';
            return;
          }
          try {
            await navigator.clipboard.writeText(address);
            feedback.textContent = 'Demo address copied.';
          } catch {
            feedback.textContent = 'Select the demo address above to copy it manually.';
          }
        }, 'button-secondary');
        copy.setAttribute('aria-label', 'Copy demo address for ' + domain.name);
        const actions = element('div', undefined, 'copy-actions');
        actions.append(copy, feedback);
        row.append(actions);
      }
      const records = element('dl', undefined, 'record-summary');
      if (typeof domain.registeredAt === 'string' && !Number.isNaN(Date.parse(domain.registeredAt))) {
        const registrationDate = element('time', dateFormatter.format(new Date(domain.registeredAt)));
        registrationDate.dateTime = domain.registeredAt;
        const dateRecord = element('dd');
        dateRecord.append(registrationDate);
        records.append(element('dt', 'Demo registration date'), dateRecord);
      }
      records.append(element('dt', 'Verification'), element('dd', 'Local simulation'));
      const details = element('details', undefined, 'holding-details');
      details.dataset.domainName = domain.name;
      details.append(element('summary', 'NFT preview and details'), records);
      details.open = expandedNames.has(domain.name);

      function showArtwork() {
        if (!details.open || details.querySelector('img')) return;
        const artwork = element('img', undefined, 'holding-artwork');
        artwork.src = createDomainArtwork(domain.name).image;
        artwork.alt = 'NFT artwork concept for ' + domain.name;
        artwork.width = 500;
        artwork.height = 400;
        details.append(artwork);
      }
      details.addEventListener('toggle', showArtwork);
      showArtwork();
      row.append(details);
      domainList.append(row);
    }

    if (manageableDomains.some(({ name }) => name === selectedName)) domainSelect.value = selectedName;
    populateForm();
  }

  async function updateDomain(message, applyChanges) {
    const selectedName = domainSelect.value;
    const outcome = await updateDemoState((state) => {
      const domain = state.owned.find(({ name, recipient }) => name === selectedName && !recipient);
      if (!domain) return { message: 'This domain is no longer manageable in this browser.' };
      applyChanges(domain);
      return { changed: true, message };
    });

    if (outcome.changed) render();
    status.textContent = outcome.message;
    status.focus();
  }

  domainSelect.addEventListener('change', populateForm);
  byId('management-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const records = { contentReference: contentInput.value.trim(), receivingAddress: addressInput.value.trim() };
    const error = validateDemoDomainRecords(records);
    if (error) {
      status.textContent = error;
      status.focus();
      return;
    }
    if (!byId('legacy-records').hidden) {
      records.recordType = recordType.value;
      records.recordValue = recordValue.value.trim();
    }
    updateDomain('Demo records saved in this browser.', (domain) => Object.assign(domain, records));
  });

  byId('transfer-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const recipient = recipientInput.value.trim();
    const newOwner = recipientAddress.value.trim();
    if (!isDemoAddress(newOwner)) {
      status.textContent = 'Use a nonzero demo address with 0x and 40 hexadecimal characters.';
      recipientAddress.focus();
      return;
    }
    const currentOwner = resolveDemoPaymentAddress(domainSelect.value, manageableDomains);
    if (newOwner.toLowerCase() === currentOwner?.toLowerCase()) {
      status.textContent = 'Choose a different demo owner for this transfer.';
      recipientAddress.focus();
      return;
    }
    if (!recipient) {
      status.textContent = 'Enter a fictional recipient label.';
      recipientInput.focus();
      return;
    }
    updateDomain('Transfer simulated. The domain is no longer manageable and its active records were cleared.', (domain) => {
      domain.recipient = recipient;
      domain.ownerAddress = newOwner;
      delete domain.contentReference;
      delete domain.receivingAddress;
      delete domain.recordType;
      delete domain.recordValue;
    });
  });

  onDemoStateChange(() => {
    const selected = manageableDomains.find(({ name }) => name === domainSelect.value);
    const current = readDemoState().owned.find(({ name }) => name === domainSelect.value);
    if (!managementControls.contains(document.activeElement) || current?.recipient
      || current?.ownerAddress !== selected?.ownerAddress || !current) render();
  });
  render();
}
/* === DOMAIN DASHBOARD END === */
