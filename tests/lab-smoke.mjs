import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function runLab(page, origin, waitFor, inspect, output) {
  await page.send('Fetch.disable');
  await page.send('Page.bringToFront');
  if (process.env.YOURDOMAIN_DISCOVERY_TEST) {
    const { checkDiscovery } = await import('./discovery.mjs');
    return checkDiscovery(page, origin, waitFor, inspect, output, process.env.YOURDOMAIN_DISCOVERY_TEST);
  }
  const ready = (selector) => waitFor(() => page.evaluate('!!document.querySelector(' + JSON.stringify(selector) + ')'), selector);
  const contains = (selector, text) => waitFor(async () => (await page.text(selector)).includes(text), text);
  async function visit(path) {
    await page.send('Page.navigate', { url: origin + path });
    await ready('html[data-lab] #header-wallet-button');
  }
  async function view(width) {
    await page.send('Emulation.setDeviceMetricsOverride', { width, height: width < 500 ? 844 : 960,
      deviceScaleFactor: 1, mobile: width < 500 });
  }
  async function capture(name) {
    if (!output) return;
    const { data } = await page.send('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(output, name + '.png'), Buffer.from(data, 'base64'));
  }
  try {
    async function checkLayout() {
      await delay(650);
      const issues = await page.evaluate('(' + inspect.toString() + ')()');
      assert.deepEqual(issues, []);
    }
    async function footprint(mode) {
      await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: mode }] });
      await visit('/index.html');
      await delay(850);
      const stats = await page.evaluate(`(() => {
        const files = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')];
        return { version: window.gsap?.version ?? null, resources: files.length,
          body: files.reduce((total, file) => total + file.encodedBodySize, 0),
          transfer: files.reduce((total, file) => total + file.transferSize, 0),
          artwork: files.find(file => file.name.endsWith('/css/artwork.css'))?.encodedBodySize,
          coreTransfer: files.find(file => file.name.endsWith('/vendor/gsap/gsap.min.js'))?.transferSize ?? 0,
          gsap: files.find(file => file.name.endsWith('/vendor/gsap/gsap.min.js'))?.decodedBodySize ?? 0 };
      })()`);
      console.log(mode, stats);
      assert.equal(stats.version, mode === 'reduce' ? null : '3.13.0');
      assert.equal(stats.gsap, mode === 'reduce' ? 0 : 72435);
    }
    if (process.env.YOURDOMAIN_RELIABILITY === '1') {
      await view(1440);
      await footprint('no-preference');
      await checkLayout();
      await capture('desktop');
      await view(390);
      await footprint('reduce');
      await checkLayout();
      await page.evaluate('document.querySelector(".lab-help summary").focus()');
      await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
      await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
      assert.equal(await page.evaluate('document.querySelector(".lab-help").open'), true);
      await page.setField('#practice-account', '2');
      await waitFor(() => page.evaluate('location.search === "?account=2" && !!document.querySelector("#header-wallet-button")'), 'wallet switch');
      await page.click('#header-wallet-button');
      await contains('#header-wallet-status', 'Standard price');
      await page.setField('#domain-label', 'journey');
      await page.click('#domain-search-form button');
      await contains('#search-results', 'Register at standard price');
      assert.doesNotMatch(await page.text('#search-results'), /Save 10%/);
      await view(320);
      await checkLayout();
      await page.click('#search-results button');
      await ready('dialog[open] #confirm-local');
      assert.equal(await page.evaluate('document.activeElement.textContent'), 'Go back');
      await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await waitFor(() => page.evaluate('!document.querySelector("dialog").open'), 'keyboard cancel');
      await contains('#search-results', 'Register at standard price');
      await page.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
      await contains('#header-wallet-status', 'Offline');
      const other = await page.send('Target.createTarget', { url: 'about:blank' });
      try {
        await waitFor(() => page.evaluate('document.hidden'), 'offline tab hidden');
      } finally {
        await page.send('Target.closeTarget', { targetId: other.targetId });
      }
      await page.send('Page.bringToFront');
      await contains('#header-wallet-status', 'Offline');
      assert.equal(await page.text('#search-results'), '');
      await page.send('Network.emulateNetworkConditions', { offline: false, latency: 75, downloadThroughput: 200000, uploadThroughput: 50000 });
      await page.click('#header-wallet-button');
      await contains('#header-wallet-status', 'Standard price');
      await page.click('#header-wallet-button');
      assert.equal(await page.text('#search-results'), '');
      console.log('Reduced motion, wallet change, keyboard review, offline and degraded recovery passed.');
      return;
    }
    async function manage(name) {
      await view(390);
      await visit('/pages/dashboard.html');
      await page.click('#header-wallet-button');
      await ready('.holding-row button');
      assert.match(await page.text('#owned-domains'), new RegExp(name));
      await checkLayout();
      await capture('dashboard');
      async function update(key, value) {
        await page.click('.holding-row button');
        await ready('#lab-' + key);
        await page.setField('#lab-' + key, value);
        await page.evaluate('document.getElementById(' + JSON.stringify('lab-' + key) + ').form.requestSubmit()');
        await ready('dialog[open] #confirm-local');
        assert.ok((await page.text('dialog')).includes(value));
        await page.click('#confirm-local');
        await waitFor(() => page.evaluate('document.body.textContent.includes(' + JSON.stringify(key === 'transfer' ?
          'New owner verified' : 'Record update verified') + ')'), 'confirmed ' + key);
      }
      const other = '0x70997970c51812dc3a010c7d01b50e0d17dc79c8';
      await update('payment', other);
      await update('website', '/ipfs/bafybeiaaaebagbafaydqqcikbmga2dqpcaireeyuculbogazdinryhi6d4');
      await update('transfer', other);
      assert.doesNotMatch(await page.text('#owned-domains'), new RegExp(name));
      await visit('/pages/dashboard.html?account=2');
      await page.click('#header-wallet-button');
      await ready('.holding-row button');
      assert.match(await page.text('#owned-domains'), /Payment · UnresolvedWebsite · None/);
      console.log('Verified dashboard and independent record invalidation after transfer.');
    }
    if (process.env.YOURDOMAIN_DASHBOARD_TEST === '1') return await manage('studio.example');
    await view(1440);
    await visit('/index.html');
    await delay(800);
    await capture('desktop');
    await page.setField('#domain-label', 'orchard');
    await page.click('#domain-search-form button');
    await contains('#search-results', 'orchard.example');
    assert.doesNotMatch(await page.text('#search-results'), /10%/);
    await page.click('#header-wallet-button');
    await contains('#search-results', 'Save 10%');
    await page.click('#search-results .wallet-controls button:last-child');
    await ready('dialog[open] #confirm-local');
    assert.match(await page.text('dialog'), /0.018 ETH/);
    await page.click('#confirm-local');
    await ready('#finish-registration');
    assert.equal(await page.evaluate('document.querySelector("#finish-registration").disabled'), true);
    await contains('#lab-notice', 'First step confirmed');
    await page.click('#header-wallet-button');
    await contains('#header-wallet-status', 'resume your pending registration');
    assert.equal(await page.evaluate('document.querySelector(".lab-progress").hidden'), true);
    console.log('Verified commit, now checking recovery and waiting for the real two-minute boundary.');
    await page.send('Page.reload');
    await delay(750);
    await ready('#header-wallet-button');
    await contains('#header-wallet-status', 'resume your pending registration');
    await page.click('#header-wallet-button');
    await ready('#finish-registration');
    assert.match(await page.text('.lab-progress'), /orchard\.example/);
    await view(390);
    await checkLayout();
    await capture('mobile');
    for (let attempt = 0; attempt < 130; attempt++) {
      if (await page.evaluate('document.querySelector("#finish-registration")?.disabled === false')) break;
      await delay(1000);
    }
    await page.click('#finish-registration');
    await ready('dialog[open] #confirm-local');
    await page.click('#confirm-local');
    await waitFor(() => page.evaluate('document.body.textContent.includes("Ownership verified")'), 'reveal');
    await contains('#lab-notice', 'Ownership verified');
    await page.click('#header-wallet-button');
    assert.equal(await page.text('#header-wallet-status'), '');
    console.log('Verified registration after reload and elapsed waiting period.');
  } catch (error) {
    console.log(await page.evaluate('document.body.innerText.slice(0,950)'));
    throw error;
  }
}
