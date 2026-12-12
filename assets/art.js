// A different drawing on every page (one large scene for the topic, two small companions of its own),
// and a small drawing between long sections. Colours are the --art-* variables, so both themes work.
(function () {
  const here = document.currentScript.src;
  const main = document.querySelector('main');
  if (!main) return;
const banner = (key, tags) => {
  let seed = [...key].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
  const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) | 0; return ((seed >>> 16) & 0x7fff) / 0x8000; };
  const pick = (n) => Math.floor(rnd() * n);
  const [base, w1, w2, w3, ln, hot, shp] = ['base', 'w1', 'w2', 'w3', 'line', 'hot', 'shape'].map((n) => `var(--art-${n})`);
  const c = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:${f}" opacity="${o}"/>`;
  const ring = (x, y, r, s, w = 2, d = '') => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:none;stroke:${s};stroke-width:${w};stroke-dasharray:${d}"/>`;
  const l = (d, s, w = 2.5, dash = '') => `<path d="${d}" style="fill:none;stroke:${s};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:${dash}"/>`;
  const p = (x, y, w, h, f, r = 6, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" style="fill:${f}" opacity="${o}"/>`;
  const dot = (x, y, r = 5) => c(x, y, r * 2, hot, 0.18) + c(x, y, r, hot) + c(x - r * 0.3, y - r * 0.3, r * 0.32, base);

  // Every scene draws inside a box about 140 wide and 92 tall, centred on 0,0.
  const S = {
    loop: () => ring(0, 0, 42, shp, 2, '3 8') + ring(0, 0, 30, shp, 9) + l(`M0 -30 A30 30 0 1 1 ${-28 + pick(12)} 12`, hot, 9) + dot(0, 0, 8) + dot(42 * Math.cos(pick(6)), 42 * Math.sin(pick(6)), 4),
    tree: () => { const lit = pick(4); let s = ''; const leaf = [-54, -20, 20, 54]; leaf.forEach((x, i) => { const m = i < 2 ? -36 : 36; const on = i === lit; s += l(`M0 -34 Q${m} -26 ${m} -2 M${m} -2 Q${x} 6 ${x} 32`, on ? hot : shp, on ? 4 : 3); }); leaf.forEach((x, i) => { s += i === lit ? dot(x, 32) : c(x, 32, 6, shp); }); return s + dot(0, -34, 6) + c(-36, -2, 6, shp) + c(36, -2, 6, shp); },
    bars: () => { const n = 5 + pick(3), h = pick(n); let s = ''; for (let i = 0; i < n; i++) { const v = 16 + pick(64); s += p(-n * 9 + i * 18 + 3, 40 - v, 12, v, i === h ? hot : shp, 6); } return s; },
    stack: () => { const n = 3 + pick(2); let s = ''; for (let i = 0; i < n; i++) s += p(-44 + i * 3, 24 - i * 19, 88 - i * 6, 15, i === n - 1 ? hot : shp, 7, i === n - 1 ? 1 : 0.55 + i * 0.15); return s + l('M56 30 V-24 l-6 8 m6 -8 l6 8', ln, 2.5); },
    queue: () => { let s = ''; const h = pick(4); for (let i = 0; i < 4; i++) s += p(-60 + i * 27, -11, 21, 21, i === h ? hot : shp, i % 2 ? 11 : 6); return s + l('M52 0 H68 l-6 -6 m6 6 l-6 6', ln, 2.5) + l('M-68 30 H68', ln, 1.5, '2 8'); },
    graph: () => { const N = [[-52, -18], [-10, -36], [38, -22], [52, 22], [4, 30], [-38, 24], [0, -2]]; const h = pick(6); let s = ''; N.forEach(([x, y], i) => { const [a, b] = N[(i + 1 + pick(3)) % N.length]; s += l(`M${x} ${y} L${a} ${b}`, shp, 2.5); }); N.forEach(([x, y], i) => { s += i === h || i === 6 ? dot(x, y) : c(x, y, 6, shp); }); return s; },
    grid: () => { let s = ''; const h = pick(15); for (let i = 0; i < 15; i++) s += p(-58 + (i % 5) * 24, -34 + Math.floor(i / 5) * 24, 18, 18, i === h ? hot : shp, 5, i === h ? 1 : 0.35 + rnd() * 0.6); return s; },
    venn: () => { const d = 20 + pick(10); return c(-d, 0, 32, shp, 0.55) + c(d, 0, 32, shp, 0.55) + ring(0, 0, 40, ln, 1.5, '2 7') + dot(0, 0, 7); },
    brackets: () => { let s = l('M-46 -30 L-64 0 L-46 30', hot, 5) + l('M46 -30 L64 0 L46 30', hot, 5); [-18, 0, 18].forEach((y, i) => { const w = 24 + pick(44); s += p(-34 + (i ? 10 : 0), y - 4, w, 8, i === 1 ? hot : shp, 4); }); return s; },
    clock: () => { const a = pick(12) / 12 * 6.283; let s = ring(0, 0, 38, shp, 6); for (let i = 0; i < 12; i++) s += c(28 * Math.cos(i / 12 * 6.283), 28 * Math.sin(i / 12 * 6.283), 2, ln); return s + l(`M0 0 L${22 * Math.cos(a)} ${22 * Math.sin(a)}`, hot, 4) + l('M0 0 V-18', ln, 4) + dot(0, 0, 4); },
    layers: () => { const h = pick(3); let s = ''; [-22, 2, 26].forEach((y, i) => { s += `<path d="M0 ${y - 16} L56 ${y} L0 ${y + 16} L-56 ${y} Z" style="fill:${i === h ? hot : shp}" opacity="${i === h ? 0.92 : 0.6}"/>`; }); return s; },
    flow: () => { const h = pick(2); return p(-64, -10, 30, 20, shp) + p(34, -36, 30, 20, h ? shp : hot) + p(34, 16, 30, 20, h ? hot : shp) + l('M-34 0 C0 0 0 -26 34 -26', h ? shp : hot, 3.5) + l('M-34 0 C0 0 0 26 34 26', h ? hot : shp, 3.5) + dot(-6, 0, 4); },
    shield: () => `<path d="M0 -42 L34 -30 V0 C34 22 18 34 0 42 C-18 34 -34 22 -34 0 V-30 Z" style="fill:${shp}"/>` + l('M-13 0 l9 10 l18 -22', hot, 6) + ring(0, 0, 50, shp, 1.5, '2 8'),
    orbit: () => { let s = ''; [18, 32, 46].forEach((r, i) => { const a = pick(20) / 3; s += ring(0, 0, r, shp, 1.5, i === 1 ? '3 6' : '') + (i === pick(3) ? dot(r * Math.cos(a), r * Math.sin(a) * 1) : c(r * Math.cos(a), r * Math.sin(a), 5, shp)); }); return s + dot(0, 0, 7); },
    wave: () => { let s = ''; const a = 14 + pick(18); [-18, 0, 18].forEach((y, i) => { s += l(`M-66 ${y} C-40 ${y - a} -22 ${y + a} 0 ${y} S40 ${y - a} 66 ${y}`, i === 1 ? hot : shp, i === 1 ? 4 : 2.5); }); return s + dot(-22 + pick(44), 0, 4); },
    funnel: () => { let s = ''; [58, 44, 30, 16].forEach((w, i) => { s += p(-w, -34 + i * 19, w * 2, 13, i === 3 ? hot : shp, 6, 0.55 + i * 0.15); }); return s + dot(0, 40, 4); },
    switches: () => { let s = ''; [-24, 0, 24].forEach((y) => { const on = rnd() > 0.45; s += p(-34, y - 9, 68, 18, on ? hot : shp, 9, on ? 1 : 0.6) + c(on ? 25 : -25, y, 6.5, base); }); return s; },
    cards: () => { let s = ''; [-16, 0, 16].forEach((a, i) => { s += `<g transform="rotate(${a + pick(7) - 3}) translate(${a} 0)"><rect x="-22" y="-32" width="44" height="62" rx="8" style="fill:${i === 2 ? hot : shp}" opacity="${i === 2 ? 1 : 0.6}"/></g>`; }); return s + p(8, -18, 20, 5, base, 2) + p(8, -6, 14, 5, base, 2); },
    scatter: () => { let s = l('M-60 34 H60 M-60 34 V-38', ln, 2); const h = pick(11); for (let i = 0; i < 11; i++) { const x = -50 + i * 10, y = 26 - i * (3 + pick(3)) + pick(18); s += i === h ? dot(x, y, 4) : c(x, y, 3.6, shp); } return s + l('M-54 28 L52 -28', ln, 1.5, '4 6'); },
    spiral: () => { let d = 'M0 0'; const t = pick(10); for (let i = 1; i < 70; i++) { const a = i / 6 + t, r = i * 0.62; d += ` L${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a) * 0.95).toFixed(1)}`; } return l(d, shp, 4) + dot(0, 0, 6); },
    chain: () => { const h = pick(4); let s = ''; [-48, -16, 16, 48].forEach((x, i) => { s += ring(x, i % 2 ? 10 : -10, 18, i === h ? hot : shp, i === h ? 6 : 4); }); return s; },
    packets: () => { let s = ''; [-24, 0, 24].forEach((y, i) => { s += l(`M-64 ${y} H64`, shp, 2.5); for (let j = 0; j < 2; j++) s += p(-56 + j * 56 + pick(30), y - 6, 16 + pick(14), 12, (i + j) % 3 ? shp : hot, 6); }); return s; },
    scopes: () => ring(0, 0, 44, shp, 2.5) + ring(pick(10) - 5, 4, 30, shp, 7) + ring(pick(10) - 5, 8, 16, ln, 2.5) + dot(0, 8, 6),
  };
  const names = Object.keys(S);
  const TOPIC = { 'event-loop': ['loop', 'queue'], security: ['shield'], typescript: ['brackets', 'venn'], closures: ['scopes'], scope: ['scopes'], this: ['orbit', 'flow'], prototypes: ['chain'], objects: ['chain', 'cards'], immutability: ['layers', 'cards'],
    'system-design': ['flow', 'layers'], architecture: ['layers', 'grid'], backend: ['packets', 'stack'], patterns: ['grid', 'venn'], algorithms: ['bars', 'spiral'], 'data-structures': ['stack', 'graph'], promises: ['flow'], async: ['queue', 'clock'], errors: ['funnel', 'flow'], testing: ['switches', 'scatter'],
    networking: ['packets'], caching: ['stack'], graphql: ['graph'], storage: ['cards'], dom: ['tree'], events: ['wave', 'tree'], rendering: ['tree', 'layers'], performance: ['clock', 'scatter'], state: ['switches', 'flow'], memory: ['grid'], react: ['orbit', 'graph'], accessibility: ['switches'], css: ['grid', 'cards'], 'mock-interview': ['clock', 'cards'] };

  // The page's own number picks the pair of companions, so no two pages can get the same three.
  const all = (tags || []).flatMap((t) => TOPIC[t] || []);
  const number = +(/^\d{4}/.exec(key) || [0])[0] || [...key].reduce((n, ch) => n + ch.charCodeAt(0), 101);
  const hero = all.length ? all[number % Math.min(all.length, 3)] : names[number % names.length];
  const rest = names.filter((n) => n !== hero);
  const pairs = rest.length * (rest.length - 1);
  // Unnumbered pages (references) take slots after the numbered ones, so they cannot collide.
  const slot = /^\d{4}/.test(key) ? number : 130 + (number % 250);
  const k = (slot * 37) % pairs;
  const left = rest[Math.floor(k / (rest.length - 1))];
  const right = rest.filter((n) => n !== left)[k % (rest.length - 1)];
  const at = (name, x, scale, opacity) => `<g transform="translate(${x} 56) scale(${scale})" opacity="${opacity}">${S[name]()}</g>`;
  const wash = (id, col) => `<radialGradient id="${id}"><stop offset="0" style="stop-color:${col}" stop-opacity=".95"/><stop offset="1" style="stop-color:${col}" stop-opacity="0"/></radialGradient>`;
  const cx = 320 + pick(61) - 30;
  let thread = `M-10 ${70 + pick(30)}`;
  for (let i = 1; i <= 4; i++) thread += ` S${i * 165 - 60} ${20 + pick(80)} ${i * 165} ${30 + pick(60)}`;
  return { signature: `${left}|${hero}|${right}`, svg: `<svg class="soft-banner" viewBox="0 0 640 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${wash('sb-a', w1)}${wash('sb-b', w2)}${wash('sb-c', w3)}</defs>`
    + `<rect x="-200" width="1040" height="112" style="fill:${base}"/><ellipse cx="${60 + pick(80)}" cy="10" rx="220" ry="120" fill="url(#sb-a)"/><ellipse cx="${330 + pick(130)}" cy="118" rx="230" ry="110" fill="url(#sb-b)"/><ellipse cx="${560 + pick(70)}" cy="6" rx="190" ry="110" fill="url(#sb-c)"/>`
    + `<g opacity=".35">${l(thread, shp, 1.5)}</g>${at(left, 118 + pick(36) - 18, 0.66, 0.6)}${at(right, 522 + pick(36) - 18, 0.66, 0.6)}${at(hero, cx, 1.04, 1)}</svg>` };
};
// A small drawing between long sections: one scene, no box, a fine thread either side.
const divider = (key, index) => {
  const made = banner(`${key}-${index}`, []).svg;
  const scene = /<g transform="translate\(\d+ 56\) scale\(1\.04\)" opacity="1">([\s\S]*)<\/g><\/svg>$/.exec(made)[1];
  const line = (x1, x2) => `<path d="M${x1} 36 H${x2}" style="stroke:var(--art-shape);stroke-width:1.5;stroke-dasharray:2 7;stroke-linecap:round;fill:none"/>`;
  return `<svg class="section-divider" viewBox="0 0 640 72" aria-hidden="true" style="display:block;width:100%;max-width:640px;height:auto;margin:56px auto 0">${line(150, 250)}<g transform="translate(320 36) scale(.68)">${scene}</g>${line(390, 490)}</svg>`;
};

  const key = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  const draw = () => {
    main.insertAdjacentHTML('afterbegin', banner(key, (window.PAGE_TAGS || {})[key]).svg);
    // A drawing before a heading once enough text has gone by since the last one.
    let text = 0, count = 0;
    [...main.children].forEach((el) => {
      if (el.tagName === 'H2' && text > 9000) {
        el.insertAdjacentHTML('beforebegin', divider(key, count++));
        el.classList.add('has-divider');
        text = 0;
      }
      text += el.textContent.length;
    });
  };
  if (window.PAGE_TAGS) draw();
  else {
    const tags = document.createElement('script');
    tags.src = new URL('tags.js', here).href + (window.ASSET_V || '');
    tags.onload = tags.onerror = draw;
    document.body.appendChild(tags);
  }
})();
