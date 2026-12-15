import assert from 'node:assert/strict';

export async function readiness(page, origin, waitFor, inspect, mode) {
  const check = (selector, text) => waitFor(async () => (await page.text(selector)).includes(text), text);
  const header = '#header-wallet-button';
  async function click(selector) {
    const point = await page.evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      el.scrollIntoView({block:'center',behavior:'instant'});
      const box = el.getBoundingClientRect();
      return {x:box.x + box.width / 2,y:box.y + box.height / 2};
    })()`);
    if (mode === 'wallet') {
      await page.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
      await page.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      return;
    }
    for (const type of ['mousePressed','mouseReleased']) await page.send('Input.dispatchMouseEvent',
      {type, ...point, button:'left', clickCount:1});
  }
  await page.send('Fetch.disable');
  await page.send('Page.bringToFront');
  await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await page.send('Page.navigate',{url:origin + '/'});
  await waitFor(() => page.evaluate('!!document.querySelector("#header-wallet-button")'),'header');
  if (mode === 'app') {
    const { appJourney } = await import('./wallet-app.mjs');
    return appJourney(page, origin, waitFor, inspect, click, check);
  }
  if (mode === 'wallet') {
    await page.send('Emulation.setTouchEmulationEnabled',{enabled:true});
    await page.send('Emulation.setDeviceMetricsOverride',{width:320,height:640,deviceScaleFactor:1,mobile:true});
    assert.equal(await page.evaluate('document.documentElement.hasAttribute("data-local-session")'),false);
    await click(header);
    await check('#choices','No wallet found');
    await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await page.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await waitFor(() => page.evaluate('!document.querySelector("#providers").open'),'Escape closes picker');
    await page.evaluate(`(() => {
      window.calls = [];
      window.addEventListener('eip6963:requestProvider', () => {
        for (const i of [1,2]) {
          const info = {name:i === 1 ? 'MetaMask' : 'Brave Wallet', rdns:i === 1 ? 'io.metamask' : 'com.brave.wallet', uuid:'12345678-abcd-4000-8000-123456789ab' + i};
          const provider = { on(){}, removeListener(){}, async request({method}) {
            if (method === 'eth_requestAccounts' && !navigator.userActivation.isActive) throw Error('no activation');
            calls.push(method);
            if (i === 1) throw {code:4001};
            return method === 'eth_chainId' ? '0x1' : ['0x'+'cd'.repeat(20)];
          }};
          window.dispatchEvent(new CustomEvent('eip6963:announceProvider',{detail:{info,provider}}));
        }
      });
    })()`);
    await click(header);
    await check('#choices','Brave Wallet');
    await check('#choices','MetaMask');
    assert.equal(await page.evaluate('calls.length'),0);
    assert.deepEqual(await page.evaluate('('+inspect.toString()+')()'),[]);
    await click('#choices button');
    await check('#wallet-status','declined');
    await click(header);
    await check('#choices','Brave Wallet');
    await click('#choices button:last-child');
    await check('#wallet-status','Chain 1');
    assert.deepEqual(await page.evaluate('calls'), ['eth_requestAccounts','eth_requestAccounts','eth_chainId','eth_accounts','eth_chainId']);
    const other = await page.send('Target.createTarget',{url:'about:blank'});
    try {
      await waitFor(() => page.evaluate('document.hidden'),'suspended');
      assert.equal(await page.text('#wallet-status'),'');
    } finally { await page.send('Target.closeTarget',{targetId:other.targetId}); }
    await page.send('Page.bringToFront');
    await check('#wallet-status','Chain 1');
    assert.equal(await page.evaluate('calls.filter(m => m === "eth_requestAccounts").length'),2);
    await click(header);
    await check('#wallet-status','Disconnected here');
    console.log('PASS Edge picker, two synthetic providers, rejection, acceptance and disconnect');
    return;
  }
  await click(header);
  assert.ok(await page.evaluate('document.querySelector("dialog[open] a").origin !== location.origin'));
  await click('dialog[open] button');
  await check('#header-wallet-status','Connected · Wallet 1');
  await page.setField('#domain-label','studio');
  await click('#domain-search-form button');
  await check('#search-results','Check content');
  await click('.search-records summary');
  const report = '.search-records .status';
  await click('.search-records > button');
  if (mode === 'restart') {
    await check(report,'older IPNS');
    assert.equal(await page.text('.verified-preview'),'');
    console.log('PASS restart on same origin rejected sequence 8 after sequence 9');
    // Only the ephemeral origin of this disposable browser profile.
    await page.send('Storage.clearDataForOrigin', { origin, storageTypes: 'indexeddb' });
    const compare = () => click('.search-records > button');
    await compare();
    await check(report,'referenced content');
    await check('.search-records','No previous history');
    await check('.search-records','sequence 8');
    await compare();
    await check(report,'Conflicting IPNS values');
    await compare();
    await check(report,'Conflicting IPNS values');
    await compare();
    await check(report,'referenced content');
    await check('.search-records','sequence 11');
    console.log('PASS storage loss, signed conflict, quarantine and higher sequence recovery');
    return;
  }
  try {
    await check(report,'referenced content');
    await page.evaluate(`(() => {
      document.querySelector('.search-records div button').click();
      document.querySelector('.search-records > button:last-of-type').click();
    })()`);
    await check(report,'canceled');
    await click('.search-records div button');
    await check(report,'6 blocks');
    assert.equal(await page.text('.verified-preview'),'<script>hello');
    assert.equal(await page.evaluate('document.querySelector(".verified-preview").children.length'),0);
    await page.evaluate(`(() => {
      const path = document.querySelector('.search-records div input');
      path.value = 'assets/main.css';
      path.dispatchEvent(new Event('input'));
    })()`);
    await click('.search-records div button');
    await check(report,'6 blocks');
    assert.equal(await page.text('.verified-preview'),'main');
    console.log('PASS registry, two IPNS sources, CAR retrieval, nested asset, inert verified index');
  } catch (error) {
    console.log(await page.text('.search-records'));
    throw error;
  }
}
