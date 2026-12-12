# MV3 demo extension

Plain JavaScript, no build step. Companion to lessons
[E1 (architecture)](../../lessons/0050-extensions-architecture-mv3.html) and
[E2 (content scripts, worlds, iframes)](../../lessons/0051-extensions-content-scripts-worlds-iframes.html).

| File | Shows |
|---|---|
| [manifest.json](manifest.json) | MV3, one API permission (`storage`), content scripts limited to loopback hosts |
| [service-worker.js](service-worker.js) | top-level listeners, state in `chrome.storage`, serialised writes, `sendResponse` |
| [content-main.js](content-main.js) | MAIN world: wraps `window.fetch`, reports with `postMessage` |
| [content-isolated.js](content-isolated.js) | isolated world: validates page messages, relays to the worker |
| [popup.html](popup.html), [popup.js](popup.js) | renders from storage, updates live |
| [test-page/](test-page/index.html) | same-origin, cross-origin, `srcdoc` and sandboxed frames |

Needs Chrome 119 or later (`minimum_chrome_version`). It is written for Chromium browsers.

## Load it

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and pick this `mv3-demo` folder.
3. Serve the test page from this folder (opening it as a `file://` URL will not match):

   ```sh
   python3 -m http.server 8000 --bind 127.0.0.1 --directory test-page
   ```

4. Open <http://127.0.0.1:8000/index.html>, then click the extension's toolbar icon.
   You should see one fetch per frame, a list of injected frames and a badge with the fetch count.
5. After editing a file, press the reload button on `chrome://extensions`, then reload the page.

Note: official Google Chrome builds from version 137 ignore the `--load-extension` command-line
flag; use the Load unpacked button (or Chromium / Chrome for Testing for automation).

## Experiments to try

1. **Kill the worker.** Open `chrome://serviceworker-internals`, stop the extension's worker, then click
   the page button. The count carries on because it is in `chrome.storage.session`. Now keep the total in a
   `let` instead and repeat.
2. **Break listener registration.** Wrap `onMessage.addListener` in `setTimeout(..., 100)`, reload, stop
   the worker and send a message. Which messages are lost?
3. **Worlds.** In the page console run `window.fetch.toString()`. Switch the console's context dropdown to
   the extension and run it again. Which one is native, and why?
4. **Forge a message.** In the page console:
   `postMessage({channel:'mv3-demo',type:'fetch',url:'fake',method:'GET',status:200,ms:1}, origin)`.
   It is accepted. The validation limits the shape and size, but cannot prove who sent it.
5. **Timing.** Remove `"run_at": "document_start"` from the MAIN entry, reload, and read the first page
   console line.
6. **Frames.** Set `all_frames` to `false`, then restore it and remove `match_origin_as_fallback`. Note
   which frames disappear each time.
7. **Orphaned script.** Reload the extension without reloading the page, then click the page button. The
   old scripts remain, but nothing arrives. Add re-injection in `onInstalled` (this needs the `scripting`
   permission and `host_permissions`).
8. **Permissions.** Add `"https://example.com/*"` to both `matches` lists, reload, and inspect what the
   extension's details page says about site access.

## Debugging

- Service worker: **Inspect views: service worker** on the extensions page (an open DevTools window can
  keep it from stopping).
- Popup: right-click the icon, **Inspect popup**.
- Content scripts: the page's DevTools; pick the extension in the console context dropdown.

## Cross-browser note

Firefox does not run extension service workers: it would need `"scripts": ["service-worker.js"]` next to
`service_worker`, `world: "MAIN"` needs Firefox 128+, and `storage.session` and `minimum_chrome_version`
handling should be checked there. The demo has not been run in Firefox.
