// Glossary: core JavaScript runtime words (event loop, promises, scope, this). Loaded first.
// Format: see the header of assets/tips.js.
window.GLOSSARY = window.GLOSSARY || [];
(function () {
  const L1 = 'lessons/0001-event-loop.html';
  const L2 = 'lessons/0002-promises-async-await.html';
  const L3 = 'lessons/0003-scope-closures.html';
  const L4 = 'lessons/0004-this-binding.html';
  // Pages where the ambiguous everyday words carry their runtime meaning.
  const RUNTIME = ['0001', '0002', '0003', '0004', '0007', '0008', '0011', '0049', '0054', 'event-loop', 'javascript-core'];

  window.GLOSSARY.push(
    { term: 'call stack', href: L1 + '#memory',
      def: 'The list of functions that are running right now. Last in, first out: the newest call is on top and must return before the one under it continues.', code: 'function a() { b(); }\nfunction b() { console.trace(); }\na(); // trace, top first: b, a, (script)' },
    { term: 'stack', pages: RUNTIME.concat(['0019']), href: L1 + '#memory',
      def: 'A last-in, first-out pile. In the runtime it usually means the call stack.', code: 'const s = [];\ns.push(1); s.push(2);\ns.pop(); // 2: the newest leaves first' },
    { term: 'LIFO', href: L1 + '#memory',
      def: 'Last in, first out: the item added most recently is taken first, like a stack of plates.', code: 'const s = [\'a\', \'b\', \'c\'];\ns.pop(); // \'c\' (last in, first out)' },
    { term: 'queue', aka: ['queues', 'FIFO'], pages: RUNTIME.concat(['0019']), href: L1 + '#memory',
      def: 'A waiting line: first in, first out (FIFO). The event loop keeps queues of work that is waiting for the call stack to become empty.', code: 'const q = [\'a\', \'b\', \'c\'];\nq.shift(); // \'a\' (first in, first out)' },
    { term: 'memory heap', href: L1 + '#memory',
      def: 'The area of memory where objects, arrays and functions live. It is unordered, and it has nothing to do with the heap data structure used for priority queues.', code: 'const a = { n: 1 }; // the object lives on the heap\nconst b = a;        // second reference, same object\nb.n = 2;\na.n;                // 2' },
    { term: 'event loop', href: L1 + '#model',
      def: 'The host\'s endless cycle: take one task, run it, run all microtasks, update the screen if a frame is due, repeat.', code: 'setTimeout(() => console.log(\'task\'));\nqueueMicrotask(() => console.log(\'microtask\'));\nconsole.log(\'sync\');\n// sync, microtask, task' },
    { term: 'task', aka: ['tasks', 'macrotask', 'macrotasks'], pages: RUNTIME, href: L1 + '#macrotask',
      def: 'One unit of work the event loop takes per turn: a script, a timer callback, a user event, a message. People call it a macrotask to contrast it with a microtask.', code: 'setTimeout(() => console.log(\'task 1\'));\nsetTimeout(() => console.log(\'task 2\'));\n// two tasks: microtasks run between them,\n// and the browser may paint between them' },
    { term: 'microtask', aka: ['microtasks'], href: L1 + '#after-stack',
      def: 'A small job, such as a promise reaction, that runs as soon as the current code has finished and before the event loop moves on.', code: 'queueMicrotask(() => console.log(\'B\'));\nPromise.resolve().then(() => console.log(\'C\'));\nconsole.log(\'A\');\n// A, B, C' },
    { term: 'microtask checkpoint', href: L1 + '#after-stack',
      def: 'The moment the microtask queue is emptied completely, including microtasks added while it is being emptied.', code: 'queueMicrotask(() => {\n  console.log(1);\n  queueMicrotask(() => console.log(2)); // same pass\n});\nsetTimeout(() => console.log(3));\n// 1, 2, 3' },
    { term: 'tick', aka: ['ticks'], pages: RUNTIME, href: L1 + '#tick',
      def: 'Loose word, usually one turn of the event loop. Node\'s process.nextTick is different: it runs before the loop moves on.', code: '// Node\nsetTimeout(() => console.log(\'timer\'));\nPromise.resolve().then(() => console.log(\'promise\'));\nprocess.nextTick(() => console.log(\'nextTick\'));\n// CommonJS script: nextTick, promise, timer' },
    { term: 'rendering opportunity', aka: ['rendering step'], href: L1 + '#model',
      def: 'A moment, usually once per screen refresh, when the browser may run animation-frame callbacks, recalculate styles and layout, and paint.', code: 'requestAnimationFrame(() => {\n  // runs just before the next frame is drawn\n  box.style.transform = \'translateX(10px)\';\n});' },
    { term: 'run-to-completion', aka: ['runs to completion', 'run to completion'], href: L1 + '#memory',
      def: 'Once a piece of JavaScript starts, nothing else on the same thread interrupts it until it finishes.', code: 'setTimeout(() => console.log(\'timer\'), 0);\nfor (let i = 0; i < 1e8; i++) {}\nconsole.log(\'loop done\');\n// loop done, timer: nothing interrupts the loop' },
    { term: 'main thread', href: L1 + '#vocab',
      def: 'The single thread that runs a page\'s JavaScript and also handles input, style, layout and much of painting.', code: 'button.onclick = () => {\n  const end = Date.now() + 2000;\n  while (Date.now() < end) {} // page frozen for 2 s\n};' },
    { term: 'host', aka: ['Web APIs'], pages: RUNTIME, href: L1 + '#vocab',
      def: 'The environment around the JavaScript engine (browser or Node). It provides timers, network and events, and puts their callbacks into queues.', code: '// ECMAScript itself has no timers or network.\nsetTimeout(fn, 100); // host: browser or Node\nfetch(\'/api\');       // host\n[1, 2].map(fn);      // the language' },
    { term: 'blocking', aka: ['blocks the main thread', 'block the thread'], pages: RUNTIME, href: L1 + '#tiers',
      def: 'Keeping the thread busy so that nothing else, such as clicks or painting, can happen until you finish.', code: 'const end = Date.now() + 500;\nwhile (Date.now() < end) {}\n// no click or paint for half a second' },
    { term: 'synchronous', aka: ['synchronously'], href: L1 + '#after-stack',
      def: 'Happens right now, in order: the next line does not run until this one is done.', code: 'console.log(1);\n[2].forEach((n) => console.log(n)); // sync callback\nconsole.log(3);\n// 1, 2, 3' },
    { term: 'asynchronous', aka: ['asynchronously'], href: L1 + '#after-stack',
      def: 'Started now, finished later: the code carries on, and the result is delivered by a callback or a promise after the current code has finished.', code: 'console.log(1);\nsetTimeout(() => console.log(2), 0);\nconsole.log(3);\n// 1, 3, 2' },
    { term: 'callback', aka: ['callbacks'], href: L4 + '#callbacks',
      def: 'A function you hand to someone else so that they can call it, either immediately (array map) or later (timer, event, promise).', code: '[1, 2].map((n) => n * 2);       // called now: [2, 4]\nsetTimeout(() => save(), 100);  // called later\nel.addEventListener(\'click\', onClick); // per click' },
    { term: 'long task', aka: ['long tasks'], href: L1 + '#tiers',
      def: 'A task that runs for more than 50 ms. While it runs, the page cannot respond to input or paint.', code: 'new PerformanceObserver((list) => {\n  for (const e of list.getEntries())\n    console.log(e.duration); // each one over 50 ms\n}).observe({ type: \'longtask\', buffered: true });' },
    { term: 'starvation', aka: ['starve', 'starves'], pages: RUNTIME, href: L1 + '#tiers',
      def: 'Some work never gets a turn because other work keeps jumping ahead of it, for example microtasks that keep adding microtasks.', code: 'function spin() { queueMicrotask(spin); }\nsetTimeout(() => console.log(\'never printed\'));\nspin(); // microtasks never run out: page frozen' },
    { term: 'yielding', aka: ['yield to the main thread'], pages: RUNTIME, href: L1 + '#macrotask',
      def: 'Stopping your work for a moment and continuing in a new task, so that input and painting get a turn.', code: 'for (const [i, item] of items.entries()) {\n  process(item);\n  if (i % 100 === 99)\n    await new Promise((r) => setTimeout(r)); // yield\n}' },

    { term: 'pending', pages: ['0001', '0002'], href: L2 + '#model',
      def: 'A promise that has no result yet.', code: 'const p = new Promise((r) => setTimeout(r, 1000));\nconsole.log(p); // Promise { <pending> }' },
    { term: 'fulfilled', pages: ['0001', '0002'], href: L2 + '#model',
      def: 'A promise that succeeded and now holds a value.', code: 'const p = Promise.resolve(42);\np.then((v) => console.log(v)); // 42' },
    { term: 'rejected', pages: ['0001', '0002'], href: L2 + '#model',
      def: 'A promise that failed and now holds a reason, normally an Error.', code: 'const p = Promise.reject(new Error(\'no\'));\np.catch((e) => console.log(e.message)); // \'no\'' },
    { term: 'settled', pages: ['0001', '0002'], href: L2 + '#vocab',
      def: 'Fulfilled or rejected. A settled promise never changes again.', code: 'const r = await Promise.allSettled(\n  [Promise.resolve(1), Promise.reject(\'x\')]);\nr.map((x) => x.status); // [\'fulfilled\', \'rejected\']' },
    { term: 'resolved', pages: ['0002'], href: L2 + '#vocab',
      def: 'The promise\'s fate is locked in: it is settled, or it is following another promise (and may still be pending).', code: 'let later;\nconst inner = new Promise((r) => (later = r));\nconst p = new Promise((r) => r(inner));\n// p is resolved (locked to inner) but still pending\nlater(1); // now p fulfils with 1' },
    { term: 'thenable', aka: ['thenables'], href: L2 + '#vocab',
      def: 'Any object with a then method. Promises treat it like a promise and wait for it.', code: 'const t = { then(resolve) { resolve(7); } };\nawait t; // 7' },
    { term: 'executor', pages: ['0001', '0002'], href: L2 + '#vocab',
      def: 'The function you pass to new Promise. It runs immediately, inside the constructor.', code: 'new Promise((resolve, reject) => console.log(\'A\'));\nconsole.log(\'B\');\n// A, B: the executor runs immediately' },
    { term: 'unhandled rejection', aka: ['unhandled rejections'], href: L2 + '#unhandled',
      def: 'A promise that failed while nothing was listening for the failure.', code: 'Promise.reject(new Error(\'lost\')); // nobody listens\nwindow.addEventListener(\'unhandledrejection\',\n  (e) => console.log(e.reason.message)); // \'lost\'' },

    { term: 'lexical scope', aka: ['lexically scoped', 'lexical scoping'], href: L3 + '#vocab',
      def: 'Which variable a name means is decided by where the code is written, not by who calls it.', code: 'const x = \'outer\';\nfunction show() { console.log(x); }\nfunction run() { const x = \'inner\'; show(); }\nrun(); // \'outer\': decided by where show is written' },
    { term: 'scope chain', href: L3 + '#vocab',
      def: 'The path searched for a name: this scope, then the scope around it, and so on out to the global scope.', code: 'const a = 1;\nfunction f() {\n  const b = 2;\n  return () => a + b; // arrow -> f -> global\n}\nf()(); // 3' },
    { term: 'lexical environment', href: L3 + '#model',
      def: 'The engine\'s record of one scope: its variables plus a link to the surrounding scope.', code: 'function make() {\n  let n = 0;           // in make\'s environment\n  return () => ++n;    // keeps a link to it\n}\nconst next = make(); next(); next(); // 2' },
    { term: 'closure', aka: ['closures'], href: L3 + '#model',
      def: 'A function together with the variables of the place where it was created, which it can still read and change later.', code: 'function counter() {\n  let n = 0;\n  return () => ++n;\n}\nconst c = counter();\nc(); c(); // 2' },
    { term: 'binding', aka: ['bindings'], pages: ['0003', '0054'], href: L3 + '#vocab',
      def: 'The link between a name and the slot holding its value. Closures keep the slot, not a copy of the value.', code: 'let n = 1;\nconst read = () => n;\nn = 2;\nread(); // 2: the slot is captured, not the value' },
    { term: 'hoisting', aka: ['hoisted'], href: L3 + '#decl',
      def: 'Declarations are registered before the code in their scope runs, so the name exists from the start of the scope.', code: 'f();            // \'ok\': whole function hoisted\nconsole.log(v); // undefined: only the var name\nvar v = 1;\nfunction f() { console.log(\'ok\'); }' },
    { term: 'temporal dead zone', aka: ['TDZ'], href: L3 + '#decl',
      def: 'The stretch from the start of a block to its let, const or class line, where the name exists but reading it throws.', code: 'let x = 1;\n{\n  console.log(x); // ReferenceError\n  let x = 2;      // this x shadows the outer one\n}' },
    { term: 'execution context', aka: ['execution contexts'], href: 'lessons/0054-execution-context-and-scope.html#contexts',
      def: 'The engine\'s bookkeeping for one running script, module or function call: where it is, its variables and its this. These are the frames on the call stack.', code: 'function f(n) {\n  // new context: n, this, outer environment\n  return n;\n}\nf(1); f(2); // two calls, two contexts' },
    { term: 'IIFE', href: L3 + '#vocab',
      def: 'Immediately invoked function expression: a function created and called on the spot to get a private scope.', code: 'const id = (() => {\n  let n = 0;        // private\n  return () => ++n;\n})();\nid(); id(); // 2' },

    { term: 'this binding', aka: ['lexical this'], href: L4 + '#model',
      def: 'The value of this for a given call. A regular function gets it from how it is called; an arrow function takes it from the surrounding code.', code: 'const o = {\n  n: 1,\n  plain() { return this.n; },\n  later() { return () => this.n; }, // lexical this\n};\no.plain(); o.later()(); // 1 1' },
    { term: 'receiver', pages: ['0004'], href: L4 + '#callbacks',
      def: 'The object before the dot at the call: in cart.total(), cart is the receiver and becomes this.', code: 'const cart = { sum: 5, total() { return this.sum; } };\ncart.total();       // 5: cart is the receiver\nconst t = cart.total;\nt();                // TypeError in strict mode' },
    { term: 'call site', pages: ['0004'], href: L4 + '#vocab',
      def: 'The place in the code where a function is actually called. It decides what this is.', code: 'function who() { return this?.name; }\nconst a = { name: \'a\', who };\na.who();                   // \'a\'\nwho.call({ name: \'b\' });   // \'b\'' },
    { term: 'strict mode', href: L4 + '#strict',
      def: 'The stricter dialect used by all classes and ES modules. In it, a plain function call has this equal to undefined.', code: '\'use strict\';\nfunction f() { return this; }\nf();     // undefined (sloppy mode: the global object)\nx = 1;   // ReferenceError: no accidental globals' },
    { term: 'bound function', aka: ['bound functions'], href: L4 + '#tiers',
      def: 'The new function returned by bind. Its this is fixed and cannot be changed by call, apply or another bind.', code: 'function f() { return this.n; }\nconst g = f.bind({ n: 1 });\ng.call({ n: 2 });        // 1\ng.bind({ n: 3 })();      // 1' },
  );
})();

