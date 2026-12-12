// Persistent checkboxes: <input type="checkbox" data-check="unique-id"> is saved to
// localStorage (key prefix "fed-check-"). Optional <span id="progress"></span> shows the count.
(function () {
  const PREFIX = 'fed-check-';
  const boxes = [...document.querySelectorAll('input[data-check]')];
  const out = document.getElementById('progress');
  const paint = () => { if (out) out.textContent = boxes.filter((b) => b.checked).length + ' / ' + boxes.length + ' done'; };
  boxes.forEach((b) => {
    try { b.checked = localStorage.getItem(PREFIX + b.dataset.check) === '1'; } catch (e) {}
    b.addEventListener('change', () => {
      try { localStorage.setItem(PREFIX + b.dataset.check, b.checked ? '1' : '0'); } catch (e) {}
      paint();
    });
  });
  paint();
})();
