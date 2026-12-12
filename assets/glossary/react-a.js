// Tooltip glossary: React lessons on refs, effects, reducers, context, composition and stores.
window.GLOSSARY = window.GLOSSARY || [];
(function () {
  const pages = ['0064', '0065', '0066', '0067', '0068', '0069', '0070'];
  const at = (file, id) => 'lessons/' + file + '.html#' + id;
  const refs = '0064-react-refs-layout-effects';
  const stale = '0065-react-stale-closures-effect-events';
  const red = '0066-react-use-reducer';
  const ctx = '0067-react-context-di';
  const comp = '0068-react-custom-hooks-composition';
  const stores = '0069-react-external-stores';
  window.GLOSSARY.push(
    { term: 'ref object', aka: ['ref objects'], def: 'A { current } object React keeps for one component instance. Changing it does not re-render.', href: at(refs, 'model'), pages, code: 'const id = useRef<number>(0);\nid.current = 5;   // no re-render' },
    { term: 'ref callback', aka: ['ref callbacks'], def: 'A function passed as ref. React calls it with the DOM node, and calls its returned function on detach.', href: at(refs, 'ref-callback'), code: '<div ref={(node) => {\n  map.set(id, node);\n  return () => map.delete(id);\n}} />' },
    { term: 'layout effect', aka: ['layout effects', 'useLayoutEffect'], def: 'An effect that runs after the DOM changes and before the browser paints.', href: at(refs, 'layout'), code: 'useLayoutEffect(() => {\n  setHeight(ref.current!.offsetHeight);\n}, []);' },
    { term: 'imperative handle', aka: ['useImperativeHandle'], def: 'A custom object a component puts into its parent’s ref instead of a DOM node.', href: at(refs, 'handle'), code: 'useImperativeHandle(ref, () => ({\n  focus: () => input.current?.focus(),\n}), []);' },
    { term: 'Fragment ref', aka: ['Fragment refs', 'FragmentInstance'], def: 'A ref on <Fragment> (React 19.3) giving a limited set of DOM methods over its children.', href: at(refs, 'fragment-refs'), code: '<Fragment ref={groupRef}>{children}</Fragment>\ngroupRef.current.focus();' },
    { term: 'Effect Event', aka: ['Effect Events', 'useEffectEvent'], def: 'A function called from effects that reads the latest values and is not a dependency.', href: at(stale, 'effect-event'), pages, code: 'const onTick = useEffectEvent(() => log(count));\nuseEffect(() => {\n  const id = setInterval(() => onTick(), 1000);\n  return () => clearInterval(id);\n}, []);' },
    { term: 'reactive value', aka: ['reactive values'], def: 'A prop, state value or anything computed from them during render; effects must list the ones they read.', href: at(stale, 'vocab'), code: 'const url = base + roomId;   // reactive\nuseEffect(() => connect(url), [url]);' },
    { term: 'closure', aka: ['closures'], def: 'A function together with the variables visible where it was created.', href: at(stale, 'model'), pages, code: 'const n = 0;\nconst log = () => console.log(n);  // remembers this n' },
    { term: 'stale closure', aka: ['stale closures'], def: 'A function from an earlier render that still runs and reads that render’s values.', href: at(stale, 'stale'), pages, code: 'useEffect(() => {\n  setInterval(() => setN(n + 1), 1000); // n stays 0\n}, []);' },
    { term: 'race condition', aka: ['race conditions'], def: 'The result depends on which asynchronous operation happens to finish first.', href: at(stale, 'races'), pages, code: 'let ignore = false;\nload(q).then((r) => !ignore && set(r));\nreturn () => { ignore = true; };' },
    { term: 'reducer', aka: ['reducers'], def: 'A pure function that takes the state and an action and returns the next state.', href: at(red, 'reducer'), pages, code: '(count, action) =>\n  action.type === "inc" ? count + 1 : count' },
    { term: 'action', aka: ['actions'], def: 'A value describing what happened, usually an object with a type field.', href: at(red, 'reducer'), pages: ['0066'], code: "{ type: 'added', text: 'Milk' }" },
    { term: 'dispatch', def: 'The function that hands an action to React, which computes the next state with the reducer.', href: at(red, 'reducer-rules'), pages, code: "const [s, dispatch] = useReducer(reducer, init);\ndispatch({ type: 'reset' });" },
    { term: 'discriminated union', aka: ['discriminated unions'], def: 'A union of object types sharing a literal tag field, so TypeScript knows which shape it has.', href: at(red, 'unions'), pages: [...pages, '0057', '0058'], code: "type R =\n  | { status: 'loading' }\n  | { status: 'ok'; data: User };" },
    { term: 'state machine', aka: ['state machines'], def: 'A fixed set of states plus the allowed moves between them.', href: at(red, 'machine'), pages, code: "if (state.status === 'submitting' && e.type === 'submit')\n  return state;   // illegal move: ignored" },
    { term: 'derived state', def: 'A value calculated from props or other state instead of being stored.', href: at(red, 'derived'), code: 'const total = items.reduce((s, i) => s + i.price, 0);' },
    { term: 'context', def: 'A channel that hands a value to any component below a provider without passing props through each level.', href: at(ctx, 'model'), pages, code: "const Theme = createContext('light');\n<Theme value=\"dark\"><App /></Theme>\nconst t = useContext(Theme);" },
    { term: 'createContext', def: 'Creates a context object: an identity plus a fallback value. It holds no data itself.', href: at(ctx, 'api'), code: "const Theme = createContext('light');" },
    { term: 'useContext', def: 'Reads the value of the nearest provider above and subscribes the component to it.', href: at(ctx, 'api'), code: 'const theme = useContext(Theme);' },
    { term: 'provider', aka: ['providers'], def: 'The element that sets a context value for everything inside it.', href: at(ctx, 'api'), pages, code: '<Theme value="dark">{children}</Theme>' },
    { term: 'consumer', aka: ['consumers'], def: 'A component that reads a context and re-renders when its value changes.', href: at(ctx, 'rerender'), pages: ['0067'], code: 'function Button() {\n  const theme = useContext(Theme);\n}' },
    { term: 'prop drilling', def: 'Passing a prop through components that do not use it, to reach a deeper one.', href: at(ctx, 'model'), pages, code: '<Page user={u}> → <Menu user={u}> → <Avatar user={u}>' },
    { term: 'dependency injection', def: 'Code receives what it needs from outside instead of creating it, so it can be swapped.', href: at(ctx, 'di'), pages, code: '<PaymentContext value={fakeService}>\n  <Checkout />\n</PaymentContext>' },
    { term: 'singleton', aka: ['singletons'], def: 'One shared instance for everyone who asks.', href: at(ctx, 'di-module'), pages, code: '// api.ts: evaluated once\nexport const api = createApi();' },
    { term: 'MVC', aka: ['Model-View-Controller'], def: 'A split into model (data), view (display) and controller (input handling).', href: at(ctx, 'patterns'), code: 'controller.onClick() -> model.add()\nview redraws from model' },
    { term: 'MVP', aka: ['Model-View-Presenter'], def: 'A presenter sits between the data and a passive view and tells the view what to show.', href: at(ctx, 'patterns'), pages, code: 'presenter.onClick();\nview.showTotal(total);' },
    { term: 'MVVM', aka: ['Model-View-ViewModel'], def: 'The view binds to a view model that exposes screen-ready data and commands.', href: at(ctx, 'patterns'), code: '<button (click)="vm.pay()">{{ vm.total }}</button>' },
    { term: 'custom hook', aka: ['custom hooks'], def: 'Your own function starting with "use" that calls hooks. Callers share logic, not state.', href: at(comp, 'hooks'), code: 'function useToggle() {\n  const [on, set] = useState(false);\n  return [on, () => set((v) => !v)] as const;\n}' },
    { term: 'composition', def: 'Building behaviour or UI by combining small pieces rather than configuring or inheriting.', href: at(comp, 'composition'), pages: [...pages, '0058'], code: '<Panel actions={<AddButton />}>\n  <CardList />\n</Panel>' },
    { term: 'children prop', def: 'The JSX placed between a component’s tags, received as the prop named children.', href: at(comp, 'children'), code: 'function Card({ children }) {\n  return <section>{children}</section>;\n}' },
    { term: 'compound components', aka: ['compound component'], def: 'Components designed to work together and share hidden state.', href: at(comp, 'compound'), pages, code: '<Tabs initial="a">\n  <Tab id="a">A</Tab>\n  <TabPanel id="a">…</TabPanel>\n</Tabs>' },
    { term: 'controlled component', aka: ['controlled components'], def: 'A component whose important value is driven by props; an uncontrolled one keeps it itself.', href: at(comp, 'controlled'), code: '<Tabs active={tab} onActiveChange={setTab} />  // controlled\n<Tabs defaultActive="eur" />                    // uncontrolled' },
    { term: 'render prop', aka: ['render props'], def: 'A function prop that returns UI and receives the component’s data.', href: at(comp, 'render-prop'), pages: [...pages, '0057'], code: '<Mouse>{({ x }) => <p>{x}</p>}</Mouse>' },
    { term: 'higher-order component', aka: ['higher-order components', 'HOC', 'HOCs'], def: 'A function that takes a component and returns a new component.', href: at(comp, 'hoc'), pages, code: 'const Protected = withAuth(Settings);' },
    { term: 'external store', aka: ['external stores'], def: 'Changing data that lives outside React state, such as a library store or a browser value.', href: at(stores, 'model'), code: 'let state = 0;\nconst listeners = new Set<() => void>();' },
    { term: 'subscribe', def: 'Register a callback for changes and get back a function that unregisters it.', href: at(stores, 'api'), pages: ['0069'], code: 'const off = store.subscribe(listener);\noff();' },
    { term: 'snapshot', aka: ['snapshots', 'getSnapshot'], def: 'The value of a store at one moment. It must stay the same object until the data changes.', href: at(stores, 'stability'), pages: ['0069'], code: 'const getSnapshot = () => store.getState().count;' },
    { term: 'selector', aka: ['selectors'], def: 'A function that picks the part of the state a component needs.', href: at(stores, 'selectors'), pages, code: 'const count = useStore(cart, (s) => s.count);' },
    { term: 'tearing', def: 'One screen showing two different values of the same data.', href: at(stores, 'tearing'), pages, code: '// RowA rendered: price 10\n// store changes during a pause\n// RowB renders:  price 12' },
    { term: 'useSyncExternalStore', def: 'The hook that subscribes a component to a store outside React and renders its changes synchronously.', href: at(stores, 'api'), code: 'const online = useSyncExternalStore(\n  subscribe, () => navigator.onLine, () => true);' },
    { term: 'concurrent rendering', def: 'React can pause a render, let other work run, and continue later.', href: at(stores, 'tearing'), code: "startTransition(() => setQuery(q));  // interruptible" }
  );
})();

