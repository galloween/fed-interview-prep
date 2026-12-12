// "Predict the output" drill.
// Markup: <div class="predict" data-answer="1 4 3 2"><pre><code>...</code></pre>
//   <div class="why">Explanation shown after checking</div></div>
// Optional data-placeholder sets the input hint; data-label replaces the "Predict the output" heading;
// data-sep="|" splits answers on that character instead of whitespace/commas (for tokens like Map<string, User>).
// The learner types the logged values in order (spaces, commas or newlines all work).
// Feedback marks each position right/wrong; "Reveal" shows the answer.
(function () {
  const split = (s, sep) => (sep ? s.split(sep).map((x) => x.trim()) : s.split(/[\s,]+/));
  const norm = (s, sep) => split(s, sep).map((x) => x.replace(/^['"`]|['"`]$/g, '')).filter(Boolean);
  document.querySelectorAll('.predict').forEach((box) => {
    const sep = box.dataset.sep;
    const want = norm(box.dataset.answer, sep);
    const row = document.createElement('div');
    row.className = 'predict-row';
    row.innerHTML = '<input type="text" placeholder="' + (box.dataset.placeholder || 'Type the logged values in order') + '" aria-label="Your predicted output">' +
      '<button type="button" class="check">Check</button><button type="button" class="reveal">Reveal</button>' +
      '<div class="predict-out" aria-live="polite"></div>';
    const why = box.querySelector('.why');
    box.insertBefore(row, why);
    const input = row.querySelector('input');
    const out = row.querySelector('.predict-out');
    const show = (got) => {
      const cells = want.map((w, i) => {
        const g = got[i];
        const cls = g === undefined ? 'miss' : g === w ? 'hit' : 'wrong';
        return '<span class="tok ' + cls + '">' + (g === undefined ? '·' : g) + '</span>';
      });
      got.slice(want.length).forEach((g) => cells.push('<span class="tok wrong">' + g + '</span>'));
      const ok = got.length === want.length && got.every((g, i) => g === want[i]);
      out.innerHTML = (ok ? '<strong class="good">Correct.</strong> ' : '<strong class="nope">Not quite.</strong> ') + cells.join(' ');
      if (ok) box.classList.add('done');
    };
    row.querySelector('.check').addEventListener('click', () => show(norm(input.value, sep)));
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') show(norm(input.value, sep)); });
    row.querySelector('.reveal').addEventListener('click', () => {
      out.innerHTML = 'Answer: ' + want.map((w) => '<span class="tok hit">' + w + '</span>').join(' ');
      box.classList.add('done');
    });
  });
})();
