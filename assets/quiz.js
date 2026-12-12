// Reusable quiz widget.
// Markup: <div class="q"><p>Question</p>
//   <button>Option</button> <button data-correct>Option</button> ...
//   <div class="why">Explanation</div></div>
// Clicking any option locks the question, marks right/wrong (colour, a mark and a word) and reveals .why.
// Locked options use aria-disabled, not disabled, so keyboard focus stays where it is.
// Optional <span id="score"></span> shows the running tally.
(function () {
  const qs = [...document.querySelectorAll('.q')];
  let right = 0, answered = 0;
  const score = document.getElementById('score');
  const paint = () => { if (score) score.textContent = `${right} / ${qs.length} correct (${answered} answered)`; };
  const mark = (button, glyph, word) => {
    const tag = document.createElement('span');
    tag.className = 'mark';
    const sign = document.createElement('span');
    sign.setAttribute('aria-hidden', 'true');
    sign.textContent = glyph + ' ';
    tag.append(sign, word);
    button.append(' ', tag);
  };
  qs.forEach((q) => {
    // Present from the start, so that what is written into it later gets announced.
    const spoken = document.createElement('p');
    spoken.className = 'sr-only';
    spoken.setAttribute('role', 'status');
    q.append(spoken);
    q.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => {
        if (q.classList.contains('done')) return;
        q.classList.add('done');
        answered++;
        const ok = b.hasAttribute('data-correct');
        if (ok) right++;
        const good = q.querySelector('[data-correct]');
        spoken.textContent = ok ? 'Correct.' : 'Wrong. The correct answer is: ' + good.textContent;
        b.classList.add(ok ? 'ok' : 'bad');
        good.classList.add('ok');
        q.querySelectorAll('button').forEach((x) => x.setAttribute('aria-disabled', 'true'));
        if (!ok) mark(b, '✗', 'Wrong');
        mark(good, '✓', 'Correct');
        paint();
      });
    });
  });
  paint();
})();
