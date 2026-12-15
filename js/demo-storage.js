import { describeDomain } from './domain-catalog.js';

/* === DEMO STATE AND LEGACY READS START === */
const demoStateKey = 'domain-demo:state-v2';
const legacyCartKey = 'domain-demo:cart';
const legacyOwnedKey = 'domain-demo:owned';

function decodeStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function sanitizeCollection(collection, isCart) {
  const records = new Map();
  if (!Array.isArray(collection)) return [];

  for (const item of collection) {
    const domain = describeDomain(item?.name);
    if (!domain || records.has(domain.name)) continue;
    records.set(domain.name, isCart ? { name: domain.name } : { ...item, name: domain.name });
  }
  return [...records.values()];
}

export function readDemoState() {
  const stored = decodeStorage(demoStateKey);
  const hasCurrentState = stored?.version === 2;
  const moopBalance = stored?.moopBalance === 'unavailable' ? 'unavailable' : Number(stored?.moopBalance === 1);
  return {
    version: 2,
    cart: sanitizeCollection(hasCurrentState ? stored.cart : decodeStorage(legacyCartKey), true),
    owned: sanitizeCollection(hasCurrentState ? stored.owned : decodeStorage(legacyOwnedKey), false),
    walletConnected: stored?.walletConnected === true,
    moopBalance,
    discountVerified: stored?.discountVerified === true && stored.walletConnected === true && moopBalance === 1,
  };
}
/* === DEMO STATE AND LEGACY READS END === */

/* === SERIALIZED DEMO WRITES START === */
export async function updateDemoState(applyUpdate) {
  function saveUpdate() {
    const state = readDemoState();
    const result = applyUpdate(state);
    if (result.changed) localStorage.setItem(demoStateKey, JSON.stringify(state));
    return result;
  }

  try {
    return await (navigator.locks ? navigator.locks.request(demoStateKey, saveUpdate) : saveUpdate());
  } catch {
    return { message: 'Browser storage is unavailable. Changes were not saved.' };
  }
}

export async function clearDemoState() {
  function clear() {
    localStorage.removeItem(legacyCartKey);
    localStorage.removeItem(legacyOwnedKey);
    localStorage.removeItem(demoStateKey);
  }

  try {
    await (navigator.locks ? navigator.locks.request(demoStateKey, clear) : clear());
    return 'Demo data cleared.';
  } catch {
    return 'Browser storage is unavailable. Demo data may remain.';
  }
}

export function onDemoStateChange(render) {
  window.addEventListener('storage', (event) => {
    if (event.key === demoStateKey || event.key === null) render();
  });
}
/* === SERIALIZED DEMO WRITES END === */
