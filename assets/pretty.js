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

  // Banner: a soft drawing picked from the page's tags, in the colours of its course part.
  const key = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  let seed = [...key].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
  const random = () => { seed = (Math.imul(seed, 1103515245) + 12345) | 0; return ((seed >>> 16) & 0x7fff) / 0x8000; };
  const pick = (n) => Math.floor(random() * n);
  // base, three washes, line tone, highlight, shape; the values live in style.css so both themes restyle live.
  const P = ['base', 'w1', 'w2', 'w3', 'line', 'hot', 'shape'].map((n) => `var(--art-${n})`);
  const circle = (x, y, r, fill, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${o}"/>`;
  const ring = (x, y, r, stroke, w, o = 0.8, dash = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${w}" opacity="${o}" stroke-dasharray="${dash}"/>`;
  const dot = (x, y, r, c) => circle(x, y, r * 2.1, c, 0.25) + circle(x, y, r, c) + circle(x - r * 0.3, y - r * 0.3, r * 0.34, P[6], 0.8);
  const line = (d, c, w = 2, o = 0.9, dash = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" stroke-dasharray="${dash}"/>`;
  const pill = (x, y, w, h, c, o = 0.55, r = 9) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" opacity="${o}"/>`;
  const cross = (x, y) => circle(x, y, 13, P[6]) + line(`M${x - 5} ${y - 5} l10 10 M${x + 5} ${y - 5} l-10 10`, P[5], 2.6);

  const ART = {
    loop: () => { const hot = pick(3); let s = ''; [18, 31, 44].forEach((r, i) => { s += ring(470, 56, r, i % 2 ? P[6] : P[4], i === 1 ? 5 : 2, i === 1 ? 0.85 : 0.65, i === 2 && hot ? '2 8' : ''); });
      for (let i = 0; i < 6; i++) s += pill(62 + i * 34, 43, 26, 26, i === hot ? P[5] : P[6], i === hot ? 0.95 : 0.85 - i * 0.09);
      return s + line('M270 56 H410', P[4], 2, 0.6, '1 9') + dot(340, 56, 5, P[5]) + dot(443, 72, 5, P[4]); },
    tree: () => { const N = [[320, 20], [200, 55], [440, 55], [140, 94], [260, 94], [380, 94], [500, 94]], E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
      const leaf = 3 + pick(4), mid = leaf < 5 ? 1 : 2, lit = [0, mid, leaf];
      return E.map(([a, b]) => { const hot = lit.includes(a) && lit.includes(b); return line(`M${N[a][0]} ${N[a][1]} C${N[a][0]} ${N[b][1] - 12} ${N[b][0]} ${N[a][1] + 12} ${N[b][0]} ${N[b][1]}`, hot ? P[5] : P[6], hot ? 5 : 4, hot ? 0.8 : 0.95); }).join('')
        + N.map(([x, y], i) => lit.includes(i) ? dot(x, y, 8, P[5]) : circle(x, y, 8, P[6]) + circle(x, y, 3.5, P[4], 0.8)).join(''); },
    bars: () => { const hot = 4 + pick(5); let s = ''; for (let i = 0; i < 9; i++) { const h = 20 + pick(62); s += pill(122 + i * 46, 100 - h, 22, h, i === hot ? P[4] : P[6], i === hot ? 0.85 : 0.78, 11); }
      return s + line('M133 44 Q178 -2 225 40', P[5], 2.5, 0.75, '2 8') + line('M271 30 Q340 -14 409 34', P[5], 2.5, 0.75, '2 8') + dot(225, 40, 3.5, P[5]) + dot(409, 34, 3.5, P[5]); },
    branch: () => { const x = 200 + pick(80); return line(`M60 56 H${x}`, P[6], 6) + circle(x, 56, 15, P[6]) + dot(x, 56, 6, P[4])
      + line(`M${x + 10} 52 C${x + 70} 52 ${x + 70} 26 ${x + 140} 26 H570`, P[5], 4, 0.85) + line(`M${x + 10} 60 C${x + 70} 60 ${x + 70} 88 ${x + 140} 88 H470`, P[4], 3, 0.6, '2 9')
      + dot(60, 56, 5, P[4]) + [x + 90, 450, 530].map((cx, i) => dot(cx, i ? 26 : 33, 5, P[5])).join('') + cross(486, 88); },
    services: () => { let s = line('M160 52 C200 52 210 31 250 31', P[6], 5) + line('M160 62 C200 62 210 83 250 83', P[6], 5) + line('M340 31 C390 31 400 52 450 52', P[6], 5) + line('M340 83 C390 83 400 62 450 62', P[4], 2, 0.7, '2 8');
      [[70, 42], [250, 16], [250, 68], [450, 42]].forEach(([x, y], i) => { s += pill(x, y, 90, 30, i === 3 ? P[4] : P[6], i === 3 ? 0.65 : 0.85, 12) + pill(x + 12, y + 12, 28 + pick(34), 6, i === 3 ? P[6] : P[4], i === 3 ? 0.9 : 0.45, 3); });
      return s + [[205, 41], [398, 40], [205, 73]].map(([x, y]) => dot(x, y, 4.5, P[5])).join(''); },
    scopes: () => { const x = 250 + pick(140); return ring(x, 56, 82, P[6], 3, 0.8) + ring(x + 8, 60, 56, P[6], 8, 0.9) + ring(x + 16, 64, 31, P[4], 3, 0.85) + dot(x + 16, 64, 9, P[5])
      + line(`M${x + 16} 64 C${x - 60} 20 ${x - 120} 30 ${x - 170} 56`, P[4], 2.5, 0.7, '2 8') + dot(x - 170, 56, 6, P[4]); },
    shapes: () => { let s = ''; const hot = pick(5); for (let i = 0; i < 5; i++) { const x = 110 + i * 92; s += pill(x, 34, 56, 44, i === hot ? P[5] : P[6], i === hot ? 0.9 : 0.82, i % 2 ? 22 : 10) + circle(x + 56, 56, 11, i === hot ? P[5] : P[6], 0.9); }
      return line('M60 56 H600', P[4], 2, 0.55, '2 9') + s; },
    // requests from the left stop short of the shield; the one that passed carries on to the right
    shield: () => { const x = 320; return ring(x, 56, 74, P[6], 2, 0.5) + [28, 84].map((y) => line(`M70 ${y} C150 ${y} 170 ${y < 56 ? 40 : 72} ${214 + pick(20)} ${y < 56 ? 42 : 70}`, P[4], 2.5, 0.7, '2 8') + dot(70, y, 5, P[4])).join('')
      + cross(248, 40) + cross(248, 72) + line('M70 56 H286', P[5], 3, 0.85) + dot(70, 56, 6, P[5]) + line('M354 56 H560', P[5], 3, 0.85) + dot(480 + pick(70), 56, 6, P[5])
      + `<path d="M${x} 18 L${x + 34} 30 V58 C${x + 34} 78 ${x + 18} 90 ${x} 97 C${x - 18} 90 ${x - 34} 78 ${x - 34} 58 V30 Z" fill="${P[6]}"/>` + line(`M${x - 13} 57 l10 10 l19 -22`, P[5], 5); },
    packets: () => { let s = ''; [30, 56, 82].forEach((y, i) => { s += line(`M70 ${y} H570`, P[6], i === 1 ? 6 : 3, 0.9); for (let j = 0; j < 3; j++) s += pill(120 + pick(380), y - 7, 22 + pick(16), 14, (i + j) % 3 ? P[4] : P[5], 0.75, 7); });
      return s + dot(70, 56, 8, P[4]) + dot(570, 56, 8, P[5]); },
    waves: () => { let s = ''; const lift = pick(14) - 7; for (let i = 0; i < 7; i++) s += line(`M-10 ${30 + i * 11} C120 ${-6 + i * 13 + lift} 200 ${96 - i * 4} 330 ${50 + i * 5} S540 ${10 + i * 15 - lift} 650 ${44 + i * 7}`, i === 3 ? P[5] : i % 2 ? P[6] : P[4], i === 3 ? 3 : i % 2 ? 5 : 1.6, i === 3 ? 0.85 : i % 2 ? 0.9 : 0.45);
      return s + dot(330, 65, 6, P[5]); },
  };
  const MOTIFS = [['event-loop', 'loop'], ['security', 'shield'], ['typescript', 'shapes'], ['closures', 'scopes'], ['scope', 'scopes'], ['this', 'scopes'], ['prototypes', 'scopes'], ['objects', 'scopes'],
    ['system-design', 'services'], ['architecture', 'services'], ['backend', 'services'], ['patterns', 'services'], ['algorithms', 'bars'], ['data-structures', 'bars'], ['promises', 'branch'], ['async', 'branch'], ['errors', 'branch'], ['testing', 'branch'],
    ['networking', 'packets'], ['caching', 'packets'], ['graphql', 'packets'], ['storage', 'packets'], ['dom', 'tree'], ['events', 'tree'], ['rendering', 'tree'], ['react', 'tree']];
  const draw = () => {
    const tags = (window.PAGE_TAGS || {})[key] || [];
    const found = tags.map((t) => MOTIFS.find(([tag]) => tag === t)).find(Boolean);
    const wash = (id, c) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
    const box = document.createElement('div');
    box.innerHTML = `<svg class="soft-banner" viewBox="0 0 640 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${wash('sb-a', P[1])}${wash('sb-b', P[2])}${wash('sb-c', P[3])}</defs>`
      + `<rect x="-200" width="1040" height="112" fill="${P[0]}"/><ellipse cx="${60 + pick(80)}" cy="10" rx="220" ry="120" fill="url(#sb-a)"/><ellipse cx="${330 + pick(130)}" cy="118" rx="230" ry="110" fill="url(#sb-b)"/><ellipse cx="${560 + pick(70)}" cy="6" rx="190" ry="110" fill="url(#sb-c)"/>`
      + `${ART[found ? found[1] : 'waves']()}</svg>`;
    box.querySelectorAll('svg *').forEach((el) => ['fill', 'stroke', 'stop-color'].forEach((name) => {
      const value = el.getAttribute(name);
      if (value && value.startsWith('var(')) { el.style.setProperty(name, value); el.removeAttribute(name); }
    }));
    main.prepend(box.firstChild);
  };
  if (window.PAGE_TAGS) draw();
  else {
    const tagsScript = document.createElement('script');
    tagsScript.src = new URL('tags.js', here).href + (window.ASSET_V || '');
    tagsScript.onload = tagsScript.onerror = draw;
    document.body.appendChild(tagsScript);
  }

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
    document.body.appendChild(box);
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', corner);
  else corner();

  // Lesson entries start with a number: mark them so a wrapped title lines up after it.
  document.querySelectorAll('.nav-drawer li > a').forEach((a) => { if (/^\d+ · /.test(a.textContent)) a.classList.add('num'); });

  // The idle-time joke lives in its own file.
  const idle = document.createElement('script');
  idle.src = new URL('idle.js', here).href + (window.ASSET_V || '');
  document.body.appendChild(idle);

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
