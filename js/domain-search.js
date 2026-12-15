import { domainExtensions } from '../data/demo-catalog.js';
import { describeDomain } from './domain-catalog.js';
import { formatEth, normalizeDomainLabel, pricingTiers } from './registration-pricing.js';
import { addDomainToCart } from './cart.js';
import { resolveDemoDomainRecords, resolveDemoPaymentAddress } from './domain-records.js';
import { onDemoStateChange, readDemoState } from './demo-storage.js';
import { actionButton, byId, element } from './interface.js';

/* === SEARCH AND EXTENSION CATALOG START === */
export function initDomainSearch(local) {
  const form = byId('domain-search-form');
  const gallery = byId('dashboard-extensions');
  if (!form && !gallery) return;

  const input = byId('domain-label');
  const extensionSelect = byId('domain-extension');
  const resultsSection = byId('search-results-section');
  const resultsList = byId('search-results');
  const searchStatus = byId('search-status');
  const cartStatus = byId('search-cart-status');
  const extensionList = gallery || byId('extension-pricing');
  const extensionButtons = new Map();
  let currentLabel = '';

  for (const { suffix, description, theme } of domainExtensions) {
    let button;
    if (gallery) {
      button = element('a', undefined, 'extension-select');
      button.href = '../index.html?extension=' + encodeURIComponent(suffix);
    } else {
      extensionSelect.append(new Option(suffix, suffix));
      button = actionButton(undefined, () => {
        extensionSelect.value = extensionSelect.value === suffix ? '' : suffix;
        updateExtensionSelection();
        input.focus();
      }, 'extension-select');
    }
    button.dataset.art = theme;
    button.setAttribute('aria-label', 'Select ' + suffix + ' extension');
    const name = element('span', undefined, 'extension-name');
    const hint = element('span', description, 'field-hint');
    hint.id = 'extension-description-' + suffix.slice(1);
    name.append(element('strong', suffix), hint);
    const price = element('span', undefined, 'extension-price');
    price.id = 'extension-price-' + suffix.slice(1);
    price.append(local ? 'Demo from ' : 'From ', element('strong', formatEth(pricingTiers.at(-1).feeWei)));
    button.setAttribute('aria-describedby', hint.id + ' ' + price.id);
    button.append(name, price);
    const row = element('li', undefined, 'extension-row');
    row.append(button);
    extensionList.append(row);
    extensionButtons.set(suffix, button);
  }

  if (gallery) return;
  const requested = new URLSearchParams(location.search).get('extension');
  if (extensionButtons.has(requested)) extensionSelect.value = requested;

  function updateExtensionSelection() {
    for (const [suffix, button] of extensionButtons) {
      button.setAttribute('aria-pressed', String(suffix === extensionSelect.value));
    }
    renderResults();
  }

  function renderResults() {
    if (!currentLabel) return;
    if (local) return local.search(currentLabel);
    const { owned, cart } = readDemoState();
    resultsList.replaceChildren();
    for (const { suffix } of domainExtensions) {
      if (extensionSelect.value && extensionSelect.value !== suffix) continue;

      const quote = describeDomain(currentLabel + suffix);
      const result = element('li', undefined, 'domain-row search-result');
      const information = element('div');
      information.append(element('h3', quote.name));
      result.append(information);

      const registered = owned.find(({ name }) => name === quote.name);
      const inCart = cart.some(({ name }) => name === quote.name);
      if (!registered) {
        information.append(element('p', formatEth(quote.standardFeeWei) + ' · one time', 'domain-price'));
      }
      if (registered) {
        const records = resolveDemoDomainRecords(registered);
        const resolutionDetails = element('details', undefined, 'search-records');
        resolutionDetails.append(
          element('summary', 'View demo records'),
          element('p', 'Website · ' + (records.contentReference || 'No content reference')),
          element('p', 'Demo ETH address · ' + (resolveDemoPaymentAddress(quote.name, owned) || 'Unresolved'), 'payment-address'),
        );
        result.append(element('span', 'Registered in demo', 'state-label'), resolutionDetails);
      } else if (inCart) {
        const checkoutLink = element('a', 'In cart', 'button button-secondary');
        checkoutLink.href = form.dataset.checkoutUrl;
        checkoutLink.setAttribute('aria-label', 'In cart: review ' + quote.name);
        result.append(checkoutLink);
      } else {
        const addButton = actionButton('Add', async () => {
          const outcome = await addDomainToCart(quote);
          cartStatus.textContent = outcome.message;
          if (!outcome.changed) return;
          renderResults();
          byId('review-cart-link').focus();
        }, 'button-secondary');
        addButton.setAttribute('aria-label', 'Add ' + quote.name + ' to cart');
        result.append(addButton);
      }
      resultsList.append(result);
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    currentLabel = normalizeDomainLabel(input.value);
    if (local && currentLabel.startsWith('xn--')) currentLabel = '';
    if (local && !currentLabel) local.clear();
    if (currentLabel) input.removeAttribute('aria-invalid');
    else input.setAttribute('aria-invalid', 'true');
    cartStatus.textContent = '';
    resultsSection.hidden = !!local || !currentLabel;
    searchStatus.textContent = local ? '' : 'Showing demo results for ' + currentLabel + '.';
    if (!currentLabel) {
      searchStatus.textContent = 'Enter 1–63 ASCII letters, numbers or internal hyphens, without an extension.'
        + (local ? ' The xn-- prefix is reserved.' : '');
    }
    renderResults();
  });
  input.addEventListener('input', () => {
    currentLabel = '';
    local?.clear();
    resultsSection.hidden = true;
    input.removeAttribute('aria-invalid');
    searchStatus.textContent = '';
  });
  extensionSelect.addEventListener('change', updateExtensionSelection);
  if (!local) onDemoStateChange(renderResults);
  updateExtensionSelection();
}
/* === SEARCH AND EXTENSION CATALOG END === */

/* === EXPERIMENTAL SCHEDULE DISPLAY START === */
export function initPricingSchedule() {
  const schedule = byId('experimental-price-schedule');
  if (!schedule) return;

  const examples = byId('price-examples');
  for (const tier of pricingTiers) {
    const row = element('div');
    row.append(element('dt', tier.label + ' characters'), element('dd', formatEth(tier.feeWei)));
    schedule.append(row);
    if (examples && [3, 6, 63].includes(tier.maxLength)) examples.append(row.cloneNode(true));
  }
}
/* === EXPERIMENTAL SCHEDULE DISPLAY END === */
