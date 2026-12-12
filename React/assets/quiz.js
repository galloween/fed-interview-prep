// Reusable quiz widget.
// Markup: <div class="q"><p>Question</p>
//   <button>Option</button> <button data-correct>Option</button> ...
//   <div class="why">Explanation</div></div>
// Clicking any option locks the question, marks right/wrong and reveals .why.
// Optional <span id="score"></span> shows the running tally.
(function () {
  const qs = [...document.querySelectorAll('.q')];
  let right = 0, answered = 0;
  const score = document.getElementById('score');
  const paint = () => { if (score) score.textContent = `${right} / ${qs.length} correct (${answered} answered)`; };
  qs.forEach((q) => {
    q.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => {
        if (q.classList.contains('done')) return;
        q.classList.add('done');
        answered++;
        const ok = b.hasAttribute('data-correct');
        if (ok) right++;
        b.classList.add(ok ? 'ok' : 'bad');
        q.querySelector('[data-correct]').classList.add('ok');
        q.querySelectorAll('button').forEach((x) => (x.disabled = true));
        paint();
      });
    });
  });
  paint();
})();
