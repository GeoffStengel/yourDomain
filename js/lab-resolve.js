import { actionButton, element } from './interface.js';

// START narrow, offline CID and IPNS verifier. Never render or navigate to these bytes.
const alphabet = 'abcdefghijklmnopqrstuvwxyz234567';
const newest = new Map();
function requireValid(value) {
  if (!value) throw new Error('Unsupported, invalid or stale content.');
}

export function cidPayload(path) {
  if (/^\/ipfs\/Qm[1-9A-HJ-NP-Za-km-z]{44}$/.test(path)) {
    let n = 0n;
    for (const c of path.slice(6)) n = n * 58n + BigInt('123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'.indexOf(c));
    requireValid(n >> 256n === 0x1220n);
    return Uint8Array.from({ length: 32 }, (_, i) => Number(n >> BigInt(8 * (31 - i)) & 255n));
  }
  const parts = /^\/(ipfs|ipns)\/b([a-z2-7]{58,64})$/.exec(path);
  requireValid(parts);
  const bytes = [];
  let buffer = 0, bits = 0;
  for (const letter of parts[2]) {
    buffer = (buffer << 5) | alphabet.indexOf(letter);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push(buffer >> bits);
      buffer &= (1 << bits) - 1;
    }
  }
  const prefix = parts[1] === 'ipfs' ? [1, bytes[1] === 85 ? 85 : 112, 18, 32] : [1, 114, 0, 36, 8, 1, 18, 32];
  requireValid(!buffer && bits < 5 && bytes.length === prefix.length + 32 && prefix.every((v, i) => bytes[i] === v));
  return Uint8Array.from(bytes.slice(prefix.length));
}

export async function verifyBlock(path, block) {
  requireValid(path.startsWith('/ipfs/') && block.length > 0 && block.length <= 2097152);
  const expected = cidPayload(path);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', block));
  requireValid(expected.every((v, i) => digest[i] === v));
}

// Only V2-only protobuf and the five canonical DAG-CBOR keys, in deterministic order.
function fields(bytes) {
  let pos = 0;
  function take(n) {
    requireValid(n >= 0 && pos + n <= bytes.length);
    pos += n;
    return bytes.slice(pos - n, pos);
  }
  function head(type) {
    const tag = take(1)[0];
    requireValid(tag >> 5 === type);
    const size = tag & 31;
    if (size < 24) return BigInt(size);
    requireValid(size <= 27);
    const width = 2 ** (size - 24);
    const n = take(width).reduce((v, x) => (v << 8n) + BigInt(x), 0n);
    requireValid(n >= (width === 1 ? 24n : 1n << BigInt(4 * width)));
    return n;
  }
  function text(type) {
    const raw = take(Number(head(type)));
    requireValid(raw.every(n => n >= 32 && n < 127));
    return new TextDecoder().decode(raw);
  }
  requireValid(head(5) === 5n && text(3) === 'TTL');
  const ttl = head(0);
  requireValid(text(3) === 'Value');
  const path = text(2);
  requireValid(path.startsWith('/ipfs/') && cidPayload(path));
  requireValid(text(3) === 'Sequence');
  const sequence = head(0);
  requireValid(text(3) === 'Validity');
  const expiry = text(2);
  requireValid(text(3) === 'ValidityType' && head(0) === 0n && pos === bytes.length);
  const expires = Date.parse(expiry);
  requireValid(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,9})?Z$/.test(expiry)
    && expires > Date.now() && new Date(expires).toISOString().slice(0, 19) === expiry.slice(0, 19));
  return { path, sequence, expires, ttl };
}

async function authenticate(name, bytes) {
  requireValid(name.startsWith('/ipns/') && bytes.length <= 10240 && bytes[0] === 66 && bytes[1] === 64 && bytes[66] === 74);
  const length = bytes[67] < 128 ? bytes[67] : bytes[67] - 128 + bytes[68] * 128;
  const data = bytes.slice(length < 128 ? 68 : 69);
  requireValid(data.length === length && (bytes[67] < 128 || bytes[68] > 0));
  const raw = cidPayload(name);
  // Ban non-canonical and small-order Ed25519 public keys before invoking WebCrypto.
  const y = raw.reduceRight((n, b) => n * 256n + BigInt(b), 0n) & ((1n << 255n) - 1n);
  const p = (1n << 255n) - 19n;
  const y2 = y * y % p;
  requireValid(y > 1n && y < p - 1n && (-121665n*y2*y2 + 243332n*y2 - 121666n) % p !== 0n);
  const key = await crypto.subtle.importKey('raw', raw, 'Ed25519', false, ['verify']);
  const signed = Uint8Array.of(...new TextEncoder().encode('ipns-signature:'), ...data);
  requireValid(await crypto.subtle.verify('Ed25519', key, bytes.slice(2, 66), signed));
  const result = fields(data);
  return result;
}

