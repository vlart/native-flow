# NativeFlow

**The art of native navigation.** An independent creative technology experiment built from semantic HTML, modern CSS, and vanilla JavaScript ES modules. Four real pages, original vector artwork, and zero runtime dependencies. No package manager, bundler, compilation, or build step.

## Screenshots

![NativeFlow desktop home](assets/screenshots/nativeflow-home-desktop.jpg)

[Navigation concept](assets/screenshots/nativeflow-code-desktop.jpg) · [Mobile home](assets/screenshots/nativeflow-home-mobile.jpg) · [Mobile projects](assets/screenshots/nativeflow-projects-mobile.jpg)

## Run locally

From this directory:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. Serve over HTTP; ES modules and fetch do not work reliably from file URLs.

## The experience

- **Home** — editorial typography and an original lime orbital sculpture.
- **Projects** — three fictional studies: Kinetic, Orbit, and Form. Open a visual to explore its native shared-element expansion.
- **Gallery** — six original SVG compositions, accessible full-screen detail views, and an interactive slide / wipe / scale / fade lab.
- **About** — the purpose, the platform, and an annotated navigation concept at `about/#native-navigation`. The static code example identifies its conceptual helpers and links to the working module.
- **Under the hood** — live feature detection, actual route and navigation type, motion preference, and selected transition style.

Artwork is authored in this repository. Typography uses local system fonts, so no external font requests or licensing dependencies are required. Project names and descriptions are fictional studies, not client work.

## Architecture

```text
index.html
projects/index.html
gallery/index.html
about/index.html
css/base.css             Tokens, typography, accessible defaults
css/layout.css           Shared shell, dialog, diagnostics
css/pages.css            Page compositions and responsive styles
css/transitions.css      View Transition pseudo-element animations
js/app.js                Artwork dialogs and interactive lab
js/navigation.js         Native navigation interception and HTML loading
js/transitions.js        Transition lifecycle and reduced-motion handling
js/diagnostics.js        Feature detection and navigation diagnostics
assets/*.svg             Original vector artwork and favicon
```

Each route has a complete physical HTML document. Refreshes, direct links, JavaScript-disabled browsing, and unsupported browsers use those documents normally. Anchors are real URLs.

### Navigation API

The `navigate` listener calls `event.intercept()` only for known same-origin route documents when `canIntercept` allows it. Downloads, forms, fragments, targeted links, reloads, and external destinations stay with the browser. Modified clicks preserve their normal browser behavior because no click handler prevents anchor defaults.

The handler fetches trusted, author-maintained HTML once, parses it with DOMParser, validates the destination main, resolves its asset/link URLs against the destination, and imports the main into the shared shell. It also updates the title, active navigation, focus, and polite route announcement. The event's AbortSignal cancels obsolete fetches; a sequence check and callback signal check prevent stale renders. Failed fetches fall back to a real document load with `location.replace()`, avoiding an extra history entry after interception has committed the URL.

The browser manages history. `event.scroll()` runs after DOM insertion to restore saved positions on traversal or apply fragment/top scrolling on forward navigation. Focus moves to the page heading without disturbing scroll. No History API shim is needed: ordinary document navigation is the compatibility fallback and already provides native history behavior.

### View Transitions API

One `document.startViewTransition()` wraps each DOM update. Destination routes intentionally use editorial slide (Projects), color wipe (Gallery), soft scale (Home), and fade (About). The gallery lab demonstrates all four styles with a named local snapshot, leaving the surrounding page stationary. Artwork detail views move the original image into a native modal dialog, preserving a single unique `selected-art` transition name in both snapshots. Escape and the Close button restore the artwork and the triggering button's focus.

New transitions skip the previous animation and wait for its update callback. The navigation handler avoids author transitions when `hasUAVisualTransition` is true. Reduced motion bypasses snapshots and disables decorative animation; unsupported browsers perform the same DOM update instantly.

### Base path / GitHub Pages

