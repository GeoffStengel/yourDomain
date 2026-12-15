import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Exercise native input and backgrounding in the actual lab, without an injected provider.
export async function checkDiscovery(page, origin, waitFor, inspect, output, phase) {
  const isAfter = phase === 'after';
  assert.ok(isAfter || phase === 'before');
  const options = { flag: isAfter ? 'w' : 'wx' };
  const wallet = '#header-wallet-button';
  const status = '#header-wallet-status';
  const metrics = [];
  async function capture(label) {
    const frame = await page.send('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(output, phase + '-' + label + '.png'), Buffer.from(frame.data, 'base64'), options);
  }
  async function click(selector, tap = false) {
    const point = await page.evaluate(`(() => {
      const target = document.querySelector(${JSON.stringify(selector)});
      target.scrollIntoView({ block: 'center', behavior: 'instant' });
      const r = target.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
      if (!target.contains(document.elementFromPoint(x, y))) throw Error('Covered control');
      return { x, y };
    })()`);
    if (tap) {
      await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
      await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      for (const type of ['mousePressed', 'mouseReleased']) {
        await page.send('Input.dispatchMouseEvent', { type, ...point, button: 'left', clickCount: 1 });
      }
    }
  }
  const expectText = (selector, value) => waitFor(async () => (await page.text(selector)).includes(value), value);
  async function metricsFor(width, height, theme) {
    const m = await page.evaluate(`(() => {
      const rect = s => document.querySelector(s).getBoundingClientRect();
      const hero = rect('.search-panel'), headline = rect('#home-heading'), cards = rect('#extension-pricing');
      return {
        width: innerWidth, height: innerHeight, theme: document.documentElement.dataset.theme,
        hero: hero.height, font: parseFloat(getComputedStyle(document.querySelector('#home-heading')).fontSize),
        headline: headline.height, cardsTop: cards.y, cardsEnd: cards.bottom, guide: rect('.lab-help').height,
        header: rect('.site-header').height, walletWidth: rect('#header-wallet-button').width,
        walletIcon: rect('#header-wallet-button svg').width, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      };
    })()`);
    assert.deepEqual([m.width, m.height, m.theme], [width, height, theme]);
    assert.equal(m.overflow, 0);
    if (isAfter) {
      assert.ok(m.walletIcon > 0);
      if (width >= 1280) assert.ok(m.cardsEnd <= height, JSON.stringify(m));
      assert.equal(await page.text(status), '');
      assert.equal(await page.text(wallet), 'ConnectLocal');
      assert.deepEqual(await page.evaluate('(' + inspect.toString() + ')()'), []);
    }
    metrics.push(m);
  }
  async function background() {
    const other = await page.send('Target.createTarget', { url: 'about:blank' });
    try {
      await waitFor(() => page.evaluate('document.hidden'), 'tab hidden');
    } finally {
      await page.send('Target.closeTarget', { targetId: other.targetId });
    }
    await page.send('Page.bringToFront');
    await waitFor(() => page.evaluate('!document.hidden'), 'tab foreground');
  }
  try {
    await page.send('Page.navigate', { url: origin + '/' });
    await waitFor(() => page.evaluate('!!document.querySelector("html[data-lab] #header-wallet-button")'), 'lab initialized');
    await delay(850);
    for (const theme of ['midnight', 'fuchsia']) {
      if (theme === 'fuchsia') await click('#theme-toggle-button');
      for (const [width, height] of [[1366,768],[1920,1080],[1280,720],[768,1024],[320,640],[390,844]]) {
        const mobile = width < 500;
        await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
        await page.send('Emulation.setTouchEmulationEnabled', { enabled: mobile });
        await page.evaluate('window.scrollTo(0,0)');
        await delay(180);
        await metricsFor(width, height, theme);
        if ([1366,1920,390].includes(width)) await capture(theme + '-' + width);
        if (![1366,390].includes(width)) continue;
        await click(wallet, mobile);
        await expectText(status, '0xf39f');
        assert.match(await page.text(status), /0xf39f.*2266/);
        assert.match(await page.text(wallet), /Disconnect/);
        if (isAfter) assert.deepEqual(await page.evaluate('(' + inspect.toString() + ')()'), []);
        if (width === 1366 && theme === 'midnight') {
          await capture('connected');
          await background();
          await delay(900);
          console.log('After switching tabs', await page.text(wallet), await page.text(status));
          await capture('tab-return');
          if (isAfter) await expectText(status, 'Connected · Wallet 1 · 31337');
        }
        if ((await page.text(wallet)).includes('Disconnect')) await click(wallet, mobile);
        if (isAfter) {
          await delay(200);
          assert.equal(await page.text(status), '');
        }
        // Return to a clean landing view for the next baseline measurement.
        if (!isAfter) {
          await page.send('Page.reload');
          await delay(850);
        }
      }
    }
    await writeFile(join(output, phase + '.json'), JSON.stringify(metrics, null, 2), options);
    console.log(metrics.slice(0,6).map(m => [m.width,m.hero,m.font,m.cardsEnd,m.guide,m.walletWidth]));
    await click('.lab-help summary', true);
    await page.evaluate('document.querySelector("#practice-account").focus()');
    for (const key of ['ArrowDown','Enter']) {
      const windowsVirtualKeyCode = key === 'Enter' ? 13 : 40;
      await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode });
      await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode });
    }
    await waitFor(() => page.evaluate('location.search.includes("account=2") && !!document.querySelector("#header-wallet-button")'), 'selected wallet');
    await delay(800);
    console.log('After changing account', await page.text(wallet), await page.text(status));
    await click(isAfter ? '.lab-help button' : wallet, true);
    await expectText(status, 'Standard price');
    assert.match(await page.text(status), /0x7099.*79c8/);
    await click('#extension-pricing [data-art="gold"]', true);
    assert.equal(await page.evaluate('document.querySelector("#domain-extension").value'), '.test');
    await page.send('Input.insertText', { text: 'orchard' });
    await click('#domain-search-form button', true);
    await expectText('#search-results','orchard.test');
    assert.doesNotMatch(await page.text('#search-results'), /orchard.example|Save 10%/);
    if (isAfter) {
      for (const [value, address, price] of [['3', /0x3c44.*93bc/, '10% discount'], ['4', /0x90f7.*b906/, 'Standard price']]) {
        await page.setField('#practice-account', value);
        assert.equal(await page.text(wallet), 'ConnectLocal');
        assert.equal(await page.text('#search-results'), '');
        await click('.lab-help button', true);
        await expectText(status, price);
        assert.match(await page.text(status), address);
      }
      await click(wallet, true);
      await background();
      assert.equal(await page.text(status), '');
      assert.equal(await page.text(wallet), 'ConnectLocal');
    }
  } catch (error) {
    console.log(await page.evaluate('document.body.innerText.slice(0,550)'));
    throw error;
  }
}
