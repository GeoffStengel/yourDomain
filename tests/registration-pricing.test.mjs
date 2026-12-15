import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { describeDomain } from '../js/domain-catalog.js';
import {
  formatEth, normalizeDomainLabel, oneMoopInBaseUnits, priceRegistration, standardRegistrationFeeWei,
} from '../js/registration-pricing.js';

/* === LOCAL PRICING AND COMMITMENT MODEL START === */
const referenceBaseFeeWei = 4_000_000_000_000_000n;
const ratiosDoubled = [100n, 100n, 50n, 25n, 10n, 5n, 4n];
const context = { chain: 1, registry: 'test registry', registrar: 'test registrar' };
const draft = {
  label: 'future', extensionId: 1, registrant: 'buyer', owner: 'buyer',
  secret: 'disposable test fixture', mode: 'standard',
  maximumFeeWei: 15_000_000_000_000_000n, deadline: 100_000,
};
const commitTime = 1_000;
const revealTime = 1_120;
const standardFeeWei = standardRegistrationFeeWei(draft.label);
const discountedFeeWei = priceRegistration(standardFeeWei, 'moop').registrationFeeWei;

function adjustableStandardFeeWei(label, baseFeeWei) {
  standardRegistrationFeeWei(label);
  if (typeof baseFeeWei !== 'bigint' || baseFeeWei <= 0n) throw new RangeError('Invalid base fee');
  return (baseFeeWei * (ratiosDoubled[label.length - 1] ?? 2n) + 1n) / 2n;
}

// This test-only digest binds the fields. It uses neither Ethereum hashing nor ABI encoding.
function commitmentDigest({ label, extensionId, registrant, owner, secret, mode, maximumFeeWei, deadline }, scope) {
  return createHash('sha256').update(JSON.stringify([
    'test commitment v1', label, extensionId, registrant, owner, secret, mode,
    maximumFeeWei.toString(), deadline, scope.chain, scope.registry, scope.registrar,
  ])).digest('hex');
}

function createRegistrationModel({ balanceOf = () => 0n, pricing = standardRegistrationFeeWei, scope = context } = {}) {
  const commitments = new Map();
  const owners = new Map();
  let revenueWei = 0n;
  const commitmentKey = (sender, digest) => JSON.stringify([sender, digest]);
  return {
    commitments,
    owners,
    get revenueWei() { return revenueWei; },
    commit(sender, digest, time) {
      const key = commitmentKey(sender, digest);
      if (commitments.has(key) && time - commitments.get(key) < 86_400) throw Error('commit still active');
      commitments.set(key, time);
    },
    reveal(sender, request, time, paymentWei, mint = () => {}) {
      if (request.registrant !== sender) throw Error('wrong sender');
      const key = commitmentKey(sender, commitmentDigest(request, scope));
      if (!commitments.has(key)) throw Error('unknown commitment');
      const age = time - commitments.get(key);
      if (age < 120) throw Error('too soon');
      if (age >= 86_400 || time > request.deadline) throw Error('expired');
      const name = JSON.stringify([request.extensionId, request.label]);
      if (owners.has(name)) throw Error('already registered');
      const fee = priceRegistration(pricing(request.label), request.mode).registrationFeeWei;
      if (request.mode === 'moop') {
        const balance = balanceOf(sender);
        if (typeof balance !== 'bigint' || balance < oneMoopInBaseUnits || balance >= 2n ** 256n) {
          throw Error('discount unavailable');
        }
      }
      if (fee > request.maximumFeeWei) throw Error('fee above authorized maximum');
      if (fee !== paymentWei) throw Error('incorrect ETH amount');
      // Represent atomic completion. The callback is only a local success/failure fixture.
      mint();
      owners.set(name, request.owner);
      revenueWei += fee;
      commitments.delete(key);
    },
  };
}

function commit(model, request = draft, time = commitTime, scope = context) {
  model.commit(request.registrant, commitmentDigest(request, scope), time);
}
/* === LOCAL PRICING AND COMMITMENT MODEL END === */

/* === PRICING VECTORS START === */
test('exact wei at every tier boundary, consistent with fixed base ratios', () => {
  const vectors = new Map([
    [1, 200_000_000_000_000_000n], [2, 200_000_000_000_000_000n],
    [3, 100_000_000_000_000_000n], [4, 50_000_000_000_000_000n],
    [5, 20_000_000_000_000_000n], [6, 10_000_000_000_000_000n],
    [7, 8_000_000_000_000_000n], [8, 4_000_000_000_000_000n],
    [9, 4_000_000_000_000_000n], [63, 4_000_000_000_000_000n],
  ]);
  for (const [length, expected] of vectors) {
    const label = 'a'.repeat(length);
    assert.equal(standardRegistrationFeeWei(label), expected);
    assert.equal(adjustableStandardFeeWei(label, referenceBaseFeeWei), expected);
    assert.equal(adjustableStandardFeeWei(label, referenceBaseFeeWei * 2n), expected * 2n);
    assert.equal(priceRegistration(expected, 'moop').registrationFeeWei, expected * 9n / 10n);
  }
  for (const suffix of ['example', 'test', 'invalid']) {
    assert.equal(describeDomain('future.' + suffix).standardFeeWei, standardFeeWei);
  }
  assert.equal(describeDomain('future.agent'), null);
});

