// Mock-interview helper: self-rating buttons per question, a running tally, a stopwatch.
// Markup: <div class="mq" data-topic="Day 3: snapshots" data-link="0004-....html"> <p class="qtext">…</p> <details>…model answer…</details> </div>
// Optional: <div id="mock-summary"></div> and <span id="stopwatch"></span> (with <button id="sw-toggle">).
(function () {
  const qs = [...document.querySelectorAll('.mq')];
  const rating = new Map();
  const summary = document.getElementById('mock-summary');
  // Only the tally is spoken: reading out the whole list of weak topics after every click would be too much.
  const spoken = document.createElement('p');
  spoken.className = 'sr-only';
  spoken.setAttribute('role', 'status');
  if (summary) summary.after(spoken);
  // The tally sticks to the bottom and grows with the list: tell the scroller how much of the window it covers,
  // so that a focused control is never brought into view underneath it.
  if (summary) new ResizeObserver(() => {
    const cover = summary.offsetHeight + (parseFloat(getComputedStyle(summary).bottom) || 0);
    document.documentElement.style.scrollPaddingBottom = cover + 12 + 'px';
    // The summary's own links sit inside that padding; without this each Tab between them scrolls the page.
    document.documentElement.style.setProperty('--mock-pad', cover + 12 + 'px');
  }).observe(summary);
  const paint = () => {
    if (!summary) return;
    const c = { nailed: 0, shaky: 0, missed: 0 };
    rating.forEach((v) => c[v]++);
    const weak = qs.filter((q) => ['shaky', 'missed'].includes(rating.get(q)));
    if (rating.size) spoken.textContent = c.nailed + ' nailed, ' + c.shaky + ' shaky, ' + c.missed + ' missed. ' + rating.size + ' of ' + qs.length + ' rated.';
    summary.innerHTML = '<strong>' + c.nailed + ' nailed · ' + c.shaky + ' shaky · ' + c.missed + ' missed</strong> of ' + qs.length + ' (' + rating.size + ' rated)' +
      (weak.length ? '<ul>' + weak.map((q) => '<li><a href="' + q.dataset.link + '">' + q.dataset.topic + '</a></li>').join('') + '</ul>' : '');
  };
  qs.forEach((q, n) => {
    const bar = document.createElement('p');
    bar.className = 'rate';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Rate your answer to question ' + (n + 1));
    [['nailed', 'Nailed it'], ['shaky', 'Shaky'], ['missed', 'Missed']].forEach(([k, label]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        rating.set(q, k);
        bar.querySelectorAll('button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        paint();
      });
      bar.appendChild(b);
    });
    q.appendChild(bar);
  });
  const sw = document.getElementById('stopwatch'), btn = document.getElementById('sw-toggle');
  if (sw && btn) {
    let t = 0, id = null;
    const show = () => { sw.textContent = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
    btn.addEventListener('click', () => {
      if (id) { clearInterval(id); id = null; btn.textContent = 'Start timer'; }
      else { id = setInterval(() => { t++; show(); }, 1000); btn.textContent = 'Pause timer'; }
    });
    show();
  }
  paint();
})();