// Atomic high-water marks, scoped to the publisher and this browser origin.
// No cached signed response is ever used to resolve a fresh request.
function advance(previous, result) {
  if (previous) {
    requireValid(typeof previous.sequence === 'bigint' && previous.sequence >= 0n
      && Number.isSafeInteger(previous.expires) && previous.path.startsWith('/ipfs/') && cidPayload(previous.path));
    if (result.sequence === previous.sequence && (result.path !== previous.path || previous.conflict)) {
      result.conflict = true;
    }
    if (result.sequence < previous.sequence || (result.sequence === previous.sequence &&
        !result.conflict && result.expires < previous.expires)) {
      throw Error('Conflicting or older IPNS record. Obtain a new publication.');
    }
  }
  requireValid(Date.now() < result.expires);
}

async function remember(name, result) {
  const mark = { ...result };
  const initial = await save(name, mark);
  if (initial) result.firstSeen = true;
  if (mark.conflict) throw Error('Conflicting IPNS values. A higher signed sequence is required.');
  requireValid(Date.now() < mark.expires);
}

function save(name, result) {
  if (typeof window === 'undefined') {
    advance(newest.get(name), result);
    newest.set(name, { ...result });
    return;
  }
  return new Promise((resolve, reject) => {
    const failure = Error('Cannot check saved IPNS history. Enable site storage and retry.');
    let open;
    try { open = indexedDB.open('yourdomain-ipns', 1); }
    catch { reject(failure); return; }
    let ended = false;
    open.onupgradeneeded = () => open.result.createObjectStore('publishers');
    open.onerror = open.onblocked = () => { ended = true; reject(failure); };
    open.onsuccess = () => {
      const db = open.result;
      try {
        if (ended) return;
        const tx = db.transaction('publishers', 'readwrite', { durability: 'strict' });
        let first = false;
        tx.oncomplete = () => resolve(first);
        tx.onabort = () => reject(failure);
        const store = tx.objectStore('publishers');
        const get = store.get(name);
        get.onsuccess = () => {
          try {
            first = get.result === undefined;
            advance(get.result, result);
            store.put(result, name);
          } catch (error) { tx.abort(); reject(error); }
        };
      } catch { reject(failure); }
      finally { db.close(); }
    };
  });
}

export async function verifyIpns(name, bytes) {
  const result = await authenticate(name, bytes);
  await remember(name, result);
  return result;
}

export async function compareSources(name, records) {
  requireValid(records.length === 2);
  const verified = await Promise.allSettled(records.map(raw => authenticate(name, raw)));
  const candidates = verified.filter(v => v.status === 'fulfilled').map(v => v.value);
  candidates.sort((a, b) => a.sequence === b.sequence ? b.expires - a.expires : a.sequence > b.sequence ? -1 : 1);
  const [a, b] = candidates;
  if (b && a.sequence === b.sequence && a.path !== b.path) a.conflict = true;
  if (a) await remember(name, a);
  if (!b || a.sequence !== b.sequence || a.path !== b.path) throw Error('IPNS sources disagree or one is invalid. Recheck both sources.');
  return a;
}

let cancelActive;
function work(data, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(Error());
    const worker = new Worker(new URL('./content-worker.js', import.meta.url), { type: 'module' });
    const cancel = () => finish(null);
    const timer = setTimeout(cancel, 12000);
    function finish(value) {
      worker.terminate();
      clearTimeout(timer);
      signal.removeEventListener('abort', cancel);
      if (value) resolve(value);
      else reject(Error('Content unavailable, incomplete or unsupported. Check the source and limits.'));
    }
    signal.addEventListener('abort', cancel);
    worker.onerror = cancel;
    worker.onmessage = event => finish(event.data);
    worker.postMessage({ ...data, session: document.documentElement.dataset.localSession });
  });
}