test('canonical ASCII validation precedes length and pricing', () => {
  assert.equal(normalizeDomainLabel('  FuTuRe  '), 'future');
  assert.equal(normalizeDomainLabel('A-1'), 'a-1');
  for (const label of ['', 'a'.repeat(64), '-abc', 'abc-', 'a_b', 'a.b', 'é', 'Ａ', null]) {
    assert.equal(normalizeDomainLabel(label), '');
    assert.throws(() => standardRegistrationFeeWei(label), /canonical/);
  }
  assert.throws(() => standardRegistrationFeeWei('Future'), /canonical/);
});

test('integer discount floors savings, leaves a positive fee, and formats exact wei', () => {
  for (const [base, savings, final] of [[1n, 0n, 1n], [4n, 0n, 4n], [5n, 0n, 5n], [10n, 1n, 9n], [101n, 10n, 91n]]) {
    assert.deepEqual(priceRegistration(base, 'moop'), {
      standardFeeWei: base, discountWei: savings, registrationFeeWei: final,
    });
    assert.equal(priceRegistration(base, 'standard').registrationFeeWei, base);
  }
  assert.equal(adjustableStandardFeeWei('abcd', 3n), 38n);
  assert.throws(() => adjustableStandardFeeWei('abcd', 0n), /Invalid base fee/);
  for (const fee of [0n, -1n, 1]) assert.throws(() => priceRegistration(fee, 'standard'), /positive fee/);
  assert.throws(() => priceRegistration(5n, 'free'), /Unknown registration mode/);
  assert.equal(formatEth(1n), '0.000000000000000001 ETH');
  assert.equal(formatEth(10n ** 18n + 1n), '1.000000000000000001 ETH');
});
/* === PRICING VECTORS END === */

/* === REGISTRATION VECTORS START === */
test('standard checkout never calls MOOP and has the same ownership outcome as discounted', () => {
  const standard = createRegistrationModel({ balanceOf: () => assert.fail('unexpected MOOP read') });
  const discounted = createRegistrationModel({ balanceOf: () => oneMoopInBaseUnits });
  const request = { ...draft, mode: 'moop' };
  commit(standard);
  commit(discounted, request);
  standard.reveal('buyer', draft, revealTime, standardFeeWei);
  discounted.reveal('buyer', request, revealTime, discountedFeeWei);
  assert.deepEqual(standard.owners, discounted.owners);
  assert.equal(standard.revenueWei, standardFeeWei);
  assert.equal(discounted.revenueWei, discountedFeeWei);
});

test('discount is assessed at reveal, fails closed and leaves the commitment retryable', () => {
  let balance = oneMoopInBaseUnits;
  let reads = 0;
  const model = createRegistrationModel({ balanceOf: () => {
    reads += 1;
    if (balance instanceof Error) throw balance;
    return balance;
  } });
  const request = { ...draft, mode: 'moop' };
  commit(model, request);
  assert.equal(reads, 0);
  for (const rejected of [0n, oneMoopInBaseUnits - 1n, null, '1000000000000000000', 2n ** 256n, Error('lookup reverted')]) {
    balance = rejected;
    for (const paymentWei of [discountedFeeWei, standardFeeWei]) {
      assert.throws(() => model.reveal('buyer', request, revealTime, paymentWei), /discount unavailable|lookup reverted/);
    }
    assert.equal(model.commitments.size, 1);
    assert.equal(model.owners.size, 0);
    assert.equal(model.revenueWei, 0n);
  }
  balance = oneMoopInBaseUnits;
  model.reveal('buyer', request, revealTime, discountedFeeWei);
  balance = 0n;
  assert.deepEqual([...model.owners.values()], ['buyer']);
  assert.equal(model.commitments.size, 0);
});

