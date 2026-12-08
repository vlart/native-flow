import { initNavigation } from './navigation.js';
import { transition, reducedMotion } from './transitions.js';
import { initDiagnostics, updateDiagnostics } from './diagnostics.js';
// Freeze persistent shell links against the initial document URL. Otherwise a
// relative header link would resolve differently after an intercepted route change.
for (const link of document.querySelectorAll('.site-header a, .site-footer a, head link[href]')) {
  link.setAttribute('href', new URL(link.getAttribute('href'), document.baseURI).href);
}
const dialog = document.querySelector('.art-dialog');
const descriptions = {
  kinetic: [
    'Kinetic',
    'Motion becomes a material. Repeated rings, a single interruption, and a rhythm that carries from one composition to the next.',
  ],
  orbit: [
    'Orbit',
    'A small solar system for the screen. Elliptical paths create structure while a bright satellite breaks the balance.',
  ],
  form: [
    'Form',
    'A square, a diagonal, a circle. Familiar pieces become a new composition when scale and contrast do the talking.',
  ],
  frequency: [
    'Frequency',
    'A line repeated becomes a surface. A surface bent becomes a wave. A small visual study in rhythm and interference.',
  ],
  afterimage: [
    'Afterimage',
    'Blue and coral, taking turns. Nested outlines create depth from nothing more than color and repetition.',
  ],
  play: [
    'Serious play',
    'A few elementary shapes, arranged with intention. Curiosity is a perfectly good design tool.',
  ],
};
let selected,
  busy = false;
function enhancePage() {
  document.querySelectorAll('[data-open], .lab-controls').forEach((el) => (el.hidden = false));
  const note = document.querySelector('.lab-note');
  if (note)
    note.textContent = document.startViewTransition
      ? reducedMotion.matches
        ? 'Reduced motion is on. Compositions change instantly.'
        : 'Choose a style to transition between compositions.'
      : 'View Transitions are unavailable. Compositions still change instantly.';
}
function restoreArtwork() {
  if (!selected) return;
  selected.parent.insertBefore(
    selected.image,
    selected.next?.parentNode === selected.parent ? selected.next : null,
  );
  selected.image.style.removeProperty('view-transition-name');
  dialog.close();
  selected = null;
}
async function openArtwork(button) {
  if (busy || selected) return;
  busy = true;
  const image = button.parentElement.querySelector('.artwork');
  const [title, description] = descriptions[button.dataset.open];
  selected = { image, parent: image.parentNode, next: image.nextSibling, button };
  image.style.viewTransitionName = 'selected-art';
  document.querySelector('#detail-title').textContent = title;
  document.querySelector('#detail-description').textContent = description;
  try {
    await transition(
      () => {
        dialog.querySelector('.detail-visual').append(image);
        dialog.showModal();
        dialog.querySelector('.close-dialog').focus({ preventScroll: true });
      },
      { style: 'fade' },
    );
    updateDiagnostics(undefined, 'shared-element');
  } finally {
    busy = false;
  }
}
async function closeArtwork() {
  if (busy || !selected) return;
  busy = true;
  const current = selected;
  try {
    await transition(
      () => {
        current.parent.insertBefore(current.image, current.next);
        dialog.close();
        current.button.focus({ preventScroll: true });
      },
      { style: 'fade' },
    );
  } finally {
    current.image.style.removeProperty('view-transition-name');
    if (current.button.isConnected) current.button.focus({ preventScroll: true });
    selected = null;
    busy = false;
  }
}
document.addEventListener('click', async (event) => {
  const open = event.target.closest('[data-open]');
  if (open) {
    await openArtwork(open);
    return;
  }
  const button = event.target.closest('[data-style]');
  if (!button || busy) return;
  busy = true;
  const controls = [...document.querySelectorAll('[data-style]')];
  controls.forEach((el) => {
    el.setAttribute('aria-disabled', 'true');
    el.setAttribute('aria-pressed', String(el === button));
  });
  try {
    await transition(
      () => {
        const canvas = document.querySelector('.lab-canvas');
        const phase = canvas.dataset.phase === '0' ? '1' : '0';
        canvas.dataset.phase = phase;
        canvas.querySelector('.lab-word').textContent = phase === '1' ? 'AGAIN.' : 'HELLO.';
      },
      { style: button.dataset.style, scope: 'local' },
    );
    const note = document.querySelector('.lab-note');
    if (note)
      note.textContent = reducedMotion.matches
        ? 'Reduced motion is on. Composition updated without animation.'
        : document.startViewTransition
          ? `${button.textContent} transition complete. Try another.`
          : 'Composition updated. This browser uses the instant fallback.';
    updateDiagnostics(undefined, button.dataset.style);
  } finally {
    controls.forEach((el) => el.removeAttribute('aria-disabled'));
    busy = false;
  }
});
dialog.querySelector('.close-dialog').addEventListener('click', closeArtwork);
dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeArtwork();
});
initDiagnostics();
enhancePage();
reducedMotion.addEventListener('change', enhancePage);
initNavigation({ before: restoreArtwork, after: enhancePage });
