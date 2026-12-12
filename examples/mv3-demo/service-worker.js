// Extension service worker. Chrome stops it when idle and starts it again for the
// next event, so: register every listener synchronously at the top level, and keep
// state in chrome.storage rather than in variables.

// Reading order for a first visit: content-main.js (notices a page fetch), then
// content-isolated.js (checks and forwards it), then this file (stores it), then
// popup.js (shows it). Lesson E1 explains this file; E3 explains the messaging.
const MAX_ENTRIES = 20;

// This queue is only an in-memory lock. It may be lost when the worker stops,
// which is fine: the data itself lives in storage.
let queue = Promise.resolve();

/** Serialises read-modify-write cycles so concurrent messages do not overwrite each other. */
function updateStats(change) {
  const run = queue.then(async () => {
    const { stats = { frames: [], fetches: [], total: 0 } } = await chrome.storage.session.get('stats');
    change(stats);
    await chrome.storage.session.set({ stats });
    await chrome.action.setBadgeText({ text: stats.total ? String(stats.total) : '' });
    return stats;
  });
  queue = run.catch(() => {}); // one failure must not block later updates
  return run;
}

chrome.runtime.onInstalled.addListener(({ reason }) => {
  console.log('[mv3-demo] onInstalled:', reason);
  // storage.local survives browser restarts; storage.session does not.
  chrome.storage.local.set({ installedAt: Date.now(), lastReason: reason });
});

chrome.runtime.onStartup.addListener(() => console.log('[mv3-demo] onStartup'));

console.log('[mv3-demo] service worker script evaluated');

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (sender.id !== chrome.runtime.id) return false;

  // sender is filled in by the browser; message is whatever the caller wrote.
  const from = { tabId: sender.tab?.id, frameId: sender.frameId };
  let work;

  switch (message?.type) {
    case 'frame-ready':
      work = updateStats((stats) => {
        stats.frames.unshift({ ...from, href: String(message.href), isTop: message.isTop === true });
        stats.frames.length = Math.min(stats.frames.length, MAX_ENTRIES);
      });
      break;
    case 'fetch-observed': {
      const { url, method, status, ms } = message;
      work = updateStats((stats) => {
        stats.total += 1;
        stats.fetches.unshift({ ...from, url, method, status, ms });
        stats.fetches.length = Math.min(stats.fetches.length, MAX_ENTRIES);
      });
      break;
    }
    case 'clear':
      work = updateStats((stats) => Object.assign(stats, { frames: [], fetches: [], total: 0 }));
      break;
    default:
      return false;
  }

  work.then(
    () => sendResponse({ ok: true }),
    (error) => sendResponse({ ok: false, error: error.message }),
  );
  return true; // keep the channel open for the asynchronous sendResponse
});
