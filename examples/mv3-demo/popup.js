// The popup is a normal extension page that is destroyed every time it closes, so
// it renders from storage and listens for changes while it is open.

// The popup never looks at the web page. It only reads what the service worker
// saved in chrome.storage.session.
function list(id, rows) {
  const items = rows.map((text) => {
    const item = document.createElement('li');
    item.textContent = text; // never innerHTML: these strings come from web pages
    return item;
  });
  document.getElementById(id).replaceChildren(...items);
}

function render(stats = { frames: [], fetches: [], total: 0 }) {
  document.getElementById('total').textContent = String(stats.total);
  list('fetches', stats.fetches.map((f) => `frame ${f.frameId}: ${f.method} ${f.url} -> ${f.status || 'failed'} (${f.ms} ms)`));
  list('frames', stats.frames.map((f) => `frame ${f.frameId}${f.isTop ? ' (top)' : ''}: ${f.href}`));
}

chrome.storage.session.get('stats').then(({ stats }) => render(stats));

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'session' && changes.stats) render(changes.stats.newValue);
});

document.getElementById('clear').addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'clear' });
});
