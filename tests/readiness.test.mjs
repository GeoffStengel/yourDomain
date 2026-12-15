import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { discover, session } from '../js/browser-wallet.js';
import { cidPayload, compareSources, verifyIpns } from '../js/lab-resolve.js';
import { archive } from '../js/unixfs.js';
import { tree, fixture, publisher, record } from './content-fixtures.mjs';

function setup() {
  const p = new EventEmitter(), calls = [], states = [];
  p.address = '0x' + 'ab'.repeat(20);
  p.chain = '0x1';
  p.request = async ({ method }) => {
    calls.push(method);
    if (method === 'eth_chainId') return p.chain;
    if (method === 'eth_requestAccounts' || method === 'eth_accounts') return [p.address];
    throw Error('Forbidden request');
  };
  const s = session((...state) => states.push(state), 100);
  return { s, p, calls, last: () => states.at(-1) };
}
test('announcement deduplication, untrusted labels and legacy fallback without RPC', () => {
  const host = new EventTarget(), found = [], { p, calls } = setup();
  host.ethereum = p;
  const send = (name, provider) => host.dispatchEvent(new CustomEvent('eip6963:announceProvider',
    { detail: { provider, info: { uuid:'12345678-abcd-4000-b000-123456789abc', name, rdns:'org.example' } } }));
  host.addEventListener('eip6963:requestProvider', () => {
    send('<img>',setup().p); send('First',p); send('Duplicate',setup().p);
  });
  discover(host, (provider, label) => found.push(label))();
  assert.deepEqual(found, ['First · org.example']);
  const legacy = new EventTarget();
  legacy.ethereum = p;
  discover(legacy, provider => assert.equal(provider, p))();
  assert.deepEqual(calls, []);
});
test('provider getters cannot substitute an unchecked address after validation', async () => {
  const { p,s,last } = setup();
  const read = p.request;
  p.request = args => {
    if (args.method === 'eth_chainId') return read(args);
    let seen = false;
    return Object.defineProperty([],0,{get() {
      if (seen) return 'unverified';
      seen = true;
      return p.address;
    }});
  };
  await s.connect(p);
  assert.ok(last()[1].includes(p.address));
  s.disconnect();
});
test('events re-read wallet state and disconnect revokes listeners without signing', async () => {
  const { p, calls, s, last } = setup();
  await s.connect(p);
  assert.equal(last()[0], 'connected');
  p.address = '0x' + 'cd'.repeat(20);
  p.emit('accountsChanged', ['spoof']);
  assert.equal(last()[0], 'checking');
  await delay(0);
  assert.ok(last()[1].includes(p.address));
  p.chain = '0xa';
  p.emit('chainChanged','0x1');
  await delay(0);
  assert.match(last()[1], /Chain 10/);
  p.emit('disconnect');
  assert.deepEqual(p.eventNames(), []);
  await s.connect(p);
  s.disconnect();
  assert.deepEqual(new Set(calls),new Set(['eth_requestAccounts','eth_accounts','eth_chainId']));
});
test('account consent events and interruptions during verification', async () => {
  const {p,s,last} = setup();
  const request = p.request;
  p.request = args => {
    if (args.method === 'eth_requestAccounts') p.emit('accountsChanged');
    return request(args);
  };
  await s.connect(p);
  assert.equal(last()[0], 'connected');
  s.disconnect();
  p.request = args => {
    if (args.method === 'eth_chainId') p.emit('chainChanged');
    return request(args);
  };
  await s.connect(p);
  assert.equal(last()[0], 'idle');
});
test('rejection, no accounts, malformed chain, stale consent and timeout fail closed', async () => {
  const {p,s,last} = setup(), request = p.request;
  for (const code of [4001,-32002]) {
    p.request = () => Promise.reject({ code });
    await s.connect(p);
    assert.match(last()[1], /declined|pending/);
  }
  p.request = () => [];
  await s.connect(p);
  assert.equal(last()[0], 'idle');
  p.request = request;
  p.chain = '0x01';
  await s.connect(p);
  assert.equal(last()[0], 'idle');
  let resolve;
  p.request = () => new Promise(done => {resolve = done;});
  const stale = s.connect(p);
  s.disconnect();
  resolve([p.address]);
  await stale;
  assert.equal(last()[0], 'idle');
  s.connect(p);
  await delay(130);
  assert.match(last()[1], /timed out/);
});
test('mobile consent can finish while hidden without replaying access or exposing stale accounts', async () => {
  const {p,s,calls,last} = setup();
  const request = p.request;
  let finish;
  p.request = args => args.method === 'eth_requestAccounts' ? new Promise(done => {finish = done;}) : request(args);
  const first = s.connect(p);
  s.visibility(true);
  finish([p.address]);
  await first;
  assert.equal(last()[1],'');
  assert.deepEqual(calls,[]);
  p.address = '0x' + '12'.repeat(20);
  p.emit('accountsChanged');
  s.visibility(false);
  await delay(0);
  assert.ok(last()[1].includes(p.address));
  assert.deepEqual(calls,['eth_accounts','eth_chainId','eth_accounts','eth_chainId']);
  s.disconnect();
});
test('browser session expiration removes listeners and blocks stale approvals', async () => {
  const {p} = setup();
  const states = [];
  const short = session((state,text) => states.push(text),100,20);
  await short.connect(p);
  await delay(35);
  assert.match(states.at(-1),/expired/);
  assert.deepEqual(p.eventNames(),[]);
});
test('UnixFS directory, DAG-PB CIDv0 chunk, raw CIDv1 chunk and inert index bytes', async () => {
  const {car,digest} = fixture();
  const entry = await archive(car,digest);
  assert.equal(entry.blocks,4);
  assert.equal(entry.files,1);
  assert.equal(Buffer.from(entry.output).toString(),'<script>hello');
});
test('tampering, truncation, wrong root, duplicate block, oversized and malformed archives', async () => {
  const {car,digest,leaf} = fixture();
  const bad = Buffer.from(car);
  bad[bad.length - 1] ^= 1;
  for (const bytes of [bad,car.subarray(0,-leaf.length),Buffer.concat([car,leaf]),Buffer.alloc(4194305),Buffer.from([255,255])])
    await assert.rejects(archive(bytes,digest));
  await assert.rejects(archive(car,Buffer.alloc(32)));
});
test('reject paths, missing index, unsupported objects, duplicate names and bad chunk sizes', async () => {
  for (const args of [['..'],['a/b'],['a'],['index.html',4],['index.html',1,true],['index.html',1,false,true]]) {
    const {car,digest} = fixture(...args);
    await assert.rejects(archive(car,digest));
  }
});
test('independent signed observations, conflicts, validity regression and rollback', async () => {
  const r = await compareSources(publisher,[record(2),record(2)]);
  assert.equal(r.sequence,2n);
  await assert.rejects(verifyIpns(publisher,record(2,r.path,'2098-01-01T00:00:00Z')));
  await assert.rejects(compareSources(publisher,[record(2),record(2,fixture('other').cid)]));
  await assert.rejects(verifyIpns(publisher,record(2)));
  await assert.rejects(compareSources(publisher,[record(3),record(4)]));
  await assert.rejects(verifyIpns(publisher,record(3)));
  await assert.rejects(compareSources(publisher,[record(5),null]));
  await assert.rejects(verifyIpns(publisher,record(4)));
  await assert.rejects(verifyIpns(publisher.replace(/.$/, 'a') + 'b',record(6)));
});

