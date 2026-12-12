// ISOLATED world (the default): same DOM as the page, separate JavaScript globals,
// and access to a subset of chrome.* APIs. It is the bridge between the MAIN-world
// script and the service worker.
// A "content script" is a file of the extension that the browser runs inside a web page.
// manifest.json decides where (matches), when (run_at) and in which frames (all_frames).
(() => {
  const CHANNEL = 'mv3-demo';

  function send(message) {
    // After the extension is reloaded or updated, this old copy stays in the page
    // but has lost its connection: chrome.runtime.id becomes undefined.
    if (!chrome.runtime?.id) return;
    chrome.runtime.sendMessage(message).catch((error) => {
      console.debug('[mv3-demo] message not delivered:', error.message);
    });
  }

  // Anything on the page can post a message with the same shape, so this data is
  // untrusted: check the sender window, the origin, the types and the sizes, then
  // copy only the expected fields.
  window.addEventListener('message', (event) => {
    if (event.source !== window || event.origin !== window.origin) return;
    const data = event.data;
    if (data?.channel !== CHANNEL || data.type !== 'fetch') return;
    const { url, method, status, ms } = data;
    if (typeof url !== 'string' || url.length > 200) return;
    if (typeof method !== 'string' || method.length > 10) return;
    if (!Number.isInteger(status) || !Number.isFinite(ms)) return;
    send({ type: 'fetch-observed', url, method, status, ms });
  });

  // With all_frames, this file runs once in every matching frame.
  send({ type: 'frame-ready', href: location.href.slice(0, 200), isTop: window === window.top });
})();
