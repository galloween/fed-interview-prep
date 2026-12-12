// A small joke: leave the page alone and it falls apart in four stages: glitches, falling letters, piling text, a fake crash.
// Until the crash, any key, click, scroll or movement stops it. Everything is drawn on top, so the page itself survives.
(function () {
  // Five minutes of idleness before the first time, and five more after every fake crash in the same visit.
  // Adding ?idle=10 to an address shortens the step, to try it out.
  const tried = Number(new URLSearchParams(location.search).get('idle'));
  const STEP_SECONDS = tried > 0 ? tried : 300;
  const crashes = () => { try { return Number(sessionStorage.getItem('idleCrashes')) || 0; } catch (e) { return 0; } };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const STAGE_SECONDS = 7;

  const random = (min, max) => min + Math.random() * (max - min);
  const NOISE = '#%&@$?!<>/\\{}[]=+*01';
  const bands = new Set();
  let idleTimer = 0, nextBurst = 0, stage = 0, undo = [], timers = [], layer = null, dialog = null, scrolledTo = 0;

  const restore = () => { undo.forEach((fn) => fn()); undo = []; };
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const make = (tag, css, parent) => {
    const el = document.createElement(tag);
    if (css) el.style.cssText = css;
    if (parent) parent.appendChild(el);
    return el;
  };

  const onScreen = (selector) => [...document.querySelectorAll(selector)]
    .filter((el) => { const r = el.getBoundingClientRect(); return r.height && r.bottom > 60 && r.top < innerHeight; });

  // Stage 1: torn bands, shoved blocks and rubbish letters. It keeps going, and gets busier, in later stages.
  // Each band picks its own size, place, effect and moment, so no two bursts look alike.
  const EFFECTS = ['invert(1)', 'invert(1)', 'blur(3px)', 'contrast(2.5)', 'brightness(.55)', 'brightness(1.5)'];
  const band = () => {
    const tall = Math.random() < 0.12;
    const width = Math.random() < 0.3 ? 100 : random(12, 85);
    const height = tall ? random(50, 130) : Math.random() < 0.45 ? random(2, 7) : random(10, 36);
    const effect = EFFECTS[Math.floor(random(0, tall ? 2 : EFFECTS.length))];
    const el = make('div', `position:fixed;left:${width === 100 ? 0 : random(-5, 100 - width + 5)}vw;width:${tall && width > 45 ? width / 2 : width}vw;top:${random(-2, 98)}vh;height:${height}px;`
      + `z-index:999;pointer-events:none;visibility:hidden;backdrop-filter:${effect};-webkit-backdrop-filter:${effect};transform:translateX(${random(-40, 40)}px)`, document.body);
    const show = setTimeout(() => { el.style.visibility = 'visible'; }, random(0, 220));
    const gone = setTimeout(() => el.remove(), random(260, 620));
    bands.add(el);
    timers.push(show, gone);
  };
  const shove = (el) => {
    const before = el.style.cssText;
    el.style.transform = `translateX(${random(-24, 24)}px) skewX(${random(-6, 6)}deg)`;
    el.style.textShadow = `${random(-9, -3)}px 0 color-mix(in srgb, currentColor 45%, transparent), ${random(3, 9)}px 0 color-mix(in srgb, currentColor 25%, transparent)`;
    undo.push(() => { el.style.cssText = before; });
  };
  const scramble = (el) => {
    const node = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode();
    if (!node) return;
    const before = node.data;
    node.data = before.replace(/\S/g, (c) => (Math.random() < 0.3 ? NOISE[Math.floor(random(0, NOISE.length))] : c));
    undo.push(() => { node.data = before; });
  };
  // Short bursts with calm gaps between them: never more than about two changes a second.
  const burst = () => {
    if (!stage || stage > 3) return;
    const blocks = onScreen('main > *, main h2, main h3, main li, .topbar').sort(() => Math.random() - 0.5);
    blocks.slice(0, Math.floor(random(1, 3 + stage * 2))).forEach(shove);
    blocks.slice(-Math.ceil(random(0, 1 + stage))).forEach(scramble);
    const count = Math.floor(random(1, 4 + stage * 3));
    for (let i = 0; i < count; i++) band();
    setTimeout(restore, random(90, 380));
    nextBurst = setTimeout(burst, random(650, 2600 - stage * 500));
  };

  // Stage 2: letters come loose and fall. A patch hides each original while its copy drops.
  const drop = () => {
    const letters = [];
    for (const block of onScreen('main h1, main h2, main h3, main p, main li, main td, main summary')) {
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (let i = 0; i < node.data.length; i++) {
          if (!node.data[i].trim() || Math.random() > 0.35) continue;
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const rect = range.getBoundingClientRect();
          if (rect.width && rect.top > 60 && rect.bottom < innerHeight) letters.push({ text: node.data[i], rect, style: getComputedStyle(node.parentElement) });
        }
      }
    }
    letters.sort(() => Math.random() - 0.5).slice(0, 420).forEach(({ text, rect, style }) => {
      const delay = random(0, (STAGE_SECONDS - 2) * 1000);
      const box = `position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;`;
      make('span', box + 'background:var(--bg)', layer).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay, fill: 'both' });
      const falling = make('span', box + `font:${style.fontWeight} ${style.fontSize}/${rect.height}px ${style.fontFamily};color:${style.color};white-space:pre`, layer);
      falling.textContent = text;
      falling.animate([{ transform: 'none' }, { transform: `translate(${random(-40, 40)}px, ${innerHeight - rect.bottom - random(0, 50)}px) rotate(${random(-220, 220)}deg)` }],
        { duration: random(700, 1500), delay, easing: 'cubic-bezier(.5,0,1,.7)', fill: 'both' });
    });
  };

  // Stage 3: copies of whatever is on screen pile up on top of each other, faster and faster.
  const pile = () => {
    const sources = onScreen('main h1, main h2, main p, main pre, main li, main table, main details, main svg.soft-banner');
    if (!sources.length) return;
    let at = 0;
    for (let i = 0; i < 70; i++) {
      at += Math.max(35, 320 - i * 9);
      later(() => {
        const source = sources[Math.floor(random(0, sources.length))];
        const copy = source.cloneNode(true);
        copy.removeAttribute('id');
        copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
        const holder = make('div', `position:fixed;left:${random(-10, 60)}vw;top:${random(0, 88)}vh;width:${Math.min(source.getBoundingClientRect().width, innerWidth * 0.8)}px;`
          + `background:var(--bg);border:1px solid var(--rule);border-radius:10px;padding:0 12px;box-shadow:0 8px 24px rgba(0,0,0,.18);transform:rotate(${random(-8, 8)}deg);overflow:hidden;max-height:40vh`, layer);
        holder.appendChild(copy);
      }, at);
    }
  };

  const reset = () => {
    stage = 0;
    clearTimeout(nextBurst);
    timers.forEach(clearTimeout);
    timers = [];
    restore();
    bands.forEach((el) => el.remove());
    bands.clear();
    if (layer) layer.remove();
    layer = null;
  };

  const CRASHES = [
    ['Fatal error: attention span not found', "Uncaught TypeError: Cannot read properties of undefined (reading 'focus')\n    at Reader.concentrate (brain.js:1:1)\n    at EventLoop.tick (coffee.js:404:13)\n    at async Interview.prepare (tomorrow.js:9:5)"],
    ['Maximum procrastination size exceeded', "Uncaught RangeError: Maximum call stack size exceeded\n    at checkPhone (hands.js:1:1)\n    at checkPhone (hands.js:1:1)\n    at checkPhone (hands.js:1:1)"],
    ['Out of memory: closures everywhere', "FATAL ERROR: Reached heap limit\n    at remember (lastLesson.js:7:3)\n    at Brain.retain (brain.js:0:0)\n    1 detached thought still referenced by setInterval"],
    ['Promise rejected: you were coming back', "Uncaught (in promise) Error: 'just five minutes'\n    at Reader.await (sofa.js:5:5)\n    at async Kettle.boil (kitchen.js:100:1)"],
  ];

  // Stage 4: the "crash". Only the button (or Escape) leaves it, and puts the reader back where they were.
  const crash = () => {
    reset();
    stage = 4;
    try { sessionStorage.setItem('idleCrashes', String(crashes() + 1)); } catch (e) {}
    dialog = make('dialog', 'box-sizing:border-box;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:24px;background:#000;color:#eee;font:14px/1.7 var(--mono);overflow:auto', document.body);
    dialog.setAttribute('aria-label', 'A pretend crash');
    const box = make('div', 'max-width:40rem;margin:14vh auto 0', dialog);
    const [title, trace] = CRASHES[Math.floor(random(0, CRASHES.length))];
    make('p', 'font:800 26px/1.3 var(--display)', box).textContent = title;
    make('div', 'white-space:pre-wrap;color:#9a9aa2', box).textContent = trace;
    make('p', 'color:#9a9aa2', box).textContent = 'Only joking. Nothing is broken and nothing was lost.';
    const button = make('button', 'margin-top:16px;font:700 16px var(--display);padding:12px 26px;border-radius:99px;border:0;background:#fff;color:#000;cursor:pointer', box);
    button.type = 'button';
    button.textContent = 'Restart';
    const restart = () => {
      dialog.close();
      dialog.remove();
      dialog = null;
      stage = 0;
      scrollTo({ top: scrolledTo, behavior: 'instant' });
      wake();
    };
    button.addEventListener('click', restart);
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); restart(); });
    dialog.showModal();
    button.focus();
  };

  const start = () => {
    stage = 1;
    scrolledTo = scrollY;
    burst();
    later(() => {
      stage = 2;
      layer = make('div', 'position:fixed;inset:0;z-index:998;pointer-events:none;overflow:hidden', document.body);
      layer.setAttribute('aria-hidden', 'true');
      drop();
    }, STAGE_SECONDS * 1000);
    later(() => { stage = 3; pile(); }, STAGE_SECONDS * 2000);
    later(crash, STAGE_SECONDS * 3000);
  };

  const wake = () => {
    if (stage === 4) return;
    clearTimeout(idleTimer);
    if (stage) reset();
    if (!document.hidden) idleTimer = setTimeout(start, STEP_SECONDS * (crashes() + 1) * 1000);
  };
  ['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart', 'scroll', 'resize'].forEach((type) => addEventListener(type, wake, { passive: true }));
  document.addEventListener('visibilitychange', wake);
  wake();
})();
