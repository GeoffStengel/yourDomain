// START disposable wallet session. The default wallet watches unfunded Anvil accounts.
const blockHash = '0x34db628597c11034f087fc5c8f959c6b2334ae0877cd6aa9cdd5605ab58f4b49';
const accounts = [
  '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266',
  '0x70997970c51812dc3a010c7d01b50e0d17dc79c8',
  '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc',
  '0x90f79bf6eb2c4f870365e785982e1f101e93b906',
];

export function matchesPracticeAccount(index, account) {
  return Number.isInteger(index) && typeof account === 'string' && accounts[index] === account;
}

function check(ok) {
  if (!ok) throw new Error('Local verification failed');
}

function accountIndex(list) {
  check(Array.isArray(list) && list.length && list.every((item) =>
    typeof item === 'string' && accounts.includes(item.toLowerCase())));
  return accounts.indexOf(list[0].toLowerCase());
}

function verifyResult(data, index, label) {
  check(data?.chain === '0x7a69' && data.block === blockHash && data.account === accounts[index]);
  check([true, false, null].includes(data.eligible) && Array.isArray(data.rows));
  check(data.rows.length === (label ? 3 : 0));
  const address = /^0x(?!0{40}$)[0-9a-f]{40}$/;
  data.rows.forEach(({ name, owner, payment, standard, discounted }, i) => {
    check(name === label + ['.example', '.test', '.invalid'][i]);
    if (owner !== null) {
      check(address.test(owner) && (payment === null || address.test(payment)));
      check(standard === null && discounted === null);
    } else {
      check(payment === null);
      if (label.length < 3) check(standard === null && discounted === null);
      else {
        check(typeof standard === 'string' && /^[1-9][0-9]{0,76}$/.test(standard));
        check(discounted === (data.eligible ? String(BigInt(standard) - BigInt(standard) / 10n) : null));
      }
    }
  });
}

export function localSession({ provider, read, render, index = 0, timeout = 6000 }) {
  let revision = 0;
  let active = false;
  let selected;
  let label = '';
  let timer;
  const events = ['accountsChanged', 'chainChanged', 'disconnect'];

  function stop(message = 'Local wallet disconnected.') {
    revision++;
    clearTimeout(timer);
    active = false;
    selected = undefined;
    label = '';
    render({ message });
    if (typeof provider?.removeListener === 'function') {
      for (const event of events) provider.removeListener(event, changed);
    }
  }

  function changed() {
    stop('Local wallet changed or disconnected. Reconnect to verify.');
  }

  async function update(connecting, refresh = false) {
    const ticket = ++revision;
    const current = () => check(ticket === revision && active);
    clearTimeout(timer);
    timer = setTimeout(() => stop('Local verification timed out. Reconnect.'), timeout);
    if (!refresh) render({ active, message: 'Checking local wallet and contracts…' });
    try {
      // Check the chain and exact fixture before requesting access to any wallet identity.
      async function network() {
        current();
        check(await provider.request({ method: 'eth_chainId' }) === '0x7a69');
        current();
        const block = await provider.request({ method: 'eth_getBlockByNumber', params: ['latest', false] });
        current();
        check(block?.hash === blockHash && block.number === '0x64');
      }
      async function verifyAccount() {
        await network();
        current();
        const list = await provider.request({ method: 'eth_accounts' });
        current();
        check(accountIndex(list) === selected);
      }
      if (provider !== undefined) {
        if (connecting) {
          check(provider?.request && provider.on && provider.removeListener);
          for (const event of ['chainChanged', 'disconnect']) provider.on(event, changed);
          await network();
          current();
          const list = await provider.request({ method: 'eth_requestAccounts' });
          current();
          selected = accountIndex(list);
          // Initial account consent can itself emit accountsChanged. Re-read it below.
          provider.on('accountsChanged', changed);
        }
        await verifyAccount();
        current();
      } else {
        check(Number.isInteger(index) && !!accounts[index]);
        selected = index;
      }
      const result = await read(selected, label);
      current();
      verifyResult(result, selected, label);
      if (provider) {
        await verifyAccount();
        current();
      }
      clearTimeout(timer);
      render({ active, result });
      timer = setTimeout(() => update(false, true), 5000);
    } catch {
      if (ticket === revision) stop('Local verification failed. Use a disposable wallet on the verified 31337 fixture.');
    }
  }

  return {
    toggle() {
      if (active) return stop();
      active = true;
      return update(true);
    },
    search(value) {
      if (!active) return render({ message: 'Connect a disposable local wallet before searching.' });
      if (selected === undefined) return;
      label = value;
      return update(false);
    },
    clear() {
      if (active && label) {
        label = '';
        return update(false);
      }
    },
    stop,
  };
}
// END disposable wallet session