window.GLOSSARY.push(
  { term: 'queueMicrotask', href: 'lessons/0001-event-loop.html#after-stack',
    def: 'Puts a function straight onto the microtask queue, without creating a promise of your own.',
    code: 'queueMicrotask(() => console.log(\'soon\'));\nconsole.log(\'now\');\n// now, soon' },
  { term: 'requestAnimationFrame', aka: ['rAF'], href: 'lessons/0001-event-loop.html#queues',
    def: 'Asks the browser to run a callback just before it draws the next frame. The place for visual updates.',
    code: 'function step(t) {\n  box.style.translate = (t / 10 % 200) + \'px\';\n  requestAnimationFrame(step); // once per frame\n}\nrequestAnimationFrame(step);' },
  { term: 'requestIdleCallback', href: 'lessons/0001-event-loop.html#queues',
    def: 'Asks the browser to run low-priority work when it has nothing more urgent to do. It may wait a long time without a timeout, and Safari does not support it by default.',
    code: 'requestIdleCallback((deadline) => {\n  while (deadline.timeRemaining() > 0 && jobs.length)\n    jobs.pop()();\n}, { timeout: 2000 });' },
  { term: 'MessageChannel', href: 'lessons/0001-event-loop.html#set-immediate',
    def: 'Two linked ports; posting a message on one queues a task on the other. A common way to schedule a task without the timer minimum delay.',
    code: 'const ch = new MessageChannel();\nch.port1.onmessage = () => console.log(\'task\');\nch.port2.postMessage(null);\nconsole.log(\'sync\');\n// sync, task' },
  { term: 'setImmediate', href: 'lessons/0001-event-loop.html#set-immediate',
    def: 'Node only (not a web standard): runs a callback in the check phase of the current event loop turn, after I/O.',
    code: '// Node, inside an I/O callback\nfs.readFile(file, () => {\n  setTimeout(() => console.log(\'timeout\'));\n  setImmediate(() => console.log(\'immediate\'));\n}); // immediate, timeout' },
  { term: 'process.nextTick', aka: ['nextTick'], href: 'lessons/0001-event-loop.html#node',
    def: 'Node\'s queue that runs as soon as the current operation ends; from a CommonJS script it runs before promise callbacks.',
    code: 'Promise.resolve().then(() => console.log(\'promise\'));\nprocess.nextTick(() => console.log(\'nextTick\'));\n// CommonJS: nextTick, promise' },
  { term: 'async/await', aka: ['async function', 'async functions'], href: 'lessons/0002-promises-async-await.html#async',
    def: 'Syntax over promises: an async function returns a promise, and await pauses that function (not the thread) until the value settles.',
    code: 'async function f() {\n  console.log(1);\n  await null;\n  console.log(3);\n}\nf(); console.log(2); // 1, 2, 3' },
  { term: 'combinator', aka: ['combinators', 'Promise.all', 'Promise.allSettled', 'Promise.race', 'Promise.any'], href: 'lessons/0002-promises-async-await.html#combinators',
    def: 'A function that turns many promises into one: all, allSettled, race and any.',
    code: 'const a = Promise.resolve(1), b = Promise.reject(\'no\');\nPromise.all([a, b]);        // rejects \'no\'\nPromise.allSettled([a, b]); // both outcomes\nPromise.race([a, b]);       // first settled: 1\nPromise.any([b, a]);        // first fulfilled: 1' },
  { term: 'AggregateError', href: 'lessons/0002-promises-async-await.html#vocab',
    def: 'One error that holds several, in .errors. Promise.any rejects with it when every input rejects.',
    code: 'Promise.any([Promise.reject(1), Promise.reject(2)])\n  .catch((e) => console.log(e.name, e.errors));\n// AggregateError [ 1, 2 ]' },
  { term: 'arrow function', aka: ['arrow functions'], href: 'lessons/0004-this-binding.html#model',
    def: 'The => form of a function. It has no this, arguments or prototype of its own and cannot be called with new.',
    code: 'const o = {\n  n: 1,\n  run() { return [0].map(() => this.n); },\n};\no.run(); // [1]: this comes from run()' },
  { term: 'globalThis', href: 'lessons/0004-this-binding.html#vocab',
    def: 'The standard name for the global object everywhere: window in a page, self in a worker, global in Node.',
    code: 'var a = 1;          // classic browser script\nglobalThis.a;       // 1\nglobalThis === window; // true in a page' },
  { term: 'explicit binding', aka: ['call, apply and bind'], href: 'lessons/0004-this-binding.html#model', pages: ['0004'],
    def: 'Choosing this yourself with call, apply or bind.',
    code: 'function hi(x) { return this.name + x; }\nconst u = { name: \'Ann\' };\nhi.call(u, \'!\');    // \'Ann!\'\nhi.apply(u, [\'?\']); // \'Ann?\'\nhi.bind(u)(\'.\');    // \'Ann.\'' },
);

