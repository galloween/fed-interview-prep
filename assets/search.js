// Search over every section, plus page tags. Loaded by nav.js; the index is fetched on first use.
(function () {
  const root = new URL('../', document.querySelector('script[src*="search.js"]').src).href;
  const assets = root + 'assets/';
  const tagsOf = (key) => (window.PAGE_TAGS || {})[key] || [];
  const allTags = () => [...new Set(Object.values(window.PAGE_TAGS || {}).flat())].sort();
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  const dialog = mk('dialog', 'search-box');
  dialog.setAttribute('aria-label', 'Search the course');
  const input = mk('input');
  input.type = 'search';
  input.placeholder = 'Search, or #tag';
  input.setAttribute('aria-label', 'Search text');
  const close = mk('button', 'search-close', '✕');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close search');
  const tagBar = mk('div', 'tag-row');
  const status = mk('p', 'search-status');
  status.setAttribute('aria-live', 'polite');
  const results = mk('ol', 'search-results');
  const top = mk('div', 'search-top');
  top.append(input, close);
  dialog.append(top, tagBar, status, results);
  document.body.appendChild(dialog);

  let loading = null;
  const load = () => loading || (loading = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = assets + 'search-index.js' + (window.ASSET_V || '');
    s.onload = resolve;
    s.onerror = () => { loading = null; reject(new Error('index')); };
    document.body.appendChild(s);
  }));

  const tagButton = (tag) => {
    const b = mk('button', 'tag', tag);
    b.type = 'button';
    b.addEventListener('click', () => open('#' + tag));
    return b;
  };

  const snippet = (text, words) => {
    const p = mk('span', 'snip');
    const low = text.toLowerCase();
    const at = words.map((w) => low.indexOf(w)).filter((i) => i >= 0).sort((a, b) => a - b)[0] ?? 0;
    const from = Math.max(0, at - 50);
    let rest = (from ? '…' : '') + text.slice(from, from + 170) + (text.length > from + 170 ? '…' : '');
    while (rest) {
      const hit = words.map((w) => [rest.toLowerCase().indexOf(w), w]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0])[0];
      if (!hit) { p.append(rest); break; }
      p.append(rest.slice(0, hit[0]), mk('mark', '', rest.slice(hit[0], hit[0] + hit[1].length)));
      rest = rest.slice(hit[0] + hit[1].length);
    }
    return p;
  };

  const find = (query) => {
    const parts = query.toLowerCase().split(/\s+/).filter(Boolean);
    const tags = parts.filter((p) => p.startsWith('#')).map((p) => p.slice(1)).filter(Boolean);
    const words = parts.filter((p) => !p.startsWith('#'));
    let pool = window.SEARCH_INDEX.filter((e) => tags.every((t) => tagsOf(e.k).some((x) => x.startsWith(t))));
    // A tag on its own lists pages, not every section of them.
    if (!words.length) return { words, hits: tags.length ? pool.filter((e, i) => pool.findIndex((o) => o.u === e.u) === i).map((e) => ({ ...e, h: '', a: '' })) : [] };
    const scored = [];
    pool.forEach((e) => {
      const head = e.h.toLowerCase(), title = e.p.toLowerCase(), text = e.t.toLowerCase(), own = tagsOf(e.k).join(' ');
      let score = 0;
      for (const w of words) {
        const n = text.split(w).length - 1;
        const s = (head.includes(w) ? 20 : 0) + (title.includes(w) ? 4 : 0) + (own.includes(w) ? 4 : 0) + Math.min(n, 8);
        if (!s) return;
        score += s;
      }
      if (words.length > 1 && (head + ' ' + text).includes(words.join(' '))) score += 15;
      scored.push({ e, score });
    });
    return { words, hits: scored.sort((a, b) => b.score - a.score).map((s) => s.e) };
  };

  const render = () => {
    results.textContent = '';
    const q = input.value.trim();
    [...tagBar.children].forEach((b) => b.setAttribute('aria-pressed', String(q.split(/\s+/).includes('#' + b.textContent))));
    if (!window.SEARCH_INDEX || q.length < 2) { status.textContent = 'Type a word, or pick a tag.'; return; }
    const { words, hits } = find(q);
    const what = words.length ? 'section' : 'page';
    status.textContent = hits.length ? `${hits.length} ${what}${hits.length > 1 ? 's' : ''}${hits.length > 40 ? ', showing the first 40' : ''}` : 'No matches.';
    hits.slice(0, 40).forEach((e) => {
      const li = mk('li');
      const a = mk('a');
      a.href = new URL(e.u, root).href + (e.a ? '#' + e.a : '');
      a.append(mk('strong', '', e.h || e.p));
      if (e.h) a.append(mk('span', 'where', e.p));
      a.append(words.length ? snippet(e.t, words) : mk('span', 'snip', tagsOf(e.k).join(' · ')));
      // A link within the current page would otherwise leave the dialog covering it.
      a.addEventListener('click', () => dialog.close());
      li.append(a);
      results.append(li);
    });
  };

  function open(query) {
    if (query !== undefined) input.value = query;
    if (!tagBar.children.length) allTags().forEach((t) => tagBar.append(tagButton(t)));
    if (!dialog.open) dialog.showModal();
    input.focus();
    status.textContent = 'Loading…';
    load().then(render, () => { status.textContent = 'The search index could not be loaded.'; });
  }

  input.addEventListener('input', render);
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const links = [...results.querySelectorAll('a')];
    if (!links.length) return;
    const i = links.indexOf(document.activeElement);
    const next = e.key === 'ArrowDown' ? links[Math.min(i + 1, links.length - 1)] : i > 0 ? links[i - 1] : input;
    next.focus();
    e.preventDefault();
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') results.querySelector('a')?.click(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input, textarea, select, [contenteditable]')) return;
    e.preventDefault();
    open();
  });

  // A magnifier in the top-right corner (shared with the home and theme buttons), and this page's tags under its title.
  const drawer = document.querySelector('.nav-drawer');
  if (drawer) {
    const button = mk('button', 'search-corner');
    button.type = 'button';
    button.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
    button.dataset.hint = 'Search (or press /)';
    button.setAttribute('aria-label', 'Search');
    button.addEventListener('click', () => open(''));
    let corner = document.querySelector('.top-right');
    if (!corner) { corner = mk('div', 'top-right'); document.body.insertBefore(corner, document.querySelector('main')); }
    corner.prepend(button);
  }
  const key = location.pathname.split('/').pop().replace(/\.html$/, '');
  const h1 = document.querySelector('main h1');
  if (h1 && tagsOf(key).length) {
    const row = mk('div', 'tag-row page-tags');
    tagsOf(key).forEach((t) => row.append(tagButton(t)));
    h1.after(row);
  }
})();
