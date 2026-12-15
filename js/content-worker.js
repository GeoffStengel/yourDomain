// Separate worker can be terminated even during verification of a hostile file.
import { archive } from './unixfs.js';
self.onmessage = async ({ data }) => {
  try {
    let bytes = data.bytes;
    if (!bytes) {
      const response = await fetch('/content', {
        method: 'POST', mode: 'same-origin', credentials: 'omit', redirect: 'error', cache: 'no-store',
        headers: { 'Content-Type': 'application/json', 'X-Local-Session': data.session },
        body: JSON.stringify({ path: data.path, port: data.port }), signal: AbortSignal.timeout(10000),
      });
      const limit = data.digest ? 4194304 : 10240;
      const size = Number(response.headers.get('Content-Length'));
      if (!response.ok || !(size > 0 && size <= limit)) throw Error();
      bytes = new Uint8Array(await response.arrayBuffer());
      if (size !== bytes.length) throw Error();
    }
    if (!data.digest) return self.postMessage(bytes);
    const { files, blocks, output } = await archive(bytes, data.digest, data.entry, data.format);
    self.postMessage({ files, blocks, size: output.length, preview: new TextDecoder().decode(output.subarray(0, 4096)) });
  } catch { self.postMessage(null); }
};
