import { initArtworkConcept } from './domain-artwork.js';
import { initCheckout } from './cart.js';
import { initDomainManagement } from './domain-management.js';
import { initDomainSearch, initPricingSchedule } from './domain-search.js';
import { clearDemoState } from './demo-storage.js';
import { byId, initThemeToggle } from './interface.js';
import { initMarketplace } from './marketplace.js';

/* === STATIC PAGE INITIALIZATION START === */
initDomainSearch();
initPricingSchedule();
initThemeToggle();
const refreshCheckout = initCheckout();
initDomainManagement();
initMarketplace();
initArtworkConcept();

byId('reset-demo')?.addEventListener('click', async () => {
  if (!window.confirm('Clear the simulated wallet, cart and domain records in this browser?')) return;
  byId('reset-status').textContent = await clearDemoState();
  byId('header-wallet-status').textContent = '';
  refreshCheckout();
});
/* === STATIC PAGE INITIALIZATION END === */
