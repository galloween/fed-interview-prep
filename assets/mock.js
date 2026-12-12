// Mock-interview helper: self-rating buttons per question, a running tally, a stopwatch.
// Markup: <div class="mq" data-topic="Day 3: snapshots" data-link="0004-....html"> <p class="qtext">…</p> <details>…model answer…</details> </div>
// Optional: <div id="mock-summary"></div> and <span id="stopwatch"></span> (with <button id="sw-toggle">).
(function () {
  const qs = [...document.querySelectorAll('.mq')];
  const rating = new Map();
  const summary = document.getElementById('mock-summary');
  const paint = () => {
    if (!summary) return;
    const c = { nailed: 0, shaky: 0, missed: 0 };
    rating.forEach((v) => c[v]++);
    const weak = qs.filter((q) => ['shaky', 'missed'].includes(rating.get(q)));
    summary.innerHTML = '<strong>' + c.nailed + ' nailed · ' + c.shaky + ' shaky · ' + c.missed + ' missed</strong> of ' + qs.length + ' (' + rating.size + ' rated)' +
      (weak.length ? '<ul>' + weak.map((q) => '<li><a href="' + q.dataset.link + '">' + q.dataset.topic + '</a></li>').join('') + '</ul>' : '');
  };
  qs.forEach((q) => {
    const bar = document.createElement('p');
    bar.className = 'rate';
    [['nailed', 'Nailed it'], ['shaky', 'Shaky'], ['missed', 'Missed']].forEach(([k, label]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label;
      b.addEventListener('click', () => {
        rating.set(q, k);
        bar.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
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
