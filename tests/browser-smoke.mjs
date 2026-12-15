import assert from 'node:assert/strict';
import { demoWalletAddress } from '../data/demo-catalog.js';
import { resolveDemoPaymentAddress } from '../js/domain-records.js';
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const browserPath = process.env.YOURDOMAIN_BROWSER
  || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const localOrigin = process.env.YOURDOMAIN_LOCAL_ORIGIN;
if (localOrigin) assert.match(localOrigin, /^http:\/\/127\.0\.0\.1:\d+$/);
const screenshotDirectory = process.env.YOURDOMAIN_SCREENSHOTS;
const siteRoot = fileURLToPath(new URL('../', import.meta.url));
const contentTypes = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
const urlPrefix = '/preview/ipfs/demo-root/';
const viewports = [[320, 740], [360, 800], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 1000]];
const themeToggle = '#theme-toggle-button';
const themePreferenceKey = 'yourdomain-theme-preference';

/* === ACCESSIBILITY HELPERS START === */
function inspectVisibleLayout() {
  const issues = [];
  const controls = 'a[href], button, input, select, summary';
  for (const item of document.querySelectorAll(controls + ', h1, h2, h3, dt, dd, .domain-price')) {
    const box = item.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    const target = item.matches('input[type=checkbox]') ? item.closest('label').getBoundingClientRect() : box;
    if (item.matches(controls) && (target.width < 44 || target.height < 44)) {
      issues.push('Small target: ' + (item.id || item.textContent));
    }
    if (box.left < -0.5 || box.right > innerWidth + 0.5 || (item.clientWidth > 0 && item.scrollWidth > item.clientWidth + 1)) {
      // Text inputs can legitimately scroll within their own border.
      if (!item.matches('input')) issues.push('Clipped: ' + (item.id || item.textContent));
    }
  }
  for (const group of document.querySelectorAll('.site-header-inner, .primary-nav, .search-field, .extension-grid, .benefits, .payment-summary, .copy-actions')) {
    const boxes = [...group.children].map((child) => child.getBoundingClientRect()).filter(({ width, height }) => width && height);
    for (const [index, box] of boxes.entries()) {
      if (boxes.slice(index + 1).some((other) => box.left < other.right - 1 && box.right > other.left + 1
        && box.top < other.bottom - 1 && box.bottom > other.top + 1)) {
        issues.push('Overlapping controls in ' + group.className);
      }
    }
  }
  return issues;
}

function sampleContrast(selector, surfaceSelector, property = 'color') {
  const luminance = (color) => color.match(/\d+/g).slice(0, 3).reduce((total, value, channel) => {
    const fraction = Number(value) / 255;
    return total + [0.2126, 0.7152, 0.0722][channel] * (fraction <= 0.04045
      ? fraction / 12.92 : ((fraction + 0.055) / 1.055) ** 2.4);
  }, 0);
  const text = luminance(getComputedStyle(document.querySelector(selector))[property]);
  const surface = luminance(getComputedStyle(document.querySelector(surfaceSelector)).backgroundColor);
  return (Math.max(text, surface) + 0.05) / (Math.min(text, surface) + 0.05);
}
/* === ACCESSIBILITY HELPERS END === */

