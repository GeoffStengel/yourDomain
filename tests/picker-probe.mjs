import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

export async function probe(page, lab, wallet, waitFor, protocolOrigin, connectTarget) {
  const targets = async () => (await (await fetch(protocolOrigin + '/json/list')).json()).filter(t => t.type === 'page');
  await page.send('Page.bringToFront');
  await page.send('Page.navigate',{ url:lab + '/' });
  await waitFor(() => page.evaluate('!!document.querySelector("#header-wallet-button")'),'lab header');
  const initial = (await targets()).length;
  async function click(selector) {
    const point = await page.evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      el.scrollIntoView({block:'center',behavior:'instant'});
      const r = el.getBoundingClientRect();
      return { x:r.left+r.width/2, y:r.top+r.height/2 };
    })()`);
    for (const type of ['mousePressed','mouseReleased']) await page.send('Input.dispatchMouseEvent',
      {type, ...point, button:'left', clickCount:1});
  }
  await click('#header-wallet-button');
  await click('dialog[open] a');
  const tab = await waitFor(async () => (await targets()).find(t => t.url.startsWith(wallet + '/')), 'wallet page');
  const delta = (await targets()).length - initial;
  if (delta) page = await connectTarget(tab);
  await waitFor(() => page.evaluate('!!document.querySelector("#providers")'),'picker');
  await delay(600);
  const info = await page.evaluate(`({
    secure:isSecureContext, topLevel:window===top, lab:!!document.documentElement.dataset.localSession,
    picker:document.querySelector('#providers').open, legacy:!!window.ethereum,
    announced:document.querySelectorAll('#choices button').length
  })`);
  console.log({ extraTabs:delta, ...info });
  assert.ok(info.secure && info.topLevel && !info.lab);
  assert.equal(delta, 0);
  assert.equal(info.picker, true);
  if (!info.legacy && !info.announced) assert.match(await page.text('#choices'), /No wallet found/);
  await delay(500);
  console.log('Provider count after discovery',await page.evaluate('document.querySelectorAll("#choices button").length'));
}