// Glossary: everyday programming words, for readers who land in the middle of the course.
// Row: [term, aka (split by |), def, code, href, pages (split by space)]
(function () {
  const L = (n, id) => 'lessons/' + n + '.html#' + id;
  const LOOP = L('0001-event-loop', 'model');
  const MEM = L('0001-event-loop', 'memory');
  const PROM = L('0002-promises-async-await', 'model');
  const SCOPE = L('0003-scope-closures', 'model');
  const THIS = L('0004-this-binding', 'model');
  const CLS = L('0005-prototypes-classes', 'classes');
  const COPY = L('0006-copying-equality-immutability', 'model');
  const IMM = L('0006-copying-equality-immutability', 'immutability');
  const EQ = L('0006-copying-equality-immutability', 'equality');
  const EV = L('0009-dom-events', 'model');
  const DOM = L('0009-dom-events', 'vocab');
  const RENDER = L('0010-rendering-pipeline', 'model');
  const PERF = L('0011-web-performance', 'fixes');
  const HTTP = L('0012-networking-storage', 'http');
  const STORE = L('0012-networking-storage', 'storage');
  const COOKIE = L('0012-networking-storage', 'cookies');
  const SEC = L('0013-frontend-security', 'tokens');
  const ALGO = L('0017-big-o-arrays-hashmaps', 'vocab');
  const TREE = L('0018-recursion-trees-deep-diff', 'basics');
  const BUILD = L('0021-build-it-yourself-utilities', 'model');
  const TS = L('0023-typescript-generics', 'model');
  const UNION = L('0024-discriminated-unions-typed-apis', 'model');
  const ARCH = L('0028-frontend-architecture-at-scale', 'model');
  const RX = L('0007-debounce-throttle', 'rxjs');

  const KEYBOARD = '0009 0011 0014 0015 0029';
  const DATAKEY = '0005 0006 0007 0012 0017 0018 0019 0020 0021 0022 0023 0024 0025 0030 0031 0032 0033 0034 0035 0036 0037 0038 0039 0040 0041 0042 0043 0045 0046 0049 javascript-core react-redux-graphql system-design typescript algorithms';
  const ARRAYS = '0002 0008 0017 0018 0019 0020 0021 0022 0031 0046 algorithms';
  const SCOPES = '0002 0003 0004 0008 0049 0054 0055 javascript-core';
  const AUTH = '0012 0013 0016 0032 0033 0034 0040 0050 0051 0052 0053 browser-platform browser-extensions react-redux-graphql question-bank syllabus';
  const DI = '0005 0008 0023 0026 0027 0035 0055 typescript principles';
  const REFS = '0003 0004 0005 0006 0008 0009 0016 0017 0018 0021 0030 0031 0032 0033 0035 0046 0048 0049 0054 0055 javascript-core';
  const PAGEFREEZE = '0001 0002 0008 0011 0019 0047 event-loop';
  const HOLDFREEZE = '0029 0040 0041 0042 0043 0044 system-design';
  const NODEJS = '0001 0002 0003 0054 0055 event-loop javascript-core';

  const rows = [
    // Values and names
    ['value', 'values', 'Any piece of data a program can hold or pass around: a number, a string, an object, a function and so on.', "const n = 42;      // 42 is the value\nconst s = 'hi';", COPY],
    ['variable', 'variables', 'A name that holds a value. With let it can be reassigned later; with const it cannot.', 'let total = 0;\ntotal = 5;       // reassigned\nconst max = 10;  // fixed binding', SCOPE],
    ['constant', 'constants', 'A name bound once and never reassigned. In JavaScript, const does not stop the object it holds from changing.', 'const user = { n: 1 };\nuser.n = 2;   // allowed\n// user = {}; // TypeError', IMM, '0001 0002 0003 0004 0005 0006 0007 0008 0009 0018 0021 0023 0024 0025 0047 0048 0049 0054 0055 javascript-core event-loop typescript'],
    ['object', 'objects', 'A collection of named values (properties). Arrays and functions are objects too.', "const user = { name: 'Ada', age: 36 };\nuser.name; // 'Ada'", COPY],
    ['property', 'properties', 'A named value on an object (in CSS, one setting such as color).', "const car = { colour: 'red' };\ncar.colour; // the property 'colour'", COPY],
    ['method', 'methods', 'A function stored as a property of an object, usually called as object.method().', 'const n = { x: 2, double() { return this.x * 2; } };\nn.double(); // 4', THIS, '0001 0002 0003 0004 0005 0006 0007 0008 0009 0010 0011 0012 0013 0014 0015 0017 0018 0019 0020 0021 0022 0023 0024 0025 0026 0027 0029 0030 0031 0032 0033 0046 0047 0048 0049 0050 0051 0052 0054 0055 javascript-core typescript'],
    ['array', 'arrays', 'An ordered list of values, read by position starting at 0.', "const a = ['x', 'y'];\na[0];     // 'x'\na.length; // 2", ALGO],
    ['string', 'strings', 'A piece of text.', "const s = 'hello';\ns.length; // 5", ALGO],
    ['boolean', 'booleans', 'A value that is either true or false.', 'const ready = 3 > 2; // true', EQ],
    ['null', '', 'A value that means "deliberately nothing".', "let selected = null; // nothing chosen yet\ntypeof null;         // 'object' (an old quirk)", EQ],
    ['undefined', '', 'The value of something that has not been given a value, such as a missing property.', 'const o = {};\no.x; // undefined', EQ],
    ['truthy', 'falsy|truthiness', 'Whether a value counts as true or false in a condition. false, 0, -0, 0n, "", null, undefined and NaN are falsy; everything else is truthy.', 'Boolean([]); // true\nBoolean(0);  // false', EQ],
    ['nullish', 'nullish coalescing', 'Meaning null or undefined, and nothing else.', '0 ?? 5;    // 0\nnull ?? 5; // 5\n0 || 5;    // 5', EQ],
    ['optional chaining', '', 'The ?. operator: read a property or call a function only if the thing before it is not null or undefined.', 'const u = null;\nu?.name; // undefined, no error', EQ],
    ['equality', 'strict equality|loose equality', 'Whether two values count as the same. === compares without converting types; objects are equal only if they are the same object.', "1 === '1'; // false\n1 == '1';  // true\n({}) === ({}); // false", EQ],
    ['reference', 'references|referenced|referencing', 'A link to an object rather than a copy of it. Two names can refer to the same object.', 'const a = { n: 1 };\nconst b = a; // same object\nb.n = 2;     // a.n is 2 too', COPY, REFS],
    ['instance', 'instances', 'One concrete object created from a class or constructor.', 'class Dog {}\nconst a = new Dog(), b = new Dog(); // two instances\na === b; // false', CLS, '0001 0002 0003 0004 0005 0006 0007 0008 0009 0010 0011 0012 0013 0014 0015 0017 0018 0019 0020 0021 0022 0023 0024 0025 0026 0027 0029 0030 0031 0032 0033 0046 0047 0048 0049 0050 0051 0052 0054 0055 javascript-core typescript'],
    ['class', 'classes', 'A template for creating objects that share methods.', "class Dog {\n  bark() { return 'woof'; }\n}\nnew Dog().bark();", CLS, DI + ' 0003 0004 0006 0018 0019 0049 0054 javascript-core'],
    ['CSS class', 'class|classes', 'A label in the HTML class attribute that CSS rules and scripts can target.', '<p class="hint">…</p>\n.hint { color: grey; }', L('0015-css-layout', 'arch'), '0009 0010 0014 0015 0047 0048'],
    ['constructor', 'constructors', 'The function that sets up a new object when you write new.', 'class P { constructor(name) { this.name = name; } }\nnew P(\'Ada\').name; // \'Ada\'', CLS],
    ['inheritance', 'inherit|inherits|inherited|subclass|subclasses', 'One class or object getting behaviour from another, in JavaScript through the prototype chain.', 'class A { hi() { return 1; } }\nclass B extends A {}\nnew B().hi(); // 1', CLS],
    ['literal', 'literals|object literal|object literals|array literal', 'A value written directly in the code, such as 5, \'a\', [1, 2] or { x: 1 }.', "const n = 5;          // number literal\nconst o = { x: 1 };   // object literal", CLS],
    ['template literal', 'template literals|template string|template strings', 'A string in backticks that can hold ${} placeholders and span lines.', "const who = 'Ada';\n`Hello ${who}`; // 'Hello Ada'", TS],
    ['template', 'templates', 'A reusable shape with blanks to fill in; in Angular and HTML, the markup of a piece of UI.', '<!-- Angular template -->\n<p>Hello {{ name }}</p>', DOM],
    ['global', 'globals|global object|global variable|global variables', 'Visible from everywhere in the program. Shared globals can be read and changed by any code, including other scripts.', "var a = 1; // in a classic script: window.a\nglobalThis.setTimeout; // a global", SCOPE],
    ['key (object property)', 'key|keys|keyed', 'A name or id used to look something up or identify it: an object property, a Map entry, a list item or a database row.', "const m = new Map([['gbp', 10]]);\nm.get('gbp'); // 'gbp' is the key", ALGO, DATAKEY],
    ['key (keyboard)', 'key|keys|key press|key presses', 'A button on the keyboard; code learns which one from event.key.', "input.addEventListener('keydown', (e) => {\n  if (e.key === 'Enter') submit();\n});", L('0014-accessibility', 'keyboard'), KEYBOARD],
    ['index (position)', 'index|indexes|indices|indexed', 'The position of an item in a list, counted from 0.', "const a = ['x', 'y'];\na[1];         // index 1 is 'y'\na.indexOf('y'); // 1", ALGO, ARRAYS],
    ['database index', 'index|indexes|indices|indexed|search index', 'An extra sorted lookup structure that lets a database or search engine find rows without reading them all.', 'CREATE INDEX idx_tx_account\n  ON transactions (account_id, created_at);', L('0038-backend-primer-money', 'vocab'), '0036 0037 0038 0039 0040 0041 0042 0043 system-design'],
    // Functions and syntax
    ['function', 'functions', 'A reusable block of code that you call with inputs and that can give back a result.', 'function add(a, b) { return a + b; }\nadd(2, 3); // 5', SCOPE],
    ['parameter', 'parameters', 'A name in a function definition that receives a value when the function is called.', 'function greet(name) {} // name: parameter\ngreet(\'Ada\');           // \'Ada\': argument', SCOPE],
    ['argument', 'arguments', 'A value you pass to a function when calling it.', "Math.max(3, 7); // 3 and 7 are arguments", SCOPE],
    ['return value', 'return values', 'What a function hands back to its caller. Without a return statement it is undefined.', 'const sq = (x) => x * x;\nsq(4); // return value: 16', SCOPE],
    ['caller', 'callers', 'The code that called the function.', 'function f() {}\nfunction g() { f(); } // g is the caller of f', MEM],
    ['call', 'calls|called|calling|invoke|invokes|invoked|invocation', 'To run a function, by writing its name followed by parentheses.', "const hi = () => 'hi';\nhi(); // this is a call", MEM],
    ['constructor function', '', 'An ordinary function meant to be called with new to create objects.', 'function P(n) { this.n = n; }\nnew P(1).n; // 1', CLS],
    ['expression', 'expressions', 'Any piece of code that produces a value.', '2 + 2\nuser.name\nok ? 1 : 0', SCOPE],
    ['statement', 'statements', 'One complete instruction, such as a declaration, an if or a loop (in SQL, one command).', 'const x = 1;      // statement\nif (x) log(x);    // statement', SCOPE],
    ['declaration', 'declarations|declare|declares|declared|declaring', 'Code that introduces a name: const, let, var, function or class (in TypeScript also type and interface).', 'let count;          // declaration\ncount = 1;          // assignment', L('0003-scope-closures', 'vocab'), '0001 0002 0003 0004 0005 0006 0007 0008 0009 0018 0021 0023 0024 0025 0047 0048 0049 0054 0055 javascript-core event-loop typescript'],
    ['assignment', 'assign|assigns|assigned|assigning|reassign|reassigned|reassignment', 'Giving a name or property a value with =.', 'let n = 1;\nn = 2; // reassignment', SCOPE],
    ['operator', 'operators', 'A symbol or keyword that works on values, such as +, ===, typeof or ??. In RxJS, a function that transforms a stream.', "typeof 'a';  // 'string'\nsource$.pipe(map((x) => x * 2));", RX, '0004 0006 0007 0018 0023 0025 0031 0032 0055 javascript-core typescript'],
    ['keyword', 'keywords', 'A word the language reserves for itself, such as const, return or await.', '// const, if, return, new, await', SCOPE],
    ['syntax', '', 'The rules for how code must be written.', '({ a: 1 })  // an object\n{ a: 1 }    // at the start of a line: a block', SCOPE],
    ['destructuring', 'destructure|destructures|destructured', 'Syntax that pulls values out of an object or array into separate names.', 'const { id, name } = user;\nconst [first, second] = list;', COPY],
    ['spread syntax', 'spread|spreads|spreading', 'The ... syntax that copies the items of an array or the properties of an object into a new one. The copy is shallow.', 'const b = { ...a, done: true };\nconst c = [...list, 4];', L('0006-copying-equality-immutability', 'shallow'), '0005 0006 0017 0018 0021 0025 0030 0031 0032 0046 0055 javascript-core'],
    ['rest parameters', 'rest parameter|rest args', 'The ...name syntax that gathers the remaining arguments into an array.', 'function f(first, ...others) { return others; }\nf(1, 2, 3); // [2, 3]', BUILD],
    ['higher-order function', 'higher-order functions', 'A function that takes a function as an argument or returns one.', '[1, 2].map((x) => x * 2);\nconst once = (fn) => { /* returns a new fn */ };', BUILD],
    ['pure function', 'pure functions|purity', 'A function whose result depends only on its inputs and that changes nothing outside itself.', 'const add = (a, b) => a + b;     // pure\nconst now = () => Date.now();    // not pure', L('0032-redux-toolkit', 'model')],
    ['side effect', 'side effects', 'Anything a function does besides returning a value: a network call, a DOM change, writing a variable outside it.', "let n = 0;\nconst bump = () => { n += 1; }; // side effect", L('0030-react-answers-1', 'vocab')],
    ['wrapper', 'wrappers|wrap|wraps|wrapped|wrapping', 'Code placed around other code to add behaviour, without changing the original.', 'const logged = (fn) => (...args) => {\n  console.log(args);\n  return fn(...args);\n};', BUILD],
    ['mutation', 'mutate|mutates|mutated|mutating|mutations|mutable|mutability', 'Changing an existing object or array in place instead of making a new one.', 'const a = [1];\na.push(2);             // mutates a\nconst b = [...a, 3];   // new array', IMM],
    ['copy', 'copies|copied|copying', 'A second value made from the first. A shallow copy still shares the nested objects.', 'const a = { in: { n: 1 } };\nconst b = { ...a };\nb.in === a.in; // true', L('0006-copying-equality-immutability', 'shallow'), '0006 javascript-core'],
    // Iteration
    ['iterate', 'iterates|iterated|iterating|iteration|iterations|loop over|loops over', 'To go through items one at a time.', 'for (const x of [1, 2, 3]) console.log(x);', ALGO],
    ['iterable', 'iterables|iterator|iterators', 'An iterable is anything for...of can loop over (array, string, Map, Set); its iterator hands out the items one by one.', "const it = 'ab'[Symbol.iterator]();\nit.next(); // { value: 'a', done: false }", ALGO],
    ['generator', 'generators|generator function', 'A function (function*) that can pause at each yield and resume later.', 'function* two() { yield 1; yield 2; }\n[...two()]; // [1, 2]', BUILD],
    // Scope, modules, tooling
    ['scope', 'scopes|scoped', 'The region of code where a name can be seen.', 'if (true) { const x = 1; }\n// x is not visible here', SCOPE, SCOPES],
    ['module', 'modules|ES module|ES modules|ESM', 'A file with its own scope: it shares only what it exports and runs once, however many files import it.', "// math.js\nexport const add = (a, b) => a + b;\n// app.js\nimport { add } from './math.js';", L('0055-singleton-and-java-vs-javascript', 'model')],
    ['CommonJS', 'CJS', 'The older Node.js module system, using require() and module.exports.', "const fs = require('node:fs');\nmodule.exports = { read };", L('0055-singleton-and-java-vs-javascript', 'model')],
    ['import', 'imports|imported|importing', 'Bring something another module exports into this file.', "import { debounce } from './utils.js';\nconst lazy = () => import('./chart.js');", L('0055-singleton-and-java-vs-javascript', 'model')],
    ['export', 'exports|exported|exporting', 'Make something from this module available for other files to import.', "export const VERSION = '1';\nexport default class App {}", L('0055-singleton-and-java-vs-javascript', 'model'), '0028 0032 0055 javascript-core principles'],
    ['dependency', 'dependencies', 'Something a piece of code needs in order to work, such as a package, a service or a value passed in.', "import dayjs from 'dayjs'; // package dependency\nnew Report(api);           // api is a dependency", L('0026-solid-and-principles', 'dip')],
    ['package', 'packages|npm package', 'A bundle of code with a name and version that you install, usually from npm.', 'npm install rxjs\n// package.json lists it under "dependencies"', ARCH],
    ['library', 'libraries', 'Code written by others (or shared by your team) that you call from your own.', "import { map } from 'rxjs';", ARCH],
    ['framework', 'frameworks', 'A structure that runs your code for you, such as Angular or React: it decides when your functions are called.', '@Component({ selector: \'app-x\', template: \'…\' })\nclass X {}', L('0035-mock-4-frameworks', 'rubric'), '0001 0009 0011 0021 0026 0027 0028 0030 0035 0046 0047 0048 0055'],
    ['bundle', 'bundles|bundled|bundling|bundler|bundlers', 'The file or files a build tool makes by joining your modules, ready for the browser to download.', 'npx esbuild app.js --bundle --outfile=dist.js', PERF],
    ['build', 'build step|builds', 'The step that turns source code into the files that are actually shipped.', 'ng build   # type-check, bundle, minify', ARCH, '0011 0015 0025 0028 0029 0050 principles'],
    ['polyfill', 'polyfills|polyfilled|polyfilling', 'Code that adds a feature an older browser or runtime lacks.', 'if (!Array.prototype.at) {\n  Array.prototype.at = function (i) {\n    return this[i < 0 ? this.length + i : i];\n  };\n}', BUILD],
    ['transpile', 'transpiles|transpiled|transpiler|transpilation', 'Translate source code into other source code, such as TypeScript into JavaScript.', 'const n: number = 1;  // TypeScript\nconst n = 1;          // output', TS],
    ['compile time', 'compile-time|compiler|compiles|compiled|compile', 'While the code is being checked and translated, before it runs.', "const n: number = 'a'; // error at compile time", TS],
    ['runtime', 'run time|run-time', 'While the program is actually running; also the environment that runs it, such as a browser or Node.js.', 'JSON.parse(text); // bad text fails at runtime', UNION],
    ['engine', 'engines|JavaScript engine|V8', 'The program that executes JavaScript, such as V8 in Chrome and Node.', '// Chrome, Node: V8\n// Safari: JavaScriptCore; Firefox: SpiderMonkey', MEM, '0001 0002 0003 0004 0005 0006 0007 0008 0009 0018 0021 0023 0024 0025 0047 0048 0049 0054 0055 javascript-core event-loop typescript 0010 0011'],
    ['Node.js', 'Node', 'A runtime that runs JavaScript outside the browser, on servers and developer machines.', '$ node server.js', L('0001-event-loop', 'node'), NODEJS],
    ['sandbox', 'sandboxes|sandboxed|sandboxing', 'A restricted environment where code runs without access to what lies outside it.', '<iframe sandbox="allow-scripts" src="widget.html">\n</iframe>', L('0013-frontend-security', 'other')],
    ['DevTools', 'developer tools', 'The inspector built into the browser: elements, console, network, performance and memory panels.', "// F12, or Cmd+Option+I on a Mac\nconsole.log('shows in the Console panel');", L('0049-browser-memory-leaks', 'devtools')],
    ['lint', 'linter|linting|lints', 'Automatic checking of source code for likely mistakes and style problems, without running it.', 'npx eslint src/', ARCH],
    ['API', 'APIs', 'The set of operations one piece of software offers to others: functions, or endpoints on a server.', "navigator.clipboard.writeText('hi'); // browser API\nfetch('/api/users');                  // web API", HTTP],
    // Errors
    ['exception', 'exceptions|throw|throws|thrown|throwing', 'An error raised with throw. It climbs the call stack until a catch handles it.', "try {\n  throw new Error('nope');\n} catch (e) { console.log(e.message); }", L('0002-promises-async-await', 'unhandled')],
    ['stack trace', 'stack traces', 'The list of function calls that led to a point, usually printed with an error.', "new Error('x').stack; // where it was created", MEM],
    // Async
    ['promise', 'promises|promise chain', 'An object standing for a result that will arrive later: it fulfils with a value or rejects with an error.', 'const p = fetch(\'/api\');\np.then((res) => res.json()).catch(report);', PROM],
    ['await', 'awaits|awaited|awaiting', 'Pause this async function until a promise settles; the rest of the program keeps running.', "async function f() {\n  const r = await fetch('/api');\n}", PROM],
    ['event', 'events', 'A notice that something happened, such as a click or a message, which code can react to.', "button.addEventListener('click', (event) => {});", EV],
    ['handler', 'handlers|event handler|event handlers', 'A function that runs in response to an event or request.', 'button.onclick = () => save(); // handler', EV],
    ['listener', 'listeners|event listener|event listeners', 'A function registered to be called every time an event happens. Remove it when done, or it can keep memory alive.', "el.addEventListener('click', onClick);\nel.removeEventListener('click', onClick);", EV],
    ['subscription', 'subscriptions|subscribe|subscribes|subscribed|subscriber|subscribers|unsubscribe|unsubscribes|unsubscribed', 'Registering to be told about future values or changes. Unsubscribing stops it.', 'const sub = source$.subscribe(render);\nsub.unsubscribe();', RX, '0001 0007 0008 0009 0021 0027 0030 0031 0032 0033 0047 0049 0055 react-redux-graphql'],
    ['observable', 'observables', 'An RxJS stream of values over time; nothing happens until you subscribe.', 'const n$ = of(1, 2, 3);\nn$.subscribe((n) => console.log(n));', RX],
    ['RxJS', '', 'A library for working with streams of events and data using observables and operators.', 'input$.pipe(debounceTime(300), switchMap(search));', RX],
    ['stream', 'streams|streaming|streamed', 'Data that arrives piece by piece over time instead of all at once.', 'for await (const chunk of response.body) use(chunk);', L('0012-networking-storage', 'realtime')],
    ['timer', 'timers|timeout|timeouts', 'A request to run something after a delay (or repeatedly), or the limit after which you stop waiting.', 'const id = setTimeout(save, 500);\nclearTimeout(id);', LOOP],
    ['retry', 'retries|retried|retrying', 'Trying a failed operation again, usually after a pause and only a limited number of times.', 'for (let i = 0; i < 3; i++) {\n  try { return await send(); }\n  catch { await sleep(2 ** i * 100); }\n}', L('0021-build-it-yourself-utilities', 'retry')],
    ['fallback', 'fallbacks', 'What is used when the preferred thing is missing or fails.', "const name = user.nickname ?? 'Guest';", EQ],
    ['thread', 'threads', 'One line of execution. A browser page runs JavaScript, layout and input on a single main thread.', "const w = new Worker('w.js'); // another thread", LOOP],
    ['worker', 'workers', 'A separate thread or process that does work away from the main one.', "const w = new Worker('sum.js');\nw.postMessage([1, 2, 3]);", PERF],
    ['concurrency', 'concurrent|concurrently|parallel|parallelism', 'Several jobs in progress over the same period. In parallel means literally at the same instant.', 'await Promise.all([getUser(), getCards()]);', BUILD],
    ['atomic', 'atomically|atomicity', 'Happening completely or not at all, with no half-done state visible to others.', "UPDATE accounts SET bal = bal - 50\n WHERE id = 1 AND bal >= 50;", L('0039-concurrency-consistency', 'fixes')],
    ['memory leak', 'memory leaks', 'Memory that is no longer needed but is still referenced, so it can never be freed.', "addEventListener('resize', this.onResize);\n// never removed: the component stays alive", L('0049-browser-memory-leaks', 'sources')],
    ['leak', 'leaks|leaked|leaking', 'Memory that is no longer needed but still referenced, so it is never freed.', "addEventListener('resize', this.onResize);\n// never removed", L('0049-browser-memory-leaks', 'sources'), '0007 0008 0009 0021 0047 0048 0049'],
    // Web
    ['URL', 'URLs', 'The address of something on the web: scheme, host, path, query and fragment.', "new URL('https://a.com/p?q=1').searchParams.get('q'); // '1'", HTTP],
    ['HTTP', 'HTTPS', 'The request and response protocol of the web; HTTPS is the same over an encrypted connection.', 'GET /users HTTP/1.1\nHost: api.example.com', HTTP],
    ['request', 'requests', 'A message a client sends to a server asking for something.', "fetch('/api/pay', { method: 'POST', body });", HTTP, '0001 0002 0007 0010 0011 0012 0013 0016 0021 0027 0030 0031 0032 0033 0034 0037 0038 0039 0040 0041 0050 0051 0052 0053 browser-platform system-design react-redux-graphql'],
    ['response', 'responses', 'What the server sends back: a status code, headers and usually a body.', 'const res = await fetch(url);\nres.status; // 200', HTTP, '0001 0002 0007 0010 0011 0012 0013 0016 0021 0027 0030 0031 0032 0033 0034 0037 0038 0039 0040 0041 0050 0051 0052 0053 browser-platform system-design react-redux-graphql'],
    ['header', 'headers', 'A name and value sent with a request or response, describing it.', 'Content-Type: application/json\nCache-Control: no-store', HTTP, '0011 0012 0013 0016 0027 0032 0033 0034 0038 0039 0050 0052 browser-platform'],
    ['payload', 'payloads', 'The actual data carried by a request, message or action, as opposed to its envelope.', "{ type: 'add', payload: { id: 1 } }", HTTP],
    ['endpoint', 'endpoints', 'One URL (often with a method) where a server offers an operation.', 'GET /accounts/:id\nPOST /transfers', HTTP],
    ['client', 'clients|client-side', 'The side that asks: usually the browser or app, as opposed to the server.', '// client\nawait fetch(\'/api\'); // the server answers', HTTP],
    ['server', 'servers|server-side', 'The program or machine that receives requests and sends responses.', "createServer((req, res) => res.end('ok'))\n  .listen(3000);", HTTP],
    ['backend', 'back end|back-end', 'The server side: APIs, business rules and databases.', '// browser (front end) -> API (back end) -> database', L('0038-backend-primer-money', 'model')],
    ['front end', 'frontend|front-end', 'The part that runs on the user\'s device: the pages, styles and scripts.', '// HTML + CSS + JavaScript in the browser', L('0037-frontend-system-design-case', 'arch')],
    ['database', 'databases|DB', 'A program that stores data durably and answers queries about it.', 'SELECT balance FROM accounts WHERE id = 7;', L('0038-backend-primer-money', 'vocab')],
    ['query', 'queries|queried|querying', 'A question put to a data source: SQL, a GraphQL read, a selector, or the part of a URL after ?.', "el.querySelector('.item');\n/search?q=shoes", L('0033-graphql-apollo', 'basics')],
    ['JSON', '', 'A text format for data: objects, arrays, strings, numbers, booleans and null.', "JSON.parse('{\"a\":1}').a; // 1", HTTP],
    ['serialise', 'serialize|serialises|serializes|serialised|serialized|serialising|serializing|serialisation|serialization|deserialise|deserialize|deserialised|deserialized|deserialization|deserialisation', 'Turn a value into text or bytes so it can be stored or sent (deserialise turns it back).', "const s = JSON.stringify({ a: 1 });\nJSON.parse(s).a; // 1", STORE],
    ['parse', 'parses|parsed|parsing|parser', 'Read text and turn it into a structure the program can use.', "Number.parseInt('42px', 10); // 42\nJSON.parse('[1,2]');", RENDER],
    ['validate', 'validates|validated|validating|validation', 'Check that data has the expected shape and allowed values before trusting it.', 'const user = UserSchema.parse(json); // throws if wrong', L('0024-discriminated-unions-typed-apis', 'narrowing')],
    ['sanitise', 'sanitize|sanitizes|sanitized|sanitizing|sanitizer|sanitization|sanitisation', 'Remove or neutralise the dangerous parts of untrusted input, such as scripts in HTML.', 'const clean = DOMPurify.sanitize(dirty);', L('0013-frontend-security', 'xss')],
    ['cookie', 'cookies', 'A small named value the browser stores for a site and sends back with later requests to it.', 'Set-Cookie: sid=abc; HttpOnly; Secure;\n  SameSite=Lax', COOKIE],
    ['session', 'sessions', 'One continuous visit by a user, often remembered by the server after login.', 'Set-Cookie: sid=abc; HttpOnly\n// server looks up sid', COOKIE, '0012 0013 0016 0050 0052 browser-platform'],
    ['authentication', 'authenticate|authenticates|authenticated|authenticating', 'Proving who you are. Deciding what you may do is authorisation.', 'POST /login -> session cookie or token', SEC],
    ['token (auth)', 'token|tokens', 'A string the server issues that proves who you are or what you may do.', "fetch('/api', { headers: {\n  Authorization: `Bearer ${token}` } });", SEC, AUTH],
    ['token (dependency injection)', 'token|tokens', 'A unique value, often a class or an InjectionToken, used to ask the injector for a dependency.', "const API_URL = new InjectionToken<string>('api');\nconst url = inject(API_URL);", L('0027-design-patterns', 'creational'), DI],
    ['design token', 'design tokens', 'A named design value, such as a colour or spacing step, shared by design and code.', ':root { --space-2: 8px; --brand: #0a5; }', L('0028-frontend-architecture-at-scale', 'model')],
    ['cache', 'caches|cached|caching', 'A store of earlier results kept close by, to avoid fetching or computing them again. It can go out of date.', 'const cache = new Map();\ncache.set(id, user);', L('0012-networking-storage', 'caching')],
    // Page and UI
    ['browser', 'browsers', 'The program that loads and runs web pages, such as Chrome, Firefox or Safari.', '', RENDER],
    ['HTML', 'markup', 'The language that describes the structure and content of a web page.', '<button type="submit">Send</button>', DOM],
    ['CSS', '', 'The language that describes how a page looks: colours, sizes and layout.', 'button { color: white; background: navy; }', L('0015-css-layout', 'model')],
    ['selector (CSS)', 'selector|selectors', 'A pattern that picks elements, used by CSS rules and querySelector.', "document.querySelectorAll('nav a.active');", L('0047-dom-traversal-mutationobserver', 'traverse'), '0009 0010 0014 0015 0029 0047 0048'],
    ['attribute', 'attributes', 'A name="value" written on an HTML tag. A DOM property is the live value on the object.', "input.getAttribute('value'); // initial\ninput.value;                 // current", DOM],
    ['iframe', 'iframes', 'An element that shows another page inside this one.', '<iframe src="https://pay.example.com"></iframe>', L('0051-extensions-content-scripts-worlds-iframes', 'iframes')],
    ['viewport', '', 'The part of the page visible in the window right now.', 'innerWidth;  // viewport width in px', L('0015-css-layout', 'responsive')],
    ['paint', 'paints|painted|painting', 'The browser drawing pixels for the page.', 'requestAnimationFrame(() => {\n  // runs before the next paint\n});', RENDER],
    ['frame', 'frames', 'One update of the screen; at 60 Hz there is one about every 16.7 ms.', 'requestAnimationFrame(draw); // once per frame', RENDER, '0001 0007 0010 0011 0016 0037 0043 event-loop'],
    ['array element', 'element|elements', 'One item in an array or list.', 'const a = [5, 6];\na[0]; // the first element', ALGO, '0006 0017 0018 0019 0020 0021 0022 algorithms'],
    ['tree node', 'node|nodes', 'One item in a tree or graph, together with its links to others.', 'const node = { id: 1, children: [] };', TREE, '0018 0019 0020 0022 algorithms'],
    ['component', 'components', 'A self-contained, reusable piece of user interface with its own template and logic.', "@Component({ selector: 'app-hi', template: 'Hi' })\nclass HiComponent {}", ARCH],
    ['render', 'renders|rendering|rendered', 'To turn data or markup into what appears on screen.', 'list.innerHTML = \'\';\nfor (const t of todos) list.append(row(t));', RENDER],
    ['middleware', '', 'Code that sits between a request (or action) and its final handler, and can inspect, change or stop it.', "app.use((req, res, next) => {\n  log(req.url); next();\n});", L('0027-design-patterns', 'behavioural')],
    ['change detection', '', 'How Angular finds out that data changed and updates the screen.', '@Component({\n  changeDetection: ChangeDetectionStrategy.OnPush,\n})', PERF],
    ['OnPush', '', 'The default Angular change detection since v22 (the older check-everything behaviour is now called Eager). It checks a component only when an input reference changes, an event fires in it, or a signal or async pipe marks it.', '@Component({\n  changeDetection: ChangeDetectionStrategy.OnPush,\n})', PERF],
    ['signal (reactive)', 'signals', 'A value holder that tells whatever reads it when it changes (used by Angular).', 'const n = signal(1);\nconst double = computed(() => n() * 2);', L('0021-build-it-yourself-utilities', 'signal'), '0011 0016 0021 0027 0030 0031'],
    ['AbortSignal', 'signal', 'The object you pass to fetch or addEventListener so that an AbortController can cancel it.', 'const c = new AbortController();\nfetch(url, { signal: c.signal });\nc.abort();', EV, '0009 0049'],
    // Types
    ['TypeScript', '', 'JavaScript with type annotations that are checked before running and then removed.', 'const n: number = 1;', TS],
    ['JavaScript', '', 'The programming language of web pages; it also runs on servers with Node.js.', "console.log('hello');", LOOP],
    ['type', 'types|typed', 'A description of what kind of value something is and what you can do with it.', 'type User = { id: number; name: string };', TS, '0023 0024 0025 typescript'],
    ['annotation', 'annotations|annotate|annotated', 'A type written by you, after a colon.', 'let total: number = 0; // ": number"', TS, '0023 0024 0025 typescript'],
    ['interface', 'interfaces', 'The shape something promises to have: which properties and methods, not how they work.', 'interface Logger { log(msg: string): void }', L('0026-solid-and-principles', 'isp'), '0023 0024 0025 0026 0027 0029 typescript principles'],
    ['union', 'unions|union type|union types', 'A type meaning "one of these".', "type Status = 'idle' | 'loading' | 'error';", UNION, '0023 0024 0025 0027 0032 typescript'],
    // Interview and design
    ['trade-off', 'trade-offs|tradeoff|tradeoffs', 'Gaining one thing by giving up another; interviewers want to hear which you chose and why.', '// a cache: faster reads, but data can be stale', L('0046-react-trade-offs', 'method')],
    ['edge case', 'edge cases', 'An unusual input or situation at the limits, where bugs like to hide.', 'sum([]);        // empty\ndebounce(fn, 0); // zero delay', L('0017-big-o-arrays-hashmaps', 'method')],
    ['refactor', 'refactors|refactored|refactoring', 'Restructuring code without changing what it does.', '// extract a function, rename, remove duplication', L('0026-solid-and-principles', 'srp')],
  ];
  rows.forEach(([term, aka, def, code, href, pages]) => {
    const g = { term, aka: aka ? aka.split('|') : [], def, href };
    if (code) g.code = code;
    if (pages) g.pages = pages.split(' ');
    window.GLOSSARY.push(g);
  });

  // "freeze" and "frozen" mean something else away from the JavaScript pages.
  window.GLOSSARY.push(
    { term: 'frozen page', aka: ['freeze', 'freezes', 'freezing', 'frozen'], pages: PAGEFREEZE.split(' '), href: LOOP,
      def: 'A page that stops responding because the main thread is busy: no clicks, no painting.', code: 'while (true) {} // the tab freezes' },
    { term: 'freeze (hold still)', aka: ['freeze', 'freezes', 'freezing', 'frozen'], pages: HOLDFREEZE.split(' '),
      def: 'To stop something from changing or moving for a while, such as a card, an account, a price or a code base.' }
  );
})();