/* === LOOPBACK BROWSER FIXTURE START === */
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://127.0.0.1');
  if (pathname === '/favicon.ico') {
    response.writeHead(204).end();
    return;
  }
  const relativePath = pathname.slice(urlPrefix.length) || 'index.html';
  const contentType = contentTypes[extname(relativePath)];
  if (!pathname.startsWith(urlPrefix) || !contentType || (relativePath !== 'vendor/gsap/gsap.min.js' && !/^[a-z0-9-]+(?:\/[a-z0-9-]+)*\.[a-z]+$/.test(relativePath))) {
    response.writeHead(404).end();
    return;
  }
  try {
    const body = await readFile(join(siteRoot, relativePath));
    response.writeHead(200, { 'Content-Type': contentType + '; charset=utf-8' }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
const origin = 'http://127.0.0.1:' + server.address().port;
const pickerOrigin = process.env.YOURDOMAIN_PICKER;
if (pickerOrigin) assert.match(pickerOrigin, /^http:\/\/127\.0\.0\.1:\d+$/);
await mkdir(join(siteRoot, 'local'), { recursive: true });
const browserProfile = await mkdtemp(join(siteRoot, 'local', 'yourdomain-browser-'));
function launch() { return spawn(browserPath, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--disable-background-networking', '--disable-sync', '--no-proxy-server', '--remote-debugging-port=0',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
  '--user-data-dir=' + browserProfile, 'about:blank',
], { stdio: 'ignore', windowsHide: true }); }
let browser = launch();
let startupError;
browser.on('error', (error) => { startupError = error; });
const sockets = [];
const externalRequests = new Set();
const browserErrors = new Set();
let closeBrowser;

async function waitFor(check, description) {
  for (let attempt = 0; attempt < 125; attempt += 1) {
    const value = await check();
    if (value) return value;
    if (startupError) throw startupError;
    await delay(40);
  }
  throw new Error('Timed out: ' + description);
}

async function connectTarget(target) {
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  sockets.push(socket);
  await new Promise((opened, failed) => {
    socket.addEventListener('open', opened, { once: true });
    socket.addEventListener('error', failed, { once: true });
    socket.addEventListener('close', () => failed(new Error('Browser closed the DevTools connection.')), { once: true });
  });
  let messageId = 0;
  const pending = new Map();
  const events = new Map();
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const request = pending.get(message.id);
      if (!request) return;
      const { done, fail, timeout } = request;
      clearTimeout(timeout);
      pending.delete(message.id);
      if (message.error) fail(new Error(message.error.message));
      else done(message.result);
    }
    const { method, params } = message;
    if (events.has(method)) {
      events.get(method)(params);
      events.delete(method);
    }
    if (method === 'Network.requestWillBeSent') {
      const url = params.request.url;
      if (!url.startsWith(origin + '/') && !(localOrigin && url.startsWith(localOrigin + '/')) && !(pickerOrigin && url.startsWith(pickerOrigin + '/')) && !url.startsWith('data:')) externalRequests.add(url);
    }
    if (method === 'Network.responseReceived' && params.response.status >= 400) {
      browserErrors.add(params.response.status + ' ' + params.response.url);
    }
    if (method === 'Fetch.requestPaused') {
      const { request, requestId } = params;
      fetch(request.url, { signal: AbortSignal.timeout(4000) })
        .then(async (response) => send('Fetch.fulfillRequest', {
          requestId,
          responseCode: response.status,
          responseHeaders: [{ name: 'Content-Type', value: response.headers.get('Content-Type') ?? 'text/plain' }],
          body: Buffer.from(await response.arrayBuffer()).toString('base64'),
        }))
        .catch((error) => {
          browserErrors.add(error.message);
          return send('Fetch.failRequest', { requestId, errorReason: 'Failed' });
        });
    }
    if (method === 'Runtime.exceptionThrown') browserErrors.add(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
    if (method === 'Log.entryAdded' && params.entry.level === 'error') browserErrors.add(params.entry.text);
  });
  const send = (method, params = {}) => new Promise((done, fail) => {
    const id = ++messageId;
    const timeout = setTimeout(() => {
      pending.delete(id);
      fail(new Error('DevTools command timed out: ' + method));
    }, 8000);
    pending.set(id, { done, fail, timeout });
    socket.send(JSON.stringify({ id, method, params }));
  });
  closeBrowser ??= () => send('Browser.close');
  await Promise.all(['Page', 'Runtime', 'Network', 'Log'].map((domain) => send(domain + '.enable')));
  await send('Fetch.enable', { patterns: [{ urlPattern: origin + '/*' }] });

  async function evaluate(expression) {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description ?? expression);
    return response.result.value;
  }
  async function navigate(path) {
    const url = origin + urlPrefix + path;
    const loaded = new Promise((done) => events.set('Page.loadEventFired', done));
    const navigation = await send('Page.navigate', { url });
    assert.equal(navigation.errorText, undefined, 'browser navigation failed for ' + url);
    await Promise.race([loaded, delay(5000, false, { ref: false })]);
    await waitFor(() => evaluate('document.readyState === "complete" && !!document.querySelector("#main-content")'), 'page content for ' + path);
    assert.equal(await evaluate('document.querySelector("link[rel=icon]")?.href'), origin + urlPrefix + 'favicon.svg');
  }

  return {
    send, evaluate, navigate,
    text: (selector) => evaluate('document.querySelector(' + JSON.stringify(selector) + ').textContent'),
    click: (selector) => evaluate('document.querySelector(' + JSON.stringify(selector) + ').click()'),
    setField: (selector, value) => evaluate(
      '(() => { const field = document.querySelector(' + JSON.stringify(selector) + '); field.value = '
      + JSON.stringify(value) + '; field.dispatchEvent(new Event("change", { bubbles: true })); })()',
    ),
  };
}
/* === LOOPBACK BROWSER FIXTURE END === */

