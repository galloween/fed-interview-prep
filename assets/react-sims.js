// Small interactive simulators shared by lessons. No dependencies.
// Usage: <div class="sim" data-sim="queue"></div>   then include this script.
// They model React's documented behaviour (see each lesson's sources); they are not React itself.
(function () {
  const h = (tag, props, ...kids) => {
    const e = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (k === 'class') e.className = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    });
    kids.flat().forEach((c) => e.append(c));
    return e;
  };
  const code = (t) => h('code', {}, t);
  const sims = {};

  // ---- Day 2: purity and Strict Mode (the "tea cups" bug) -----------------------------------
  sims.tea = (root) => {
    const st = { pure: false, strict: false };
    const out = h('div', { class: 'simout', 'aria-live': 'polite' });
    const draw = () => {
      let guest = 0;
      const calls = [];
      const cup = (fixed) => (st.pure ? fixed : ++guest);
      const lines = [];
      for (let i = 1; i <= 3; i++) {
        let v;
        const times = st.strict ? 2 : 1;
        for (let t = 0; t < times; t++) v = cup(i);
        lines.push(`Tea cup for guest #${v}`);
        calls.push(times);
      }
      out.replaceChildren(h('pre', {}, h('code', {}, lines.join('\n'))),
        h('p', { class: 'muted' }, `Each Cup function was called ${st.strict ? 'twice' : 'once'} per render. ` +
          (st.pure ? 'Output depends only on the prop, so it is stable.' : 'Output depends on a module-level counter, so it drifts.')));
    };
    const cb = (label, key) => h('label', {}, h('input', { type: 'checkbox', onchange: (e) => { st[key] = e.target.checked; draw(); } }), ' ' + label);
    root.append(h('p', {}, cb('Pure version (guest passed as prop)', 'pure'), '  ', cb('Strict Mode (dev double-render)', 'strict')), out);
    draw();
  };

  // ---- Day 3: state update queue -------------------------------------------------------------
  sims.queue = (root) => {
    let base = 0;
    let q = [];
    const out = h('div', { class: 'simout' });
    const spoken = h('p', { class: 'sr-only', role: 'status' });
    const draw = () => {
      let n = base;
      const rows = q.map((u) => {
        const input = n;
        n = u.fn ? u.fn(n) : u.value;
        return h('tr', {}, h('td', {}, u.label), h('td', {}, u.fn ? String(input) : String(input) + ' (unused)'), h('td', {}, String(n)));
      });
      out.replaceChildren(
        h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'queued update'), h('th', {}, 'n'), h('th', {}, 'returns'))), h('tbody', {}, rows)),
        h('p', {}, h('strong', {}, `Next render's state: ${n}`), '  ', h('span', { class: 'muted' }, `(this render's snapshot: number = ${base})`)));
      if (spoken.isConnected) spoken.textContent = `${q.length} queued. Next render's state: ${n}`;
    };
    const add = (label, o) => h('button', { type: 'button', onclick: () => { q.push(Object.assign({ label }, o())); draw(); } }, label);
    const inp = h('input', { type: 'number', value: '0', 'aria-label': 'Snapshot value of number', style: 'width:4rem', oninput: (e) => { base = Number(e.target.value) || 0; q = []; draw(); } });
    root.append(
      h('p', {}, 'Snapshot value ', code('number'), ' = ', inp, '  ', h('button', { type: 'button', onclick: () => { q = []; draw(); } }, 'Clear queue')),
      h('p', {}, 'Click to queue calls, in order, as in one event handler:'),
      h('p', {}, add('setNumber(number + 1)', () => ({ value: base + 1 })), add('setNumber(number + 5)', () => ({ value: base + 5 })),
        add('setNumber(42)', () => ({ value: 42 })), add('setNumber(n => n + 1)', () => ({ fn: (n) => n + 1 })), add('setNumber(n => n * 2)', () => ({ fn: (n) => n * 2 }))),
      out, spoken);
    draw();
  };

  // ---- Day 4: which components re-render? ---------------------------------------------------
  sims.render = (root) => {
    const tree = { id: 'App', kids: [{ id: 'Header', kids: [] }, { id: 'Counter', kids: [{ id: 'Display', kids: [] }, { id: 'Button', kids: [] }] }, { id: 'Sidebar', kids: [{ id: 'Profile', kids: [] }] }] };
    const memo = {}; const unstable = {}; let hit = new Set(); let count = null;
    const info = h('p', { class: 'muted', 'aria-live': 'polite' }, 'Click "set state" on a component.');
    const box = h('div', {});
    const run = (node) => {
      hit = new Set([node.id]);
      const go = (n) => n.kids.forEach((k) => { if (memo[k.id] && !unstable[k.id]) return; hit.add(k.id); go(k); });
      go(node);
      count = hit.size; draw();
    };
    const nodeEl = (n) => {
      const li = h('li', {});
      const row = h('div', { class: 'row' + (hit.has(n.id) ? ' hit' : '') },
        h('strong', {}, n.id), ' ',
        h('button', { type: 'button', 'data-k': 'set:' + n.id, 'aria-label': 'set state here: ' + n.id, onclick: () => run(n) }, 'set state here'), ' ',
        h('label', {}, h('input', { type: 'checkbox', 'data-k': 'memo:' + n.id, 'aria-label': 'memo: ' + n.id, ...(memo[n.id] ? { checked: '' } : {}), onchange: (e) => { memo[n.id] = e.target.checked; if (!memo[n.id]) unstable[n.id] = false; hit = new Set(); count = null; draw(); } }), ' memo'), ' ',
        memo[n.id] ? h('label', {}, h('input', { type: 'checkbox', 'data-k': 'prop:' + n.id, 'aria-label': 'parent passes new object/function prop: ' + n.id, ...(unstable[n.id] ? { checked: '' } : {}), onchange: (e) => { unstable[n.id] = e.target.checked; hit = new Set(); count = null; draw(); } }), ' parent passes new object/function prop') : '');
      li.append(row);
      if (n.kids.length) li.append(h('ul', {}, n.kids.map(nodeEl)));
      return li;
    };
    const draw = () => {
      // The tree is rebuilt: put the keyboard back on the control that was used.
      const used = box.contains(document.activeElement) && document.activeElement.dataset.k;
      box.replaceChildren(h('ul', { class: 'tree' }, nodeEl(tree)));
      if (used) box.querySelector(`[data-k="${used}"]`)?.focus({ preventScroll: true });
      info.textContent = count == null ? 'Click "set state" on a component.' : `${count} component function${count === 1 ? '' : 's'} called (highlighted). Components not highlighted were not re-rendered.`;
    };
    root.append(box, info); draw();
  };

  // ---- Day 5: keys and state identity -------------------------------------------------------
  sims.keys = (root) => {
    let nextId = 4;
    let items = [{ id: 1, name: 'Ada' }, { id: 2, name: 'Bob' }, { id: 3, name: 'Cy' }];
    let mode = 'id';
    const stateByKey = {}; // component state: typed text, stored per identity
    let created = 3, destroyed = 0; let alive = new Set(['id:1', 'id:2', 'id:3']);
    const list = h('div', {}); const info = h('p', { class: 'muted', 'aria-live': 'polite' });
    const keyOf = (it, i) => (mode === 'id' ? 'id:' + it.id : 'idx:' + i);
    const reconcile = () => {
      const next = new Set(items.map(keyOf));
      next.forEach((k) => { if (!alive.has(k)) created++; });
      alive.forEach((k) => { if (!next.has(k)) { destroyed++; delete stateByKey[k]; } });
      alive = next;
    };
    const draw = () => {
      list.replaceChildren(...items.map((it, i) => {
        const k = keyOf(it, i);
        return h('p', { class: 'row' }, h('strong', {}, it.name), '  note: ', h('input', { type: 'text', 'aria-label': 'Note for ' + it.name, value: stateByKey[k] || '', placeholder: 'type here', oninput: (e) => { stateByKey[k] = e.target.value; } }), h('span', { class: 'muted' }, '  key=' + k.split(':')[1] + (mode === 'idx' ? ' (position)' : ' (id)')));
      }));
      info.textContent = `Component instances created: ${created}, destroyed: ${destroyed}. Typed text lives in whichever instance has the matching key.`;
    };
    const act = (fn) => () => { fn(); reconcile(); draw(); };
    const reset = () => { items = [{ id: 1, name: 'Ada' }, { id: 2, name: 'Bob' }, { id: 3, name: 'Cy' }]; nextId = 4; Object.keys(stateByKey).forEach((k) => delete stateByKey[k]); created = 3; destroyed = 0; alive = new Set(items.map(keyOf)); draw(); };
    const modeSel = h('select', { 'aria-label': 'Which key the rows use', onchange: (e) => { mode = e.target.value; reset(); } }, h('option', { value: 'id' }, 'key = item.id (stable)'), h('option', { value: 'idx' }, 'key = array index'));
    root.append(
      h('p', {}, 'Type a note in each row, then reorder. ', modeSel),
      h('p', {}, h('button', { type: 'button', onclick: act(() => items.unshift({ id: nextId++, name: 'New' + (nextId - 1) })) }, 'Add to top'), ' ',
        h('button', { type: 'button', onclick: act(() => items.reverse()) }, 'Reverse'), ' ',
        h('button', { type: 'button', onclick: act(() => items.shift()) }, 'Remove first'), ' ',
        h('button', { type: 'button', onclick: reset }, 'Reset')), list, info);
    reset();
  };

  // ---- Day 6: effect timeline ---------------------------------------------------------------
  sims.effect = (root) => {
    const st = { count: 0, name: 'a', mode: 'deps-count', strict: false, mounted: false, renders: 0, log: [], cleanupFrom: null, prevDeps: null };
    const logEl = h('pre', { class: 'log', role: 'log', 'aria-label': 'Effect log' });
    const info = h('p', { class: 'muted' });
    const depsOf = () => ({ none: null, empty: [], 'deps-count': [st.count], 'deps-name': [st.name] }[st.mode]);
    const same = (a, b) => a && b && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
    const push = (s) => { st.log.push(s); logEl.textContent = st.log.join('\n'); logEl.scrollTop = logEl.scrollHeight; };
    const runEffect = (r) => { push(`   effect runs   (sees count=${st.count}, name=${st.name}) [render #${r}]`); st.cleanupFrom = r; };
    const cleanup = () => { if (st.cleanupFrom != null) { push(`   cleanup runs  (belongs to render #${st.cleanupFrom})`); st.cleanupFrom = null; } };
    const rerender = (why) => {
      if (!st.mounted) return;
      const r = ++st.renders; push(`render #${r}  ${why}  count=${st.count} name=${st.name}`);
      const d = depsOf(); if (st.mode === 'none' || !same(d, st.prevDeps)) { cleanup(); runEffect(r); } else push('   (deps unchanged: effect skipped)');
      st.prevDeps = d;
    };
    const mount = () => { if (st.mounted) return; st.mounted = true; st.renders = 1; push(`render #1  MOUNT  count=${st.count} name=${st.name}`); runEffect(1); st.prevDeps = depsOf();
      if (st.strict) { push('   [Strict Mode dev remount: cleanup then setup again]'); cleanup(); runEffect(1); } };
    const unmount = () => { if (!st.mounted) return; push('UNMOUNT'); cleanup(); st.mounted = false; st.prevDeps = null; };
    const resetAll = () => { st.log = []; st.count = 0; st.name = 'a'; st.mounted = false; st.cleanupFrom = null; st.prevDeps = null; st.renders = 0; logEl.textContent = ''; mount(); };
    const sel = h('select', { 'aria-label': 'Effect dependency array', onchange: (e) => { st.mode = e.target.value; resetAll(); } },
      h('option', { value: 'none' }, 'useEffect(fn)  (no array)'), h('option', { value: 'empty' }, 'useEffect(fn, [])'),
      h('option', { value: 'deps-count', selected: '' }, 'useEffect(fn, [count])'), h('option', { value: 'deps-name' }, 'useEffect(fn, [name])'));
    const strict = h('label', {}, h('input', { type: 'checkbox', onchange: (e) => { st.strict = e.target.checked; resetAll(); } }), ' Strict Mode (dev)');
    root.append(h('p', {}, sel, '  ', strict),
      h('p', {}, h('button', { type: 'button', onclick: () => { st.count++; rerender('count changed'); } }, 'count++'), ' ',
        h('button', { type: 'button', onclick: () => { st.name = st.name === 'a' ? 'b' : 'a'; rerender('name changed'); } }, 'toggle name'), ' ',
        h('button', { type: 'button', onclick: () => rerender('parent re-rendered (no change)') }, 'unrelated re-render'), ' ',
        h('button', { type: 'button', onclick: unmount }, 'unmount'), ' ',
        h('button', { type: 'button', onclick: () => { if (!st.mounted) mount(); } }, 'mount'), ' ',
        h('button', { type: 'button', onclick: resetAll }, 'reset')), logEl, info);
    info.textContent = 'Order on every update: render, commit to DOM, then cleanup of the previous effect, then the new effect.';
    resetAll();
  };

  window.addEventListener('DOMContentLoaded', () => document.querySelectorAll('[data-sim]').forEach((el) => { const f = sims[el.dataset.sim]; if (f) f(el); }));
})();
