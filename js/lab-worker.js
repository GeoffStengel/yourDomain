// Fixed same-origin lab endpoint. Never accept a URL or raw JSON-RPC from the page.
self.onmessage = async ({ data: { session, request } }) => {
  try {
    if (location.hostname !== '127.0.0.1' || location.protocol !== 'http:') throw new Error();
    const response = await fetch('/action', {
      method: 'POST', mode: 'same-origin', credentials: 'omit', redirect: 'error', cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'X-Local-Session': session },
      body: JSON.stringify(request), signal: AbortSignal.timeout(10000),
    });
    if (response.status === 403) {
      self.postMessage({ error: 'This lab session is no longer valid. Reload the URL printed by lab_site.py.' });
      return;
    }
    if (!response.ok) throw new Error();
    self.postMessage(await response.json());
  } catch {
    self.postMessage(null);
  }
};
