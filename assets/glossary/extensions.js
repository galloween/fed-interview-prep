// Glossary: browser extensions (lessons E1-E4). See the header of assets/tips.js.
window.GLOSSARY = window.GLOSSARY || [];
(() => {
  const PAGES = ['0050', '0051', '0052', '0053', 'browser-extensions'];
  const E1 = 'lessons/0050-extensions-architecture-mv3.html';
  const E2 = 'lessons/0051-extensions-content-scripts-worlds-iframes.html';
  const E3 = 'lessons/0052-extensions-messaging-permissions-security.html';
  const E4 = 'lessons/0053-extensions-design-exercise.html';
  // Tiny examples shown in the tooltip, by term.
  const CODE = {
    'browser extension': '// manifest.json\n{ "manifest_version": 3,\n  "name": "Hello", "version": "1.0",\n  "action": { "default_popup": "popup.html" } }',
    'manifest': '{ "manifest_version": 3, "name": "Guard",\n  "version": "1.0",\n  "permissions": ["storage"],\n  "background": { "service_worker": "sw.js" } }',
    'Manifest V3': '"manifest_version": 3,\n"background": { "service_worker": "sw.js" },\n"permissions": ["declarativeNetRequest"],\n"host_permissions": ["https://bank.com/*"]',
    'Manifest V2': '"manifest_version": 2,\n"background": { "scripts": ["bg.js"] },\n"permissions": ["webRequest", "webRequestBlocking",\n                "https://bank.com/*"]',
    'content script': '"content_scripts": [{\n  "matches": ["https://*.bank.com/*"],\n  "js": ["content.js"],\n  "run_at": "document_idle"\n}]',
    'service worker (extension)': '// sw.js: register listeners at the top level\nchrome.runtime.onMessage.addListener(onMessage);\nlet count = 0; // lost when the worker stops\nchrome.storage.session.set({ count }); // survives',
    'extension page': 'const url = chrome.runtime.getURL(\'page.html\');\n// \'chrome-extension://<id>/page.html\'\nchrome.tabs.create({ url });',
    'popup': '"action": { "default_popup": "popup.html" }\n// popup.js: save state before it closes\nchrome.storage.local.set({ draft: input.value });',
    'options page': '"options_ui": { "page": "options.html",\n                "open_in_tab": true }\nchrome.runtime.openOptionsPage();',
    'side panel': '"permissions": ["sidePanel"],\n"side_panel": { "default_path": "panel.html" }',
    'offscreen document': 'await chrome.offscreen.createDocument({\n  url: \'off.html\',\n  reasons: [\'DOM_PARSER\'],\n  justification: \'parse fetched HTML\',\n});',
    'isolated world': '// page:            window.secret = 1;\n// content script:  window.secret; // undefined\ndocument.title; // both see the same DOM',
    'main world': 'chrome.scripting.executeScript({\n  target: { tabId }, world: \'MAIN\',\n  func: () => window.appState, // page\'s global\n});',
    'host permission': '"host_permissions": ["https://*.bank.com/*"],\n"optional_host_permissions": ["https://*/*"]\n// ask at run time for the optional ones',
    'activeTab': '"permissions": ["activeTab", "scripting"]\nchrome.action.onClicked.addListener((tab) =>\n  chrome.scripting.executeScript({\n    target: { tabId: tab.id }, files: [\'c.js\'] }));',
    'declarativeNetRequest': '{ "id": 1, "priority": 1,\n  "action": { "type": "block" },\n  "condition": { "urlFilter": "||ads.example.com",\n                 "resourceTypes": ["script"] } }',
    'webRequest': 'chrome.webRequest.onCompleted.addListener(\n  (d) => console.log(d.url, d.statusCode),\n  { urls: [\'https://bank.com/*\'] },\n); // observe only',
    'port': 'const port = chrome.runtime.connect({ name: \'feed\' });\nport.postMessage({ type: \'sub\' });\nport.onMessage.addListener(render);\nport.onDisconnect.addListener(reconnect);',
    'message passing': 'const res = await chrome.runtime.sendMessage(\n  { type: \'save\', text });\n// sw.js\nchrome.runtime.onMessage.addListener(\n  (msg, sender, reply) => { reply({ ok: true }); });',
    'externally_connectable': '"externally_connectable": {\n  "matches": ["https://app.bank.com/*"] }\n// on that page\nchrome.runtime.sendMessage(EXT_ID, { type: \'ping\' });',
    'native messaging': '"permissions": ["nativeMessaging"]\nchrome.runtime.sendNativeMessage(\'com.acme.host\',\n  { cmd: \'version\' }, console.log);',
    'web accessible resources': '"web_accessible_resources": [{\n  "resources": ["inject.js"],\n  "matches": ["https://bank.com/*"]\n}]',
    'same-origin policy': '// content script in a page on a.com\niframe.contentDocument; // null if it is from b.com\n// inject a script into that frame instead',
    'frameId': 'chrome.tabs.sendMessage(tabId, msg, { frameId: 0 });\nchrome.runtime.onMessage.addListener((m, sender) =>\n  console.log(sender.frameId)); // 0 = top frame',
    'documentId': 'chrome.tabs.sendMessage(tabId, msg,\n  { documentId: sender.documentId });\n// fails if the frame has navigated since',
    'opaque origin': '<iframe sandbox="allow-scripts" src="a.html"></iframe>\n// inside the frame\nwindow.origin; // \'null\'',
    'match pattern': '"https://bank.com/*"    // that host, any path\n"https://*.bank.com/*"  // bank.com and subdomains\n"*://*/*"               // every http(s) page\n"<all_urls>"            // all supported schemes',
    'alarm': 'chrome.alarms.create(\'sync\', { periodInMinutes: 1 });\nchrome.alarms.onAlarm.addListener((a) => {\n  if (a.name === \'sync\') sync();\n});',
    'orphaned content script': 'if (!chrome.runtime?.id) {\n  observer.disconnect(); // extension was reloaded:\n  return;                // clean up and stop\n}',
    'confused deputy': '// sw.js: any content script can send this\nif (msg.type === \'fetch\') fetch(msg.url);   // bad\nif (msg.type === \'getRates\') fetch(RATES_URL); // good',
    'Luhn': '// 4111 1111 1111 1111\n// double every 2nd digit from the right,\n// subtract 9 if > 9, add all up\n// sum = 30, 30 % 10 === 0 -> passes',
    'IBAN': '// GB82 WEST 1234 5698 7654 32\n// move first 4 to the end, letters -> numbers\n// (A=10 ... Z=35), then\nBigInt(digits) % 97n === 1n; // valid',
    'managed policy': 'const { allowList = [] } =\n  await chrome.storage.managed.get(\'allowList\');\n// set by the admin; writing to it fails',
  };
  const add = (term, def, href, aka = [], pages = PAGES) => window.GLOSSARY.push({ term, aka, def, href, pages, code: CODE[term] });

  add('browser extension', 'A package of web files installed into the browser that can add browser UI and, with permission, read or change web pages.', E1 + '#start', ['browser extensions'], undefined);
  add('manifest', 'The manifest.json file that tells the browser an extension\'s version, entry points and requested permissions.', E1 + '#start', ['manifest.json']);
  add('Manifest V3', 'The current extension platform: a service worker in the background, no remotely hosted code and declarative network rules.', E1 + '#mv3', ['MV3'], undefined);
  add('Manifest V2', 'The previous extension platform, with background pages and blocking webRequest. Chrome has removed it; Firefox still supports it.', E1 + '#mv3', ['MV2'], undefined);
  add('content script', 'Extension code that the browser runs inside a web page\'s frame.', E2 + '#inject', ['content scripts'], undefined);
  add('service worker (extension)', 'The extension\'s background script: no DOM, started by events and stopped when idle.', E1 + '#sw', ['extension service worker', 'service worker', 'service workers']);
  add('extension page', 'An HTML page shipped in the extension and opened on its own chrome-extension:// origin, such as the popup or options page.', E1 + '#arch', ['extension pages']);
  add('popup', 'The small extension page under the toolbar button. It is destroyed when it closes.', E1 + '#arch', ['popups']);
  add('options page', 'The extension\'s settings screen.', E1 + '#arch');
  add('side panel', 'An extension page docked beside the web page that can stay open while you switch tabs.', E1 + '#arch', ['side panels']);
  add('offscreen document', 'A hidden extension page created by the service worker when it needs DOM features such as parsing or audio.', E1 + '#arch', ['offscreen documents'], undefined);
  add('isolated world', 'A content script\'s private JavaScript environment: it shares the page\'s DOM but not its variables or prototypes.', E2 + '#worlds', ['isolated worlds'], undefined);
  add('main world', 'The page\'s own JavaScript environment, where the page\'s scripts and globals live.', E2 + '#worlds', ['MAIN world', 'main-world'], undefined);
  add('host permission', 'Permission for an extension to act on sites that match a pattern, such as https://example.com/*.', E3 + '#permissions', ['host permissions'], undefined);
  add('activeTab', 'Temporary access to the current tab, granted when the user invokes the extension.', E3 + '#permissions', [], undefined);
  add('declarativeNetRequest', 'An API where the extension supplies rules and the browser itself blocks, redirects or modifies matching requests.', E1 + '#mv3', ['DNR'], undefined);
  add('webRequest', 'An extension API that reports network requests to your code. In MV3 Chrome it can observe them but ordinary extensions cannot block with it.', E1 + '#mv3');
  add('port', 'A long-lived two-way message channel between two extension contexts, closed with an onDisconnect event.', E3 + '#ports', ['ports'], ['0050', '0052', 'browser-extensions']);
  add('message passing', 'Sending copies of plain data between extension contexts, which cannot call each other directly.', E3 + '#model');
  add('externally_connectable', 'A manifest key listing the web origins or extensions that may send messages straight to yours.', E3 + '#external', [], undefined);
  add('native messaging', 'Message exchange between an extension and an installed desktop program over its standard input and output.', E3 + '#native', [], undefined);
  add('web accessible resources', 'Packaged extension files that listed web pages are allowed to load. None are accessible by default.', E3 + '#war', ['web accessible resource', 'web-accessible resource', 'web-accessible resources', 'web_accessible_resources'], undefined);
  add('same-origin policy', 'The browser rule that a document may only reach into another with the same scheme, host and port.', E2 + '#iframes', []);
  add('frameId', 'The number of a frame within a tab; the top page is 0.', E2 + '#iframes', ['frame id'], undefined);
  add('documentId', 'An identifier for one particular loaded document; a navigation produces a new one.', E2 + '#iframes', [], undefined);
  add('opaque origin', 'An origin that matches nothing but itself and is written as "null", for example in a sandboxed iframe.', E2 + '#iframes', ['opaque-origin']);
  add('match pattern', 'A URL pattern such as https://*.example.com/* used to say which pages an extension applies to.', E2 + '#inject', ['match patterns'], undefined);
  add('alarm', 'A timer held by the browser through chrome.alarms; it can start a stopped service worker.', E1 + '#sw', ['alarms', 'chrome.alarms']);
  add('orphaned content script', 'An old content script left in a page after the extension reloaded or updated, no longer able to talk to it.', E1 + '#update', ['orphaned', 'orphaned scripts'], undefined);
  add('confused deputy', 'A component with privileges that can be tricked into using them on behalf of someone who lacks them.', E3 + '#confused-deputy', [], undefined);
  add('Luhn', 'A checksum used on card numbers to reject most random digit strings.', E4 + '#detection', ['Luhn check'], ['0053']);
  add('IBAN', 'International Bank Account Number; its check digits can be verified with a mod-97 calculation.', E4 + '#detection', ['IBANs'], ['0053']);
  add('managed policy', 'Extension settings pushed by an administrator, read-only for the user, available in storage.managed.', E4 + '#state', [], ['0053']);
})();

