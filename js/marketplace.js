import { marketplaceNames } from '../data/demo-catalog.js';
import { addDomainToCart } from './cart.js';
import { describeDomain } from './domain-catalog.js';
import { formatEth } from './registration-pricing.js';
import { actionButton, byId, element } from './interface.js';

/* === FICTIONAL LISTINGS START === */
export function initMarketplace() {
  const list = byId('marketplace-list');
  if (!list) return;
  const status = byId('marketplace-status');

  for (const name of marketplaceNames) {
    const quote = describeDomain(name);
    const listing = element('li', undefined, 'panel');
    const addButton = actionButton('Add demo listing', async () => {
      status.textContent = (await addDomainToCart(quote)).message;
    }, 'button-secondary');
    addButton.setAttribute('aria-label', 'Add ' + name + ' demo listing');
    listing.append(element('h2', name), element('p', formatEth(quote.standardFeeWei) + ' · demo'), addButton);
    list.append(listing);
  }
}
/* === FICTIONAL LISTINGS END === */
