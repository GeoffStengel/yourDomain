// Conservative CARv1 + UnixFS subset. Only content reachable from the exact registry root is accepted.
const max = 4194304;
const hex = bytes => Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
function check(ok) {
  if (!ok) throw Error('Incomplete, invalid or unsupported UnixFS archive.');
}

function cursor(bytes) {
  let offset = 0;
  function take(n) {
    check(n >= 0 && offset + n <= bytes.length);
    offset += n;
    return bytes.subarray(offset - n, offset);
  }
  function integer() {
    let n = 0;
    for (let i = 0; i < 5; i++) {
      const b = take(1)[0];
      n += (b & 127) * 128 ** i;
      if (b < 128) {
        check(!i || b !== 0);
        return n;
      }
    }
    check(false);
  }
  function cid() {
    const start = offset, first = integer();
    const codec = first === 1 ? integer() : 112;
    check((codec === 112 || codec === 85) && (first === 1 ? integer() : first) === 18 && integer() === 32);
    const digest = take(32);
    return { key: hex(bytes.subarray(start, offset)), codec, digest };
  }
  return { take, integer, cid, frame: () => take(integer()), left: () => bytes.length - offset };
}

// Whitelist wire tags, reject duplicate singleton fields and cap allocations before decoding links.
function fields(bytes, allowed, repeat) {
  const c = cursor(bytes), result = {};
  while (c.left()) {
    const tag = c.integer();
    check(allowed.includes(tag));
    const value = tag === 21 ? c.take(4) : tag % 8 === 2 ? c.frame() : c.integer();
    if (tag === repeat) {
      const list = result[tag] ??= [];
      check(list.length < 128);
      list.push(value);
    } else {
      check(result[tag] === undefined);
      result[tag] = value;
    }
  }
  return result;
}

export async function archive(bytes, rootDigest, path = 'index.html', format = 'dag') {
  check(bytes instanceof Uint8Array && bytes.length <= max && rootDigest instanceof Uint8Array && rootDigest.length === 32);
  check(typeof path === 'string' && path.length <= 512 && ['dag','v0','raw'].includes(format));
  const entry = path.endsWith('/') ? path + 'index.html' : path;
  check(entry.split('/').every(p => /^[a-zA-Z0-9_.-]{1,128}$/.test(p) && p !== '.' && p !== '..'));
  const root = (format === 'v0' ? '1220' : format === 'raw' ? '01551220' : '01701220') + hex(rootDigest);
  const c = cursor(bytes);
  const header = c.frame();
  const legacy = format === 'v0';
  check(header.length === (legacy ? 56 : 58) && hex(header) ===
    'a265726f6f747381d82a58' + (legacy ? '23' : '25') + '00' + root + '6776657273696f6e01');
  const blocks = new Map();
  while (c.left()) {
    check(blocks.size < 256);
    const frame = cursor(c.frame());
    const { key, codec, digest } = frame.cid();
    check(!blocks.has(key) && frame.left() <= 2097152);
    const body = frame.take(frame.left());
    check(hex(new Uint8Array(await crypto.subtle.digest('SHA-256', body))) === hex(digest));
    blocks.set(key, { body, codec });
  }
  const visited = new Set(), files = new Map();
  let visits = 0, expanded = 0;
  function walk(key, name, depth, chunk = false) {
    const block = blocks.get(key);
    check(block && depth <= 16 && ++visits <= 512 && (expanded += block.body.length) <= max);
    visited.add(key);
    const { body, codec } = block;
    let size = body.length, chunks = [body], tree = size;
    if (codec === 112) {
      const node = fields(body, [10, 18], 18);
      check(node[10]);
      const data = fields(node[10], [8, 18, 24, 32, 56, 66], 32);
      // Parse optional UnixFS metadata, never apply it to the host.
      if (data[56] !== undefined) check(data[56] <= 0xffffffff);
      if (data[66]) {
        const time = fields(data[66], [8, 21]);
        check(time[8] !== undefined);
        if (time[21]) check(new DataView(time[21].buffer, time[21].byteOffset, 4).getUint32(0,true) < 1e9);
      }
      const links = node[18] || [], sizes = data[32] || [];
      const dir = data[8] === 1;
      check(dir ? !chunk && !data[18] && data[24] === undefined && !sizes.length
        : (data[8] === 2 || (data[8] === 0 && !links.length)) && sizes.length === links.length);
      chunks = data[18] ? [data[18]] : [];
      size = data[18]?.length || 0;
      let previous = '';
      for (const [i, encoded] of links.entries()) {
        const link = fields(encoded, [10, 18, 24]);
        check(link[10] && (link[18]?.length || 0) <= 128);
        const id = cursor(link[10]), childKey = id.cid().key;
        check(!id.left());
        const part = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(link[18]);
        check(dir ? /^[a-zA-Z0-9_.-]+$/.test(part) && part !== '.' && part !== '..' && part > previous : !part);
        previous = part;
        const child = walk(childKey, dir ? (name ? name + '/' : '') + part : name, depth + 1, !dir);
        check(link[24] === undefined || link[24] === child.tree);
        tree += child.tree;
        if (!dir) {
          check(child.size === sizes[i]);
          chunks.push(...child.chunks);
          size += child.size;
        }
      }
      if (dir) return { tree };
      check(size === (data[24] ?? 0));
    }
    if (!chunk) files.set(name, chunks);
    return { size, tree, chunks };
  }
  walk(root, '', 0);
  check(visited.size === blocks.size);
  const selected = files.get(entry) || (entry === 'index.html' && files.get(''));
  check(selected);
  const output = new Uint8Array(selected.reduce((n, b) => n + b.length, 0));
  let offset = 0;
  for (const part of selected) { output.set(part, offset); offset += part.length; }
  return { blocks: blocks.size, files: files.size, output };
}
