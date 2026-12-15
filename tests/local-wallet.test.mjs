import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { localSession } from '../js/local-wallet.js';

const hash = '0x34db628597c11034f087fc5c8f959c6b2334ae0877cd6aa9cdd5605ab58f4b49';
const account = '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266';
const result = { chain: '0x7a69', block: hash, account, eligible: true, rows: [] };
function fixture(t, options = {}) {
  const wallet = new EventEmitter();
  const calls = [];
  const states = [];
  wallet.chain = '0x7a69';
  wallet.accounts = [account];
  wallet.block = { hash, number: '0x64' };
  wallet.request = async ({ method, params }) => {
    calls.push(method);
    switch (method) {
      case 'eth_chainId': return wallet.chain;
      case 'eth_getBlockByNumber':
        assert.deepEqual(params, ['latest', false]);
        return wallet.block;
      case 'eth_requestAccounts':
      case 'eth_accounts': return wallet.accounts;
      default: throw new Error(method);
    }
  };
  const session = localSession({ provider: wallet, read: async () => result, ...options,
    render: (state) => states.push(state) });
  t.after(() => {
    session.stop();
    assert.equal(wallet.eventNames().length, 0);
    assert.deepEqual(calls.filter((call) => !['eth_chainId', 'eth_getBlockByNumber',
      'eth_requestAccounts', 'eth_accounts'].includes(call)), []);
  });
  return { wallet, session, calls, last: () => states.at(-1) };
}

test('explicit connect, recheck and local disconnect without signing or switching', async (t) => {
  const { session, last, calls } = fixture(t);
  assert.deepEqual(calls, []);
  await session.toggle();
  assert.deepEqual(last().result, result);
  assert.deepEqual(calls.slice(0, 3), ['eth_chainId', 'eth_getBlockByNumber', 'eth_requestAccounts']);
  session.toggle();
  assert.match(last().message, /disconnected/);
  assert.equal(last().result, undefined);
});

for (const event of ['accountsChanged', 'chainChanged', 'disconnect']) {
  test(event + ' invalidates pending reads and clears account and eligibility', async (t) => {
    const pending = Promise.withResolvers();
    const started = Promise.withResolvers();
    const { wallet, session, last } = fixture(t, { read: async (_, label) => {
      if (!label) return result;
      started.resolve();
      return pending.promise;
    } });
    await session.toggle();
    const search = session.search('abc');
    await started.promise;
    wallet.emit(event, []);
    pending.resolve({ ...result, rows: rows('abc') });
    await search;
    assert.deepEqual(Object.keys(last()), ['message']);
    assert.equal(wallet.listenerCount(event), 0);
  });
}

test('mainnet and unrelated local blocks fail before account access', async (t) => {
  const { wallet, calls, session, last } = fixture(t);
  wallet.chain = '0x1';
  await session.toggle();
  assert.deepEqual(calls, ['eth_chainId']);
  wallet.chain = '0x7a69';
  wallet.block = { hash: '0x00', number: '0x64' };
  await session.toggle();
  assert.equal(last().result, undefined);
  assert.ok(!calls.includes('eth_requestAccounts'));
});

test('missing wallet, rejected access, foreign and empty identities fail closed', async (t) => {
  const missing = fixture(t, { provider: null });
  await missing.session.toggle();
  assert.match(missing.last().message, /failed/);
  const { wallet, session, last } = fixture(t);
  for (const list of [[], ['0x' + 'ab'.repeat(20)], [account, 'bad']]) {
    wallet.accounts = list;
    await session.toggle();
    assert.match(last().message, /failed/);
  }
  wallet.request = async () => { throw new Error('rejected'); };
  await session.toggle();
  assert.match(last().message, /failed/);
});

function rows(label) {
  return ['.example', '.test', '.invalid'].map((suffix) => ({
    name: label + suffix, owner: null, payment: null, standard: '500000000000000000', discounted: '450000000000000000',
  }));
}

test('out-of-order replies cannot replace newer search results', async (t) => {
  const pending = Promise.withResolvers();
  const { session, last } = fixture(t, { provider: undefined, read: (_, label) =>
    label === 'old' ? pending.promise : { ...result, rows: label ? rows(label) : [] } });
  await session.toggle();
  const stale = session.search('old');
  await session.search('new');
  pending.resolve({ ...result, rows: rows('old') });
  await stale;
  assert.equal(last().result.rows[0].name, 'new.example');
  await session.clear();
  assert.deepEqual(last().result.rows, []);
});

test('wrong chain, invalid binding, bad discount and incomplete reads never render', async (t) => {
  for (const data of [null, { ...result, chain: '0x1' }, { ...result, account: '0x01' },
    { ...result, rows: [] }, { ...result, rows: rows('abc').map(r => ({ ...r, discounted: '1' })) }]) {
    const { session, last } = fixture(t, { read: (_, label) => label ? data : result });
    await session.toggle();
    await session.search('abc');
    assert.match(last().message, /failed/);
    assert.equal(last().result, undefined);
  }
});

test('a silent account or chain change during a read invalidates the response', async (t) => {
  for (const key of ['accounts', 'chain']) {
    const { wallet, session, last } = fixture(t, { read: (_, label) => {
      if (!label) return result;
      wallet[key] = key === 'chain' ? '0x1' : [];
      return { ...result, rows: rows(label) };
    } });
    await session.toggle();
    await session.search('abc');
    assert.match(last().message, /failed/);
    assert.equal(last().result, undefined);
  }
});

test('disconnect during wallet preflight cancels the account request', async (t) => {
  const { calls, session, last } = fixture(t);
  const connecting = session.toggle();
  session.toggle();
  await connecting;
  assert.deepEqual(calls, ['eth_chainId']);
  assert.equal(last().result, undefined);
});

test('RPC timeout and late completion leave no cached identity', async (t) => {
  const pending = Promise.withResolvers();
  const { session, last } = fixture(t, { timeout: 15, read: () => pending.promise });
  const connecting = session.toggle();
  await delay(35);
  pending.resolve(result);
  await connecting;
  assert.match(last().message, /timed out/);
  assert.equal(last().result, undefined);
});