export function resolution(entry, confirmEntry) {
  const panel = element('details', undefined, 'search-records');
  panel.append(element('summary', 'Website · ' + (entry.content ? 'Check content' : 'No record')));
  if (!entry.content) return panel;
  const mutable = entry.content.startsWith('/ipns/');
  const signed = element('p', 'A valid signature cannot prove this is the latest publication. History is local to this browser origin.');
  const ports = document.documentElement.hasAttribute('data-gateways') ? [8080, 8081] : [];
  const status = element('p', 'Choose local files. No website code runs.', 'status');
  status.setAttribute('role', 'status');
  const target = element('div'), preview = element('pre', '', 'verified-preview');
  const cancel = actionButton('Cancel verification', () => cancelActive?.(), 'button-secondary');
  cancel.hidden = true;
  panel.append(element('p', entry.content));
  if (ports.length) panel.append(element('p', 'Optional gateway requests share the content identifier with the selected local gateway and potentially its peers.'));
  let current;
  async function run(job) {
    cancelActive?.();
    const controller = new AbortController();
    current = controller;
    const stop = () => {
      controller.abort();
      status.textContent = 'Verification canceled.';
      cancel.hidden = true;
      cleanup();
    };
    function cleanup() {
      if (cancelActive === stop) cancelActive = null;
      window.removeEventListener('pagehide', stop);
      observer.disconnect();
      clearTimeout(timer);
    }
    const observer = new MutationObserver(() => { if (!panel.isConnected) stop(); });
    observer.observe(document.body, { childList: true, subtree: true });
    const timer = setTimeout(stop, 26000);
    window.addEventListener('pagehide', stop);
    cancelActive = stop;
    cancel.hidden = false;
    preview.textContent = '';
    status.textContent = 'Checking content…';
    try {
      const complete = await job(controller.signal);
      if (!controller.signal.aborted && panel.isConnected) {
        if (!await confirmEntry()) throw Error('Content unavailable. Registry state changed. Search again.');
        if (!controller.signal.aborted && panel.isConnected) await complete();
      }
    } catch (error) {
      if (!controller.signal.aborted) status.textContent = /^(Content unavailable|IPNS sources|Cannot check|Conflicting)/.test(error.message)
        ? error.message : 'Verification failed. Check the format, signature, expiry and browser support.';
    } finally {
      cleanup();
      if (current === controller) cancel.hidden = true;
    }
  }
  function picker(container, caption, limit, task) {
    const input = element('input');
    input.type = 'file';
    const label = element('label', caption);
    label.append(input);
    container.append(label);
    input.onchange = () => {
      const file = input.files[0];
      input.value = '';
      if (!file) return;
      if (container === panel) {
        target.replaceChildren();
        signed.textContent = 'Awaiting signature verification.';
      }
      run(async signal => {
        requireValid(file.size > 0 && file.size <= limit);
        return task(new Uint8Array(await file.arrayBuffer()), signal);
      });
    };
  }
  function content(record) {
    const path = record.path;
    const filePath = element('input');
    filePath.placeholder = 'index.html';
    filePath.maxLength = 512;
    filePath.autocomplete = 'off';
    filePath.spellcheck = false;
    const fileLabel = element('label', 'Archive entry (optional, e.g. docs/ or assets/main.css)');
    fileLabel.append(filePath);
    target.append(fileLabel);
    filePath.oninput = () => {
      if (!cancel.hidden) cancel.click();
      preview.textContent = '';
      status.textContent = 'Verify the archive again for this entry.';
    };
    async function recheck() {
      if (mutable) await remember(entry.content, record);
    }
    async function check(data, signal) {
      await recheck();
      const format = path.startsWith('/ipfs/Qm') ? 'v0' : path.startsWith('/ipfs/bafkr') ? 'raw' : 'dag';
      const entry = filePath.value || 'index.html';
      const result = await work({ ...data, path, digest: cidPayload(path), entry, format }, signal);
      return async () => {
        await recheck();
        if (signal.aborted) return;
        status.textContent = 'Verified at check time · ' + result.blocks + ' blocks · ' + result.files
          + ' files · entry ' + result.size + ' bytes. Text preview only (first 4 KiB).';
        preview.textContent = result.preview;
      };
    }
    picker(target, 'UnixFS CARv1 archive (up to 4 MiB)', 4194304, (bytes, signal) => check({ bytes }, signal));
    for (const port of ports) target.append(actionButton('Verify via local gateway ' + port,
      () => run(signal => check({ port }, signal)), 'button-secondary'));
    picker(target, 'Raw root only (up to 2 MiB)', 2097152, async (bytes, signal) => {
      await verifyBlock(path, bytes);
      return async () => {
        await recheck();
        if (!signal.aborted) status.textContent = 'Root hash matched. Full website unverified.';
      };
    });
  }
  if (mutable) {
    panel.append(signed);
    function accept(result, signal) {
      return async () => {
        await remember(entry.content, result);
        if (signal.aborted) return;
        target.replaceChildren();
        signed.textContent = 'Signature valid at check time · sequence ' + result.sequence + ' · ' + result.path
          + ' · expires ' + new Date(result.expires).toISOString() + '. Latest publication unknown.'
          + (result.firstSeen ? ' No previous history on this origin.' : '');
        status.textContent = 'Check the referenced content separately.';
        content(result);
      };
    }
    picker(panel, 'Signed IPNS v2 record (up to 10 KiB)', 10240, async (bytes, signal) => accept(await verifyIpns(entry.content, bytes), signal));
    if (ports.length) panel.append(actionButton('Compare both IPNS gateways', () => {
      signed.textContent = 'Awaiting two signed records.';
      target.replaceChildren();
      run(async signal => {
        const sources = await Promise.all(ports.map(port => work({ path: entry.content, port }, signal).catch(() => null)));
        return accept(await compareSources(entry.content, sources), signal);
      });
    }, 'button-secondary'));
  } else content({ path: entry.content });
  panel.append(target, cancel, status, preview);
  return panel;
}