test('active base price changes are requoted within the committed ceiling', () => {
  let base = referenceBaseFeeWei;
  const model = createRegistrationModel({ pricing: (label) => adjustableStandardFeeWei(label, base) });
  commit(model);
  base *= 2n;
  assert.throws(() => model.reveal('buyer', draft, revealTime, standardFeeWei * 2n), /above authorized/);
  base = referenceBaseFeeWei * 5n / 4n;
  assert.throws(() => model.reveal('buyer', draft, revealTime, standardFeeWei), /incorrect ETH/);
  base = referenceBaseFeeWei / 2n;
  assert.throws(() => model.reveal('buyer', draft, revealTime, standardFeeWei), /incorrect ETH/);
  model.reveal('buyer', draft, revealTime, standardFeeWei / 2n);
  assert.equal(model.revenueWei, standardFeeWei / 2n);
});

test('exact payment and failed issuance preserve ownership, revenue and retry state', () => {
  const model = createRegistrationModel();
  commit(model);
  for (const amount of [0n, standardFeeWei - 1n, standardFeeWei + 1n]) {
    assert.throws(() => model.reveal('buyer', draft, revealTime, amount), /incorrect ETH/);
  }
  assert.throws(() => model.reveal('buyer', draft, revealTime, standardFeeWei, () => {
    throw Error('fixture receiver rejected mint');
  }), /rejected mint/);
  assert.equal(model.commitments.size, 1);
  assert.equal(model.owners.size, 0);
  assert.equal(model.revenueWei, 0n);
  model.reveal('buyer', draft, revealTime, standardFeeWei);
  assert.equal(model.commitments.size, 0);
  assert.throws(() => model.reveal('buyer', draft, revealTime, standardFeeWei), /unknown commitment/);
});

test('sender, owner, extension, label, mode, ceiling, deadline, secret and chain context are bound', () => {
  const model = createRegistrationModel();
  commit(model);
  const digest = commitmentDigest(draft, context);
  model.commit('other buyer', digest, commitTime);
  assert.throws(() => commit(model), /commit still active/);
  assert.throws(() => model.reveal('other buyer', draft, revealTime, standardFeeWei), /wrong sender/);
  assert.throws(() => model.reveal('other buyer', { ...draft, registrant: 'other buyer' }, revealTime, standardFeeWei), /unknown commitment/);
  for (const fields of [
    { owner: 'other owner' }, { extensionId: 2 }, { label: 'another' }, { mode: 'moop' },
    { maximumFeeWei: draft.maximumFeeWei + 1n }, { deadline: draft.deadline + 1 }, { secret: 'different fixture' },
  ]) {
    assert.throws(() => model.reveal('buyer', { ...draft, ...fields }, revealTime, standardFeeWei), /unknown commitment/);
  }
  for (const field of ['chain', 'registry', 'registrar']) {
    const differentContext = createRegistrationModel({ scope: { ...context, [field]: 'different context' } });
    differentContext.commit('buyer', digest, commitTime);
    assert.throws(() => differentContext.reveal('buyer', draft, revealTime, standardFeeWei), /unknown commitment/);
  }
  model.reveal('buyer', draft, revealTime, standardFeeWei);
  assert.equal(model.commitments.size, 1);
});

test('age boundaries, quote deadline and competing registrations preserve uniqueness', () => {
  const model = createRegistrationModel();
  const first = { ...draft, deadline: revealTime };
  const second = { ...draft, registrant: 'other buyer', owner: 'other buyer' };
  commit(model, first);
  commit(model, second);
  assert.throws(() => model.reveal('buyer', first, revealTime - 1, standardFeeWei), /too soon/);
  assert.throws(() => model.reveal('buyer', first, revealTime + 1, standardFeeWei), /expired/);
  model.reveal('buyer', first, revealTime, standardFeeWei);
  assert.throws(() => model.reveal('other buyer', second, revealTime, standardFeeWei), /already registered/);
  assert.equal(model.owners.size, 1);
  assert.equal(model.commitments.size, 1);
  assert.equal(model.revenueWei, standardFeeWei);
  const expiryModel = createRegistrationModel();
  commit(expiryModel);
  assert.throws(() => expiryModel.reveal('buyer', draft, commitTime + 86_400, standardFeeWei), /expired/);
  expiryModel.reveal('buyer', draft, commitTime + 86_399, standardFeeWei);
});

test('temporary or moved balances are snapshots of the paying wallet', () => {
  const balances = new Map([['owner', oneMoopInBaseUnits]]);
  const model = createRegistrationModel({ balanceOf: (wallet) => balances.get(wallet) ?? 0n });
  const request = { ...draft, mode: 'moop', owner: 'owner' };
  commit(model, request);
  assert.throws(() => model.reveal('buyer', request, revealTime, discountedFeeWei), /discount unavailable/);
  balances.delete('owner');
  balances.set('buyer', oneMoopInBaseUnits);
  model.reveal('buyer', request, revealTime, discountedFeeWei);
  balances.delete('buyer');
  assert.deepEqual([...model.owners.values()], ['owner']);
});
/* === REGISTRATION VECTORS END === */

