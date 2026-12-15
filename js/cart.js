import { demoNetworkFeePerDomainWei, demoWalletAddress } from '../data/demo-catalog.js';
import { describeDomain } from './domain-catalog.js';
import { formatEth, priceRegistration } from './registration-pricing.js';
import { onDemoStateChange, readDemoState, updateDemoState } from './demo-storage.js';
import { actionButton, byId, element, icon } from './interface.js';
import { connectDemoWallet, demoMoopDiscountIssue, setDemoMoopBalance, verifyDemoDiscount } from './wallet-interface.js';

/* === DEMO CART AND REGISTRATION START === */
export async function addDomainToCart({ name }) {
  const outcome = await updateDemoState((state) => {
    if (!describeDomain(name)) return { message: 'Enter a valid demo name.' };
    if (state.owned.some((domain) => domain.name === name)) return { message: name + ' is already registered in this demo.' };
    if (state.cart.some((domain) => domain.name === name)) return { message: name + ' is already in the demo cart.' };

    state.cart.push({ name });
    return { changed: true, message: name + ' added to your demo cart.' };
  });
  if (outcome.changed) window.dispatchEvent(new Event('demo-cart-added'));
  return outcome;
}

function getOrder(state, mode) {
  const ownedNames = new Set(state.owned.map(({ name }) => name));
  const items = state.cart.map(({ name }) => ({
    ...describeDomain(name), alreadyOwned: ownedNames.has(name),
  }));
  const payable = items.filter((item) => !item.alreadyOwned);
  let standardFeeWei = 0n;
  let discountWei = 0n;
  for (const item of payable) {
    item.price = priceRegistration(item.standardFeeWei, mode);
    standardFeeWei += item.standardFeeWei;
    discountWei += item.price.discountWei;
  }
  return {
    mode, items, payable, standardFeeWei, discountWei,
    reviewedNames: payable.map(({ name }) => name).join(','),
    registrationFeeWei: standardFeeWei - discountWei,
    networkFeeWei: BigInt(payable.length) * demoNetworkFeePerDomainWei,
  };
}

function registerDemoDomains(state, reviewedOrder) {
  if (!state.walletConnected) return { message: 'Connect the demo wallet to register.' };
  if (reviewedOrder.mode === 'moop') {
    const issue = demoMoopDiscountIssue(state);
    if (issue || !state.discountVerified) return { message: issue || 'Verify the MOOP discount before registering.' };
  }
  const order = getOrder(state, reviewedOrder.mode);
  if (!order.payable.length) return { message: 'Your demo cart has no unregistered names.' };
  if (order.reviewedNames !== reviewedOrder.reviewedNames || order.registrationFeeWei !== reviewedOrder.registrationFeeWei) {
    return { message: 'Your cart changed. Review the updated fees and confirm again.' };
  }

  const registeredAt = new Date().toISOString();
  for (const { name } of order.payable) state.owned.push({ name, registeredAt, ownerAddress: demoWalletAddress });
  state.cart = [];
  return { changed: true, registered: true, message: 'Simulation complete. Your demo domains are ready to manage.' };
}
/* === DEMO CART AND REGISTRATION END === */

