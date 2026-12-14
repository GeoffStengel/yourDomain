import { oneMoopInBaseUnits } from './registration-pricing.js';

/* === SIMULATED WALLET AND OPTIONAL DISCOUNT START === */
export function connectDemoWallet(state) {
  state.walletConnected = !state.walletConnected;
  state.discountVerified = false;
  return { changed: true, message: state.walletConnected ? 'Demo wallet connected.' : 'Demo wallet disconnected.' };
}

export function setDemoMoopBalance(state, selection) {
  state.moopBalance = selection === 'unavailable' ? selection : Number(selection === '1');
  state.discountVerified = false;
  return { changed: true, message: 'Demo balance scenario changed.' };
}

export function demoMoopDiscountIssue(state) {
  if (state.moopBalance === 'unavailable') return 'MOOP lookup unavailable. Retry or choose standard registration.';
  const balance = state.moopBalance === 1 ? oneMoopInBaseUnits : 0n;
  return balance < oneMoopInBaseUnits ? 'At least 1 MOOP is needed for the discount. Standard registration is available.' : '';
}

export function verifyDemoDiscount(state) {
  if (!state.walletConnected) return { message: 'Connect the demo wallet to check the discount.' };
  const issue = demoMoopDiscountIssue(state);
  state.discountVerified = !issue;
  return { changed: true, message: issue || 'Demo discount verified. Review the discounted fee below.' };
}
/* === SIMULATED WALLET AND OPTIONAL DISCOUNT END === */
