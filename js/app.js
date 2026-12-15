import { initMotion } from './motion.js';
import { initArtworkConcept } from './domain-artwork.js';
import { initCheckout } from './cart.js';
import { initDomainManagement } from './domain-management.js';
import { initDomainSearch, initPricingSchedule } from './domain-search.js';
import { clearDemoState } from './demo-storage.js';
import { byId, initIcons, initThemeToggle } from './interface.js';
import { initMarketplace } from './marketplace.js';

/* === STATIC PAGE INITIALIZATION START === */
initIcons();
initPricingSchedule();
initThemeToggle();
const localMode = location.hostname === '127.0.0.1' && location.protocol === 'http:'
  && document.documentElement.hasAttribute('data-local-session');
const lab = localMode && document.documentElement.hasAttribute('data-lab');
const local = lab ? (await import('./lab.js')).initLab()
  : localMode ? (await import('./local-search.js')).initLocalSearch() : null;
initDomainSearch(local);
const browserApp = !localMode && document.documentElement.hasAttribute('data-wallet-app');
const refreshCheckout = local ? null : initCheckout(!browserApp);
if (browserApp) (await import('./wallet-app.js')).initWalletApp();
if (!lab) initDomainManagement();
initMarketplace();
initArtworkConcept();
initMotion();

byId('reset-demo')?.addEventListener('click', async () => {
  if (!window.confirm('Clear the simulated wallet, cart and domain records in this browser?')) return;
  byId('reset-status').textContent = await clearDemoState();
  byId('header-wallet-status').textContent = '';
  refreshCheckout();
});
/* === STATIC PAGE INITIALIZATION END === */