/* === CHECKOUT INTERFACE START === */
export function initCheckout(showDemoHeader = true) {
  const cartList = byId('cart-items');
  const status = byId('checkout-status');
  const headerWalletStatus = byId('header-wallet-status');
  const headerWalletAction = element('span');
  const headerWalletButton = actionButton(undefined,
    applyCheckoutUpdate(connectDemoWallet, headerWalletStatus), 'button-secondary');
  headerWalletButton.id = 'header-wallet-button';
  headerWalletButton.append(icon('wallet'), headerWalletAction, element('span', 'Demo', 'demo-label'));
  const walletButton = byId('connect-demo-wallet');
  const modeSelect = byId('registration-price-mode');
  const balanceSelect = byId('demo-moop-balance');
  const verifyButton = byId('verify-demo-discount');
  const checkoutButton = byId('confirm-demo-registration');
  let reviewedOrder;

  function applyCheckoutUpdate(callback, feedback = status) {
    return async () => {
      const outcome = await updateDemoState(callback);
      render();
      for (const feedbackArea of [headerWalletStatus, status]) {
        if (feedbackArea) feedbackArea.textContent = feedbackArea === feedback ? outcome.message : '';
      }
      if (outcome.registered) {
        byId('view-demo-domains').hidden = false;
        byId('view-demo-domains').focus();
      }
    };
  }

  function render() {
    const state = readDemoState();
    const walletAction = state.walletConnected ? 'Disconnect' : 'Connect';
    headerWalletAction.textContent = walletAction;
    headerWalletButton.setAttribute('aria-label', walletAction + ' wallet (demo)');
    const count = byId('cart-count');
    count.hidden = !state.cart.length;
    count.textContent = state.cart.length;
    count.parentNode.setAttribute('aria-label', 'Cart (' + state.cart.length + ')');
    if (byId('wallet-state')) {
      byId('wallet-state').textContent = state.walletConnected ? 'Connected' : 'Disconnected';
      byId('account-address').textContent = state.walletConnected
        ? demoWalletAddress.slice(0, 6) + '…' + demoWalletAddress.slice(-4) : 'Demo wallet';
      byId('account-balance').textContent = !state.walletConnected ? '—'
        : state.moopBalance === 'unavailable' ? 'Unavailable' : state.moopBalance + ' MOOP';
    }
    if (!cartList) return;

    const mode = modeSelect.value === 'moop' ? 'moop' : 'standard';
    const usesDiscount = mode === 'moop';
    const order = getOrder(state, mode);
    reviewedOrder = order;
    cartList.replaceChildren();
    byId('empty-cart').hidden = order.items.length > 0;

    for (const item of order.items) {
      const row = element('li', undefined, 'cart-row');
      const info = element('div');
      info.append(element('strong', item.name), element('p', item.alreadyOwned
        ? 'Already registered in this demo'
        : item.label.length + (item.label.length === 1 ? ' character · ' : ' characters · ')
          + formatEth(item.standardFeeWei) + ' standard'));
      if (usesDiscount && item.price) {
        info.append(element('p', '−' + formatEth(item.price.discountWei)
          + ' MOOP discount · ' + formatEth(item.price.registrationFeeWei) + ' registration'));
      }
      const removeButton = actionButton('Remove', async () => {
        const outcome = await updateDemoState((current) => {
          current.cart = current.cart.filter(({ name }) => name !== item.name);
          return { changed: true, message: item.name + ' removed.' };
        });
        render();
        status.textContent = outcome.message;
        (cartList.querySelector('button') || byId('empty-cart').querySelector('a')).focus();
      }, 'button-secondary');
      removeButton.setAttribute('aria-label', 'Remove ' + item.name);
      row.append(info, removeButton);
      cartList.append(row);
    }

    walletButton.textContent = state.walletConnected ? 'Disconnect demo wallet' : 'Connect demo wallet';
    byId('demo-wallet-status').textContent = state.walletConnected ? 'Connected' : 'Disconnected';
    byId('demo-discount-controls').hidden = !usesDiscount;
    balanceSelect.value = String(state.moopBalance);
    verifyButton.disabled = !state.walletConnected;
    byId('demo-discount-status').textContent = state.discountVerified ? 'Verified · 1 MOOP'
      : state.walletConnected ? 'Verify the simulated balance to use this quote.' : 'Connect the demo wallet to check the discount.';

    byId('standard-fee').textContent = formatEth(order.standardFeeWei);
    byId('discount-row').hidden = !usesDiscount;
    byId('discount-fee').textContent = '−' + formatEth(order.discountWei);
    byId('registration-fee').textContent = formatEth(order.registrationFeeWei);
    byId('network-fee').textContent = formatEth(order.networkFeeWei);
    byId('checkout-total').textContent = formatEth(order.registrationFeeWei + order.networkFeeWei);
    checkoutButton.disabled = !state.walletConnected || !order.payable.length || (usesDiscount && !state.discountVerified);
  }

  if (showDemoHeader) byId('header-actions').append(headerWalletButton);
  if (cartList) {
    walletButton.addEventListener('click', applyCheckoutUpdate(connectDemoWallet));
    modeSelect.addEventListener('change', () => {
      status.textContent = '';
      render();
    });
    balanceSelect.addEventListener('change', () => {
      const selection = balanceSelect.value;
      return applyCheckoutUpdate((state) => setDemoMoopBalance(state, selection))();
    });
    verifyButton.addEventListener('click', applyCheckoutUpdate(verifyDemoDiscount));
    checkoutButton.addEventListener('click', () => {
      const order = reviewedOrder;
      return applyCheckoutUpdate((state) => registerDemoDomains(state, order))();
    });
  }
  window.addEventListener('demo-cart-added', render);
  onDemoStateChange(render);
  render();
  return render;
}
/* === CHECKOUT INTERFACE END === */
