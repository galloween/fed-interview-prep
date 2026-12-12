// A small joke: leave the page alone and the "monitor" breaks: RGB splitting, neon tear bands, drawings that slice
// and bleed down the screen, letters falling off, acid stains, then a fake crash. All effects overlap and grow.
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

  const NEON = ['#ff00c8', '#00f0ff', '#faff00', '#39ff14', '#ff3b00', '#7a00ff'];
  const neon = () => NEON[Math.floor(random(0, NEON.length))];
  const BLEND = ['difference', 'difference', 'exclusion', 'hard-light', 'screen', 'multiply'];
  const blend = () => BLEND[Math.floor(random(0, BLEND.length))];
  // Things that blend with the page must hang off <body> itself, so they are tracked here to be swept away.
  const live = new Set();
  const temp = (el, ms) => { live.add(el); if (ms) later(() => { el.remove(); live.delete(el); }, ms); return el; };

  // Torn bands, split colours and rubbish letters. It keeps going, and gets busier, in later stages.
  // Each band picks its own size, place, effect and moment, so no two bursts look alike.
  const EFFECTS = ['invert(1)', 'invert(1)', 'blur(3px)', 'contrast(2.5)', 'brightness(.55)', 'brightness(1.5)'];
  const band = () => {
    const tall = Math.random() < 0.12;
    const width = Math.random() < 0.3 ? 100 : random(12, 85);
    const height = tall ? random(50, 130) : Math.random() < 0.45 ? random(2, 7) : random(10, 36);
    const effect = EFFECTS[Math.floor(random(0, tall ? 2 : EFFECTS.length))];
    const el = make('div', `position:fixed;left:${width === 100 ? 0 : random(-5, 100 - width + 5)}vw;width:${tall && width > 45 ? width / 2 : width}vw;top:${random(-2, 98)}vh;height:${height}px;`
      + `z-index:999;pointer-events:none;visibility:hidden;transform:translateX(${random(-40, 40)}px);`
      // Half the bands bend what is behind them, half paint a neon colour into it.
      + (Math.random() < 0.45 ? `backdrop-filter:${effect};-webkit-backdrop-filter:${effect}`
        : `mix-blend-mode:${blend()};background:linear-gradient(90deg,${neon()},${neon()} ${random(20, 60)}%,transparent ${random(60, 90)}%,${neon()})`), document.body);
    const show = setTimeout(() => { el.style.visibility = 'visible'; }, random(0, 220));
    const gone = setTimeout(() => el.remove(), random(260, 620));
    bands.add(el);
    timers.push(show, gone);
  };
  const shove = (el) => {
    const before = el.style.cssText;
    el.style.transform = `translateX(${random(-24, 24)}px) skewX(${random(-6, 6)}deg)`;
    el.style.textShadow = `${random(-10, -3)}px ${random(-2, 2)}px 0 rgba(255,0,110,.8), ${random(3, 10)}px ${random(-2, 2)}px 0 rgba(0,229,255,.8)`;
    if (Math.random() < 0.3) el.style.color = neon();
    undo.push(() => { el.style.cssText = before; });
  };
  const scramble = (el) => {
    const node = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode();
    if (!node) return;
    const before = node.data;
    node.data = before.replace(/\S/g, (c) => (Math.random() < 0.3 ? NOISE[Math.floor(random(0, NOISE.length))] : c));
    undo.push(() => { node.data = before; });
  };
  // The page's drawings are inline SVGs coloured by --art-* variables, so a copy can be repainted in neon.
  const drawings = () => onScreen('svg.soft-banner, svg.section-divider, .cover svg.wide, .cover svg.narrow, main figure svg');
  const ghost = (source, rect, css) => {
    const copy = source.cloneNode(true);
    copy.removeAttribute('id');
    copy.removeAttribute('class');
    copy.style.cssText = `position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;margin:0;max-width:none;max-height:none;`
      + `pointer-events:none;z-index:997;background:none;--art-base:transparent;--art-w1:transparent;--art-w3:transparent;`
      + `--art-shape:${neon()};--art-line:${neon()};--art-hot:${neon()};--fg:${neon()};--muted:${neon()};--accent:${neon()};--rule:${neon()};--code-bg:transparent;${css}`;
    document.body.appendChild(copy);
    return copy;
  };
  // Horizontal slices of each drawing jump sideways in other colours.
  const tear = () => {
    for (const source of drawings()) {
      const rect = source.getBoundingClientRect();
      for (let i = Math.floor(random(2, 3 + stage * 2)); i > 0; i--) {
        const top = random(0, 88), tall = random(3, 22);
        temp(ghost(source, rect, `clip-path:inset(${top}% 0 ${Math.max(0, 100 - top - tall)}% 0);transform:translateX(${random(-60, 60)}px);mix-blend-mode:${blend()}`), random(180, 800));
      }
    }
  };
  // Drips run down from the drawings (and, later, from anywhere), and a smeared copy sags out of each one.
  const bleed = (count, anywhere) => {
    const boxes = drawings().map((d) => d.getBoundingClientRect());
    for (let i = 0; i < count; i++) {
      const box = !anywhere && boxes.length ? boxes[Math.floor(random(0, boxes.length))] : null;
      const x = box ? random(box.left, box.right) : random(0, innerWidth);
      const y = box ? random(box.top + box.height * 0.45, box.bottom) : random(60, innerHeight * 0.7);
      const width = Math.random() < 0.15 ? random(14, 44) : random(2, 9), colour = neon();
      const drip = temp(make('div', `position:fixed;left:${x}px;top:${y}px;width:${width}px;height:${random(80, innerHeight * 0.75)}px;z-index:997;pointer-events:none;`
        + `transform-origin:top;border-radius:0 0 ${width}px ${width}px;mix-blend-mode:${blend()};background:linear-gradient(${colour},${colour} 55%,${neon()} 85%,transparent)`, document.body));
      drip.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: random(2200, 6000), delay: random(0, 1500), easing: 'cubic-bezier(.3,0,.7,1)', fill: 'both' });
    }
  };
  const smear = () => {
    for (const source of drawings()) {
      const copy = temp(ghost(source, source.getBoundingClientRect(), `transform-origin:top;mix-blend-mode:${blend()};opacity:.7`));
      copy.animate([{ transform: 'none', filter: 'blur(0) hue-rotate(0deg)' }, { transform: `translateY(${random(20, 80)}px) scaleY(${random(1.6, 2.8)}) skewX(${random(-9, 9)}deg)`, filter: 'blur(2px) hue-rotate(300deg)' }],
        { duration: random(5000, 9000), fill: 'both', easing: 'ease-in' });
    }
  };
  // Acid stains: soft colour blobs that swell and drift, turning the page inside out underneath.
  const stain = (count) => {
    for (let i = 0; i < count; i++) {
      const size = random(18, 55);
      const blob = temp(make('div', `position:fixed;left:${random(-10, 90)}vw;top:${random(-10, 85)}vh;width:${size}vmax;height:${size * random(0.6, 1)}vmax;z-index:997;pointer-events:none;`
        + `border-radius:${random(35, 65)}% ${random(35, 65)}% ${random(35, 65)}% ${random(35, 65)}%;mix-blend-mode:${blend()};filter:blur(10px);`
        + `background:radial-gradient(circle,${neon()},${neon()} 45%,transparent 70%)`, document.body));
      blob.animate([{ transform: 'scale(.4) rotate(0deg)', filter: 'blur(10px) hue-rotate(0deg)' },
        { transform: `translate(${random(-20, 20)}vw,${random(-15, 25)}vh) scale(1.4) rotate(${random(-180, 180)}deg)`, filter: 'blur(16px) hue-rotate(360deg)' }],
        { duration: random(3500, 7000), delay: random(0, 1200), fill: 'both', easing: 'ease-out' });
    }
  };
  // A tired tube monitor: fine scanlines and a bright bar rolling down the screen.
  const tube = () => {
    temp(make('div', 'position:fixed;inset:0;z-index:1000;pointer-events:none;opacity:.22;background:repeating-linear-gradient(0deg,#000 0 1px,transparent 1px 4px)', document.body));
    const roll = temp(make('div', 'position:fixed;left:0;right:0;top:0;height:18vh;z-index:1000;pointer-events:none;mix-blend-mode:difference;'
      + 'background:linear-gradient(transparent,rgba(0,240,255,.35),rgba(255,0,200,.35),transparent)', document.body));
    roll.animate([{ transform: 'translateY(-20vh)' }, { transform: 'translateY(110vh)' }], { duration: 3400, iterations: Infinity });
  };

  // Short bursts with calm gaps between them: never more than about two changes a second.
  const burst = () => {
    if (!stage || stage > 3) return;
    const blocks = onScreen('main > *, main h2, main h3, main li, .topbar').sort(() => Math.random() - 0.5);
    blocks.slice(0, Math.floor(random(1, 3 + stage * 2))).forEach(shove);
    blocks.slice(-Math.ceil(random(0, 1 + stage))).forEach(scramble);
    tear();
    const count = Math.floor(random(1, 4 + stage * 3));
    for (let i = 0; i < count; i++) band();
    setTimeout(restore, random(90, 380));
    nextBurst = setTimeout(burst, random(650, 2600 - stage * 500));
  };

  // Letters come loose and fall, in waves. A patch hides each original while its copy drops.
  const drop = (share, most, spread) => {
    const letters = [];
    for (const block of onScreen('main h1, main h2, main h3, main p, main li, main td, main summary')) {
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (let i = 0; i < node.data.length; i++) {
          if (!node.data[i].trim() || Math.random() > share) continue;
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const rect = range.getBoundingClientRect();
          if (rect.width && rect.top > 60 && rect.bottom < innerHeight) letters.push({ text: node.data[i], rect, style: getComputedStyle(node.parentElement) });
        }
      }
    }
    letters.sort(() => Math.random() - 0.5).slice(0, most).forEach(({ text, rect, style }) => {
      const delay = random(0, spread * 1000);
      const box = `position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;`;
      make('span', box + 'background:var(--bg)', layer).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay, fill: 'both' });
      const falling = make('span', box + `font:${style.fontWeight} ${style.fontSize}/${rect.height}px ${style.fontFamily};color:${style.color};white-space:pre`, layer);
      falling.textContent = text;
      if (Math.random() < 0.55) { const c = neon(); falling.style.color = c; falling.style.textShadow = `0 0 6px ${c}, 3px 0 ${neon()}`; }
      falling.animate([{ transform: 'none' }, { transform: `translate(${random(-40, 40)}px, ${innerHeight - rect.bottom - random(0, 50)}px) rotate(${random(-220, 220)}deg)` }],
        { duration: random(700, 1500), delay, easing: 'cubic-bezier(.5,0,1,.7)', fill: 'both' });
    });
  };

  const reset = () => {
    stage = 0;
    clearTimeout(nextBurst);
    live.forEach((el) => el.remove());
    live.clear();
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
    layer = make('div', 'position:fixed;inset:0;z-index:998;pointer-events:none;overflow:hidden', document.body);
    layer.setAttribute('aria-hidden', 'true');
    tube();
    burst();
    // The stages overlap: letters are already dropping and the drawings dripping while the page is still twitching.
    later(() => { drop(0.07, 90, 4); bleed(14); }, 2500);
    later(() => { stage = 2; drop(0.3, 320, 5); smear(); bleed(26); stain(4); }, STAGE_SECONDS * 1000);
    later(() => { stage = 3; drop(0.4, 260, 6); smear(); bleed(40, true); stain(7); }, STAGE_SECONDS * 1700);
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
