// Looks only: a pixel-art banner per page, a colour per course part, and code highlighting.
(function () {
  const root = document.documentElement;
  const here = document.currentScript.src;
  const main = document.querySelector('main');
  if (!main) return;

  // Colour of the course part, read from the breadcrumbs.
  const crumbs = (main.querySelector('.crumbs') || {}).textContent || '';
  const part = /Part (\d)/.exec(crumbs);
  root.dataset.part = part ? part[1] : /React/.test(crumbs) ? 'react' : /extensions/i.test(crumbs) ? 'ext' : 'ref';

  // Banner: the same page always draws the same picture.
  const key = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  let seed = [...key].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
  const random = () => { seed = (Math.imul(seed, 1103515245) + 12345) | 0; return ((seed >>> 16) & 0x7fff) / 0x8000; };
  const GLYPHS = [ // 5 x 7 pixel characters taken from code
    ['.##..', '.#...', '.#...', '#....', '.#...', '.#...', '.##..'], // {
    ['..##.', '...#.', '...#.', '....#', '...#.', '...#.', '..##.'], // }
    ['...#.', '..#..', '.#...', '#....', '.#...', '..#..', '...#.'], // <
    ['.#...', '..#..', '...#.', '....#', '...#.', '..#..', '.#...'], // >
    ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'], // /
    ['.....', '.....', '#####', '.....', '#####', '.....', '.....'], // =
    ['..#..', '.#...', '.#...', '.#...', '.#...', '.#...', '..#..'], // (
    ['..#..', '...#.', '...#.', '...#.', '...#.', '...#.', '..#..'], // )
    ['.....', '..#..', '.....', '.....', '..#..', '..#..', '.#...'], // ;
  ];
  const W = 112, H = 13, NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'pixel-banner');
  const dot = (x, y, opacity, tone) => {
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', x + 0.06); r.setAttribute('y', y + 0.06); r.setAttribute('width', 0.88); r.setAttribute('height', 0.88);
    r.setAttribute('class', 'p' + tone); r.setAttribute('opacity', opacity.toFixed(2));
    svg.appendChild(r);
  };
  // Noise that thickens towards the right, then a row of glyphs, then a "text line" skyline.
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (random() < 0.03 + 0.2 * (x / W) ** 2) dot(x, y, 0.12 + random() * 0.3, random() < 0.8 ? 1 : 2);
  for (let x = 3; x < W - 8; x += 7 + Math.floor(random() * 6)) {
    const glyph = GLYPHS[Math.floor(random() * GLYPHS.length)], tone = random() < 0.7 ? 1 : 2, y0 = 1 + Math.floor(random() * 3);
    glyph.forEach((row, y) => [...row].forEach((c, dx) => c === '#' && dot(x + dx, y0 + y, 0.95, tone)));
  }
  for (let x = 2; x < W - 2;) {
    const len = 2 + Math.floor(random() * 7);
    for (let i = 0; i < len && x + i < W; i++) dot(x + i, H - 2, 0.55, x % 3 ? 1 : 2);
    x += len + 1;
  }
  main.prepend(svg);

  // Code highlighting with highlight.js (BSD-3, kept in assets/vendor so nothing comes from a CDN).
  const language = (text) => {
    if (/[─│┌┐└┘├┤►▼▲◄]/.test(text)) return null; // a text diagram, not code
    if (/^\s*(<|&lt;)/.test(text)) return 'xml';
    if (/^\s*(SELECT|BEGIN|UPDATE|INSERT|DELETE|WITH|CREATE TABLE)\b/.test(text)) return 'sql';
    if (/\b(public (static |final )?(class|void)|System\.out\.)/.test(text)) return 'java';
    if (/^\s*(query|mutation|subscription|fragment)\b[^=]*\{/.test(text)) return 'graphql';
    if (/^\s*[.#@:a-z][^{}()=;\n]*\{[^}]*:[^}]*;/i.test(text) && !/=>|\b(const|let|function|return|interface|type)\b/.test(text)) return 'css';
    return 'typescript';
  };
  const paint = (pre) => {
    if (!window.hljs || pre.dataset.hl) return;
    pre.dataset.hl = '1';
    const lang = language(pre.textContent);
    if (!lang || !window.hljs.getLanguage(lang)) return;
    // Text node by text node, so numbers and links already inside a snippet survive.
    const walker = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const box = document.createElement('template');
      box.innerHTML = window.hljs.highlight(node.data, { language: lang, ignoreIllegals: true }).value; // escaped by hljs
      node.replaceWith(box.content);
    });
  };
  const script = document.createElement('script');
  script.src = new URL('vendor/highlight.min.js', here).href + (window.ASSET_V || '');
  script.onload = () => {
    main.querySelectorAll('pre').forEach(paint);
    // Tooltips and lazily filled boxes get the same treatment when they appear.
    new MutationObserver((records) => records.forEach((r) => r.addedNodes.forEach((n) => {
      if (n.nodeType !== 1) return;
      if (n.matches('pre')) paint(n);
      n.querySelectorAll('pre').forEach(paint);
    }))).observe(document.body, { childList: true, subtree: true });
  };
  document.body.appendChild(script);

  // Our own tooltips instead of the browser's grey ones: any title="" becomes a hint.
  let hint = null;
  const hide = () => { if (hint) hint.remove(); hint = null; };
  const show = (el) => {
    hide();
    hint = document.createElement('div');
    hint.className = 'hint-pop';
    hint.setAttribute('role', 'tooltip');
    hint.textContent = el.dataset.hint;
    document.body.appendChild(hint);
    const r = el.getBoundingClientRect(), w = hint.offsetWidth, h = hint.offsetHeight;
    hint.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, root.clientWidth - w - 8)) + 'px';
    hint.style.top = (r.bottom + h + 12 < innerHeight ? r.bottom + 8 : r.top - h - 8) + 'px';
  };
  const adopt = (el) => {
    if (!el.title || el.tagName === 'IFRAME') return;
    el.dataset.hint = el.title;
    if (!el.hasAttribute('aria-label') && el.textContent.trim().length < 3) el.setAttribute('aria-label', el.title);
    el.removeAttribute('title');
  };
  const find = (e) => {
    const el = e.target.closest ? e.target.closest('[title], [data-hint]') : null;
    if (el) adopt(el);
    return el && el.dataset.hint ? el : null;
  };
  document.querySelectorAll('[title]').forEach(adopt);
  document.addEventListener('mouseover', (e) => { const el = find(e); if (el) show(el); });
  document.addEventListener('mouseout', (e) => { if (find(e)) hide(); });
  document.addEventListener('focusin', (e) => { const el = find(e); if (el) show(el); });
  document.addEventListener('focusout', hide);
  addEventListener('scroll', hide, { passive: true });
  document.addEventListener('click', hide);

  // "You are here": the current section and sub-section stay stacked under the page header.
  const bar = document.createElement('nav');
  bar.className = 'where-bar';
  bar.setAttribute('aria-label', 'Current section');
  const rows = ['major', 'minor'].map((cls) => {
    const a = document.createElement('a');
    a.className = cls;
    a.hidden = true;
    bar.appendChild(a);
    return a;
  });
  document.body.appendChild(bar);
  const titleOf = (h) => { const c = h.cloneNode(true); c.querySelectorAll('.tier').forEach((t) => t.remove()); return c.textContent.trim(); };
  const update = () => {
    const header = document.querySelector('.topbar');
    const line = (header ? header.getBoundingClientRect().bottom : 0) + 100;
    let major = null, minor = null;
    for (const h of main.querySelectorAll('h2, h3')) {
      if (h.getBoundingClientRect().top > line) break;
      if (h.tagName === 'H2') { major = h; minor = null; } else minor = h;
    }
    [major, minor].forEach((h, i) => {
      const a = rows[i];
      a.hidden = !h;
      if (!h) return;
      const text = titleOf(h);
      if (a.textContent !== text) a.textContent = text;
      if (h.id) a.href = '#' + h.id; else a.removeAttribute('href');
    });
    bar.classList.toggle('on', !!major);
  };
  // The address follows the reader, so it can be shared at any point. replaceState adds no history entries.
  const address = () => {
    const header = document.querySelector('.topbar');
    const line = (header ? header.getBoundingClientRect().bottom : 0) + 100;
    let current = null;
    for (const el of main.querySelectorAll('h2[id], h3[id], h4[id], figure[id], details[id], table[id], div[id]')) {
      if (el.closest('svg') || !el.getClientRects().length) continue;
      if (el.getBoundingClientRect().top <= line) current = el;
    }
    // Near the end of a page a followed link may never reach the top: keep it while it is on screen.
    const followed = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const atEnd = innerHeight + scrollY >= root.scrollHeight - 2;
    if (atEnd && followed && followed.getBoundingClientRect().top >= 0) return;
    const hash = current ? '#' + current.id : '';
    if (hash !== location.hash) history.replaceState(history.state, '', location.pathname + location.search + hash);
  };
  let pending = 0;
  addEventListener('scroll', () => { clearTimeout(pending); pending = setTimeout(address, 200); }, { passive: true });
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();
