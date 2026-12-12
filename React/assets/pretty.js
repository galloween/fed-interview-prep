// Looks only: a pixel-art banner per page, a colour per course part, and code highlighting.
(function () {
  const root = document.documentElement;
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

  // A small highlighter for the course's TypeScript, JavaScript, HTML and CSS snippets.
  const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|(<\/?[A-Za-z][\w-]*|\/?>)|\b(const|let|var|function|return|if|else|for|of|in|while|do|switch|case|break|continue|new|class|extends|implements|interface|type|enum|import|export|from|default|async|await|try|catch|finally|throw|this|super|typeof|instanceof|keyof|readonly|public|private|protected|static|get|set|yield|true|false|null|undefined|void|never|unknown|string|number|boolean|as|satisfies)\b|\b(\d[\d_]*(?:\.\d+)?)\b|\b([A-Za-z_$][\w$]*)(?=\()/g;
  const KIND = ['', 'c', 's', 't', 'k', 'n', 'f'];
  const paint = (pre) => {
    if (pre.dataset.hl) return;
    pre.dataset.hl = '1';
    const walker = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const text = node.data, out = document.createDocumentFragment();
      let last = 0;
      for (const m of text.matchAll(TOKEN)) {
        const span = document.createElement('span');
        span.className = 'hl-' + KIND[m.findIndex((g, i) => i && g !== undefined)];
        span.textContent = m[0];
        out.append(text.slice(last, m.index), span);
        last = m.index + m[0].length;
      }
      if (!last) return;
      out.append(text.slice(last));
      node.replaceWith(out);
    });
  };
  main.querySelectorAll('pre').forEach(paint);
  // Tooltips and lazily filled boxes get the same treatment when they appear.
  new MutationObserver((records) => records.forEach((r) => r.addedNodes.forEach((n) => {
    if (n.nodeType !== 1) return;
    if (n.matches('pre')) paint(n);
    n.querySelectorAll('pre').forEach(paint);
  }))).observe(document.body, { childList: true, subtree: true });
})();
