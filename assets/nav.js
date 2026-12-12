// Course navigation: one manifest, injected into every page.
// To add a page, add one line to PAGES below (path is relative to the workspace root).
(function () {
  const PAGES = [
    { group: 'Start', items: [
      { t: 'Home: Senior front-end interview prep', p: 'index.html' },
      { t: 'Start here: the course in order', p: 'reference/start-here.html' },
      { t: 'Course map (syllabus)', p: 'reference/syllabus.html' },
    ]},
    { group: 'Part 1 · JavaScript engine', seq: true, items: [
      { t: 'What is running?', p: 'lessons/0054-execution-context-and-scope.html' },
      { t: 'What does this name mean?', p: 'lessons/0003-scope-closures.html' },
      { t: 'What is this?', p: 'lessons/0004-this-binding.html' },
      { t: 'Prototypes, classes and objects', p: 'lessons/0005-prototypes-classes.html' },
      { t: 'Copying, equality and immutability', p: 'lessons/0006-copying-equality-immutability.html' },
      { t: 'JavaScript quirks', p: 'lessons/0098-javascript-quirks.html' },
      { t: 'The event loop: tasks, microtasks, rendering', p: 'lessons/0001-event-loop.html' },
      { t: 'Promises and async/await in depth', p: 'lessons/0002-promises-async-await.html' },
      { t: 'Debounce and throttle', p: 'lessons/0007-debounce-throttle.html' },
      { t: 'Mock interview 1: JavaScript', p: 'lessons/0008-mock-1-javascript.html' },
    ]},
    { group: 'Part 2 · Browser and platform', seq: true, items: [
      { t: 'The rendering pipeline', p: 'lessons/0010-rendering-pipeline.html' },
      { t: 'CSS layout: Flexbox, Grid, responsive', p: 'lessons/0015-css-layout.html' },
      { t: 'DOM events and listener hygiene', p: 'lessons/0009-dom-events.html' },
      { t: 'DOM traversal and MutationObserver', p: 'lessons/0047-dom-traversal-mutationobserver.html' },
      { t: 'Shadow DOM, forms, native overrides', p: 'lessons/0048-shadow-dom-forms-native-overrides.html' },
      { t: 'Accessibility', p: 'lessons/0014-accessibility.html' },
      { t: 'Networking, caching and storage', p: 'lessons/0012-networking-storage.html' },
      { t: 'Front-end security', p: 'lessons/0013-frontend-security.html' },
      { t: 'Browser memory leaks', p: 'lessons/0049-browser-memory-leaks.html' },
      { t: 'Web performance and Core Web Vitals', p: 'lessons/0011-web-performance.html' },
      { t: 'Mock interview 2: browser', p: 'lessons/0016-mock-2-browser.html' },
    ]},
    { group: 'Modern CSS', seq: true, items: [
      { t: 'The cascade, specificity and layers', p: 'lessons/0099-css-cascade.html' },
      { t: 'Boxes, positioning and stacking', p: 'lessons/0100-css-boxes-positioning-stacking.html' },
      { t: 'Responsive layout and theming', p: 'lessons/0101-css-responsive-theming.html' },
      { t: 'Motion and rendering', p: 'lessons/0102-css-motion-rendering.html' },
    ]},
    { group: 'Part 3 · Algorithms', seq: true, items: [
      { t: 'Big-O, arrays and hash maps', p: 'lessons/0017-big-o-arrays-hashmaps.html' },
      { t: 'Recursion, trees and deep diff', p: 'lessons/0018-recursion-trees-deep-diff.html' },
      { t: 'Stacks, queues, graphs, BFS/DFS', p: 'lessons/0019-stacks-queues-graphs.html' },
      { t: 'Two pointers, sliding window, sorting, binary search', p: 'lessons/0020-algorithm-patterns.html' },
      { t: 'Build-it-yourself utilities', p: 'lessons/0021-build-it-yourself-utilities.html' },
      { t: 'Mock interview 3: live coding', p: 'lessons/0022-mock-3-live-coding.html' },
    ]},
    { group: 'Part 4 · TypeScript', seq: true, items: [
      { t: 'TypeScript generics', p: 'lessons/0023-typescript-generics.html' },
      { t: 'Discriminated unions and typed APIs', p: 'lessons/0024-discriminated-unions-typed-apis.html' },
      { t: 'Utility, mapped and conditional types', p: 'lessons/0025-utility-mapped-conditional-types.html' },
    ]},
    { group: 'Part 5 · Design and architecture', seq: true, items: [
      { t: 'SOLID and friends', p: 'lessons/0026-solid-and-principles.html' },
      { t: 'Design patterns in front-end code', p: 'lessons/0027-design-patterns.html' },
      { t: 'Singleton', p: 'lessons/0055-singleton-and-java-vs-javascript.html' },
      { t: 'Front-end architecture at scale', p: 'lessons/0028-frontend-architecture-at-scale.html' },
      { t: 'Testing strategy and Storybook', p: 'lessons/0029-testing-strategy-storybook.html' },
      { t: 'Multi-CMS front end', p: 'lessons/0034-multi-cms-frontend.html' },
    ]},
    { group: 'Part 6 · System design', seq: true, items: [
      { t: 'How to run a system-design interview', p: 'lessons/0036-system-design-method.html' },
      { t: 'Front-end system design case', p: 'lessons/0037-frontend-system-design-case.html' },
      { t: 'Back-end primer: money is hard', p: 'lessons/0038-backend-primer-money.html' },
      { t: 'Concurrency and consistency', p: 'lessons/0039-concurrency-consistency.html' },
      { t: 'Multi-currency accounts and FX', p: 'lessons/0040-multi-currency-fx.html' },
      { t: 'Transfers and onboarding at scale', p: 'lessons/0041-transfers-onboarding.html' },
      { t: 'Cards: authorisation, fraud, settlement', p: 'lessons/0042-cards-auth-fraud-settlement.html' },
      { t: 'Scam detection and trading', p: 'lessons/0043-scam-detection-trading.html' },
    ]},
    { group: 'Part 7 · Behavioural and final mock', seq: true, items: [
      { t: 'Senior and Staff behavioural', p: 'lessons/0044-behavioural-senior-staff.html' },
      { t: 'Final mock: full loop', p: 'lessons/0045-final-mock.html' },
    ]},
    { group: 'Track · React: mental model', seq: true, items: [
      { t: 'Elements and UI as a function', p: 'lessons/0056-react-elements.html' },
      { t: 'JSX syntax; render, compile, commit', p: 'lessons/0057-react-jsx.html' },
      { t: 'Components, props and purity', p: 'lessons/0058-react-props-purity.html' },
      { t: 'State snapshots and batching', p: 'lessons/0059-react-state-batching.html' },
      { t: 'Render, commit and re-renders', p: 'lessons/0060-react-render-commit.html' },
      { t: 'Reconciliation, keys, state identity', p: 'lessons/0061-react-reconciliation-keys.html' },
      { t: 'Effects as synchronisation', p: 'lessons/0062-react-effects.html' },
      { t: 'React mock 1: fundamentals', p: 'lessons/0063-react-mock-1.html' },
    ]},
    { group: 'Track · React: hooks and data flow', seq: true, items: [
      { t: 'Refs, DOM and layout effects', p: 'lessons/0064-react-refs-layout-effects.html' },
      { t: 'Stale closures and Effect Events', p: 'lessons/0065-react-stale-closures-effect-events.html' },
      { t: 'useReducer and state modelling', p: 'lessons/0066-react-use-reducer.html' },
      { t: 'Context, DI and services', p: 'lessons/0067-react-context-di.html' },
      { t: 'Custom hooks and composition', p: 'lessons/0068-react-custom-hooks-composition.html' },
      { t: 'External stores', p: 'lessons/0069-react-external-stores.html' },
      { t: 'React mock 2: state and reuse', p: 'lessons/0070-react-mock-2.html' },
    ]},
    { group: 'Track · React: internals and performance', seq: true, items: [
      { t: 'Fiber and the work loop', p: 'lessons/0071-react-fiber.html' },
      { t: 'How hooks work inside', p: 'lessons/0072-react-hooks-internals.html' },
      { t: 'Concurrent rendering', p: 'lessons/0073-react-concurrent.html' },
      { t: 'memo, useMemo, useCallback', p: 'lessons/0074-react-memoisation.html' },
      { t: 'The React Compiler', p: 'lessons/0075-react-compiler.html' },
      { t: 'Performance: measure, then fix', p: 'lessons/0076-react-performance.html' },
      { t: 'React mock 3: internals and performance', p: 'lessons/0077-react-mock-3.html' },
    ]},
    { group: 'Track · React: modern and senior', seq: true, items: [
      { t: 'Suspense and data fetching', p: 'lessons/0078-react-suspense-data.html' },
      { t: 'Actions and forms', p: 'lessons/0079-react-actions-forms.html' },
      { t: 'Server Components and SSR', p: 'lessons/0080-react-server-components.html' },
      { t: 'New APIs and legacy React', p: 'lessons/0081-react-new-apis.html' },
      { t: 'Testing React components', p: 'lessons/0082-react-testing.html' },
      { t: 'TypeScript with React', p: 'lessons/0083-react-typescript.html' },
      { t: 'Architecture, errors, accessibility', p: 'lessons/0084-react-architecture.html' },
      { t: 'Design a feature end to end', p: 'lessons/0085-react-design-a-feature.html' },
    ]},
    { group: 'Track · React: ecosystem', seq: true, items: [
      { t: 'Vite, hooks linter, DevTools', p: 'lessons/0086-react-tooling.html' },
      { t: 'Zustand and Jotai', p: 'lessons/0087-react-zustand-jotai.html' },
      { t: 'TanStack Query', p: 'lessons/0088-react-tanstack-query.html' },
      { t: 'Routing', p: 'lessons/0089-react-routing.html' },
      { t: 'Forms: React Hook Form and Zod', p: 'lessons/0090-react-forms-libraries.html' },
      { t: 'Redux Toolkit', p: 'lessons/0032-redux-toolkit.html' },
      { t: 'GraphQL and Apollo Client', p: 'lessons/0033-graphql-apollo.html' },
      { t: 'UI libraries: headless or styled', p: 'lessons/0091-react-ui-libraries.html' },
      { t: 'Styling React apps', p: 'lessons/0092-react-styling.html' },
      { t: 'Testing tools: Vitest to Playwright', p: 'lessons/0093-react-testing-tools.html' },
      { t: 'Next.js App Router essentials', p: 'lessons/0094-react-nextjs.html' },
      { t: 'Tables, virtual lists, utilities, motion', p: 'lessons/0095-react-tables-virtual-utilities.html' },
      { t: 'React mock 4: the whole track', p: 'lessons/0096-react-mock-4.html' },
    ]},
    { group: 'Track · React and friends', seq: true, items: [
      { t: 'React answers 1: search, re-renders, leaks', p: 'lessons/0030-react-answers-1.html' },
      { t: 'React answers 2: state across navigation, forms', p: 'lessons/0031-react-answers-2-state-across-navigation.html' },
      { t: 'React trade-offs: 14 senior questions', p: 'lessons/0046-react-trade-offs.html' },
      { t: 'Mock interview: TypeScript, architecture and frameworks', p: 'lessons/0035-mock-4-frameworks.html' },
    ]},
    { group: 'Track · Browser extensions', seq: true, items: [
      { t: 'Architecture, MV3, service worker', p: 'lessons/0050-extensions-architecture-mv3.html' },
      { t: 'Content scripts, worlds, iframes', p: 'lessons/0051-extensions-content-scripts-worlds-iframes.html' },
      { t: 'Messaging, permissions, security', p: 'lessons/0052-extensions-messaging-permissions-security.html' },
      { t: 'Design exercise and mock', p: 'lessons/0053-extensions-design-exercise.html' },
    ]},
    { group: 'Track · Full stack', seq: true, items: [
      { t: 'Java vs JavaScript', p: 'lessons/0097-java-vs-javascript.html' },
    ]},
    { group: 'Reference', items: [
      { t: 'The final checklist', p: 'reference/checklist.html' },
      { t: 'Interview question bank', p: 'reference/question-bank.html' },
      { t: 'Glossary', p: 'reference/glossary.html' },
      { t: 'DOM internals cheat sheet', p: 'reference/dom-internals.html' },
      { t: 'Browser extensions cheat sheet', p: 'reference/browser-extensions.html' },
      { t: 'Event loop cheat sheet', p: 'reference/event-loop.html' },
      { t: 'JavaScript core cheat sheet', p: 'reference/javascript-core.html' },
      { t: 'Browser and platform cheat sheet', p: 'reference/browser-platform.html' },
      { t: 'Algorithms cheat sheet', p: 'reference/algorithms.html' },
      { t: 'TypeScript cheat sheet', p: 'reference/typescript.html' },
      { t: 'Principles and patterns cheat sheet', p: 'reference/principles-patterns.html' },
      { t: 'React vocabulary', p: 'reference/react-vocabulary.html' },
      { t: 'JSX cheat sheet', p: 'reference/react-jsx-syntax.html' },
      { t: 'React, Redux, GraphQL cheat sheet', p: 'reference/react-redux-graphql.html' },
      { t: 'System design cheat sheet', p: 'reference/system-design.html' },
    ]},
    { group: 'History', items: [
      { t: 'Changelog', p: 'reference/changelog.html' },
    ]},
  ];
  const src = document.currentScript && document.currentScript.src;
  const root = new URL('../', src || location.href).href;
  // The published pages load this file as nav.js?v=…; pass the same version on, so no stale copy is mixed in.
  window.ASSET_V = src && src.includes('?') ? src.slice(src.indexOf('?')) : '';
  const here = location.href.split('#')[0].split('?')[0];
  const url = (p) => new URL(p, root).href;
  // Some hosts serve pages without ".html", so compare both addresses without it.
  const bare = (u) => decodeURI(u).toLowerCase().replace(/\.html$/, '');
  const isHere = (p) => bare(url(p)) === bare(here);
  const seq = PAGES.filter((g) => g.seq).flatMap((g) => g.items);
  // Lesson numbers come from this order and nowhere else (tools/renumber.py writes the same ones into the pages).
  seq.forEach((i, n) => { i.t = `${n + 1} · ${i.t}`; });

  // Pinned state is applied before the drawer exists, so pages do not jump or animate.
  const readPin = () => { try { return localStorage.getItem('navPinned') === '1'; } catch (e) { return false; } };
  const savePin = (v) => { try { localStorage.setItem('navPinned', v ? '1' : '0'); } catch (e) {} };
  document.documentElement.classList.toggle('nav-pinned', readPin());

  window.addEventListener('DOMContentLoaded', () => {
    const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };

    const btn = mk('button', 'nav-toggle', '<span><span aria-hidden="true">☰</span> Menu</span>');
    btn.type = 'button';
    btn.setAttribute('aria-controls', 'course-nav');
    btn.setAttribute('aria-expanded', 'false');
    const veil = mk('div', 'nav-veil');
    const drawer = mk('nav', 'nav-drawer');
    drawer.id = 'course-nav';
    drawer.setAttribute('aria-label', 'Course navigation');
    // Always top right. On a pinned menu, closing also unpins it.
    const close = mk('button', 'nav-close', '✕');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close menu');
    // Pin and close share a bar that stays put, so neither floats over the list.
    const bar0 = drawer.appendChild(mk('div', 'nav-bar'));
    bar0.appendChild(close);
    const pin = mk('button', 'nav-pin');
    pin.type = 'button';
    bar0.appendChild(pin);
    PAGES.forEach((g) => {
      drawer.appendChild(mk('h3', '', g.group));
      const ul = mk('ul');
      g.items.forEach((i) => {
        const li = mk('li');
        const a = mk('a', isHere(i.p) ? 'cur' : '', i.t);
        a.href = url(i.p);
        if (isHere(i.p)) a.setAttribute('aria-current', 'page');
        li.appendChild(a); ul.appendChild(li);
      });
      drawer.appendChild(ul);
    });
    // Two shapes: a slide-over menu (closed: out of reach of Tab and screen readers; open: the rest of the page is),
    // or, pinned on a wide window, a sidebar that is simply part of the page.
    const wide = matchMedia('(min-width: 1100px)');
    const isSidebar = () => wide.matches && document.documentElement.classList.contains('nav-pinned');
    let frozen = [];
    const set = (open, keepFocus) => {
      // Focus was in the menu, or nowhere (tabbed past its edge) while the menu was open.
      const hadFocus = drawer.contains(document.activeElement) || (drawer.classList.contains('open') && document.activeElement === document.body);
      drawer.classList.toggle('open', open);
      veil.classList.toggle('open', open);
      const over = open && !isSidebar();
      btn.setAttribute('aria-expanded', String(over));
      drawer.inert = !open && !isSidebar();
      frozen.forEach((el) => { el.inert = false; });
      frozen = over ? [...document.body.children].filter((el) => !el.inert && el !== drawer && el !== veil && !/^(SCRIPT|DIALOG)$/.test(el.tagName)) : [];
      frozen.forEach((el) => { el.inert = true; });
      if (over) close.focus({ preventScroll: true });
      else if (hadFocus && !keepFocus && !isSidebar()) btn.focus({ preventScroll: true });
    };
    btn.addEventListener('click', () => set(!drawer.classList.contains('open')));
    veil.addEventListener('click', () => { set(false); btn.focus({ preventScroll: true }); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('open') && !document.querySelector('dialog[open]')) set(false); });
    wide.addEventListener('change', () => set(false));
    const coffee = mk('a', 'coffee-top', '☕');
    coffee.href = 'https://buymeacoffee.com/galloween';
    coffee.target = '_blank';
    coffee.rel = 'noopener';
    coffee.dataset.hint = 'Buy me a coffee';
    coffee.setAttribute('aria-label', 'Buy me a coffee (opens in a new tab)');
    // Page header that stays on screen: course title, and where you are.
    const header = mk('header', 'topbar');
    const brand = mk('a', 'brand', 'Senior front-end interview prep');
    brand.href = url('index.html');
    brand.dataset.hint = 'Home page';
    const where = mk('p', 'where');
    const crumbs = document.querySelector('main .crumbs');
    const kicker = document.querySelector('main .kicker');
    const place = seq.findIndex((i) => isHere(i.p));
    // Narrow screens have room for the lesson number only.
    if (crumbs) { where.innerHTML = '<span class="full">' + crumbs.innerHTML + '</span>'; where.append(mk('span', 'short', 'Lesson ' + (place + 1))); }
    else if (kicker) where.textContent = kicker.textContent;
    header.append(brand, where);
    // Everything before <main>, in the order Tab should meet it. The skip link jumps over a pinned menu.
    const content = document.querySelector('main');
    const skip = mk('a', 'skip-link', 'Skip to content');
    skip.href = '#content';
    skip.addEventListener('click', (e) => {
      e.preventDefault();
      if (!content) return;
      content.tabIndex = -1;
      scrollTo({ top: 0, behavior: 'instant' });
      content.focus({ preventScroll: true });
    });
    [skip, btn, drawer, coffee, header, veil].forEach((el) => document.body.insertBefore(el, content));

    const isPinned = () => document.documentElement.classList.contains('nav-pinned');
    const labelPin = () => {
      pin.innerHTML = isPinned() ? 'Unpin menu' : '<span><span aria-hidden="true">📌</span> Pin menu</span>';
      pin.setAttribute('aria-pressed', String(isPinned()));
    };
    pin.addEventListener('click', () => {
      const next = !isPinned();
      document.documentElement.classList.toggle('nav-pinned', next);
      savePin(next); set(false); labelPin();
    });
    labelPin();
    set(false);
    close.addEventListener('click', () => {
      // Only a visible sidebar is unpinned: a narrow window keeps the saved choice for later.
      if (isPinned() && getComputedStyle(pin).display !== 'none') pin.click();
      set(false); btn.focus({ preventScroll: true });
    });
    // Open the list at the current page instead of at the top.
    const cur = drawer.querySelector('a.cur');
    if (cur) drawer.scrollTop += cur.getBoundingClientRect().top - drawer.getBoundingClientRect().top - drawer.clientHeight / 2;

    // Sections of the current page, listed under its menu entry. Read from the headings, so nothing to maintain.
    const heads = [...document.querySelectorAll('main h2, main h3')];
    // "Continue reading" on the start page: the last lesson opened, down to the section.
    const lesson = seq.find((i) => isHere(i.p));
    const remember = (id, section) => {
      if (!lesson) return;
      try { localStorage.setItem('lastRead', JSON.stringify({ url: here + (id ? '#' + id : ''), title: lesson.t, section })); } catch (e) {}
    };
    remember('', '');
    if (cur && heads.length) {
      let generated = false;
      const label = (h) => { const c = h.cloneNode(true); c.querySelectorAll('.tier').forEach((t) => t.remove()); return c.textContent.trim(); };
      heads.forEach((h) => {
        if (h.id) return;
        const base = 's-' + (label(h).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section');
        let id = base;
        for (let n = 2; document.getElementById(id); n++) id = base + '-' + n;
        h.id = id; generated = true;
      });
      const list = mk('ul', 'nav-sections');
      const entries = [];
      let group = null;
      heads.forEach((h) => {
        const li = mk('li');
        const a = mk('a');
        a.textContent = label(h);
        a.href = '#' + h.id;
        // The browser moves the reader to the target itself: do not pull focus back to the Menu button.
        a.addEventListener('click', () => set(false, true));
        li.appendChild(a);
        if (h.tagName === 'H3' && group) {
          if (!group.sub) group.sub = group.li.appendChild(mk('ul'));
          group.sub.appendChild(li);
          entries.push({ h, a, group });
        } else {
          list.appendChild(li);
          const e = { h, a, li };
          e.group = e;
          if (h.tagName === 'H2') group = e;
          entries.push(e);
        }
      });
      const row = cur.parentElement;
      row.classList.add('nav-here');
      const arrow = mk('button', 'nav-arrow');
      arrow.type = 'button';
      arrow.setAttribute('aria-label', 'Sections on this page');
      row.append(arrow, list);
      const show = (open) => { list.hidden = !open; arrow.textContent = open ? '▾' : '▸'; arrow.setAttribute('aria-expanded', String(open)); };
      let open = true;
      try { open = localStorage.getItem('navSections') !== '0'; } catch (e) {}
      show(open);
      arrow.addEventListener('click', () => { show(list.hidden); try { localStorage.setItem('navSections', list.hidden ? '0' : '1'); } catch (e) {} });

      // "You are here": the last heading that has passed the top of the window.
      let active = null;
      const mark = () => {
        const atEnd = scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
        // At the very bottom, short last sections never reach the top: trust the link just followed, else take the last.
        const now = atEnd ? entries.find((e) => '#' + e.h.id === location.hash && e.h.getBoundingClientRect().top >= 0) || entries[entries.length - 1] : entries.filter((e) => e.h.getBoundingClientRect().top <= 160).pop() || null;
        if (now === active) return;
        entries.forEach((e) => { e.a.classList.toggle('on', e === now); e.group.li.classList.toggle('open', !!now && e.group === now.group); });
        active = now;
        remember(now ? now.h.id : '', now ? now.a.textContent : '');
        if (now && !list.hidden) {
          const a = now.a.getBoundingClientRect(), d = drawer.getBoundingClientRect();
          if (a.top < d.top + 40 || a.bottom > d.bottom - 40) drawer.scrollTop += a.top - d.top - drawer.clientHeight / 2;
        }
      };
      let queued = false;
      addEventListener('scroll', () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; mark(); }); }, { passive: true });
      mark();
      // A link to a heading that only just received its id.
      if (generated && location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
    }

    // Every other page can be opened up here too, without visiting it. The lists come from assets/sections.js.
    let sectionData = null;
    const loadSections = () => sectionData || (sectionData = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = root + 'assets/sections.js' + window.ASSET_V;
      s.onload = () => resolve(window.PAGE_SECTIONS || {});
      s.onerror = () => { sectionData = null; reject(new Error('sections')); };
      document.body.appendChild(s);
    }));
    const toggle = (label, openNow, onToggle) => {
      const b = mk('button', 'nav-arrow');
      b.type = 'button';
      b.setAttribute('aria-label', label);
      const show = (open) => { b.textContent = open ? '▾' : '▸'; b.setAttribute('aria-expanded', String(open)); };
      show(openNow);
      b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') !== 'true'; show(open); onToggle(open); });
      return b;
    };
    // Only pages that have sections get an arrow.
    loadSections().then((all) => PAGES.flatMap((g) => g.items).forEach((item) => {
      if (isHere(item.p) || !(all[item.p] || []).length) return;
      const a = [...drawer.querySelectorAll('li > a')].find((x) => x.href === url(item.p));
      if (!a) return;
      const row = a.parentElement;
      row.classList.add('nav-here');
      let list = null;
      row.appendChild(toggle('Sections of ' + a.textContent, false, (open) => {
        if (list) { list.hidden = !open; return; }
        list = row.appendChild(mk('ul', 'nav-sections'));
        list.appendChild(mk('li', 'nav-wait', 'Loading…'));
        loadSections().then((all) => {
          list.textContent = '';
          let parent = null;
          (all[item.p] || []).forEach(([level, id, text]) => {
            const li = mk('li');
            const link = mk('a');
            link.textContent = text;
            link.href = url(item.p) + '#' + id;
            li.appendChild(link);
            if (level === 3 && parent) {
              if (!parent.sub) {
                parent.sub = mk('ul');
                parent.li.classList.add('nav-here');
                const sub = parent.sub;
                parent.li.append(toggle('Subsections', false, (o) => sub.classList.toggle('shown', o)), sub);
              }
              parent.sub.appendChild(li);
            } else {
              list.appendChild(li);
              parent = { li };
            }
          });
        }, () => { list.textContent = ''; list.appendChild(mk('li', 'nav-wait', 'Could not load the list.')); });
      }));
    }), () => {});

    // Banner, part colour and code highlighting.
    const looks = document.createElement('script');
    looks.src = root + 'assets/pretty.js' + window.ASSET_V;
    document.body.appendChild(looks);

    // Wide drawings scroll sideways on a phone instead of shrinking until the labels cannot be read.
    // Narrower drawings get the same treatment only if their smallest text would end up under about 9px.
    document.querySelectorAll('main svg').forEach((svg) => {
      const box = svg.viewBox && svg.viewBox.baseVal;
      if (!box || !box.width) return;
      const sizes = [...svg.querySelectorAll('text')].map((t) => parseFloat(getComputedStyle(t).fontSize)).filter(Boolean);
      const readable = sizes.length ? Math.ceil((9 * box.width) / Math.min(...sizes)) : 0;
      if (box.width < 560 && readable <= 320) return;
      const scrolls = svg.parentElement.closest('[style*="overflow"]');
      if (readable > (scrolls ? parseFloat(svg.style.minWidth) || 320 : 560)) {
        svg.style.setProperty('--min-w', readable + 'px');
        svg.classList.add('min-read');
      }
      if (scrolls) return;
      const wrap = mk('div', 'wide-figure');
      svg.before(wrap);
      wrap.appendChild(svg);
    });

    const h1 = document.querySelector('main h1');
    if (isHere('reference/start-here.html') && h1) {
      let last = null;
      try { last = JSON.parse(localStorage.getItem('lastRead')); } catch (e) {}
      // Only follow a link back into this same site.
      if (last && last.url && new URL(last.url, location.href).origin === location.origin) {
        // One big card: the whole thing is the link.
        const box = mk('a', 'continue');
        box.href = last.url;
        const line = (cls, text) => { const e = mk('span', cls); e.textContent = text; box.appendChild(e); };
        line('go', '▶');
        box.lastChild.setAttribute('aria-hidden', 'true');
        line('label', 'Continue reading');
        line('name', last.title);
        if (last.section) line('at', last.section);
        h1.after(box);
      }
    }

    const idx = seq.findIndex((i) => isHere(i.p));
    const bar = mk('nav', 'pager');
    bar.setAttribute('aria-label', 'Previous and next lesson');
    const link = (i, label, cls) => { const a = mk('a', cls, label + '<span>' + i.t + '</span>'); a.href = url(i.p); return a; };
    if (idx > 0) bar.appendChild(link(seq[idx - 1], '<i aria-hidden="true">←</i> Previous', 'prev'));
    if (idx >= 0 && idx < seq.length - 1) bar.appendChild(link(seq[idx + 1], 'Next <i aria-hidden="true">→</i>', 'next'));
    const quick = mk('p', 'quick');
    quick.innerHTML = ['reference/syllabus.html|Course map', 'reference/question-bank.html|Question bank']
      .map((x) => { const [p, t] = x.split('|'); return '<a href="' + url(p) + '">' + t + '</a>'; }).join(' · ');
    const main = document.querySelector('main') || document.body;
    const credit = () => mk('p', 'credit', '© 2026 <a href="https://github.com/galloween" rel="author">Pasha Golovin</a> · <a href="https://buymeacoffee.com/galloween" target="_blank" rel="noopener"><span aria-hidden="true">☕</span> Buy me a coffee</a>'); // APPROVED-CREDIT
    main.append(bar, quick, credit());
    drawer.appendChild(credit());
    // Tags and search build on the menu, so they load after it.
    ['tags.js', 'search.js'].forEach((f) => {
      const s = document.createElement('script');
      s.src = root + 'assets/' + f + window.ASSET_V;
      s.async = false;
      document.body.appendChild(s);
    });
  });
})();

// Tooltips: load the glossary files, then tips.js (order preserved with async = false).
(function () {
  const base = new URL('./', document.currentScript.src).href;
  const files = ['js-core', 'js-objects', 'dom', 'css', 'platform', 'extensions', 'algorithms', 'ts-arch', 'react', 'react-a', 'react-b', 'react-c', 'react-d', 'react-e', 'react-f', 'systems'].map((n) => 'glossary/' + n + '.js');
  window.GLOSSARY = window.GLOSSARY || [];
  window.addEventListener('DOMContentLoaded', () => {
    [...files, 'tips.js'].forEach((f, i, all) => {
      const s = document.createElement('script');
      s.src = base + f + (window.ASSET_V || '');
      s.async = false;
      if (i === all.length - 1) s.onload = () => window.dispatchEvent(new Event('glossary-ready'));
      document.body.appendChild(s);
    });
  });
})();
