// Persistent notes: any <textarea data-key="…"> inside .notes or .star is saved to
// localStorage as you type (key prefix "fed-story-") and restored on load.
// Adds an "Export all" button after the last notes block that downloads a Markdown file.
(function () {
  const PREFIX = 'fed-story-';
  const get = (k) => { try { return localStorage.getItem(PREFIX + k) || ''; } catch (e) { return ''; } };
  const set = (k, v) => { try { localStorage.setItem(PREFIX + k, v); } catch (e) {} };
  const areas = [...document.querySelectorAll('.notes textarea[data-key], .star textarea[data-key]')];
  areas.forEach((t) => {
    t.value = get(t.dataset.key);
    t.addEventListener('input', () => set(t.dataset.key, t.value));
  });
  if (!areas.length) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'notes-export';
  btn.textContent = 'Export my notes (Markdown)';
  btn.addEventListener('click', () => {
    const md = areas.map((t) => {
      const label = document.querySelector('label[for="' + t.id + '"]');
      return '### ' + (label ? label.textContent : t.dataset.key) + '\n\n' + (t.value || '_empty_') + '\n';
    }).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['# ' + document.title + '\n\n' + md], { type: 'text/markdown' }));
    a.download = 'my-notes.md';
    a.click();
    URL.revokeObjectURL(a.href);
  });
  const last = areas[areas.length - 1].closest('.notes, .star');
  last.after(btn);
})();
