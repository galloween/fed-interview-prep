// Event-loop stepper. Reusable across lessons.
// Markup: <div class="sim loop" data-scenario="basic"></div>
// Scenarios live on window.LOOP_SCENARIOS (defined by the page before this script runs):
//   { title, code: [ 'line 1', 'line 2', ... ],
//     frames: [ { line, stack, web, tasks, micro, raf, log, note }, ... ] }
// Each frame lists only what changed; missing keys inherit from the previous frame.
// `line` is the 0-based index of the highlighted code line (-1 for none).
(function () {
  const LANES = [
    ['stack', 'Call stack'],
    ['web', 'Web APIs (timers, I/O)'],
    ['micro', 'Microtask queue'],
    ['tasks', 'Task queue'],
    ['raf', 'rAF callbacks (next frame)'],
  ];
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  const build = (sc) => {
    let prev = { line: -1, stack: [], web: [], tasks: [], micro: [], raf: [], log: [], note: '' };
    return sc.frames.map((f) => (prev = Object.assign({}, prev, f)));
  };

  window.addEventListener('DOMContentLoaded', () => {
    const all = window.LOOP_SCENARIOS || {};
    document.querySelectorAll('.loop[data-scenario]').forEach((el) => {
      const sc = all[el.dataset.scenario];
      if (!sc) return;
      const frames = build(sc);
      let i = 0;
      el.innerHTML =
        '<p class="loop-title">' + esc(sc.title) + '</p>' +
        '<div class="loop-grid"><pre class="loop-code"></pre><div class="loop-lanes"></div></div>' +
        '<p class="loop-note"></p><p class="sr-only" role="status"></p>' +
        '<div class="loop-ctl"><button type="button" data-a="first"><span aria-hidden="true">⏮</span> Start</button><button type="button" data-a="prev"><span aria-hidden="true">◀</span> Back</button>' +
        '<button type="button" data-a="next">Step <span aria-hidden="true">▶</span></button><button type="button" data-a="last">End <span aria-hidden="true">⏭</span></button>' +
        '<span class="muted loop-count"></span></div>';
      const code = el.querySelector('.loop-code');
      const lanes = el.querySelector('.loop-lanes');
      const note = el.querySelector('.loop-note');
      const count = el.querySelector('.loop-count');
      code.innerHTML = sc.code.map((l) => '<span class="ln">' + esc(l) + '</span>').join('\n');
      const paint = () => {
        const f = frames[i];
        // Only the marker moves: redrawing the lines would lose their colouring.
        code.querySelectorAll('.ln').forEach((line, n) => line.classList.toggle('cur', n === f.line));
        lanes.innerHTML = LANES.map(([k, label]) =>
          '<div class="lane lane-' + k + '"><span class="lane-label">' + label + '</span>' +
          (f[k].length ? f[k].map((x) => '<span class="chip">' + esc(x) + '</span>').join('') : '<span class="muted">empty</span>') + '</div>'
        ).join('') +
          '<div class="lane lane-log"><span class="lane-label">Console</span>' +
          (f.log.length ? f.log.map((x) => '<span class="chip out">' + esc(x) + '</span>').join('') : '<span class="muted">nothing yet</span>') + '</div>';
        note.innerHTML = f.note;
        count.textContent = 'step ' + (i + 1) + ' / ' + frames.length;
      };
      const spoken = el.querySelector('[role="status"]');
      const ctl = el.querySelector('.loop-ctl');
      ctl.setAttribute('role', 'group');
      ctl.setAttribute('aria-label', 'Steps: ' + sc.title);
      ctl.addEventListener('click', (e) => {
        const button = e.target.closest('button');
        const a = button && button.dataset.a;
        if (!a) return;
        i = a === 'first' ? 0 : a === 'last' ? frames.length - 1 : a === 'next' ? Math.min(i + 1, frames.length - 1) : Math.max(i - 1, 0);
        paint();
        spoken.textContent = count.textContent + '. ' + note.textContent;
      });
      paint();
    });
  });
})();
