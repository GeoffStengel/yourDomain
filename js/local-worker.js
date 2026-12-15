// The local server gives this worker its own same-origin-only connection policy.
// No RPC method, URL, contract address, calldata or account comes from the page.
self.onmessage = async ({ data: { session, index, label } }) => {
  try {
    if (location.hostname !== '127.0.0.1' || location.protocol !== 'http:') throw new Error();
    const response = await fetch('/read', {
      method: 'POST', mode: 'same-origin', credentials: 'omit', redirect: 'error', cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'X-Local-Session': session },
      body: JSON.stringify({ index, label }), signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) throw new Error();
    self.postMessage(await response.json());
  } catch {
    self.postMessage(null);
  }
};
