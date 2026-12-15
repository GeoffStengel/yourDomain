import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Only cached public bytecode and generated responses enter this isolated profile.
export async function appJourney(page, origin, waitFor, inspect, click, check) {
  const code = '0x' + readFileSync(new URL('../local/v050/moop-runtime.hex', import.meta.url),'utf8').trim().replace(/^0x/,'');
  const header = '#header-wallet-button', panel = '#wallet-account';
  const evaluate = page.evaluate;
  await page.send('Emulation.setDeviceMetricsOverride',{width:320,height:680,deviceScaleFactor:1,mobile:true});
  const original = await evaluate('document.querySelector(".site-header").offsetHeight');
  await evaluate(`(() => {
    window.calls = [];
    window.address = '0x' + 'cd'.repeat(20);
    window.chain = '0x1';
    window.invalid = false;
    window.rejectFirst = true;
    window.events = {};
    const block = { number:'0x19660f0', hash:'0x'+'55'.repeat(32), timestamp:'0x'+Math.floor(Date.now()/1000).toString(16) };
    const word = n => '0x'+n.toString(16).padStart(64,'0');
    Object.defineProperty(navigator,'clipboard',{value:{writeText: value => { window.copied = value; } }});
    window.ethereum = {
      isMetaMask:true,
      on(name, fn){ events[name] = fn; },
      removeListener(name){ delete events[name]; },
      async request({method,params}) {
        calls.push(method);
        if (method === 'eth_requestAccounts') {
          if (!navigator.userActivation.isActive) throw Error('activation');
          if (rejectFirst) { window.rejectFirst = false; throw {code:4001}; }
          return [address];
        }
        if (method === 'eth_accounts') return [address];
        if (method === 'eth_chainId') return chain;
        if (method === 'eth_getBlockByNumber') return params[0] === '0x19660b0' ?
          {number:params[0],hash:'0xda2c32bc5c39547473086eb948130709fbef933d67af88034b6235bdcc0ee4a8'} : block;
        if (method === 'eth_getBalance') return '0xde0b6b3a7640000';
        if (method === 'eth_getCode') return invalid ? '0x' : ${JSON.stringify(code)};
        if (method === 'eth_call') {
          if (params[0].data === '0x313ce567') return word(18);
          if (window.hold) return new Promise(r => window.release = () => r(word(10n**18n)));
          return word(10n**18n);
        }
        throw Error('forbidden');
      }
    };
  })()`);
  assert.equal(await evaluate('document.documentElement.hasAttribute("data-wallet-app") && !document.documentElement.hasAttribute("data-local-session")'),true);
  const connect = async () => {
    await click(header);
    await check('#choices','MetaMask');
    await click('#choices button');
  };
  await connect();
  await check('#wallet-status','declined');
  await connect();
  await check(header,'0xcdcd…cdcd');
  assert.equal(await evaluate('document.querySelector("#header-wallet-button").innerText'), '0xcd…dcd');
  assert.equal(await evaluate('document.querySelector(".site-header").offsetHeight'),original,'compact header');
  assert.equal(await evaluate('calls.includes("eth_getBalance")'),false);
  await click(header);
  await check(panel,'Eligible for 10%');
  await check(panel,'Ethereum mainnet');
  assert.deepEqual(await evaluate('[...document.querySelectorAll("#wallet-account dd")].map(n=>n.textContent)'), ['1','1']);
  assert.deepEqual(await evaluate('('+inspect.toString()+')()'), []);
  await click('.account-actions button');
  await check(panel,'Address copied');
  assert.equal(await evaluate('copied===address'), true);
  await evaluate('window.address="0x"+"ef".repeat(20);events.accountsChanged([])');
  await check(header,'0xefef…efef');
  assert.equal(await evaluate('document.querySelector("#wallet-account").hidden'),true);
  assert.ok(!(await page.text(panel)).includes('Eligible'));
  await evaluate('window.invalid=true');
  await click(header);
  await check(panel,'eligibility unverified');
  await click(header);
  await evaluate('window.invalid=false;window.hold=true');
  await click(header);
  await waitFor(() => evaluate('!!window.release'),'pending balance');
  await evaluate('window.chain="0x7a69";events.chainChanged("0x7a69");release()');
  await waitFor(() => evaluate('document.querySelector("#wallet-account").hidden && !!document.querySelector(".has-account")'),'network change');
  const count = await evaluate('calls.length');
  await click(header);
  await check(panel,'Chain 31337');
  assert.equal(await evaluate('calls.length'),count);
  assert.ok(!(await page.text(panel)).includes('Eligible'));
  await click('.account-actions button:last-child');
  await check(header,'Connect');
  assert.equal(await evaluate('Object.keys(events).length'),0);
  await evaluate('window.chain="0x1";window.hold=false');
  await page.send('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});
  await click('#theme-toggle-button');
  await connect();
  await check(header,'0xefef…efef');
  await click(header);
  await check(panel,'Eligible for 10%');
  assert.deepEqual(await evaluate('('+inspect.toString()+')()'), []);
  assert.deepEqual(await evaluate('[...new Set(calls)]'),['eth_requestAccounts','eth_chainId','eth_accounts','eth_getBlockByNumber','eth_getBalance','eth_getCode','eth_call']);
  assert.equal(await evaluate('JSON.stringify([localStorage,sessionStorage]).includes(address)'),false);
  await page.send('Page.navigate',{url:origin+'/pages/checkout.html'});
  await waitFor(() => evaluate('!!document.querySelector("#connect-demo-wallet") && !!document.querySelector("#wallet-account")'),'checkout');
  await check(header,'Connect');
  await check('#demo-wallet-status','Disconnected');
  await click('#connect-demo-wallet');
  await check('#demo-wallet-status','Connected');
  await check(header,'Connect');
  assert.equal(await evaluate('!!document.querySelector(".has-account")'),false);
  console.log('PASS main app wallet, balances, network race, copy stub, disconnect and demo separation.');
}