// Tooltip glossary: React lessons on elements, JSX, props, purity and state.
window.GLOSSARY = window.GLOSSARY || [];
(function () {
  const pages = ['0056', '0057', '0058', '0059'];
  const at = (file, id) => 'lessons/' + file + '.html#' + id;
  const el = '0056-react-elements';
  const jsx = '0057-react-jsx';
  const props = '0058-react-props-purity';
  const state = '0059-react-state-batching';
  window.GLOSSARY.push(
    { term: 'JSX', def: 'HTML-like syntax inside JavaScript that is turned into function calls at build time.', href: at(el, 'jsx'), code: "<b id=\"a\">Hi</b>\n// becomes\njsx('b', { id: 'a', children: 'Hi' })" },
    { term: 'React element', aka: ['React elements', 'element object', 'element tree'], def: 'A plain, immutable object that describes what should be on screen. Not a DOM node.', href: at(el, 'jsx'), code: "const el = <Badge n={2} />;\n// { type: Badge, props: { n: 2 }, key: null }" },
    { term: 'component instance', aka: ['component instances'], def: 'One use of a component at one place in the tree. React keeps its state there.', href: at(el, 'consequences'), code: '<Counter />   // one instance, its own count\n<Counter />   // another' },
    { term: 'React key', aka: ['key', 'keys', 'key prop'], def: 'A label that lets React tell siblings apart between renders. The component does not receive it.', href: at(jsx, 'lists'), pages, code: '{todos.map((t) => <li key={t.id}>{t.text}</li>)}' },
    { term: 'JSX transform', aka: ['jsx runtime', 'automatic runtime'], def: 'The build step that rewrites JSX tags as jsx() calls.', href: at(jsx, 'emits'), code: "import { jsx } from 'react/jsx-runtime';  // added for you" },
    { term: 'curly braces', aka: ['expression slot'], def: 'The { } in JSX that hold a JavaScript expression.', href: at(jsx, 'hello'), pages, code: '<h1>{user.name.toUpperCase()}</h1>' },
    { term: 'conditional rendering', def: 'Choosing what to show with ordinary JavaScript such as if, ?: or &&.', href: at(jsx, 'conditionals'), code: '{count > 0 ? <Badge /> : null}' },
    { term: 'React fragment', aka: ['Fragment', 'Fragments'], def: 'A wrapper that groups elements without adding a DOM node.', href: at(jsx, 'attributes'), pages, code: '<>\n  <dt>Name</dt>\n  <dd>Ada</dd>\n</>' },
    { term: 'spread props', aka: ['prop spreading', 'spreading props'], def: 'Passing every property of an object as a prop. Later props win.', href: at(jsx, 'spread'), code: '<button {...rest} type="button" />' },
    { term: 'default value', aka: ['default values', 'default prop value'], def: 'The value used when a prop is missing or undefined, but not when it is null.', href: at(props, 'receiving'), pages, code: 'function Avatar({ size = 48 }) { … }' },
    { term: 'callback prop', aka: ['callback props'], def: 'A function passed to a child so that it can report that something happened.', href: at(props, 'callbacks'), code: '<SearchBox onChange={setQuery} />' },
    { term: 'one-way data flow', def: 'Data goes from parent to child; changes are requested by calling a function upwards.', href: at(props, 'callbacks'), code: '<Field value={name} onChange={setName} />' },
    { term: 'useState', def: 'The hook that gives a component a value it remembers and a function to change it.', href: at(state, 'usestate'), code: 'const [count, setCount] = useState(0);' },
    { term: 'state setter', aka: ['setter', 'setters', 'set function'], def: 'The function from useState that queues a change and asks for a render.', href: at(state, 'usestate'), pages, code: 'setCount(5);\nsetCount((c) => c + 1);' },
    { term: 'state snapshot', aka: ['snapshot', 'snapshots'], def: 'The fixed state values that belong to one render and its handlers.', href: at(state, 'snapshot'), pages: ['0056', '0059'], code: 'setN(n + 1);\nconsole.log(n);  // still the old value' },
    { term: 'batching', aka: ['batched', 'batches'], def: 'React applying all queued state updates together, in one render.', href: at(state, 'batching'), pages, code: 'setA(1);\nsetB(2);   // one render, not two' },
    { term: 'updater function', aka: ['updater functions', 'updater', 'updaters'], def: 'A function given to a state setter that computes the next value from the pending one.', href: at(state, 'batching'), pages, code: 'setCount((c) => c + 1);' },
    { term: 'initialiser function', aka: ['initialiser', 'initializer function', 'lazy initial state'], def: 'A function given to useState that runs to produce the first value only.', href: at(state, 'lazy'), code: 'useState(createTodos);    // pass it\nuseState(createTodos());  // runs every render' },
    { term: 'same-value bail-out', aka: ['bail-out'], def: 'React skipping work because the new state is the same by Object.is.', href: at(state, 'lazy'), pages, code: 'items.push(x);\nsetItems(items);  // same array: no update' },
    { term: 'lifting state up', aka: ['lift state up', 'lifting'], def: 'Moving state to the closest common parent so that components can share it.', href: at(state, 'lifting'), code: 'const [q, setQ] = useState("");\n<Search value={q} onChange={setQ} />\n<Results query={q} />' },
    { term: 'single source of truth', def: 'Each piece of data has exactly one owner.', href: at(state, 'lifting'), code: 'const visible = items.filter(match);  // not copied into state' },
    { term: 'Immer', def: 'A library that lets you write mutating code against a draft and returns a new immutable object.', href: at(state, 'immer'), code: "update((draft) => { draft.city = 'Paris'; });" },
    { term: 'flushSync', def: 'A react-dom function that forces queued updates into the DOM immediately. Rarely needed.', href: at(state, 'batching'), code: 'flushSync(() => setOpen(true));\ninput.focus();' }
  );
})();
