// MAIN world: shares JavaScript globals with the page, so replacing window.fetch
// here affects the page's own calls. There are no chrome.* extension APIs here,
// and the page can see, change or imitate everything this script does.
// Path of one observation: page calls fetch -> this wrapper -> window.postMessage
// -> content-isolated.js -> chrome.runtime.sendMessage -> service-worker.js.
(() => {
  const CHANNEL = 'mv3-demo';
  const originalFetch = window.fetch; // captured at document_start, before page scripts

  // window.origin is "null" (a string) in opaque-origin frames, e.g. a sandboxed
  // iframe. "null" is not a valid targetOrigin, so only that case falls back to "*".
  // The payload holds nothing secret.
  const targetOrigin = window.origin === 'null' ? '*' : window.origin;

  function report(payload) {
    window.postMessage({ channel: CHANNEL, type: 'fetch', ...payload }, targetOrigin);
  }

  function describe(input, init) {
    const isRequest = input instanceof Request;
    const url = new URL(isRequest ? input.url : String(input), document.baseURI);
    return {
      // Drop the query string and fragment: they often carry tokens.
      url: (url.origin === 'null' ? url.protocol : url.origin + url.pathname).slice(0, 200),
      method: String(init?.method ?? (isRequest ? input.method : 'GET')).toUpperCase(),
    };
  }

  window.fetch = function fetch(...args) {
    let info;
    try {
      info = describe(args[0], args[1]);
    } catch {
      // Unparseable input: let the real fetch reject exactly as it normally would.
      return Reflect.apply(originalFetch, this, args);
    }
    const started = performance.now();
    const elapsed = () => Math.round(performance.now() - started);

    return Reflect.apply(originalFetch, this, args).then(
      (response) => {
        report({ ...info, status: response.status, ms: elapsed() });
        return response; // the body is left unread for the page
      },
      (error) => {
        report({ ...info, status: 0, ms: elapsed() });
        throw error; // the page must still see the rejection
      },
    );
  };
})();
