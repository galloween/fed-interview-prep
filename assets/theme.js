// Theme switch. Default is light (learner preference), regardless of OS setting.
// Choice is remembered in localStorage when available; the page works without it.
(function () {
  const root = document.documentElement;
  const read = () => { try { return localStorage.getItem('theme'); } catch (e) { return null; } };
  const save = (v) => { try { localStorage.setItem('theme', v); } catch (e) {} };
  const apply = (t) => root.setAttribute('data-theme', t);
  apply(read() === 'dark' ? 'dark' : 'light');
  window.addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('button');
    b.className = 'theme-toggle';
    b.type = 'button';
    const label = () => { b.textContent = root.getAttribute('data-theme') === 'dark' ? 'Light mode' : 'Dark mode'; b.dataset.hint = b.textContent; };
    b.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next); save(next); label();
    });
    label();
    document.body.appendChild(b);
  });
})();

// Visit counter: GoatCounter (no cookies). The script is a local copy of their count.js; it skips localhost
// by itself, and opening any page with #toggle-goatcounter stops counting your own visits in that browser.
(function () {
  const counter = document.createElement('script');
  counter.async = true;
  counter.dataset.goatcounter = 'https://galloween.goatcounter.com/count';
  counter.src = new URL('vendor/count.js', document.currentScript.src).href;
  document.head.appendChild(counter);
})();