window.GLOSSARY.push(
  { term: 'programmatic injection', aka: ['chrome.scripting', 'executeScript'], href: 'lessons/0051-extensions-content-scripts-worlds-iframes.html#inject', pages: ['0050', '0051', '0052', '0053', 'browser-extensions'],
    def: 'Injecting a script from extension code at the moment it is needed, with the scripting permission.',
    code: 'await chrome.scripting.executeScript({\n  target: { tabId, allFrames: true },\n  func: (c) => (document.body.style.color = c),\n  args: [\'red\'],\n});' },
  { term: 'dynamic registration', aka: ['registerContentScripts'], href: 'lessons/0051-extensions-content-scripts-worlds-iframes.html#inject', pages: ['0050', '0051', '0052', '0053', 'browser-extensions'],
    def: 'Adding content scripts at run time, for example after the user grants a site.',
    code: 'await chrome.scripting.registerContentScripts([{\n  id: \'guard\',\n  matches: [\'https://bank.com/*\'],\n  js: [\'content.js\'],\n}]);' },
  { term: 'run_at', aka: ['document_start', 'document_end', 'document_idle'], href: 'lessons/0051-extensions-content-scripts-worlds-iframes.html#timing', pages: ['0050', '0051', '0052', '0053', 'browser-extensions'],
    def: 'When a content script is injected: before the DOM is built, once it is built, or when the page is mostly idle (the default).',
    code: '"run_at": "document_start"\n// document.body; // null this early\n// document_end:  DOM built\n// document_idle: default' },
  { term: 'chrome.storage', aka: ['storage.local', 'storage.session'], href: 'lessons/0052-extensions-messaging-permissions-security.html#secrets', pages: ['0050', '0051', '0052', '0053', 'browser-extensions'],
    def: 'The extension\'s asynchronous key-value storage, shared by its worker, pages and content scripts (session is closed to content scripts by default).',
    code: 'await chrome.storage.local.set({ on: true });\nconst { on } = await chrome.storage.local.get(\'on\');\nchrome.storage.onChanged.addListener(\n  (changes, area) => console.log(area, changes));' },
);