/* === BROWSER CHECKS START === */
try {
  const debugPort = await waitFor(
    async () => (await readFile(join(browserProfile, 'DevToolsActivePort'), 'utf8').catch(() => '')).split(/\r?\n/)[0],
    'browser debug port',
  );
  const protocolOrigin = 'http://127.0.0.1:' + debugPort;
  const target = await (await fetch(protocolOrigin + '/json/new?about:blank', { method: 'PUT', signal: AbortSignal.timeout(5000) })).json();
  const page = await connectTarget(target);

  if (pickerOrigin && localOrigin) {
    const { probe } = await import('./picker-probe.mjs');
    await probe(page,localOrigin,pickerOrigin,waitFor,protocolOrigin,connectTarget);
  } else if (process.env.YOURDOMAIN_READINESS && localOrigin) {
    const { readiness } = await import('./readiness-browser.mjs');
    const mode = process.env.YOURDOMAIN_READINESS;
    await readiness(page, localOrigin, waitFor, inspectVisibleLayout, mode);
    if (mode === 'content') {
      await closeBrowser().catch(() => {});
      await waitFor(() => browser.exitCode !== null, 'clean browser shutdown');
      closeBrowser = undefined;
      await rm(join(browserProfile, 'DevToolsActivePort'), { force: true });
      browser = launch();
      const port = await waitFor(async () => (await readFile(join(browserProfile, 'DevToolsActivePort'), 'utf8')
        .catch(() => '')).split(/\r?\n/)[0], 'restart');
      assert.match(port, /^\d+$/);
      const tab = await (await fetch('http://127.0.0.1:' + port + '/json/new?about:blank', { method: 'PUT' })).json();
      await readiness(await connectTarget(tab), localOrigin, waitFor, inspectVisibleLayout, 'restart');
    }
  } else if (process.env.YOURDOMAIN_LAB_TEST === '1' && localOrigin) {
    const { runLab } = await import('./lab-smoke.mjs');
    await runLab(page, localOrigin, waitFor, inspectVisibleLayout, screenshotDirectory);
  } else await runDemo();

  async function runDemo() {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `
    new MutationObserver((records, observer) => {
      if (document.querySelector('link[rel=stylesheet]')) {
        window.themeBeforeStyles = document.documentElement.dataset.theme;
        observer.disconnect();
      }
    }).observe(document, { childList: true, subtree: true });
  ` });
  const getTheme = (targetPage) => targetPage.evaluate('document.documentElement.dataset.theme');
  async function assertTheme(targetPage, selectedTheme) {
    assert.equal(await getTheme(targetPage), selectedTheme);
    const tokens = await targetPage.evaluate(`(() => {
      const rootStyles = getComputedStyle(document.documentElement);
      return ['--paper', '--surface', '--ink', '--muted', '--line', '--button-ink', '--accent', '--highlight']
        .map((token) => rootStyles.getPropertyValue(token).trim());
    })()`);
    const colors = selectedTheme === 'fuchsia' ? ['#e879f9', '#33243e'] : ['#42f5da', '#103636'];
    assert.deepEqual(tokens, ['#030b19', '#091b30', '#f4f9ff', '#b6cbde', '#29465e', '#02161f', ...colors]);
    assert.equal(await targetPage.evaluate('document.querySelector("#theme-toggle-button").getAttribute("aria-pressed")'), String(selectedTheme === 'fuchsia'));
  }

  await page.navigate('index.html');
  assert.equal(await page.evaluate('localStorage.getItem(' + JSON.stringify(themePreferenceKey) + ')'), null);
  await assertTheme(page, 'midnight');

  async function runThemeChecks(selectedTheme) {
    await page.send('Page.bringToFront');
    await page.navigate('index.html');
    if (await getTheme(page) !== selectedTheme) await page.click(themeToggle);
    await assertTheme(page, selectedTheme);
    const fieldStatus = (selector, text) => waitFor(async () => (await page.text(selector)).includes(text), text);
    const search = async (name) => {
      await page.setField('#domain-label', name);
      await page.click('#domain-search-form button');
    };
    const inspectWidth = async (width, height) => {
      await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width <= 430 });
      assert.equal(await page.evaluate('innerWidth'), width, 'layout viewport width');
      assert.equal(await page.evaluate('document.documentElement.scrollWidth <= innerWidth'), true, 'horizontal overflow at ' + width);
      const issues = await page.evaluate('(' + inspectVisibleLayout.toString() + ')()');
      assert.deepEqual(issues, [], 'target sizes or clipping at ' + width);
    };
    const screenshot = async (name) => {
      if (!screenshotDirectory) return;
      await mkdir(screenshotDirectory, { recursive: true });
      const { data } = await page.send('Page.captureScreenshot', { format: 'png' });
      await writeFile(resolve(screenshotDirectory, selectedTheme + '-' + name + '.png'), Buffer.from(data, 'base64'));
    };
    const navigate = async (path) => {
      await page.navigate(path);
      await assertTheme(page, selectedTheme);
      assert.equal(await page.evaluate('window.themeBeforeStyles'), selectedTheme, 'theme before stylesheet on ' + path);
    };
    const registrationButton = '#confirm-demo-registration';
    const comparisonAddress = '0x0000000000000000000000000000000000000d01';
    const recipientAddress = '0x000000000000000000000000000000000000de02';
    assert.equal(resolveDemoPaymentAddress('unregistered.example', []), null);
    for (const ownerAddress of [undefined, 'invalid', '0x' + '0'.repeat(40)]) {
      assert.equal(resolveDemoPaymentAddress('alpha.example', [{ name: 'alpha.example', ownerAddress, receivingAddress: comparisonAddress }]), null);
    }

    await navigate('index.html');
    for (const [width, height] of viewports) {
      await inspectWidth(width, height);
      assert(await page.evaluate('document.querySelector(".primary-nav").getBoundingClientRect().top >= document.querySelector(".site-header-inner").getBoundingClientRect().top'));
      assert(await page.evaluate('document.querySelector(".primary-nav").getBoundingClientRect().height < 60'));
      assert(await page.evaluate('document.querySelector("#domain-label").getBoundingClientRect().height >= 48'));
      assert(await page.evaluate('document.querySelector("#domain-search-form button").getBoundingClientRect().bottom <= 495'));
      assert(await page.evaluate('[...document.querySelectorAll(".extension-row")].every((row) => row.getBoundingClientRect().height >= 100 && row.getBoundingClientRect().height <= 275)'));
      if (width === 390 || width === 1440) await screenshot('home-' + width);
    }
    assert.equal(await page.evaluate('[...document.querySelectorAll(".extension-price strong")].every((price) => price.textContent === "0.004 ETH")'), true);
    assert.equal(await page.evaluate('document.querySelectorAll("#experimental-price-schedule > div").length'), 7);
    assert.equal(await page.evaluate('document.querySelectorAll(".fact-grid svg").length'), 3);
    assert.equal(await page.evaluate('document.querySelector(".search-panel").classList.contains("panel")'), false);
    await page.click('.pricing-panel summary');
    for (const [width, height] of viewports) await inspectWidth(width, height);
    await inspectWidth(390, 844);
    await page.evaluate('document.querySelector(".fact-grid").scrollIntoView({block:"end"})');
    await screenshot('pricing-benefits-390');
    await page.click('.pricing-panel summary');
    await page.evaluate('window.scrollTo(0, 0)');
    for (const [selector, background, property = 'color', minimum = 4.5] of [
      ['#home-heading', '.search-panel'],
      ['.search-panel > p:not(.eyebrow)', '.search-panel'],
      ['#home-heading span', '.search-panel'],
      ['.search-field button', '.search-field button'],
      ['.primary-nav a[aria-current]', '.primary-nav a[aria-current]'],
      ['.extension-select .field-hint', '.extension-select'],
      ['.extension-name strong', '.extension-select'],
      ['.fact-grid dd', '.fact-grid'],
      ['.fact-grid dt', '.fact-grid'],
      ['.search-field', '.search-panel', 'borderTopColor', 3],
    ]) {
      const contrast = await page.evaluate('(' + sampleContrast.toString() + ')(' + JSON.stringify(selector) + ',' + JSON.stringify(background) + ',' + JSON.stringify(property) + ')');
      assert(contrast >= minimum, 'text contrast for ' + selector);
      console.log('Contrast ' + contrast.toFixed(2) + ':1 for ' + selector);
    }
    await inspectWidth(320, 740);
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    assert.equal(await page.evaluate('document.activeElement.textContent'), 'Skip to content');
    assert(await page.evaluate('document.activeElement.matches(":focus-visible") && getComputedStyle(document.activeElement).outlineWidth === "3px"'));
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    assert.equal(await page.evaluate('document.activeElement.id'), 'main-content');
    assert.equal(await page.evaluate('document.querySelector("#domain-extension").getAttribute("aria-label")'), 'Extension');
    const { nodes } = await page.send('Accessibility.getFullAXTree');
    assert(nodes.some((node) => node.role?.value === 'textbox' && node.name?.value === 'Search for a name'));
    assert(nodes.some((node) => node.role?.value === 'button' && node.name?.value === 'Search domains'));
    assert(nodes.some((node) => node.name?.value === 'Select .test extension'
      && node.description?.value.includes('Projects and prototypes')
      && node.description?.value.includes('0.004 ETH')));
    assert(nodes.some((node) => node.role?.value === 'toggleButton' && node.name?.value === 'Fuchsia theme'
      || node.role?.value === 'button' && node.name?.value === 'Fuchsia theme'));
    await page.evaluate('document.querySelector("#theme-toggle-button").focus()');
    assert.equal(await page.evaluate('document.activeElement.id'), 'theme-toggle-button');
    assert.equal(await page.evaluate('getComputedStyle(document.activeElement).outlineWidth'), '3px');
    const keyboardSelectedTheme = selectedTheme === 'midnight' ? 'fuchsia' : 'midnight';
    const resourceCount = await page.evaluate('performance.getEntriesByType("resource").length');
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' });
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
    await waitFor(async () => await getTheme(page) === keyboardSelectedTheme, 'Space activates the theme button');
    await assertTheme(page, keyboardSelectedTheme);
    await page.click(themeToggle);
    await assertTheme(page, selectedTheme);
    assert.equal(await page.evaluate('performance.getEntriesByType("resource").length'), resourceCount, 'theme switching creates no asset requests');
    assert.deepEqual(await page.evaluate('Array.from(document.querySelectorAll(".primary-nav a"), (link) => link.textContent)'), ['Discover', 'My domains', 'How it works']);
    assert(await page.evaluate('document.querySelector(".cart-nav-link").href.endsWith("/checkout.html")'));
    await page.evaluate('document.querySelector(".site-footer a:last-child").focus()');
    assert(await page.evaluate('document.activeElement.getBoundingClientRect().bottom <= innerHeight'));
    await page.evaluate('window.scrollTo(0, 0)');
    console.log('Checked seven homepage widths, visible keyboard focus, accessible names and navigation.');

    await search('-invalid');
    assert.equal(await page.evaluate('document.querySelector("#domain-label").getAttribute("aria-invalid")'), 'true');
    await search('é');
    await fieldStatus('#search-status', 'Enter 1–63');
    await search('rare');
    await fieldStatus('#search-results', '0.05 ETH');
    assert.equal(await page.evaluate('document.querySelectorAll("#search-results button").length'), 3);
    await search('future');
    assert.equal(await page.evaluate('document.querySelector("#search-results .payment-address")'), null);
    assert.deepEqual(await page.evaluate('[...document.querySelectorAll("#search-results .domain-price")].map((item) => item.textContent)'), Array(3).fill('0.01 ETH · one time'));
    await page.click('[aria-label="Select .test extension"]');
    assert.equal(await page.evaluate('document.querySelector("#domain-extension").value'), '.test');
    assert.equal(await page.evaluate('document.querySelector("[aria-label=\'Select .test extension\']").getAttribute("aria-pressed")'), 'true');
    assert.match(await page.text('#search-results'), /future\.test/);
    assert.doesNotMatch(await page.text('#search-results'), /future\.example/);
    await page.setField('#domain-extension', '');
    assert.equal(await page.evaluate('document.querySelectorAll("#search-results > li").length'), 3);
    await search('xy');
    await fieldStatus('#search-results', '0.2 ETH');
    await search('w'.repeat(63));
    await inspectWidth(320, 740);
    await search('ALPHA');
    await fieldStatus('#search-results', 'alpha.example');
    for (const [width, height] of viewports) await inspectWidth(width, height);
    await inspectWidth(390, 844);
    await screenshot('results-390');
    await page.click('[aria-label="Add alpha.example to cart"]');
    await fieldStatus('#search-cart-status', 'added');
    assert.equal(await page.evaluate('document.activeElement.id'), 'review-cart-link');

    const secondaryTarget = await (await fetch(protocolOrigin + '/json/new?about:blank', { method: 'PUT', signal: AbortSignal.timeout(5000) })).json();
    const secondaryPage = await connectTarget(secondaryTarget);
    await secondaryPage.navigate('pages/domains.html');
    await assertTheme(secondaryPage, selectedTheme);
    await secondaryPage.setField('#domain-label', 'alpha');
    await secondaryPage.click('#domain-search-form button');
    assert.match(await secondaryPage.text('#search-results'), /In cart/);
    await page.click(themeToggle);
    const otherTheme = selectedTheme === 'midnight' ? 'fuchsia' : 'midnight';
    await waitFor(() => secondaryPage.evaluate('document.documentElement.dataset.theme === ' + JSON.stringify(otherTheme)), 'theme syncs to other open tab');
    await page.click(themeToggle);
    await waitFor(() => secondaryPage.evaluate('document.documentElement.dataset.theme === ' + JSON.stringify(selectedTheme)), 'theme syncs back');
    await secondaryPage.navigate('pages/marketplace.html');
    await secondaryPage.click('[aria-label="Add studio.example demo listing"]');
    await waitFor(async () => (await secondaryPage.text('#marketplace-status')).includes('added'), 'listing added');
    await secondaryPage.click('[aria-label="Add studio.example demo listing"]');
    await waitFor(async () => (await secondaryPage.text('#marketplace-status')).includes('already in'), 'duplicate cart protection');

    await navigate('pages/checkout.html');
    await inspectWidth(320, 740);
    await inspectWidth(1440, 1000);
    await page.click('[aria-label="Remove studio.example"]');
    await fieldStatus('#checkout-status', 'removed');
    assert.equal(await page.text('#registration-fee'), '0.02 ETH');
    assert.equal(await page.text('#network-fee'), '0.0012 ETH');
    assert.equal(await page.text('#checkout-total'), '0.0212 ETH');
    assert.equal(await page.evaluate('document.querySelector("' + registrationButton + '").disabled'), true);
    await page.click('#header-wallet-button');
    await fieldStatus('#header-wallet-status', 'Demo wallet connected');
    assert.equal(await page.text('#demo-wallet-status'), 'Connected');
    assert.equal(await page.evaluate('document.querySelector("#header-wallet-button").getAttribute("aria-label")'), 'Disconnect wallet (demo)');
    assert.equal(await page.evaluate('document.querySelector("' + registrationButton + '").disabled'), false);
    await page.setField('#registration-price-mode', 'moop');
    await page.click('#verify-demo-discount');
    await fieldStatus('#checkout-status', 'At least 1 MOOP');
    assert.equal(await page.evaluate('document.querySelector("' + registrationButton + '").disabled'), true);
    await page.setField('#demo-moop-balance', 'unavailable');
    await fieldStatus('#checkout-status', 'scenario changed');
    await page.click('#verify-demo-discount');
    await fieldStatus('#checkout-status', 'MOOP lookup unavailable');
    assert.equal(await page.evaluate('document.querySelector("#registration-price-mode").value'), 'moop');
    assert.equal(await page.evaluate('document.querySelector("' + registrationButton + '").disabled'), true);
    await page.setField('#registration-price-mode', 'standard');
    assert.equal(await page.text('#registration-fee'), '0.02 ETH');
    assert.equal(await page.evaluate('document.querySelector("' + registrationButton + '").disabled'), false);
    await secondaryPage.navigate('pages/checkout.html');
    await Promise.all([page.click(registrationButton), secondaryPage.click(registrationButton)]);
    await waitFor(() => page.evaluate('JSON.parse(localStorage.getItem("domain-demo:state-v2")).owned.length === 1'), 'exactly one registration');
    assert.equal(await page.evaluate('JSON.parse(localStorage.getItem("domain-demo:state-v2")).cart.length'), 0);
    await page.click('#connect-demo-wallet');
    await fieldStatus('#checkout-status', 'disconnected');
    console.log('Checked search, cart, wallet, MOOP and ETH checkout, including concurrent registration.');

    await navigate('pages/dashboard.html');
    await inspectWidth(320, 740);
    assert.match(await page.text('#owned-domains'), /alpha.example/);
    assert.equal(await page.text('.owner-address'), demoWalletAddress);
    assert.equal(await page.text('.payment-address'), 'Unresolved');
    assert.equal(await page.evaluate('document.querySelector(".copy-actions")'), null);
    assert.equal(await page.evaluate('document.querySelector("#management-controls").hidden'), true);
    assert.equal(await page.evaluate('document.querySelector(".transfer-panel").open'), false);
    assert.equal(await page.evaluate('document.querySelector(".holding-artwork")'), null);
    await page.click('[aria-label="Manage alpha.example"]');
    assert.equal(await page.evaluate('document.activeElement.id'), 'content-reference');
    await page.click('#close-management');
    assert(await page.evaluate('document.querySelector("#management-controls").hidden'));
    assert.equal(await page.evaluate('document.activeElement.getAttribute("aria-label")'), 'Manage alpha.example');
    await page.click('[aria-label="Manage alpha.example"]');
    await page.setField('#content-reference', '/ipfs/../foo');
    await page.click('#management-form button');
    await fieldStatus('#dashboard-status', 'without dot segments');
    await page.setField('#content-reference', '/ipfs/bafyexample');
    await page.setField('#receiving-address', '0x' + '0'.repeat(40));
    await page.click('#management-form button');
    await fieldStatus('#dashboard-status', 'nonzero');
    assert.equal(await page.text('.payment-address'), 'Unresolved');
    await page.setField('#receiving-address', comparisonAddress);
    await page.click('#management-form button');
    await fieldStatus('#dashboard-status', 'saved');
    assert.equal(await page.text('.payment-address'), comparisonAddress);
    assert.equal(await page.text('.owner-address'), demoWalletAddress);
    await page.evaluate('window.scrollTo(0, 0)');
    for (const [width, height] of viewports) {
      await inspectWidth(width, height);
      if (width === 390 || width === 1440) await screenshot('dashboard-' + width);
    }
    await page.click('.holding-details summary');
    await waitFor(() => page.evaluate('document.querySelector(".holding-artwork")?.naturalWidth > 0'), 'on-demand SVG preview');
    assert.match(await page.text('.holding-details'), /Local simulation/);
    await page.evaluate('Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (text) => { window.copiedDemoAddress = text; } } })');
    await page.click('.copy-actions button');
    await fieldStatus('.copy-actions p', 'copied');
    assert.equal(await page.evaluate('window.copiedDemoAddress'), comparisonAddress);
    await page.evaluate('navigator.clipboard.writeText = async () => { throw Error("clipboard blocked"); }');
    await page.click('.copy-actions button');
    await fieldStatus('.copy-actions p', 'manually');
    const paymentContrast = await page.evaluate('(' + sampleContrast.toString() + ')(".payment-address", ".holding-row")');
    assert(paymentContrast >= 4.5);
    console.log('Resolved address contrast ' + paymentContrast.toFixed(2) + ':1');
    await inspectWidth(320, 740);
    await page.evaluate('document.querySelector(".holding-details").scrollIntoView({block:"center"})');
    await screenshot('dashboard-details-320');
    await navigate('pages/dashboard.html');
    await page.click('[aria-label="Manage alpha.example"]');
    assert.equal(await page.evaluate('document.querySelector("#content-reference").value'), '/ipfs/bafyexample');
    assert.equal(await page.evaluate('document.querySelector("#receiving-address").value'), comparisonAddress);
    await page.setField('#content-reference', '/ipns/demo-key');
    await page.click('#management-form button');
    await fieldStatus('#dashboard-status', 'saved');

    await secondaryPage.navigate('pages/domains.html');
    await secondaryPage.setField('#domain-label', 'alpha');
    await secondaryPage.click('#domain-search-form button');
    assert.match(await secondaryPage.text('#search-results'), /\/ipns\/demo-key/);
    assert.match(await secondaryPage.text('.payment-address'), new RegExp(comparisonAddress));
    assert.doesNotMatch(await secondaryPage.text('#search-results'), new RegExp(demoWalletAddress));

    await page.click('.transfer-panel summary');
    await inspectWidth(320, 740);
    await page.setField('#transfer-recipient', 'Demo recipient <team>');
    await page.click('#transfer-form button');
    assert.equal(await page.text('.payment-address'), comparisonAddress);
    await page.click('#confirm-transfer');
    await page.setField('#transfer-address', '0x' + '0'.repeat(40));
    await page.click('#transfer-form button');
    await fieldStatus('#dashboard-status', 'nonzero');
    assert.equal(await page.text('.payment-address'), comparisonAddress);
    await page.setField('#transfer-address', demoWalletAddress);
    await page.click('#transfer-form button');
    await fieldStatus('#dashboard-status', 'different demo owner');
    await page.setField('#transfer-address', recipientAddress);
    await page.click('#transfer-form button');
    await fieldStatus('#dashboard-status', 'Transfer simulated');
    assert.match(await page.text('#owned-domains'), /Transferred to Demo recipient <team>/);
    assert.equal(await page.evaluate('document.querySelector("#owned-domains team")'), null);
    assert.equal(await page.evaluate('document.querySelector("#management-controls").hidden'), true);
    await waitFor(async () => (await secondaryPage.text('#search-results')).includes('No content reference'), 'transfer invalidates published demo records');
    assert.match(await secondaryPage.text('#search-results'), /Registered in demo/);
    assert.equal(await page.text('.owner-address'), recipientAddress);
    assert.equal(await page.text('.payment-address'), 'Unresolved');
    assert.match(await secondaryPage.text('.payment-address'), /Unresolved/);
    await navigate('pages/dashboard.html');
    assert.equal(await page.text('.payment-address'), 'Unresolved');
    assert.equal(await page.evaluate('document.querySelector("#receiving-address").value'), '');
    await inspectWidth(390, 844);
    await screenshot('transferred-390');
    console.log('Checked record editing, lookup, transfer and record clearing.');

    await navigate('index.html');
    await search('future');
    await page.click('[aria-label="Add future.example to cart"]');
    await fieldStatus('#search-cart-status', 'added');
    await navigate('pages/checkout.html');
    await page.click('#connect-demo-wallet');
    await fieldStatus('#checkout-status', 'connected');
    await page.setField('#registration-price-mode', 'moop');
    await page.setField('#demo-moop-balance', '1');
    await fieldStatus('#checkout-status', 'scenario changed');
    await page.click('#verify-demo-discount');
    await fieldStatus('#checkout-status', 'verified');
    assert.equal(await page.text('#standard-fee'), '0.01 ETH');
    assert.equal(await page.text('#discount-fee'), '−0.001 ETH');
    assert.equal(await page.text('#registration-fee'), '0.009 ETH');
    assert.match(await page.text('#cart-items'), /6 characters · 0.01 ETH standard/);
    assert.match(await page.text('#cart-items'), /−0.001 ETH MOOP discount · 0.009 ETH registration/);
    assert.equal(await page.text('#network-fee'), '0.0012 ETH');
    assert.equal(await page.text('#checkout-total'), '0.0102 ETH');
    for (const [width, height] of viewports) {
      await inspectWidth(width, height);
      if (width === 390 || width === 1440) await screenshot('checkout-' + width);
    }
    await page.setField('#demo-moop-balance', '0');
    await fieldStatus('#checkout-status', 'scenario changed');
    assert.equal(await page.evaluate('document.querySelector("' + registrationButton + '").disabled'), true);
    assert.equal(await page.text('#registration-fee'), '0.009 ETH');
    await page.setField('#demo-moop-balance', '1');
    await fieldStatus('#checkout-status', 'scenario changed');
    await page.click('#verify-demo-discount');
    await fieldStatus('#checkout-status', 'verified');
    await page.click(registrationButton);
    await fieldStatus('#checkout-status', 'Simulation complete');
    await navigate('pages/dashboard.html');
    assert.match(await page.text('#owned-domains'), /future\.example/);
    console.log('Checked standard registration during MOOP failure and successful optional discount.');

    await navigate('pages/about.html');
    const metadata = JSON.parse(await page.text('#metadata-preview'));
    const tokenUri = await page.text('#token-uri-preview');
    assert.deepEqual(JSON.parse(Buffer.from(tokenUri.split(',')[1], 'base64').toString()), metadata);
    const svg = Buffer.from(metadata.image.split(',')[1], 'base64').toString();
    assert.match(svg, /studio\.example/);
    assert.doesNotMatch(svg, /(?:href=|<script|<foreignObject)/i);
    for (const summary of ['#metadata-preview', '#token-uri-preview']) {
      await page.click('details:has(' + summary + ') summary');
      assert(await page.evaluate('document.querySelector("' + summary + '").clientHeight > 0'));
      await inspectWidth(320, 740);
    }
    const artModule = origin + urlPrefix + 'js/domain-artwork.js';
    for (const [name, color] of [['alpha.test', '#231047'], ['alpha.invalid', '#451535']]) {
      const art = await page.evaluate('import(' + JSON.stringify(artModule) + ').then((module) => module.createDomainArtwork(' + JSON.stringify(name) + '))');
      assert(Buffer.from(art.image.split(',')[1], 'base64').toString().includes(color));
    }

    await page.evaluate('localStorage.removeItem("domain-demo:state-v2");'
      + 'localStorage.setItem("domain-demo:cart", JSON.stringify([{name:"legacy.example",price:15}]));'
      + 'localStorage.setItem("domain-demo:owned", JSON.stringify([{name:"legacy.test",recordType:"TXT",recordValue:"v0.1"}]));');
    await navigate('pages/checkout.html');
    assert.equal(await page.text('#registration-fee'), '0.01 ETH');
    await navigate('pages/dashboard.html');
    assert.equal(await page.evaluate('document.querySelector("#legacy-record-value").value'), 'v0.1');
    assert.equal(await page.text('.payment-address'), 'Unresolved');
    assert.equal(await page.evaluate('document.querySelector(".copy-actions")'), null);
    await navigate('pages/support.html');
    await page.click('#header-wallet-button');
    await fieldStatus('#header-wallet-status', 'Demo wallet connected');
    const acceptDialog = page.send('Runtime.evaluate', { expression: 'setTimeout(() => document.querySelector("#reset-demo").click(), 0)' });
    await acceptDialog;
    await waitFor(async () => {
      try {
        await page.send('Page.handleJavaScriptDialog', { accept: true });
        return true;
      } catch {
        return false;
      }
    }, 'reset confirmation');
    await fieldStatus('#reset-status', 'cleared');
    await assertTheme(page, selectedTheme);
    assert.equal(await page.evaluate('document.querySelector("#header-wallet-button").getAttribute("aria-label")'), 'Connect wallet (demo)');
    assert.equal(await page.evaluate('Object.keys(localStorage).filter((key) => key.startsWith("domain-demo:")).length'), 0);
    await page.evaluate('localStorage.setItem("domain-demo:state-v2","{malformed"); localStorage.setItem("domain-demo:owned","42");');
    await navigate('pages/dashboard.html');
    assert.equal(await page.evaluate('document.querySelector("#empty-dashboard").hidden'), false);
    for (const [width, height] of viewports) await inspectWidth(width, height);
    await page.click('#dashboard-extensions [data-art="gold"]');
    await waitFor(() => page.evaluate('document.querySelector("#domain-extension")?.value === ".test"'), 'dashboard opens the chosen demo extension');
    for (const path of ['pages/domains.html', 'pages/about.html', 'pages/marketplace.html', 'pages/support.html',
      'policies/privacy.html', 'policies/registration-policy.html', 'policies/terms.html']) {
      await navigate(path);
      for (const [width, height] of viewports) await inspectWidth(width, height);
      const links = await page.evaluate('Array.from(document.links, (link) => link.href.split("#")[0])');
      for (const link of new Set(links)) {
        const response = await fetch(link, { signal: AbortSignal.timeout(4000) });
        assert(response.ok, 'broken link: ' + link);
        await response.arrayBuffer();
      }
    }

    await navigate('index.html');
    await inspectWidth(390, 844);
    await page.click('#header-wallet-button');
    await fieldStatus('#header-wallet-status', 'Demo wallet connected');
    for (const width of [320, 360, 375, 480, 576, 390]) {
      await inspectWidth(width, 844);
      assert(await page.evaluate('document.querySelector(".site-header").offsetHeight <= 125'), 'connected mobile header at ' + width);
    }
    await page.send('Page.bringToFront');
    await page.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    const walletLink = await page.evaluate('(() => { const box = document.querySelector(".cart-nav-link").getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()');
    await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [walletLink] });
    await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await waitFor(() => page.evaluate('location.pathname.endsWith("/checkout.html") && document.querySelector("#demo-wallet-status")?.textContent === "Connected"'), 'mobile Cart link reaches the connected demo checkout');
    await page.click('#header-wallet-button');
    await fieldStatus('#header-wallet-status', 'Demo wallet disconnected');
    await page.send('Emulation.setTouchEmulationEnabled', { enabled: false });
    console.log('Passed viewport and functional checks for ' + selectedTheme + '.');

  }

  for (const selectedTheme of ['midnight', 'fuchsia']) await runThemeChecks(selectedTheme);

  await page.evaluate('localStorage.setItem(' + JSON.stringify(themePreferenceKey) + ', "legacy-theme")');
  await page.navigate('index.html');
  await assertTheme(page, 'midnight');
  const restrictedStorage = await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Test storage restriction', 'SecurityError'); },
    });
  ` });
  await page.navigate('index.html');
  await assertTheme(page, 'midnight');
  await page.click(themeToggle);
  await assertTheme(page, 'fuchsia');
  await page.click(themeToggle);
  await assertTheme(page, 'midnight');
  await page.navigate('pages/dashboard.html');
  assert.equal(await page.evaluate('document.querySelector(".payment-address, .copy-actions")'), null);
  assert.equal(await page.evaluate('document.querySelector("#empty-dashboard").hidden'), false);
  await page.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: restrictedStorage.identifier });
  console.log('Checked early theme application, theme persistence, invalid preferences and restricted storage.');

  if (localOrigin) {
    await page.send('Fetch.disable');
    const openLocal = async (path) => {
      const url = localOrigin + path;
      await page.send('Page.navigate', { url });
      await waitFor(() => page.evaluate('location.href === ' + JSON.stringify(url)
        + ' && document.querySelector("#header-wallet-button")?.getAttribute("aria-label") === "Connect local wallet"'), 'local wallet');
      await page.click('#header-wallet-button');
      await waitFor(async () => (await page.text('#header-wallet-status')).includes('Verified local'), 'verified wallet');
      await page.setField('#domain-label', 'studio');
      await page.click('#domain-search-form button');
      await waitFor(async () => (await page.text('#search-results')).includes('studio.test'), 'verified availability');
    };
    await openLocal('/index.html');
    assert.match(await page.text('#header-wallet-status'), /MockMoop test token · 10%/);
    assert.match(await page.text('#search-results'), /studio.exampleNFT owner · 0xf39f.*Payment · Unresolved/);
    assert.match(await page.text('#search-results'), /0.04 ETH standard0.036 ETH/);
    assert.equal(await page.evaluate('document.querySelector("#search-results button") === null'), true);
    for (const width of [320, 390, 1440]) {
      await page.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width <= 430 });
      assert.deepEqual(await page.evaluate('(' + inspectVisibleLayout.toString() + ')()'), []);
    }
    await page.click('#header-wallet-button');
    assert.equal(await page.text('#search-results'), '');
    assert.doesNotMatch(await page.text('#header-wallet-status'), /0x|10%/);
    await openLocal('/pages/domains.html?account=2');
    assert.match(await page.text('#header-wallet-status'), /Standard price/);
    assert.doesNotMatch(await page.text('#search-results'), /0.036/);
    await page.setField('#domain-extension', '.invalid');
    await waitFor(async () => (await page.text('#search-results')).includes('studio.invalid'), 'filtered result');
    assert.doesNotMatch(await page.text('#search-results'), /studio.test/);
    await page.click('#header-wallet-button');
    assert.equal(await page.evaluate('localStorage.getItem("domain-demo:state-v2")'), null);
    console.log('Passed isolated Anvil search, ownership, payment, eligibility, disconnect and layout checks.');
  }
  }
  assert.deepEqual([...externalRequests], []);
  assert.deepEqual([...browserErrors], []);
} finally {
  if (closeBrowser) await Promise.race([closeBrowser().catch(() => {}), delay(1200)]);
  const socketClosures = sockets.map((socket) => new Promise((closed) => {
    if (socket.readyState === WebSocket.CLOSED) {
      closed();
      return;
    }
    socket.addEventListener('close', closed, { once: true });
    socket.close();
  }));
  await Promise.race([Promise.all(socketClosures), delay(1200)]);
  if (browser.exitCode === null) browser.kill();
  browser.unref();
  server.closeAllConnections();
  await new Promise((closed) => server.close(closed));
  await rm(browserProfile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
}
await new Promise((written) => {
  process.stdout.write(pickerOrigin ? "PASS isolated picker probe.\n" : process.env.YOURDOMAIN_READINESS ? 'PASS readiness browser checks.\n' : process.env.YOURDOMAIN_LAB_TEST === '1' ? 'PASS local browser integration.\n' : 'PASS: both themes, layout and accessibility, search filters, open ETH registration, optional MOOP discount, concurrent checkout, records, transfer, legacy data and request isolation.\n', written);
});
process.exit(0);
/* === BROWSER CHECKS END === */
