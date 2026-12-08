import { transition } from './transitions.js';
import { updateDiagnostics } from './diagnostics.js';
// Derived from the module URL, so /nativeflow/ and any other repository name work.
// Keep the four route directories together when deploying.
export const baseURL = new URL('../', import.meta.url);
const routeNames = new Map([
  ['', 'home'],
  ['projects/', 'projects'],
  ['gallery/', 'gallery'],
  ['about/', 'about'],
]);
function routeFor(url) {
  if (url.origin !== baseURL.origin || !url.pathname.startsWith(baseURL.pathname)) return;
  const path = url.pathname.slice(baseURL.pathname.length).replace(/index\.html$/, '');
  return routeNames.get(path);
}
export function initNavigation(onPage) {
  if (!window.navigation?.addEventListener) return; // Real HTML anchors are the fallback router.
  let sequence = 0;
  window.navigation.addEventListener('navigate', (event) => {
    const url = new URL(event.destination.url);
    const page = routeFor(url);
    const anchor = event.sourceElement?.closest?.('a');
    if (
      !event.canIntercept ||
      !page ||
      event.hashChange ||
      event.downloadRequest !== null ||
      event.formData ||
      event.navigationType === 'reload' ||
      anchor?.hasAttribute('download') ||
      (anchor?.target && anchor.target !== '_self')
    )
      return;
    // Same-page fragments belong to the browser, including returning to a fragment.
    if (url.pathname === location.pathname && url.search === location.search) return;
    const id = ++sequence;
    event.intercept({
      focusReset: 'manual',
      scroll: 'manual',
      async handler() {
        const style = { home: 'scale', projects: 'slide', gallery: 'wipe', about: 'fade' }[page];
        try {
          const response = await fetch(url.href, {
            signal: event.signal,
            headers: { Accept: 'text/html' },
          });
          if (!response.ok || !response.headers.get('content-type')?.includes('text/html'))
            throw new Error('Page unavailable');
          const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
          const next = doc.querySelector('main[data-page]');
          if (!next || next.dataset.page !== page) throw new Error('Invalid route document');
          // Relative URLs in fetched markup resolve against its destination document.
          for (const el of next.querySelectorAll('[href], [src]')) {
            for (const attr of ['href', 'src'])
              if (el.hasAttribute(attr))
                el.setAttribute(attr, new URL(el.getAttribute(attr), url).href);
          }
          if (event.signal.aborted || id !== sequence) return;
          await transition(
            () => {
              if (event.signal.aborted || id !== sequence) return;
              onPage.before?.();
              document.querySelector('main').replaceWith(document.importNode(next, true));
              document.title = doc.title;
              document.documentElement.dataset.page = page;
              for (const link of document.querySelectorAll('.site-header nav a')) {
                if (routeFor(new URL(link.href)) === page)
                  link.setAttribute('aria-current', 'page');
                else link.removeAttribute('aria-current');
              }
              onPage.after();
              // Use the browser's native saved-position / fragment / reset behavior.
              event.scroll();
              document.querySelector('h1')?.focus({ preventScroll: true });
              document.querySelector('#route-status').textContent = `${doc.title} loaded`;
              updateDiagnostics(event.navigationType, style);
            },
            { style, signal: event.signal, skip: event.hasUAVisualTransition },
          );
        } catch (error) {
          if (event.signal.aborted || id !== sequence) return;
          // intercept() already committed the URL. Replace that entry with a real
          // document load rather than pushing an extra entry or leaving mismatched UI.
          location.replace(url.href);
        }
      },
    });
  });
}
