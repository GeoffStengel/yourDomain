import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { balances, formatUnits, IdentityChanged } from '../js/wallet-balances.js';

const file = new URL('../local/v050/moop-runtime.hex', import.meta.url);
const code = existsSync(file) ? '0x' + readFileSync(file, 'utf8').trim().replace(/^0x/, '') : undefined;
const moopAddress = '0x75965be2a4c8ba0e9003a512c1914b71e4101ef0';
const identity = { address: '0x' + 'cd'.repeat(20), chain: '0x1' };
const word = n => '0x' + n.toString(16).padStart(64, '0');
const unit = 10n ** 18n;
function setup() {
  const state = {
    active:true, calls:[], chain:'0x1', address:identity.address, code:code ?? '0x',
    eth:'0x1', decimals:word(18), amount:word(unit),
    anchor:{ number:'0x19660b0', hash:'0xda2c32bc5c39547473086eb948130709fbef933d67af88034b6235bdcc0ee4a8' },
    head:{ number:'0x19660f0', hash:word(5), timestamp:'0x' + Math.floor(Date.now()/1000).toString(16) },
    async request({method, params}) {
      state.calls.push({method, params});
      if (method === 'eth_chainId') return state.chain;
      if (method === 'eth_accounts') return [state.address];
      if (method === 'eth_getBlockByNumber') {
        if (params[0] === '0x19660b0') return state.anchor;
        if (params[0] === 'latest') return state.head;
        return state.again ?? state.head;
      }
      if (method === 'eth_getBalance') return state.eth;
      if (method === 'eth_getCode') return state.code;
      if (method === 'eth_call') return params[0].data === '0x313ce567' ? state.decimals : state.amount;
      throw Error('Unexpected request');
    },
    read:() => balances(state, identity, () => state.active)
  };
  return state;
}

test('unknown chain, false anchor, old head and reorg fail closed', async () => {
  for (const change of [{chain:'0x7a69'}, {anchor:{}}, {again:{}}, {head:{number:'0x19660f0',hash:word(3),timestamp:'0x1'}}]) {
    const s = Object.assign(setup(), change);
    await assert.rejects(s.read());
    if (!change.again) assert.ok(!s.calls.some(c => c.method === 'eth_getBalance'));
  }
  const s = setup();
  await assert.rejects(balances(s, {...identity,chain:'0x7a69'}, () => true));
  assert.equal(s.calls.length, 0);
});
test('bad code cannot enable a call or discount, even at the right size', async () => {
  for (const value of ['0x', '0x'+'ff'.repeat(10202), null]) {
    const s = Object.assign(setup(), {code:value});
    const snapshot = await s.read();
    assert.equal(snapshot.eth, 1n);
    assert.equal(snapshot.moop, undefined);
    assert.equal(snapshot.eligible, undefined);
    assert.ok(!s.calls.some(c => c.method === 'eth_call'));
  }
});
test('malformed ETH, failed requests and stale snapshots never substitute old balances', async () => {
  for (const eth of ['0x01','0x','0x'+'a'.repeat(65),{},null]) {
    const s = Object.assign(setup(), {eth});
    assert.equal((await s.read()).eth, undefined);
  }
  for (const key of ['address','chain','active']) {
    const s = setup(), request = s.request;
    s.request = arg => {
      if (arg.method === 'eth_getBalance') s[key] = false;
      return request(arg);
    };
    await assert.rejects(s.read(), key === 'active' ? Error : IdentityChanged);
  }
  const s = setup();
  s.request = () => Promise.reject(Error('offline'));
  await assert.rejects(s.read(), IdentityChanged);
});
test('exact unit formatting keeps both sides of the one MOOP boundary distinct', () => {
  assert.equal(formatUnits(unit-1n),'0.999999999999999999');
  assert.equal(formatUnits(unit),'1');
  assert.equal(formatUnits(unit+1n),'1.000000000000000001');
});
test('pinned runtime, exact read methods, fixed token, selected address and one block', {skip:!code}, async () => {
  for (const n of [0n,unit-1n,unit,unit+1n]) {
    const s = Object.assign(setup(), {amount:word(n)});
    const snapshot = await s.read();
    assert.equal(snapshot.moop,n);
    assert.equal(snapshot.eligible,n >= unit);
    const height = s.head.number;
    assert.deepEqual(s.calls.map(c => c.method), ['eth_accounts','eth_chainId','eth_getBlockByNumber',
      'eth_getBlockByNumber','eth_getBalance','eth_getCode','eth_call','eth_call','eth_getBlockByNumber','eth_accounts','eth_chainId']);
    assert.deepEqual(s.calls.slice(4,8).map(c => c.params), [[identity.address,height],[moopAddress,height],
      [{to:moopAddress,data:'0x313ce567'},height],[{to:moopAddress,data:'0x70a08231'+'0'.repeat(24)+identity.address.slice(2)},height]]);
  }
});
test('wrong decimals, malformed ABI words or failed balanceOf leave eligibility unknown', {skip:!code}, async () => {
  for (const change of [{decimals:word(6)},{amount:'0x1'},{amount:word(unit)+'00'},{amount:null}]) {
    const s = Object.assign(setup(),change);
    assert.equal((await s.read()).eligible, undefined);
  }
  const s = setup(), request = s.request;
  s.request = arg => arg.method === 'eth_call' ? Promise.reject(Error('revert')) : request(arg);
  assert.equal((await s.read()).eligible,undefined);
});