// Glossary: titles of the lessons' vocabulary lists that had no entry of their own.
// Row: [page, title, extra aka (split by |), def, code, href]
(function () {
  const href = (file, id) => 'lessons/' + file + '.html#' + (id || 'vocab');
  const F = {
    '0004': '0004-this-binding', '0005': '0005-prototypes-classes', '0007': '0007-debounce-throttle', '0009': '0009-dom-events',
    '0010': '0010-rendering-pipeline', '0012': '0012-networking-storage', '0013': '0013-frontend-security', '0014': '0014-accessibility',
    '0015': '0015-css-layout', '0017': '0017-big-o-arrays-hashmaps', '0021': '0021-build-it-yourself-utilities', '0026': '0026-solid-and-principles', '0027': '0027-design-patterns',
    '0028': '0028-frontend-architecture-at-scale', '0029': '0029-testing-strategy-storybook', '0033': '0033-graphql-apollo',
    '0034': '0034-multi-cms-frontend', '0036': '0036-system-design-method', '0037': '0037-frontend-system-design-case',
    '0038': '0038-backend-primer-money', '0039': '0039-concurrency-consistency', '0040': '0040-multi-currency-fx',
    '0041': '0041-transfers-onboarding', '0042': '0042-cards-auth-fraud-settlement', '0043': '0043-scam-detection-trading',
    '0044': '0044-behavioural-senior-staff', '0046': '0046-react-trade-offs', '0047': '0047-dom-traversal-mutationobserver',
    '0048': '0048-shadow-dom-forms-native-overrides', '0049': '0049-browser-memory-leaks', '0051': '0051-extensions-content-scripts-worlds-iframes',
    '0052': '0052-extensions-messaging-permissions-security', '0053': '0053-extensions-design-exercise',
    '0054': '0054-execution-context-and-scope', '0055': '0055-singleton-and-java-vs-javascript', '0097': '0097-java-vs-javascript',
  };
  [
    ['0004', 'Runtime binding', '', 'The value of this is chosen when a function is called, by how it is called, not where it was written.', 'const a = { n: 1, f() { return this?.n; } };\na.f();           // 1\nconst g = a.f;\ng();             // undefined: no object before the dot'],
    ['0004', 'Default binding', '', 'A plain call, fn(): this is undefined in strict mode, or the global object otherwise.', "function f() { 'use strict'; return this; }\nf(); // undefined"],
    ['0004', 'Implicit binding', '', 'A method call, obj.fn(): this is the object before the dot.', 'const o = { n: 1, f() { return this.n; } };\no.f(); // 1'],
    ['0004', 'new binding', '', 'A call with new: this is the freshly created object, which is returned.', 'function P(n) { this.n = n; }\nnew P(1).n; // 1'],
    ['0005', 'F.prototype', '', 'The object a function gives as prototype to everything created with new F().', 'function F() {}\nObject.getPrototypeOf(new F()) === F.prototype; // true'],
    ['0007', 'cancel / flush', '', 'Methods on a debounced function: cancel drops the waiting call, flush runs it now.', 'const save = debounce(send, 500);\nsave(draft);\nsave.flush();  // send now\nsave.cancel(); // or drop it'],
    ['0007', 'debounceTime / throttleTime / auditTime', 'debounceTime|throttleTime|auditTime', 'RxJS rate limiters: wait for a quiet gap; emit first then ignore for a while; or emit the latest value at the end of each window.', 'input$.pipe(debounceTime(300));\nscroll$.pipe(throttleTime(100));\nmove$.pipe(auditTime(100));'],
    ['0009', 'Phases', '', 'The three stages of an event dispatch: capture (down), target, bubble (up).', "el.addEventListener('click', f, { capture: true }); // capture\nel.addEventListener('click', g);                    // bubble"],
    ['0010', 'Style (recalculate style)', 'recalculate style', 'The step where the browser works out which CSS rules apply to each element and their final values.', "el.classList.add('open'); // styles are recalculated\ngetComputedStyle(el).width; // forces it now"],
    ['0012', 'Fresh / stale', '', 'A cached response is fresh while it is within max-age and can be used without asking; after that it is stale.', 'Cache-Control: max-age=60\n// 0-60 s: fresh; later: stale, revalidate'],
    ['0012', 'Validator / conditional request', '', 'A validator (ETag or Last-Modified) lets the browser ask for a file only if it changed; an unchanged one gets 304.', 'GET /a.js\nIf-None-Match: "v7"\n\nHTTP/1.1 304 Not Modified'],
    ['0012', 'Private vs shared cache', '', 'A private cache belongs to one user (the browser); a shared one, such as a CDN, serves many.', 'Cache-Control: private, max-age=60  // browser only\nCache-Control: public, s-maxage=600 // CDN too'],
    ['0013', 'Site', '', 'The scheme plus the registrable domain. Subdomains are the same site but different origins.', '// same site, different origins\nhttps://app.bank.com\nhttps://api.bank.com'],
    ['0014', 'Focus management', '', 'Moving keyboard focus on purpose when the screen changes, and giving it back afterwards.', 'const opener = document.activeElement;\ndialog.showModal();\ndialog.onclose = () => opener.focus();'],
    ['0014', 'WCAG 2.2 / POUR', 'POUR', 'The accessibility standard and its four principles: perceivable, operable, understandable, robust.', '<img src="chart.png" alt="Sales rose 4%">  <!-- perceivable -->\n<button>Send</button>  <!-- operable by keyboard -->'],
    ['0015', 'Formatting context', '', 'The set of layout rules an element applies to its children: block, inline, flex or grid.', '.row { display: flex; }        /* flex formatting context */\n.box { display: flow-root; }   /* new block context */'],
    ['0015', 'Mobile-first', '', 'Write the narrow-screen styles as the default and add wider layouts with min-width queries.', '.list { display: block; }\n@media (min-width: 40rem) {\n  .list { display: grid; }\n}'],
    ['0017', 'Insertion order', '', 'Map and Set keep items in the order they were added; so do string keys of objects (integer keys come first).', "const m = new Map([['b', 1], ['a', 2]]);\n[...m.keys()]; // ['b', 'a']\nObject.keys({ b: 1, 2: 0 }); // ['2', 'b']"],
    ['0026', 'Reason to change / actor', 'reason to change', 'In the single responsibility principle: the one group of people whose requests would make this module change.', '// finance changes the sum, design changes the look\ncalcFees(tx);      // owned by finance\nrenderFees(fees);  // owned by UI'],
    ['0027', 'Creational / structural / behavioural', 'creational|structural|behavioural', 'The three pattern families: how objects are made, how they are fitted together, and how they communicate.', '// creational: factory\n// structural: adapter\n// behavioural: observer'],
    ['0028', 'Project graph, affected, task cache', 'project graph|task cache', 'What a monorepo tool knows: which projects depend on which, which a change affects, and results it can reuse.', 'nx graph\nnx affected -t test  # only what the change touches\n# unchanged inputs: output comes from cache'],
    ['0029', 'Story, args, CSF', 'CSF', 'A story is one saved state of a component; args are its inputs; CSF is the file format that exports stories.', "export default { component: Button };\nexport const Disabled = { args: { disabled: true } };"],
    ['0029', 'a11y addon', '', 'A Storybook add-on that runs automated accessibility checks on each story.', "// .storybook/main.ts\naddons: ['@storybook/addon-a11y']"],
    ['0033', 'Operation', '', 'One GraphQL request: a query, a mutation or a subscription, usually named.', 'query GetUser($id: ID!) {\n  user(id: $id) { name }\n}'],
    ['0033', 'Alias', '', 'A new name for a field in the result, so one field can be asked for twice.', '{ small: avatar(size: 32)\n  large: avatar(size: 256) }'],
    ['0033', 'Type and field policies', 'type policies|field policies|typePolicies', 'Apollo cache settings that say how a type is identified and how a field is read and merged.', "new InMemoryCache({ typePolicies: {\n  Account: { keyFields: ['iban'] },\n} });"],
    ['0034', 'Delivery vs preview API', '', 'A headless CMS offers one API for published content and another that includes unpublished drafts.', 'const host = preview\n  ? CMS_PREVIEW_URL   // drafts, not cached\n  : CMS_DELIVERY_URL; // published, cached'],
    ['0034', 'Preview / draft mode', 'draft mode|preview mode', 'A switch that shows editors unpublished content by bypassing the cache for their session.', "if (cookies.preview) {\n  return fetchDraft(slug, { cache: 'no-store' });\n}"],
    ['0036', 'Deep dive', '', 'The part of a system design interview where you go into one or two hard areas in detail.', '// 1 scope, 2 numbers, 3 sketch,\n// 4 deep dive: e.g. no double payment'],
    ['0036', 'Consistency model', '', 'The promise about when readers see a write: at once (strong) or eventually.', 'await pay();\nawait balance(); // strong: new value\n                 // eventual: may still be old'],
    ['0037', 'Optimistic vs confirmed', '', 'Optimistic UI shows the result before the server answers; confirmed UI waits for it. Money should be shown as confirmed.', "setStatus('pending');\nawait send();\nsetStatus('confirmed');"],
    ['0038', 'Money type', '', 'Amounts stored as whole minor units together with a currency, never as floating-point numbers.', "const price = { minor: 1999, currency: 'GBP' };\n0.1 + 0.2; // 0.30000000000000004"],
    ['0038', 'Account', '', 'In a ledger: a named bucket that entries add to or take from, one currency each.', "{ id: 'cash:alice', currency: 'GBP' }"],
    ['0038', 'Double-entry invariant', '', 'The debits and credits of every journal entry must sum to zero.', 'const postings = [-500, +500];\npostings.reduce((s, x) => s + x, 0); // 0'],
    ['0038', 'Balance', '', 'How much an account holds: the sum of its postings, often stored as well for speed.', 'SELECT SUM(amount) FROM postings\n WHERE account_id = 7;'],
    ['0039', 'Hold / reservation', 'Hold (reservation)|reservation', 'Money set aside for a pending payment: it cannot be spent again but has not left yet.', 'available = balance - holds;\n// 100 - 30 = 70'],
    ['0039', 'Timeout ≠ failure', '', 'No answer does not mean nothing happened: the payment may have gone through, so ask before trying anew.', "try { await pay({ key }); }\ncatch { await statusOf(key); } // unknown, not failed"],
    ['0040', 'Pocket', '', 'A separate balance per currency inside one customer account.', "const pockets = { GBP: 12000, EUR: 500 }; // minor units"],
    ['0040', 'FX position / exposure', 'FX position|exposure', 'How much of a currency the company holds or owes, and so can lose on if the rate moves.', '// sold 100 EUR, bought 60 EUR\n// position: -40 EUR, at risk if EUR rises'],
    ['0040', 'Market hours and the weekend gap', 'weekend gap', 'Currency markets close at weekends, so the price can jump when they reopen.', "const rate = marketOpen\n  ? liveRate\n  : lastRate * (1 + weekendMarkup);"],
    ['0040', 'Quote', '', 'A price offered for a short time, with an id and an expiry.', "{ id: 'q1', pair: 'GBP/EUR',\n  rate: 1.17, expiresAt: now + 10_000 }"],
    ['0040', 'Stale-price arbitrage', '', 'Profiting by trading on an old quoted price after the market has moved.', 'if (Date.now() > quote.expiresAt) reject();'],
    ['0041', 'On-us (internal, book) transfer', 'on-us|book transfer', 'A transfer between two customers of the same firm: only its own ledger changes.', "ledger.post([\n  { account: 'alice', amount: -500 },\n  { account: 'bob', amount: 500 },\n]);"],
    ['0041', 'Risk-based approach', '', 'Checking more carefully where the risk of money laundering is higher, and less where it is low.', "const checks = risk === 'high'\n  ? ['id', 'address', 'sourceOfFunds']\n  : ['id'];"],
    ['0042', 'Card network (scheme)', 'card network|card scheme', 'Visa, Mastercard and the like: they carry messages between the merchant side and the card issuer and set the rules.', '// merchant -> acquirer -> network -> issuer'],
    ['0042', 'Over-capture, multi-capture, force capture', 'over-capture|multi-capture|force capture', 'Charging more than was authorised, charging one authorisation in parts, or charging with no valid authorisation.', '// authorised 50\n// over-capture: capture 55 (tip)\n// multi-capture: 20 + 30\n// force capture: no approval at all'],
    ['0043', 'UK reimbursement requirement', 'reimbursement requirement', 'UK rules that make payment firms refund most victims of authorised push payment fraud, within a cap.', '// scam payment -> claim -> refund,\n// cost split between sending and receiving firm'],
    ['0043', 'Regulator in transition', '', 'The UK payments regulator is being folded into the Financial Conduct Authority, so say which body you mean.', '// PSR (today) -> FCA (planned)'],
    ['0043', 'Order lifecycle (FIX OrdStatus)', 'order lifecycle|OrdStatus', 'The states a trade order passes through, as named by the FIX protocol.', '// New -> PartiallyFilled -> Filled\n//     -> Canceled or Rejected'],
    ['0044', '"I", not "we"', '', 'In behavioural answers, say what you did yourself, so the interviewer can judge your part.', '// weak: "we migrated it"\n// better: "I wrote the plan and led the rollout"'],
    ['0044', 'Scope', '', 'How far your work reaches: one feature, a team, or several teams.', '// senior: a team\'s system\n// staff: several teams'],
    ['0044', 'Staff archetypes', '', 'Common shapes of the staff engineer role: tech lead, architect, solver and right hand.', '// tech lead: guides one team\n// architect: owns a technical area\n// solver: goes where it burns\n// right hand: extends a leader'],
    ['0044', 'Influence without authority', '', 'Getting people to change course when you are not their manager: evidence, prototypes, listening.', '// "I showed the numbers, piloted with\n//  one team, then the others asked for it"'],
    ['0044', 'Multiplier', '', 'Someone whose work makes many others more effective.', '// a lint rule that stops a whole class of bugs\n// in every team'],
    ['0044', 'Story bank', '', 'A prepared set of your own real examples that you can adapt to behavioural questions.', '// conflict, failure, ambiguity,\n// influence, mentoring: one story each'],
    ['0046', 'Context propagation', '', 'How React delivers a context change: every component reading that context renders again.', 'const Theme = createContext(\'light\');\n<Theme value={mode}><App /></Theme>'],
    ['0047', 'Live vs static collection', 'static collection', 'A live collection updates as the DOM changes; a static one is a snapshot.', "const live = document.getElementsByClassName('a');\nconst snap = document.querySelectorAll('.a');"],
    ['0047', 'Mutation observer microtask', '', 'Observer callbacks run as a microtask: after the current code, before the next task or paint.', 'mo.observe(el, { childList: true });\nel.append(a, b);\n// one callback, later, with both records'],
    ['0048', 'Open / closed', 'closed mode|open mode', 'The mode of a shadow root: open exposes it as element.shadowRoot, closed returns null there.', "host.attachShadow({ mode: 'closed' });\nhost.shadowRoot; // null"],
    ['0048', 'Submitter', '', 'The button that submitted a form, available on the submit event.', "form.addEventListener('submit', (e) => {\n  e.submitter; // the button pressed\n});"],
    ['0049', 'Mark-and-sweep', '', 'Garbage collection that marks everything reachable from the roots and frees the rest, cycles included.', 'let a = {}, b = { a };\na.b = b;\na = b = null; // the cycle is still collected'],
    ['0049', 'Generational GC', '', 'New objects are collected often and cheaply; survivors move to an older area collected less often.', '// temporary { x, y } in a loop: young generation\n// a cache kept for hours: old generation'],
    ['0051', 'Static content script', '', 'A content script listed in manifest.json, injected automatically into matching pages.', '"content_scripts": [{\n  "matches": ["https://*.bank.com/*"],\n  "js": ["content.js"]\n}]'],
    ['0052', 'One-time message', '', 'A single request with at most one reply, sent with runtime.sendMessage.', "const res = await chrome.runtime\n  .sendMessage({ type: 'ping' });"],
    ['0021', 'Signal', '', 'A value holder that tells whatever reads it when it changes.', 'const n = signal(1);\nconst double = computed(() => n() * 2);\nn.set(2); // double() is now 4'],
    ['0052', 'Sender', '', 'The browser-supplied description of who sent a message; check it before trusting the content.', 'chrome.runtime.onMessage.addListener((msg, sender) => {\n  if (sender.id !== chrome.runtime.id) return;\n});'],
    ['0052', 'Remotely hosted code', '', 'Code an extension downloads and runs instead of shipping in its package; Manifest V3 forbids it.', "// not allowed in MV3\nimport('https://cdn.example.com/x.js');"],
    ['0053', 'Data-loss prevention (DLP)', 'DLP|data-loss prevention', 'Tooling that stops sensitive data from being sent where it should not go.', "if (looksLikeCardNumber(input.value)) warn();"],
    ['0053', 'Capture-phase interception', '', 'Listening in the capture phase so your code sees an event before the page\'s own handlers.', "window.addEventListener('paste', check, true);"],
    ['0053', 'Shadow DOM UI', '', 'Extension widgets placed in a shadow root so page and widget styles do not clash.', "const root = host.attachShadow({ mode: 'closed' });\nroot.append(banner);"],
    ['0053', 'Stateless worker', '', 'A service worker that keeps nothing important in memory, because the browser may stop it at any time.', "const { count = 0 } =\n  await chrome.storage.session.get('count');"],
    ['0054', 'Execution context stack', '', 'The stack of contexts being run; the one on top is executing. In practice, the call stack.', 'function a() { b(); } // global, a, b\nfunction b() {}\na();'],
    ['0054', 'LexicalEnvironment', '', 'The part of an execution context that tracks let, const and class bindings of the current block.', '{ let x = 1; } // a new one for the block'],
    ['0054', 'VariableEnvironment', '', 'The part of an execution context that holds var bindings, one for the whole function.', 'function f() {\n  { var x = 1; }\n  return x; // 1\n}'],
    ['0055', 'Module record', '', 'The engine\'s internal entry for one loaded module: its bindings and status. It is why a module runs once.', "// a.js and b.js both import './config.js'\n// config.js runs once; both see one object"],
    ['0097', 'Structural vs nominal typing', 'structural typing|nominal typing', 'Structural: types match if their shapes match (TypeScript). Nominal: only if declared as the same type (Java).', 'type A = { n: number };\ntype B = { n: number };\nconst b: B = {} as A; // fine in TypeScript'],
    ['0097', 'Happens-before', '', 'In Java, the guarantee that one thread\'s writes are visible to another, given by locks or volatile.', 'volatile boolean ready;\n// writes before ready = true\n// are visible to whoever reads ready == true'],
  ].forEach(([page, term, aka, def, code]) => {
    window.GLOSSARY.push({ term, aka: aka ? aka.split('|') : [], def, code, href: href(F[page]), pages: page === '0039' && term.startsWith('Hold') ? ['0039', '0041'] : [page] });
  });
})();

