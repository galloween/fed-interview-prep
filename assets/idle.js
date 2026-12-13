// A small joke: leave the page alone and the "monitor" breaks: RGB splitting, neon tear bands, drawings that slice
// and bleed down the screen, letters falling off, acid stains, then a fake crash. All effects overlap and grow.
// Until the crash, any key, click, scroll, movement, focus or selection change stops it. Everything is drawn on top and
// hidden from screen readers, so the page itself (and its text) survives. A button by the credit line turns it off.
(function () {
  // Five minutes of idleness before the first time, and five more after every fake crash in the same visit.
  // Adding ?idle=10 to an address shortens the step, to try it out.
  const tried = Number(new URLSearchParams(location.search).get('idle'));
  const STEP_SECONDS = tried > 0 ? tried : 300;
  const crashes = () => { try { return Number(sessionStorage.getItem('idleCrashes')) || 0; } catch (e) { return 0; } };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let off = false;
  try { off = localStorage.getItem('surprises') === 'off'; } catch (e) {}
  // One shared clock: the parts that switch things on and off all do it on these beats, at most twice a second.
  const BEAT = 500;
  let began = 0;
  const beats = (n) => { const now = performance.now() - began; return (Math.round(now / BEAT) + n) * BEAT - now; };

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
  const temp = (el, ms) => { el.setAttribute('aria-hidden', 'true'); live.add(el); if (ms) later(() => { el.remove(); live.delete(el); }, ms); return el; };

  // Torn bands, split colours and rubbish letters. It keeps going, and gets busier, in later stages.
  // Each band picks its own size, place, effect and moment, so no two bursts look alike.
  const EFFECTS = ['invert(1)', 'invert(1)', 'blur(3px)', 'contrast(2.5)', 'brightness(.55)', 'brightness(1.5)'];
  // Bands of one burst never share a row of the screen: stacked bands would flash that spot several times over.
  const band = (taken) => {
    const tall = Math.random() < 0.12;
    const width = Math.random() < 0.3 ? 100 : random(12, 85);
    const height = tall ? random(50, 130) : Math.random() < 0.45 ? random(2, 7) : random(10, 36);
    const effect = EFFECTS[Math.floor(random(0, tall ? 2 : EFFECTS.length))];
    let top = 0, free = false;
    for (let tries = 0; tries < 8 && !free; tries++) {
      top = random(-0.02, 0.98) * innerHeight;
      free = taken.every(([from, to]) => top + height < from || top > to);
    }
    if (!free) return;
    taken.push([top, top + height]);
    const el = make('div', `position:fixed;left:${width === 100 ? 0 : random(-5, 100 - width + 5)}vw;width:${tall && width > 45 ? width / 2 : width}vw;top:${top}px;height:${height}px;`
      + `z-index:999;pointer-events:none;transform:translateX(${random(-40, 40)}px);`
      // Half the bands bend what is behind them, half paint a neon colour into it.
      + (Math.random() < 0.45 ? `backdrop-filter:${effect};-webkit-backdrop-filter:${effect}`
        : `mix-blend-mode:${blend()};background:linear-gradient(90deg,${neon()},${neon()} ${random(20, 60)}%,transparent ${random(60, 90)}%,${neon()})`), document.body);
    el.setAttribute('aria-hidden', 'true');
    bands.add(el);
    later(() => { el.remove(); bands.delete(el); }, beats(1));
  };
  const shove = (el) => {
    const before = el.style.cssText;
    el.style.transform = `translateX(${random(-24, 24)}px) skewX(${random(-6, 6)}deg)`;
    el.style.textShadow = `${random(-10, -3)}px ${random(-2, 2)}px 0 rgba(255,0,110,.8), ${random(3, 10)}px ${random(-2, 2)}px 0 rgba(0,229,255,.8)`;
    if (Math.random() < 0.3) el.style.color = neon();
    undo.push(() => { el.style.cssText = before; });
  };
  // Rubbish characters are painted over some letters, in the hidden layer: the text itself is never changed.
  const scramble = (el) => {
    const node = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.data.trim() ? 1 : 3) }).nextNode();
    if (!node || !layer) return;
    const style = getComputedStyle(node.parentElement);
    const range = document.createRange();
    for (let i = 0, made = 0; i < node.data.length && made < 60; i++) {
      if (!node.data[i].trim() || Math.random() >= 0.3) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getBoundingClientRect();
      if (!rect.width || rect.bottom < 0 || rect.top > innerHeight) continue;
      const over = make('span', `position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;overflow:hidden;white-space:pre;`
        + `background:var(--bg);color:${style.color};font:${style.fontWeight} ${style.fontSize}/${rect.height}px ${style.fontFamily};text-shadow:${style.textShadow}`, layer);
      over.textContent = NOISE[Math.floor(random(0, NOISE.length))];
      undo.push(() => over.remove());
      made++;
    }
  };
  // The page's drawings are inline SVGs coloured by --art-* variables, so a copy can be repainted in neon.
  const drawings = () => onScreen('svg.soft-banner, svg.section-divider, .cover svg.wide, .cover svg.narrow, main figure svg');
  const ghost = (source, rect, css) => {
    const copy = source.cloneNode(true);
    copy.removeAttribute('id');
    ['class', 'role', 'aria-label', 'aria-labelledby'].forEach((name) => copy.removeAttribute(name));
    copy.querySelectorAll('title, desc').forEach((el) => el.remove());
    copy.setAttribute('aria-hidden', 'true');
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
      const slices = Math.floor(random(2, 3 + stage * 2));
      for (let i = 0; i < slices; i++) {
        // One strip of the drawing per slice, so slices never lie over each other.
        const part = 100 / slices, top = i * part + random(0, part * 0.3), tall = Math.min(random(3, 22), part * 0.7);
        temp(ghost(source, rect, `clip-path:inset(${top}% 0 ${Math.max(0, 100 - top - tall)}% 0);transform:translateX(${random(-60, 60)}px);mix-blend-mode:${blend()}`), beats(1));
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

  // Short bursts with calm gaps. Each starts on one beat and clears on the next, at least two beats apart, and its
  // bands and slices do not overlap: a spot changes at most about twice a second. Change this with care.
  const burst = () => {
    if (!stage || stage > 3) return;
    const blocks = onScreen('main > *, main h2, main h3, main li, .topbar').sort(() => Math.random() - 0.5);
    blocks.slice(0, Math.floor(random(1, 3 + stage * 2))).forEach(shove);
    blocks.slice(-Math.ceil(random(0, 1 + stage))).forEach(scramble);
    tear();
    const taken = [];
    const count = Math.floor(random(1, 4 + stage * 3));
    for (let i = 0; i < count; i++) band(taken);
    later(restore, beats(1));
    nextBurst = setTimeout(burst, beats(2 + Math.floor(random(0, 4 - stage))));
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

  // Corrupted video memory: blocks of noise pile up faster and faster, and whole scanline runs slide sideways.
  const corrupt = (seconds) => {
    const screen = temp(make('canvas', 'position:fixed;inset:0;width:100vw;height:100vh;z-index:999;pointer-events:none', document.body));
    screen.width = innerWidth;
    screen.height = innerHeight;
    const pen = screen.getContext('2d');
    const began = performance.now();
    const snap = (n) => Math.floor(n / 8) * 8;
    const tick = () => {
      if (!screen.isConnected) return;
      const k = Math.min(1, (performance.now() - began) / (seconds * 1000));
      // Old noise keeps being wiped in places, so the collapsing page stays visible through it until the very end.
      for (let i = Math.floor(4 + k * 26); i > 0; i--) pen.clearRect(snap(random(-60, screen.width)), snap(random(0, screen.height)), snap(random(60, 260)), snap(random(16, 90)));
      for (let i = Math.floor(5 + k * k * k * 150); i > 0; i--) {
        const streak = Math.random() < 0.25;
        pen.fillStyle = Math.random() < 0.2 ? (Math.random() < 0.6 ? '#000' : '#fff') : neon();
        pen.fillRect(snap(random(-40, screen.width)), snap(random(0, screen.height)),
          snap(streak ? random(60, 120 + k * 500) : random(8, 16 + k * 70)) || 8, streak ? 8 : snap(random(8, 16 + k * 56)) || 8);
      }
      for (let i = Math.floor(k * 9); i > 0; i--) {
        const y = snap(random(0, screen.height)), h = snap(random(8, 90)) || 8;
        pen.drawImage(screen, 0, y, screen.width, h, snap(random(-90, 90) * (0.3 + k)), y + snap(random(-8, 8) * k), screen.width, h);
      }
      later(tick, beats(1));   // two redraws a second, on the shared beat: fast flashing can trigger seizures
    };
    tick();
  };

  // The page itself comes to bits: every visible piece works loose, sags, turns and slides off.
  let falls = [];
  const crumble = (seconds) => {
    const pieces = onScreen('main h1, main h2, main h3, main p, main li, main pre, main tr, main dt, main dd, main summary, main figure, main svg.soft-banner, .cover > svg, .cta a, .topbar, .kicker, .pager a');
    for (const el of pieces) {
      const lean = random(-1, 1);
      falls.push(el.animate([
        { translate: '0 0', rotate: '0deg', scale: '1 1', filter: 'blur(0)' },
        { translate: `${lean * 30}px ${random(0, 40)}px`, rotate: `${lean * 7}deg`, scale: `${random(0.9, 1.15)} ${random(0.85, 1.1)}`, offset: 0.35 },
        { translate: `${lean * 110}px ${random(80, 260)}px`, rotate: `${lean * random(12, 40)}deg`, scale: `${random(0.6, 1.5)} ${random(0.3, 1.6)}`, offset: 0.7 },
        { translate: `${lean * random(150, 500)}px ${innerHeight * random(0.5, 1.3)}px`, rotate: `${lean * random(60, 260)}deg`, scale: `${random(0.2, 2)} ${random(0.1, 2)}`, filter: 'blur(3px)' },
      ], { duration: seconds * 1000 * random(0.6, 1), delay: random(0, seconds * 350), fill: 'forwards', easing: 'cubic-bezier(.6,0,.9,.6)' }));
    }
  };

  // The tube gives up: the picture folds to a bright line, then to a dot, then nothing.
  const powerOff = () => {
    const black = temp(make('div', 'position:fixed;inset:0;z-index:1001;pointer-events:none', document.body));
    const hole = make('div', 'position:absolute;left:0;top:0;width:100%;height:100%;box-shadow:0 0 0 200vmax #000;border-radius:2px', black);
    hole.animate([
      { transform: 'scale(1, 1)', background: 'transparent' },
      { transform: 'scale(1.02, .006)', background: '#fff', offset: 0.55 },
      { transform: 'scale(.004, .006)', background: '#fff', offset: 0.85 },
      { transform: 'scale(0, 0)', background: '#fff' },
    ], { duration: 1300, fill: 'forwards', easing: 'ease-in' });
  };

  const reset = () => {
    stage = 0;
    clearTimeout(nextBurst);
    live.forEach((el) => el.remove());
    live.clear();
    falls.forEach((a) => a.cancel());
    falls = [];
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
    const focused = document.activeElement;
    reset();
    stage = 4;
    try { sessionStorage.setItem('idleCrashes', String(crashes() + 1)); } catch (e) {}
    dialog = make('dialog', 'box-sizing:border-box;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:24px;background:#000;color:#eee;font:14px/1.7 var(--mono);overflow:auto', document.body);
    dialog.setAttribute('aria-label', 'A pretend crash');
    dialog.setAttribute('aria-describedby', 'crash-note');
    const box = make('div', 'max-width:40rem;margin:14vh auto 0', dialog);
    const [title, trace] = CRASHES[Math.floor(random(0, CRASHES.length))];
    make('p', 'font:800 26px/1.3 var(--display)', box).textContent = title;
    make('div', 'white-space:pre-wrap;color:#9a9aa2', box).textContent = trace;
    const note = make('p', 'color:#9a9aa2', box);
    note.id = 'crash-note';
    note.textContent = 'Only joking. Nothing is broken and nothing was lost.';
    const button = make('button', 'margin-top:16px;font:700 16px var(--display);padding:12px 26px;border-radius:99px;border:0;background:#fff;color:#000;cursor:pointer', box);
    button.type = 'button';
    button.textContent = 'Restart';
    const restart = () => {
      dialog.close();
      dialog.remove();
      dialog = null;
      stage = 0;
      scrollTo({ top: scrolledTo, behavior: 'instant' });
      if (focused && focused.isConnected && focused !== document.body) focused.focus({ preventScroll: true });
      wake();
    };
    button.addEventListener('click', restart);
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); restart(); });
    dialog.showModal();
    button.focus();
  };

  const start = () => {
    stage = 1;
    began = performance.now();
    scrolledTo = scrollY;
    layer = make('div', 'position:fixed;inset:0;z-index:998;pointer-events:none;overflow:hidden', document.body);
    layer.setAttribute('aria-hidden', 'true');
    tube();
    burst();
    // The stages overlap: letters are already dropping and the drawings dripping while the page is still twitching.
    const at = (second, fn) => later(fn, second * 1000);
    at(2.5, () => { drop(0.07, 90, 4); bleed(14); });
    at(7, () => { stage = 2; drop(0.3, 320, 5); smear(); bleed(26); stain(4); });
    at(9, () => corrupt(17));
    at(12, () => { stage = 3; drop(0.4, 260, 6); smear(); bleed(40, true); stain(7); });
    at(16, () => crumble(10));
    at(19, () => { drop(0.9, 500, 5); bleed(60, true); stain(6); });
    at(23, () => { smear(); bleed(80, true); stain(8); });
    at(26.5, powerOff);
    at(28, crash);
  };

  const wake = () => {
    if (stage === 4) return;
    clearTimeout(idleTimer);
    if (stage) reset();
    if (!document.hidden && !off && !calm.matches) idleTimer = setTimeout(start, STEP_SECONDS * (crashes() + 1) * 1000);
  };
  ['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart', 'scroll', 'resize'].forEach((type) => addEventListener(type, wake, { passive: true }));
  ['visibilitychange', 'focusin', 'click', 'selectionchange'].forEach((type) => document.addEventListener(type, wake));

  // The off switch, beside the credit lines (page foot, menu, cover). Hidden for now at the owner's request;
  // to bring it back, set wrap.hidden = calm.matches in paintSwitches.
  const switches = [...document.querySelectorAll('.credit, .cover .foot')].map((line) => {
    const wrap = make('span', '', line);
    wrap.append(' · ');
    const button = make('button', '', wrap);
    button.type = 'button';
    button.className = 'surprise-toggle';
    button.addEventListener('click', () => {
      off = !off;
      try { localStorage.setItem('surprises', off ? 'off' : 'on'); } catch (e) {}
      paintSwitches();
      wake();
    });
    return { wrap, button };
  });
  const paintSwitches = () => switches.forEach(({ wrap, button }) => {
    wrap.hidden = true;
    button.textContent = off ? 'Turn surprises on' : 'Turn surprises off';
  });
  paintSwitches();
  calm.addEventListener('change', () => { paintSwitches(); wake(); });
  wake();
})();