The deployment base is configured automatically from the location of `js/navigation.js`: `new URL('../', import.meta.url)`. Move the entire directory together to `/`, `/nativeflow/`, or another repository subpath. No hardcoded repository name, domain-root asset paths, 404 redirect, or server rewrite is used. HTML entry points use relative links that also work without JavaScript. If adapting the route list, update the physical HTML directories and `routeNames` together.

### Compatibility and accessibility

Navigation and View Transitions support are detected independently at runtime. Without Navigation API, anchors perform full document loads. Without View Transitions, intercepted navigation and the lab update instantly. Without JavaScript, all main content, artwork, and four route links remain available; enhancement-only controls and diagnostics remain hidden. Check current compatibility tables in the documentation below rather than assuming every browser supports interception.

Semantic landmarks, a skip link, visible keyboard focus, native buttons and dialog focus trapping, Escape dismissal, destination title/focus updates, route announcements, and `prefers-reduced-motion` support are included. The interface is responsive and uses original lightweight SVGs. No Lighthouse scores are claimed without measurement.

## Publish on GitHub Pages

1. Create a GitHub repository (for example `nativeflow`).
2. Commit these files and push them to the `main` branch. Keep `index.html` at the repository root.
3. Open the repository's **Settings → Pages**.
4. Select **Deploy from a branch**.
5. Choose **main** and **/ (root)**.
6. Save the settings.
7. Open the published URL shown in Pages, such as `https://USERNAME.github.io/nativeflow/`.

The About page links to the configured repository: https://github.com/vlart/native-flow. Publishing is intentionally left to the repository owner.

## Documentation

- [Navigation API — MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigation_API)
- [NavigateEvent.intercept() — MDN](https://developer.mozilla.org/en-US/docs/Web/API/NavigateEvent/intercept)
- [View Transitions API — MDN](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API)
- [View Transitions — Chrome](https://developer.chrome.com/docs/web-platform/view-transitions/)
- [Navigation and history — HTML Standard](https://html.spec.whatwg.org/multipage/nav-history-apis.html)

## Verification performed

Tested on December 8, 2026 using the in-app browser and a local, NativeFlow-only HTTP server:

- Opened all four routes and followed internal links with real URL and title updates.
- Confirmed intercepted navigation through actual `push` diagnostics, persistent shell, route announcements, and heading focus.
- Exercised Back and Forward, direct nested-route entry, and nested-route reloads.
- Tested both `/` deployment and the `/native-flow/` repository subpath.
- Exercised all four lab styles and shared-element project/gallery dialogs.
- Verified Escape dismissal and focus restoration to the gallery trigger after the closing transition; kept lab button focus while transitions run.
- Inspected desktop and mobile layouts, including 1440px and 390px CSS viewports. Checked document width against scroll width with no horizontal overflow in the inspected layouts.
- Tested Navigation API absence and View Transitions absence separately using preview-only injected feature overrides. Confirmed normal document navigation in the first case and instant intercepted navigation / artwork dialogs in the second.
- Blocked all scripts with a preview-only CSP and navigated all four static pages successfully. Main content and artwork remained readable; enhancement controls remained hidden.
- Forced an intercepted Projects fetch to return HTTP 503. Verified ordinary document-load recovery and a single Back step to Home.
- Simulated the JavaScript reduced-motion preference using a preview-only matchMedia override; verified composition updates without View Transition animation. The CSS reduced-motion rules were source-inspected; the operating system preference was not changed.
- JavaScript syntax checks passed for all four modules. A static parser confirmed one h1 per page, unique IDs, and valid local asset/link references under the repository subpath.
- The final normal-session browser error/warning log was empty. Intentional CSP/fetch errors belong to the isolated negative tests.

The QA server, injected overrides, and scratch scripts are not part of the delivered website. Lighthouse scores, a full assistive-technology audit, cross-browser certification, and a public GitHub Pages deployment were not measured or performed. No scores are claimed.
