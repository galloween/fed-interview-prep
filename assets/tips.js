// Tooltips for non-trivial terms. Loaded on every page by nav.js, after assets/glossary/*.js.
// Data: window.GLOSSARY.push({ term, aka:[...], def, href, pages:[...] })
//   term  : canonical name (also matched in text)
//   aka   : other spellings to match
//   def   : one or two plain-English sentences (text only)
//   href  : optional lesson section, relative to the workspace root (lessons/0001-….html#id)
//   code  : optional tiny example (a few lines), shown in the tooltip
//   pages : optional list of file-name prefixes (e.g. ["0001","0054"]) that limit auto-marking
// The first occurrence of each term in every section (h2) is marked automatically, so a reader who
// jumps into the middle of a page still gets the hint.
// Authors can also mark any spot by hand: <span data-tip="term">words</span>.
(function () {
  const root = new URL('../', document.querySelector('script[src*="tips.js"]').src).href;
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const file = location.pathname.split('/').pop();
  // A name may have several definitions; the first whose `pages` fits this page wins.
  const all = new Map();
  (window.GLOSSARY || []).forEach((g) => {
    [g.term, ...(g.aka || [])].forEach((n) => {
      const k = n.toLowerCase();
      all.set(k, [...(all.get(k) || []), g]);
    });
  });
  const fits = (g) => !g.pages || g.pages.some((p) => file.startsWith(p));
  const byName = new Map();
  // A definition written for this page beats a general one, whichever file was loaded first.
  all.forEach((list, k) => { const g = list.find((x) => x.pages && fits(x)) || list.find(fits); if (g) byName.set(k, g); });
  const anyDef = (k) => byName.get(k) || (all.get(k) || [])[0];
  const main = document.querySelector('main');
  if (!main) return;

  let pop = null, owner = null, timer = null;
  // One popup at a time. It holds links, so it is a small non-modal dialog, not a tooltip.
  const hide = () => {
    clearTimeout(timer);
    if (pop) pop.remove();
    if (owner) {
      owner.setAttribute('aria-expanded', 'false');
      owner.removeAttribute('aria-describedby');
      owner.removeAttribute('aria-controls');
    }
    pop = owner = null;
  };
  const show = (el, g) => {
    clearTimeout(timer);
    if (owner === el) return;
    hide();
    pop = document.createElement('div');
    pop.className = 'tip-pop';
    pop.id = 'tip-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', g.term);
    pop.tabIndex = -1;
    const b = document.createElement('strong'); b.textContent = g.term;
    const p = document.createElement('p'); p.textContent = g.def;
    const links = document.createElement('p');
    const add = (t, h) => { const a = document.createElement('a'); a.textContent = t; a.href = root + h; links.append(a, ' '); };
    if (g.href) add('Read more', g.href);
    add('Glossary', 'reference/glossary.html#g-' + slug(g.term));
    pop.append(b, p);
    if (g.code) {
      const pre = document.createElement('pre');
      pre.textContent = g.code;
      pop.classList.add('has-code');
      pop.append(pre);
    }
    pop.append(links);
    pop.addEventListener('mouseenter', () => clearTimeout(timer));
    pop.addEventListener('mouseleave', later);
    pop.addEventListener('focusin', () => clearTimeout(timer));
    pop.addEventListener('focusout', (e) => { if (!pop || (!pop.contains(e.relatedTarget) && e.relatedTarget !== owner)) later(); });
    // Tab leaves the popup as if it sat right after its term: back to the term, or on to whatever follows it.
    pop.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !owner) return;
      const inside = [...pop.querySelectorAll('a')];
      if (e.shiftKey && (document.activeElement === inside[0] || document.activeElement === pop)) { e.preventDefault(); owner.focus(); }
      else if (!e.shiftKey && document.activeElement === inside[inside.length - 1]) { owner.focus(); hide(); }
    });
    document.body.appendChild(pop);
    const r = el.getBoundingClientRect();
    const w = Math.min(g.code ? 460 : 320, document.documentElement.clientWidth - 16);
    pop.style.width = w + 'px';
    pop.style.left = Math.max(8, Math.min(r.left, document.documentElement.clientWidth - w - 8)) + window.scrollX + 'px';
    const below = r.bottom + pop.offsetHeight + 8 < window.innerHeight || r.top < pop.offsetHeight + 8;
    pop.style.top = (below ? r.bottom + 6 : r.top - pop.offsetHeight - 6) + window.scrollY + 'px';
    el.setAttribute('aria-expanded', 'true');
    el.setAttribute('aria-controls', 'tip-pop');
    el.setAttribute('aria-describedby', 'tip-pop');
    owner = el;
  };
  const later = () => { clearTimeout(timer); timer = setTimeout(() => { if (!pop || !pop.contains(document.activeElement)) hide(); }, 250); };
  // Enter or Space steps into the popup, where its links are.
  const enter = (el, g) => { show(el, g); pop.focus({ preventScroll: true }); };
  const wire = (el, g) => {
    el.classList.add('tip');
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-expanded', 'false');
    el.addEventListener('mouseenter', () => { if (!(pop && pop.contains(document.activeElement))) show(el, g); });
    el.addEventListener('mouseleave', later);
    el.addEventListener('focus', () => show(el, g));
    el.addEventListener('blur', later);
    // A click with no pointer behind it comes from a keyboard or screen reader.
    el.addEventListener('click', (e) => (e.detail ? show(el, g) : enter(el, g)));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(el, g); } });
  };
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !pop) return;
    if (pop.contains(document.activeElement)) owner.focus({ preventScroll: true });
    hide();
  });
  document.addEventListener('click', (e) => { if (pop && !pop.contains(e.target) && !owner.contains(e.target)) hide(); });

  // Which terms are already marked, per section.
  const heads = [...main.querySelectorAll('h2')];
  const marked = heads.map(() => new Set()).concat([new Set()]);
  const doneIn = (node) => marked[heads.filter((h) => h.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING).length];
  main.querySelectorAll('[data-tip]').forEach((el) => {
    const g = anyDef(el.dataset.tip.toLowerCase());
    if (g) { wire(el, g); doneIn(el).add(g); }
  });
  // Vocabulary titles show the term in code right there, not only on hover.
  const lookup = (title) => {
    const whole = title.trim().toLowerCase();
    const parts = [whole, ...whole.split(/\/|,| and | vs |\(|\)/).map((p) => p.trim()).filter(Boolean)];
    return parts.map((p) => byName.get(p)).find((g) => g && g.code);
  };
  main.querySelectorAll('dl.vocab:not(#terms) dt').forEach((dt) => {
    const dd = dt.nextElementSibling;
    if (!dd || dd.tagName !== 'DD' || dd.querySelector('details.example, pre')) return;
    const label = dt.cloneNode(true);
    label.querySelectorAll('.d').forEach((x) => x.remove());
    const g = lookup(label.textContent);
    if (!g) return;
    const box = document.createElement('details');
    box.className = 'ask example';
    const summary = document.createElement('summary');
    summary.textContent = g.term + ' in code';
    const pre = document.createElement('pre');
    pre.textContent = g.code;
    box.append(summary, pre);
    dd.appendChild(box);
  });

  if (file.startsWith('glossary')) return;

  // Everyday words a working developer knows are not underlined: the hint would only distract. Their definitions stay
  // in the glossary and under vocabulary titles, and a hand-placed data-tip still works.
  const COMMON = new Set(['component', 'state', 'call', 'value', 'function', 'type', 'object', 'server', 'key', 'request', 'event', 'browser', 'dom', 'api', 'array', 'array element', 'element', 'node', 'tree node', 'tree', 'listener', 'reference', 'client', 'timer', 'copy', 'wrapper', 'class', 'css class', 'node.js', 'build', 'module', 'handler', 'string', 'callback', 'library', 'html', 'javascript', 'typescript', 'css', 'layout', 'method', 'response', 'instance', 'property', 'record', 'stack', 'queue', 'variable', 'url', 'global', 'runtime', 'argument', 'exception', 'declaration', 'compiler', 'http', 'database', 'json', 'statement', 'assignment', 'parameter', 'import', 'interface', 'inheritance', 'package', 'operator', 'null', 'literal', 'iterate', 'graph', 'attribute', 'constructor', 'header', 'session', 'cookie', 'thread', 'bundle', 'parse', 'framework', 'template', 'query', 'front end', 'backend', 'asynchronous', 'synchronous', 'promise', 'await', 'validate', 'retry', 'pending', 'spread syntax', 'host', 'caller', 'consumer', 'dependency', 'test mock', 'mock', 'account', 'balance', 'quote', 'engine', 'task', 'cache']);
  const common = (name) => COMMON.has(name) || COMMON.has(byName.get(name).term.toLowerCase());
  const names = [...byName.keys()].filter((name) => !common(name)).sort((a, b) => b.length - a.length);
  if (!names.length) return;
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('(?<![\\w-])(' + names.map(esc).join('|') + ')(?![\\w-])', 'i');
  const SKIP = 'a,code,pre,h1,h2,h3,h4,button,svg,summary,label,textarea,dt,th,.tip,.kicker,.q,.predict,.sim,.mq,nav,figure';
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const done = doneIn(node);
    let rest = node;
    let from = 0;
    while (rest) {
      const m = re.exec(rest.data.slice(from));
      if (!m) break;
      const at = from + m.index;
      const g = byName.get(m[1].toLowerCase());
      if (done.has(g)) { from = at + m[1].length; continue; }
      const word = rest.splitText(at);
      rest = word.splitText(m[1].length);
      const span = document.createElement('span');
      word.replaceWith(span);
      span.appendChild(word);
      wire(span, g);
      done.add(g);
      from = 0;
    }
  });
})();