test('bounded nested site, index resolution, legacy and raw CIDs and malformed metadata', async () => {
  for (const format of ['dag','v0','raw']) {
    const {car,cid,digest} = tree(format);
    assert.deepEqual(Buffer.from(cidPayload(cid)),digest);
    const read = async path => Buffer.from((await archive(car,digest,path,format)).output).toString();
    assert.equal(await read('index.html'),'<script>hello');
    if (format !== 'raw') {
      assert.equal(await read('docs/'),'guide');
      assert.equal(await read('assets/main.css'),'main');
      const modified = Buffer.from(car);
      modified[modified.indexOf(Buffer.from('main.css'))] ^= 1;
      await assert.rejects(archive(modified,digest,'index.html',format));
    }
    for (const path of ['/absolute','..','../index.html','x//y','bad\\path','a%2fb','?x','absent'])
      await assert.rejects(read(path));
  }
  const malformed = tree('dag',true);
  await assert.rejects(archive(malformed.car,malformed.digest));
});
test('publisher identity, expiration and conflicting observations survive repeated reads', async () => {
  const wrong = publisher.slice(0, -2) + (publisher.at(-2) === 'a' ? 'b' : 'a') + publisher.at(-1);
  await assert.rejects(verifyIpns(wrong,record(11)));
  await assert.rejects(verifyIpns(publisher,record(11,tree().cid,'2000-12-31T23:59:59Z')));
  await assert.rejects(compareSources(publisher,[record(11,tree().cid),record(11,tree('v0').cid)]));
  await assert.rejects(verifyIpns(publisher,record(11,tree().cid)));
  for (const [i,format] of ['v0','raw'].entries()) {
    const signed = record(i+12,tree(format).cid);
    const result = await compareSources(publisher,[signed,signed]);
    assert.equal(result.path,tree(format).cid);
  }
});
test('late injection and competing legacy Brave and MetaMask entries bind to separate objects', () => {
  const host = new EventTarget(), seen = new Map();
  const stop = discover(host,(p,name) => seen.set(p,name));
  const brave = Object.assign(setup().p,{isMetaMask:true,isBraveWallet:true});
  const mask = Object.assign(setup().p,{isMetaMask:true});
  host.braveEthereum = brave;
  host.ethereum = { providers:[brave,mask] };
  host.dispatchEvent(new Event('ethereum#initialized'));
  assert.equal(seen.size,2);
  assert.match(seen.get(brave),/^Brave Wallet/);
  assert.match(seen.get(mask),/^MetaMask/);
  stop();
});

