import test from 'node:test';
import assert from 'node:assert/strict';
import { cidPayload, verifyBlock, verifyIpns } from '../js/lab-resolve.js';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';

// Ephemeral offline content publisher. No wallet key, address or Ethereum payload.
function path(type, bytes) {
  const bits = [...bytes].map(b => b.toString(2).padStart(8, '0')).join('');
  return '/' + type + '/b' + bits.match(/.{1,5}/g).map(b =>
    'abcdefghijklmnopqrstuvwxyz234567'[parseInt(b.padEnd(5, '0'), 2)]).join('');
}
const root = Buffer.from([10, 4, 8, 2, 24, 0]);
const cid = path('ipfs', Buffer.concat([Buffer.from([1,112,18,32]), createHash('sha256').update(root).digest()]));
const pair = generateKeyPairSync('ed25519');
const name = path('ipns', Buffer.concat([Buffer.from([1,114,0,36,8,1,18,32]),
  pair.publicKey.export({ type: 'spki', format: 'der' }).subarray(-32)]));
function record(sequence, expiry = '2099-12-31T23:59:59.000000000Z') {
  const data = Buffer.concat([Buffer.from([165,99]),Buffer.from('TTL'),Buffer.from([1,101]),Buffer.from('Value'),
    Buffer.from([88,cid.length]),Buffer.from(cid),Buffer.from([104]),Buffer.from('Sequence'),
    Buffer.from([sequence,104]),Buffer.from('Validity'),Buffer.from([88,expiry.length]),Buffer.from(expiry),
    Buffer.from([108]),Buffer.from('ValidityType'),Buffer.from([0])]);
  const sig = sign(null, Buffer.concat([Buffer.from('ipns-signature:'),data]), pair.privateKey);
  return Buffer.concat([Buffer.from([66,64]),sig,Buffer.from([74,128+(data.length%128),data.length>>7]),data]);
}
test('root digest, substituted bytes, missing source and size cap', async () => {
  await verifyBlock(cid, root);
  for (const data of [Buffer.from('wrong'),Buffer.alloc(0),Buffer.alloc(2097153)]) await assert.rejects(verifyBlock(cid, data));
});
test('reject noncanonical paths, wrong hashes and names', () => {
  for (const bad of [cid + '/index',cid + 'a',cid.toUpperCase(),cid.replace('/ipfs/', '/ipns/'),'https://invalid/','']) {
    assert.throws(() => cidPayload(bad));
  }
});
test('signed IPNS to IPFS and independent root verification', async () => {
  const result = await verifyIpns(name, record(3));
  assert.equal(result.path, cid);
  await verifyBlock(result.path, root);
  await assert.rejects(verifyIpns(name, record(2)));
});
test('expired, malformed, tampered and oversized IPNS records fail closed', async () => {
  const damaged = record(4);
  damaged[2] ^= 1;
  for (const data of [record(4,'2001-12-31T23:59:59.000000000Z'), damaged, record(4).slice(1), Buffer.alloc(10241)]) {
    await assert.rejects(verifyIpns(name, data));
  }
});
