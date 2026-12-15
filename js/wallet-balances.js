// Mainnet observation in docs/review-v051/MOOP.md. Never use the lab's MockMoop.
const moopAddress = '0x75965be2a4c8ba0e9003a512c1914b71e4101ef0';
const runtime = '0fe21a35732a072fdb1d5666fa2a86568516213b2327f5a7390d5202466c123b';
const anchor = '0x19660b0';
const anchorHash = '0xda2c32bc5c39547473086eb948130709fbef933d67af88034b6235bdcc0ee4a8';
const unit = 10n ** 18n;

function check(ok) {
  if (!ok) throw Error('Unverified wallet data');
}

function quantity(value) {
  check(typeof value === 'string' && /^0x(?:0|[1-9a-f][0-9a-f]{0,63})$/i.test(value));
  return BigInt(value);
}

function word(value) {
  check(typeof value === 'string' && /^0x[0-9a-f]{64}$/i.test(value));
  return BigInt(value);
}

export function formatUnits(value) {
  const fraction = String(value % unit).padStart(18, '0').replace(/0+$/, '');
  return String(value / unit) + (fraction ? '.' + fraction : '');
}

export class IdentityChanged extends Error {}

// The provider is untrusted. Only this module constructs the additional read requests.
export async function balances(provider, identity, current) {
  const { address, chain } = identity;
  check(/^0x[0-9a-f]{40}$/.test(address) && chain === '0x1');
  const deadline = Date.now() + 12000;
  function valid() {
    check(current() && Date.now() < deadline);
  }
  async function read(method, params = []) {
    valid();
    check(['eth_accounts','eth_chainId','eth_getBlockByNumber','eth_getBalance','eth_getCode','eth_call'].includes(method));
    const result = await provider.request({ method, params });
    valid();
    return result;
  }
  async function confirm() {
    try {
      const list = await read('eth_accounts');
      const first = Array.isArray(list) && list[0];
      check(typeof first === 'string' && first.toLowerCase() === address && await read('eth_chainId') === chain);
    } catch { throw new IdentityChanged(); }
  }
  await confirm();
  const block = tag => read('eth_getBlockByNumber', [tag, false]);
  const origin = await block(anchor);
  check(origin.number === anchor && origin.hash === anchorHash);
  const { number, hash, timestamp } = await block('latest');
  check(quantity(number) >= BigInt(anchor) && word(hash) > 0n);
  const time = quantity(timestamp) * 1000n;
  function fresh() {
    const age = BigInt(Date.now()) - time;
    check(age >= -15000n && age <= 120000n);
  }
  fresh();

  let eth, moop;
  try {
    eth = quantity(await read('eth_getBalance', [address, number]));
  } catch { /* A token check can still succeed independently. */ }
  try {
    const code = await read('eth_getCode', [moopAddress, number]);
    check(typeof code === 'string' && code.length === 20406 && /^0x[0-9a-f]+$/i.test(code));
    const bytes = Uint8Array.from(code.slice(2).match(/../g), pair => parseInt(pair, 16));
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    check(Array.from(digest, b => b.toString(16).padStart(2, '0')).join('') === runtime);
    const call = async data => word(await read('eth_call', [{ to: moopAddress, data }, number]));
    check(await call('0x313ce567') === 18n);
    moop = await call('0x70a08231' + address.slice(2).padStart(64, '0'));
  } catch { /* Unknown eligibility must never be converted to a zero balance. */ }

  const again = await block(number);
  check(again.number === number && again.hash === hash && again.timestamp === timestamp);
  await confirm();
  fresh();
  valid();
  return { height: BigInt(number), eth, moop, eligible: moop === undefined ? undefined : moop >= unit };
}
