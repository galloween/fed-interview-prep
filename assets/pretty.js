// Looks only: a soft drawing per page, a colour per course part, and code highlighting.
(function () {
  const root = document.documentElement;
  const here = document.currentScript.src;
  const main = document.querySelector('main');
  if (!main) return;

  // Colour of the course part, read from the breadcrumbs.
  const crumbs = (main.querySelector('.crumbs') || {}).textContent || '';
  const part = /Part (\d)/.exec(crumbs);
  root.dataset.part = part ? part[1] : /React/.test(crumbs) ? 'react' : /extensions/i.test(crumbs) ? 'ext' : 'ref';

  // The drawings live in their own file.
  const art = document.createElement('script');
  art.src = new URL('art.js', here).href + (window.ASSET_V || '');
  document.body.appendChild(art);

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
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  addEventListener('scroll', hide, { passive: true });
  document.addEventListener('click', hide);

  // A small "copy link" button beside every title that has its own #address.
  const ICON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';
  const copyText = (text) => {
    // Older way, for pages opened from disk or browsers without the clipboard API.
    const fallback = () => {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok ? Promise.resolve() : Promise.reject(new Error('copy failed'));
    };
    return navigator.clipboard ? navigator.clipboard.writeText(text).catch(fallback) : fallback();
  };
  main.querySelectorAll('h2[id], h3[id], h4[id]').forEach((h) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-link';
    button.innerHTML = ICON;
    button.dataset.hint = 'Copy link to this section';
    button.setAttribute('aria-label', button.dataset.hint);
    // The button sits inside the heading: name the heading explicitly, or its name would end in "Copy link…".
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    button.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const url = location.href.split('#')[0] + '#' + h.id;
      const say = (text) => {
        button.dataset.hint = text;
        show(button);
        setTimeout(() => { button.dataset.hint = 'Copy link to this section'; hide(); }, 1800);
      };
      copyText(url).then(() => say('Link copied'), () => say('Could not copy'));
    });
    h.appendChild(button);
  });

  // Whatever scrolls sideways or up and down must be reachable by keyboard; whatever does not is left alone.
  const SCROLLERS = 'pre, table, figure, figure > div, .wide-figure';
  const reach = (el) => {
    const style = getComputedStyle(el);
    const over = (/auto|scroll/.test(style.overflowX) && el.scrollWidth > el.clientWidth + 1) ||
      (/auto|scroll/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 1);
    if (over && !el.hasAttribute('tabindex')) {
      el.dataset.scrolls = '';
      el.tabIndex = 0;
      // A table keeps its own role; the others become a named group.
      if (el.tagName !== 'TABLE') el.setAttribute('role', 'group');
      el.setAttribute('aria-label', el.tagName === 'PRE' ? 'Code sample, scrollable' : el.tagName === 'TABLE' ? 'Table, scrollable' : 'Diagram, scrollable');
    } else if (!over && 'scrolls' in el.dataset) {
      delete el.dataset.scrolls;
      ['tabindex', 'role', 'aria-label'].forEach((name) => el.removeAttribute(name));
    }
  };
  // Observed sizes cover window resizing and folded boxes being opened; new nodes come from the interactive widgets.
  const sizes = new ResizeObserver((entries) => entries.forEach((e) => { const el = e.target.closest(SCROLLERS); if (el) reach(el); }));
  const watch = (el) => { reach(el); sizes.observe(el); if (el.firstElementChild) sizes.observe(el.firstElementChild); };
  main.querySelectorAll(SCROLLERS).forEach(watch);
  new MutationObserver((records) => records.forEach((r) => r.addedNodes.forEach((n) => {
    if (n.nodeType !== 1) return;
    if (n.matches(SCROLLERS)) watch(n);
    n.querySelectorAll(SCROLLERS).forEach(watch);
  }))).observe(main, { childList: true, subtree: true });

  // Emoji stay black and white: wrap each one, wherever it turns up (menu, examples, highlighted code).
  const EMOJI = /((?![©®™])\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?(?:‍\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?)*)/gu;
  const greyOut = (scope) => {
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    const found = [];
    for (let node = scope.nodeType === 3 ? scope : walker.nextNode(); node; node = walker.nextNode()) {
      const host = node.parentElement;
      EMOJI.lastIndex = 0;
      if (host && !host.closest('.emoji, svg, script, style, textarea, option') && EMOJI.test(node.data)) found.push(node);
    }
    found.forEach((node) => {
      // split() with a capturing group puts the emoji at the odd positions.
      node.replaceWith(...node.data.split(EMOJI).map((text, i) => {
        if (i % 2 === 0) return document.createTextNode(text);
        const span = document.createElement('span');
        span.className = 'emoji';
        span.textContent = text;
        return span;
      }));
    });
  };
  greyOut(document.body);
  new MutationObserver((changes) => changes.forEach((c) => c.addedNodes.forEach((n) => { if (n.isConnected && (n.nodeType === 1 || n.nodeType === 3)) greyOut(n); })))
    .observe(document.body, { childList: true, subtree: true });

  // Home button, sharing the top-right corner with the theme switch.
  const corner = () => {
    // search.js may have made the corner already.
    const box = document.querySelector('.top-right') || document.createElement('div');
    box.className = 'top-right';
    const home = document.createElement('a');
    home.className = 'home-top';
    // The React course sits one level deeper than this one.
    home.href = new URL(/\/React\/assets\//.test(here) ? '../../index.html' : '../index.html', here).href;
    home.dataset.hint = 'Home page';
    home.setAttribute('aria-label', 'Home page');
    home.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>';
    box.appendChild(home);
    const theme = document.querySelector('.theme-toggle');
    if (theme) box.appendChild(theme);
    document.body.insertBefore(box, main);
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', corner);
  else corner();

  // Lesson entries start with a number: mark them so a wrapped title lines up after it.
  document.querySelectorAll('.nav-drawer li > a').forEach((a) => { if (/^\d+ · /.test(a.textContent)) a.classList.add('num'); });

  // The idle-time joke lives in its own file.
  const idle = document.createElement('script');
  idle.src = new URL('idle.js', here).href + (window.ASSET_V || '');
  document.body.appendChild(idle);

  // Previous / Next stays out of the way at the top of a page: it slides in after some scrolling, or near the end.
  const pagerState = () => {
    const short = root.scrollHeight <= innerHeight + 800;
    const nearEnd = scrollY + innerHeight >= root.scrollHeight - 200;
    root.classList.toggle('pager-away', !short && !nearEnd && scrollY < 800);
  };
  addEventListener('scroll', pagerState, { passive: true });
  addEventListener('resize', pagerState);
  addEventListener('load', pagerState);
  pagerState();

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
  document.body.insertBefore(bar, main);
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
    // The titles line up with the left edge of the text column below, at any width and with the menu pinned or not.
    if (major) {
      const column = main.getBoundingClientRect(), style = getComputedStyle(main);
      const left = column.left + parseFloat(style.paddingLeft), width = column.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const inset = left - bar.getBoundingClientRect().left - parseFloat(getComputedStyle(bar).paddingLeft);
      rows.forEach((a) => { a.style.marginInline = `${Math.max(0, inset)}px 0`; a.style.maxWidth = `${width}px`; });
    }
    // Sit flush under the header, whatever its height at this width or zoom: 1px of overlap leaves no slit.
    if (header) bar.style.top = `${Math.max(0, Math.floor(header.getBoundingClientRect().bottom) - 1)}px`;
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