// JavaScript quirks (lesson 0098).
window.GLOSSARY.push(
  { term: 'primitive', aka: ['primitives'], pages: ['0098'], href: 'lessons/0098-javascript-quirks.html#vocab',
    def: 'A string, number, bigint, boolean, symbol, undefined or null: not an object, and it cannot be changed.',
    code: 'typeof \'a\';      // \'string\'\ntypeof 1n;       // \'bigint\'\ntypeof null;     // \'object\' (an old bug)' },
  { term: 'ToPrimitive', href: 'lessons/0098-javascript-quirks.html#to-primitive',
    def: 'The step that turns an object into a primitive before an operator uses it, by calling Symbol.toPrimitive, valueOf or toString.',
    code: 'const o = { valueOf: () => 5 };\no + 1;   // 6\n[] + 1;  // \'1\': [] became \'\'' },
  { term: 'NaN', pages: ['0006', '0098'], href: 'lessons/0098-javascript-quirks.html#nan',
    def: 'Not a Number: the number value for a failed numeric operation. It is not equal to anything, itself included.',
    code: 'typeof NaN;          // \'number\'\nNaN === NaN;         // false\nNumber.isNaN(NaN);   // true' },
  { term: 'safe integer', aka: ['safe integers', 'safe range'], href: 'lessons/0098-javascript-quirks.html#safe-integers',
    def: 'A whole number between -(2**53 - 1) and 2**53 - 1. Beyond this range a number can no longer hold every integer exactly.',
    code: 'Number.MAX_SAFE_INTEGER; // 9007199254740991\n2 ** 53 === 2 ** 53 + 1; // true' },
  { term: 'sparse array', aka: ['sparse arrays'], href: 'lessons/0098-javascript-quirks.html#holes',
    def: 'An array with holes: positions below length that hold no element at all.',
    code: 'const a = [1, , 3];\na.length; // 3\n1 in a;   // false' },
  { term: 'automatic semicolon insertion', aka: ['ASI'], href: 'lessons/0098-javascript-quirks.html#asi',
    def: 'Parser rules that add some missing semicolons at line breaks, and not others you might expect.',
    code: 'function f() {\n  return\n  1;\n}\nf(); // undefined' },
);
