export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let active;
// Each update owns one transition. A new update skips the previous animation,
// then waits for its DOM callback before capturing another snapshot.
export async function transition(
  update,
  { style = 'fade', scope = 'page', skip = false, signal } = {},
) {
  if (active) {
    active.skipTransition();
    await active.updateCallbackDone.catch(() => {});
  }
  if (signal?.aborted) return;
  const root = document.documentElement;
  root.dataset.transition = style;
  root.dataset.transitionScope = scope;
  if (!document.startViewTransition || reducedMotion.matches || skip) {
    await update();
    return;
  }
  const current = document.startViewTransition(() => {
    if (!signal?.aborted) return update();
  });
  active = current;
  // Aborting a navigation also cancels its visual animation.
  const abort = () => current.skipTransition();
  signal?.addEventListener('abort', abort, { once: true });
  try {
    await current.updateCallbackDone;
    await current.finished.catch(() => {});
  } finally {
    signal?.removeEventListener('abort', abort);
    if (active === current) active = null;
  }
}
